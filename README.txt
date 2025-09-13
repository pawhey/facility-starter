VS Code Simple AI Verifier (Ollama)

Install:
1) Extract this folder into your project root.
2) Ensure Node.js 18+ and Git are installed.
3) Ensure Ollama is running and model `qwen-coder-3b-local` exists.

Use:
- Ctrl+Alt+V => Verify the active file (or Run Task: "AI Verify Active File").
- Ctrl+Alt+D => Verify staged diff (or Run Task: "AI Verify Staged Diff").

Customize model:
- Set environment variable AI_MODEL to another name (e.g., qwen2.5-coder:3b-instruct-q4_0).
- Or edit MODEL in tools/*.mjs.
