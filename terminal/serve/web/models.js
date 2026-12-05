/* Models tab: pick a Qwen4 build, context window, start/stop it.
   Talks to the local helper (G:\qwen\panel\server.py) on 127.0.0.1:8099. */
(() => {
  "use strict";
  const HELP = "http://127.0.0.1:8099";
  const $ = (id) => document.getElementById(id);
  let timer = null;

  async function api(path, opts) {
    const r = await fetch(HELP + path, Object.assign({ cache: "no-store" }, opts || {}));
    let data = null;
    try { data = await r.json(); } catch (e) { /* not json */ }
    if (!r.ok) throw new Error((data && data.error) || ("HTTP " + r.status));
    return data;
  }

  function status(text, warn) {
    const el = $("qm-status");
    if (!el) return;
    el.textContent = text;
    el.style.color = warn ? "#c2410c" : "";
  }

  function showDetail(text) {
    const el = $("qm-detail");
    if (el) el.textContent = text || "";
  }

  async function loadModels() {
    const sel = $("qm-model");
    if (!sel) return;
    try {
      const data = await api("/api/models");
      const keep = sel.value;
      sel.innerHTML = "";
      for (const m of data.models) {
        const o = document.createElement("option");
        o.value = m.key;
        o.textContent = m.label + (m.ready ? "" : "  (downloads on first start)");
        sel.appendChild(o);
      }
      if (keep) sel.value = keep;
    } catch (e) {
      status("Control helper is not running - start it with start-panel.bat", true);
    }
  }

  async function refresh() {
    try {
      const st = await api("/api/state");
      if (st.serving) {
        const n = (st.context || 0).toLocaleString();
        status("Serving " + st.model_id + " - " + n + " tokens context");
        showDetail("Ready. Other apps can use it at http://127.0.0.1:8080/v1");
        const sel = $("qm-model");
        if (sel && st.model_key) sel.value = st.model_key;
      } else if (st.starting) {
        status("Starting " + (st.model_key || "") + " - this can take a few minutes (load, or first-time prepare/download)...");
        showDetail((st.log_tail || "").slice(-900));
      } else {
        status(st.model_key ? "Not serving. Press Start to launch " + st.model_key + "." : "Not serving. Pick a model and press Start.");
        if (st.last_rc && st.last_rc !== 0) showDetail("Last start exited with code " + st.last_rc + ". See G:\\qwen\\logs\\panel-launch.log");
      }
    } catch (e) {
      status("Control helper is not running - start it with start-panel.bat", true);
      showDetail("");
    }
  }

  function boot() {
    if (!$("view-models")) return;
    loadModels();
    refresh();
    $("qm-start").onclick = async () => {
      const model = $("qm-model").value;
      const context = parseInt($("qm-context").value, 10);
      $("qm-start").disabled = true;
      status("Starting " + model + "...");
      try {
        const r = await api("/api/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: model, context: context })
        });
        status("Starting " + r.model + " at " + (r.context || 0).toLocaleString() + " tokens...");
      } catch (e) {
        status("Start failed: " + e.message, true);
      }
      setTimeout(() => { $("qm-start").disabled = false; }, 2000);
      setTimeout(refresh, 800);
    };
    $("qm-stop").onclick = async () => {
      status("Stopping...");
      try { await api("/api/stop", { method: "POST" }); }
      catch (e) { status("Stop failed: " + e.message, true); }
      setTimeout(refresh, 800);
    };
    const tabButton = $("tab-btn-models");
    if (tabButton) tabButton.addEventListener("click", refresh);
    window.addEventListener("hashchange", () => {
      if (location.hash === "#models") refresh();
    });
    if (location.hash === "#models" && tabButton) tabButton.click();
    timer = setInterval(() => {
      const view = $("view-models");
      if (view && !view.hidden) refresh();
    }, 2500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
