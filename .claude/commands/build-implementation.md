---
description: Turn the chosen idea into a DB schema, API list, and implementation checklist
model: sonnet
---

Read `documentation/idea/brainstorming.md`. If it contains more than one concept and none is marked chosen, ask the user which one to build before continuing.

Produce two documents:

1. `documentation/technical_architecture/architecture.md` — database table outline (entities, fields, relationships), core API endpoint list (method, path, purpose), and any third-party/AI integration points (e.g. `backend/app/services/ai.py`).

2. `documentation/technical_architecture/implementation_plan.md` — a step-by-step checklist split into two clearly labeled sections, **Frontend** and **Backend**, so it can be handed directly to the `frontend-builder` and `backend-builder` subagents:
   - Frontend: views/pages, components to add vs. reuse from `frontend/src/components/`, API calls needed in `frontend/src/services/api.ts`
   - Backend: SQLAlchemy models, Pydantic schemas, routers, any seeder data needed

Keep both documents concrete enough that a subagent reading only the checklist (not this conversation) knows exactly what to build.
