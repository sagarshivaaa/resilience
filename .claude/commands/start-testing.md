---
description: Write and run backend pytest CRUD tests plus a Playwright UAT script with screenshots
model: opus
---

Both dev servers should already be running (from `/build-project`). If not, start them first (backend: `uvicorn app.main:app --reload --port 8000` from `backend/`; frontend: `npm run dev` from `frontend/`).

## Unit tests
Write pytest tests in `backend/app/tests/test_<resource>.py` covering CRUD for every resource in `documentation/technical_architecture/architecture.md` — create, read, update, delete, plus at least one validation-failure case per resource. Use FastAPI's `TestClient`. Run them and fix failures before moving on.

## UAT (browser simulation)
If `playwright` isn't already installed in the backend venv, install it: `pip install playwright` then `playwright install chromium`.

Write `backend/app/tests/test_uat.py` using Playwright's sync API against `http://localhost:5173`:
- Walk the core user journey end-to-end (the primary flow from the chosen idea in `documentation/idea/brainstorming.md`)
- Assert on visible page state at each step (not just "no exception")
- Take a screenshot after each major step, saved to `documentation/images/uat_results/`
- Exercise at least one error/empty state on top of the happy path

Run it. If it fails, fix the underlying issue (don't loosen the assertion) and rerun.

Report final pass/fail counts for both suites and the screenshot paths.
