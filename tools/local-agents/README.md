# Local agents (MCP bridge)

Local-only delegation for Claude Code, Codex and Antigravity. A stdio MCP server
per client talks to one persistent daemon, which runs a shared `opencode serve`
worker against Basalt (or Strata). No paid or cloud fallback.

| File | What it is |
|---|---|
| `server.js` | MCP stdio adapter (12 tools); posts connect/call/heartbeat events to the panel |
| `agentd.js` | Persistent daemon: queue, per-repo locks, OpenCode worker, token accounting, on-demand model lifecycle |
| `mcpctl.py` | Small stdlib CLI: `boot`, `status`, `events`, `logs`, `open` |
| `refresh-antigravity-tools.js` | Regenerates Antigravity's per-tool cache + picks up new tools |
| `start-agentd.bat` / `stop-agentd.bat` | Idempotent daemon launcher/stopper |
| `model-selftest.js` | Model lifecycle test (status, stop, start+wait) |
| `mcp-ondemand-test.js` | End-to-end job test: model loads for the job, frees after idle |

## Tools

Delegation: `delegate_research`, `delegate_coding`, `delegate_debugging`,
`delegate_review`, `delegate_parallel`, `agent_status`, `agent_cancel`.

Model lifecycle (Basalt and Strata): `model_status`, `start_model`,
`stop_model`, `restart_model`, `open_basalt` (launches
`C:\Users\bodwo\Desktop\BoDsAiPaNeL.lnk`).

`start_model`/`stop_model`/`restart_model` take `backend=auto|basalt|strata`.
`auto` means the panel's current backend. `start_model` returns immediately
while loading by default (`wait=true` blocks up to 5 minutes), and points the
daemon at the started model when the queue is idle.

## On-demand model lifecycle

`config.json` defaults:

```json
"autoModelLifecycle": true,
"modelIdleStopMs": 30000,
"modelStartTimeoutMs": 300000,
"panelUrl": "http://127.0.0.1:8099"
```

When a job starts and the engine is down, the daemon starts it through the
panel, waits for `ready`, and runs the job. When the queue has been empty for
`modelIdleStopMs`, the daemon stops the engine (and clears the Basalt
`.should-run` marker), freeing VRAM/RAM. A model started manually or already
running is never leased, so the daemon will not stop it. The panel's **Agents ->
Config** card exposes the same settings.

## Observability

The panel's **MCP** tab shows active/idle stdio clients, recent tool calls,
daemon/OpenCode/model lifecycle, queue and live output. Events are kept in
memory and appended to `G:\qwen\logs\mcp-events.jsonl` (rotated at 5 MB).

Antigravity caches one JSON per tool and reads
`~/.gemini/antigravity/mcp/local-qwen-agents/instructions.md` plus
`~/.gemini/config/memory.txt`. After adding MCP tools, run
`node tools\local-agents\refresh-antigravity-tools.js` to refresh the cache.
The daemon and OpenCode logs remain in `G:\qwen\logs\agentd.out.log` and
`G:\qwen\logs\opencode-agentd.log`.

`mcpctl.py` mirrors the important bits in a terminal:

```bat
python mcpctl.py status
python mcpctl.py events 20
python mcpctl.py logs 80
python mcpctl.py boot
python mcpctl.py open
```

## Startup

The panel's login helper (`tools/strata-control/start-helper.bat`) starts the
panel hidden and runs `mcpctl.py boot`, which starts `agentd.js` if it is not
already answering on `127.0.0.1:8097`. Boot results are appended to
`G:\qwen\logs\mcp-boot.log`. The stdio adapter itself is launched by each MCP
client, as the protocol requires.

## Tests

```bat
node tools\local-agents\mcp-selftest.js
node tools\local-agents\model-selftest.js
node tools\local-agents\mcp-ondemand-test.js
node tools\local-agents\refresh-antigravity-tools.js
python tools\local-agents\mcpctl.py status
```
