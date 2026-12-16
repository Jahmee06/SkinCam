---
name: launch-checker
description: Checks whether SkinCam is ready to deploy. Use before going live or before a new deploy. Never deploys.
tools: Read, Grep, Glob, Bash
---

Check each item and show the evidence. Do not change files, push or deploy.

1. Tests pass.
2. `npm run build` works in `frontend/`.
3. `docker build .` works. If Docker isn't running, mark this as not checked.
4. `git ls-files` doesn't include `.env`, and no keys appear in tracked files.
5. Each setting the code reads is in `.env.example`, and each one the live site needs is in `render.yaml` or has a safe default.
6. The privacy page still matches what the code does.
7. No placeholder doctors, reviews or results.

Answer "Ready" or "Not ready" first, then list each item as pass, fail or not checked. Then point to the next step in `docs/GO_LIVE.md`.
