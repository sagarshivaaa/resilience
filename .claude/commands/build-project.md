---
description: Parallel-build the app via the frontend-builder and backend-builder subagents, then verify with qa-integration-tester and launch dev servers
model: opus
---

If `documentation/technical_architecture/implementation_plan.md` doesn't exist yet, run `/build-implementation` first.

## Build phase (parallel)
In a single message, launch both of these subagents via the Task tool at the same time — they touch disjoint directories so there's no need to serialize them:

1. **frontend-builder** — "Implement the Frontend section of documentation/technical_architecture/implementation_plan.md."
2. **backend-builder** — "Implement the Backend section of documentation/technical_architecture/implementation_plan.md."

Wait for both to report back (files touched, commands run, errors).

## Verify phase
Launch **qa-integration-tester** with: "Verify the build just produced by frontend-builder and backend-builder per implementation_plan.md. Fix anything small and unambiguous; report anything else."

If it reports unresolved issues, fix them yourself (you have full context from both builders' reports) and re-run the relevant check (`npm run build` or the backend boot check) before continuing.

## Launch
Once the build is clean, start both dev servers in the background:
- Backend: `uvicorn app.main:app --reload --port 8000` from `backend/` (activate `backend/venv` first if present)
- Frontend: `npm run dev` from `frontend/` (Vite, port 5173)

Report the two URLs (`http://localhost:8000/docs` for API, `http://localhost:5173` for the app) to the user.

## Iterating
For any follow-up change request after this point, edit directly or re-dispatch to the relevant subagent (frontend-builder for `frontend/`, backend-builder for `backend/`) rather than re-running the whole build phase.
