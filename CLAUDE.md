# PromptWars Vibe Coding Kit — Claude Code Edition

React 19 (TypeScript, Vite) frontend + Python FastAPI (SQLAlchemy, SQLite) backend, built for hackathon speed.

This is the Claude Code-native port of the Antigravity workflow in [.agents/AGENTS.md](.agents/AGENTS.md) (kept intact — both can run against the same repo). Slash commands live in `.claude/commands/`, subagents in `.claude/agents/`. See [JUDGING_CRITERIA.md](JUDGING_CRITERIA.md) for how every step maps to hackathon scoring.

---

## Workflow Commands

Run these in order, or just call `/next` repeatedly and it will pick the next undone step.

| Command | Step | Model |
|---|---|---|
| `/get-ideas <problem statement>` | Brainstorm 3 product concepts → `documentation/idea/brainstorming.md` | haiku |
| `/build-implementation` | Architecture + implementation checklist | sonnet |
| `/build-project` | Parallel build via 3 subagents, then launch dev servers | opus |
| `/start-testing` | pytest + Playwright UAT with screenshots | opus |
| `/build-prd` | Compile PRD.md → prd.html + PRD.docx | sonnet |
| `/get-names` | 10 brand name candidates | haiku |
| `/select-name <name>` | Lock in name across codebase | haiku |
| `/get-logos <style>` | 3 SVG logo concepts | opus |
| `/select-logo <option number>` | Lock in chosen logo | haiku |
| `/build-pitch-deck` | PITCH_DECK.md → pitch.html + pitch.pptx | opus |
| `/generate-demo` | 60-second judging-optimized demo script | opus |
| `/checkpoint` | Git snapshot of current state | haiku |
| `/next` | Autopilot — runs whichever step is next | haiku |

**Model strategy**: each command/subagent pins its own model via frontmatter (`model: haiku|sonnet|opus`) — no manual switching mid-session. Cheap/fast steps (ideas, names, routing, git) use Haiku. Structured-but-not-deep steps (architecture docs, PRD) use Sonnet. Anything that's multi-file code generation, or directly judged on polish (build, tests, logos, pitch deck, demo script) uses Opus.

---

## Tech Stack & Conventions

**Frontend** — React 19 (TypeScript) + Vite.
- Use HSL variables in `frontend/src/index.css` for all colors. Never hardcode hex values in components.
- Dark/light mode via a `useTheme` hook at `frontend/src/hooks/useTheme.ts` toggling `data-theme` on `document.documentElement`. Add `.theme-transition` to `body` for smooth switching.
- Prefer existing components in `frontend/src/components/` over writing new ones: `StatCard`, `DataTable`, `EmptyState`, `LoadingSpinner`, `Modal`, `Skeleton`.
- Global accent palette is switched via a single class on the root container: `.theme-cyberpunk` (default), `.theme-emerald`, `.theme-sunset`, `.theme-ocean`, `.theme-neon-pink`. Buttons (`.btn-primary`) and headers (`.text-gradient`) auto-adapt.
- Icons come from `Icons.tsx`. No icon package dependencies.

**Backend** — FastAPI + SQLAlchemy + SQLite (`backend/sql_app.db`).
- JWT auth lives in `backend/app/routers/auth.py`; protected routes depend on `get_current_user`.
- AI calls go through `backend/app/services/ai.py` (`ask_gemini(prompt, system_instruction)`), reading `GEMINI_API_KEY` from `.env`. Treat this as the one place external AI calls are made — don't inline API calls elsewhere.
- CORS allows `http://localhost:5173`.
- Routes in `app/routers/`, schemas in `app/schemas/`, models in `app/models/` (every model must be imported in `app/models/__init__.py` so `Base.metadata.create_all` picks it up).
- Every model needs a matching Pydantic schema — no bare SQLAlchemy objects returned from endpoints.
- Add a `@app.on_event("startup")` seeder that inserts sample rows when tables are empty, so the demo never starts on an empty dashboard.

**Secrets**: real keys live in `backend/.env`, never hardcoded. This is a judged line item (Technical Execution) — don't regress it.

---

## Subagents (`.claude/agents/`)

`/build-project` launches these three in parallel via the Task tool. They can also be invoked individually for follow-up work:

- **frontend-builder** — React views/components/API client work, scoped to `frontend/src/`.
- **backend-builder** — SQLAlchemy models, Pydantic schemas, FastAPI routes, scoped to `backend/app/`.
- **qa-integration-tester** — runs `npm run build` and a backend import/boot check, fixes what it finds, reports a pass/fail summary.

Each subagent is single-concern — don't ask frontend-builder to touch `backend/`, or vice versa.

---

## Token & Context Discipline

These apply to every command and subagent in this repo:

- **Grep before Read.** Search for the symbol/keyword you need first; only `Read` a file if Grep doesn't give enough context. Never re-read a file already seen in this conversation.
- **Read narrow.** Use the `offset`/`limit` params instead of reading an entire large file.
- **Batch independent reads/edits.** Multiple `Read` calls, or multiple `Edit` calls against different files, go in one message — not sequential turns.
- **Edit, don't rewrite.** Change only the block that needs to change; never use `Write` to "refresh" a file that already has the right shape.
- **Subagent reports are diffs, not narration.** When a subagent (frontend-builder/backend-builder/qa-integration-tester) finishes, it reports only: files touched, commands run, errors hit. No verbose play-by-play.
- **Subagent prompts are pointers, not payloads.** Hand a subagent file paths and the specific change needed — don't paste whole file contents into its prompt.
- **One concern per subagent.** Frontend, backend, QA stay in their lanes.
