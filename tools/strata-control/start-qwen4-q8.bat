@echo off
rem Qwen4-35B-A3B Q8_0 (Unsloth GGUF, 59.99 GB) on Strata, 256K context, port 8080
rem Model: G:\qwen\models\qwen4-q8-unsloth  |  Data: G:\qwen\strata
"C:\Users\bodwo\AppData\Local\Strata\terminal\current\bin\strata.cmd" launch --family qwen4-35b-a3b --model Q8_0 --model-path "G:\qwen\models\qwen4-q8-unsloth" --context 256k --data-dir "G:\qwen\strata" --vision off --mtp off --tune skip --access local --port 8080 --yes --no-tui
pause
