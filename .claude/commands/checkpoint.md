---
description: Save a git snapshot of the current working state
model: haiku
---

If this isn't a git repo yet, run `git init` first.

Stage everything sensible (`git add -A` — but check `.gitignore` covers `venv/`, `node_modules/`, `.env`, `*.db` first; add them if missing rather than committing secrets/binaries).

Commit with: `checkpoint: <current step name> - <ISO timestamp>` (infer the step name from which workflow docs/code exist so far — same logic as `/next`).

Report the commit hash and confirm the snapshot can be restored with `git reset --hard <hash>` if needed (but don't run that — just tell the user it's available).
