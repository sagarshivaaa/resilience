# Implementation Plan — Resilience (Adaptive Wellness Companion)

Reference: `documentation/technical_architecture/architecture.md` for full schema/endpoint detail. This checklist is the handoff to `frontend-builder` and `backend-builder` — each works only in its own lane.

---

## Backend (`backend/app/`)

### Models (`app/models/`, one file per entity, import every model into `app/models/__init__.py`)
- [ ] `profile.py` — `Profile`: id, username (unique, not null), password_hash (not null), display_name, avatar, age (nullable), exam_target, region, phone_number (nullable), emergency_contact_name (nullable), emergency_contact_phone (nullable), created_at
- [ ] `mood_checkin.py` — `MoodCheckIn`: id, profile_id (FK), mood_score, note (nullable), stress_triggers (Text, JSON-encoded string), ai_summary (nullable), created_at
- [ ] `intervention.py` — `Intervention`: id, name, category, description, duration_minutes, instructions
- [ ] `intervention_log.py` — `InterventionLog`: id, profile_id (FK), intervention_id (FK), mood_checkin_id (FK, nullable), mood_before, mood_after (nullable), started_at, completed_at (nullable)
- [ ] `helpline.py` — `Helpline`: id, region, org_name, phone_number, description (nullable)
- [ ] `success_story.py` — `SuccessStory`: id, name, headline, story, image_url (nullable)
- [ ] `quote.py` — `Quote`: id, text, author (nullable)
- [ ] `chat_message.py` — `ChatMessage`: id, profile_id (FK), role, content, created_at
- [ ] Remove `app/models/todo.py`, `app/schemas/todo.py`, `app/routers/todos.py`, and the `todos` import/include in `app/main.py` (placeholder starter entity, not part of this product)

### Schemas (`app/schemas/`, one file per entity, mirror naming pattern from old `todo.py`: `XBase`, `XCreate`, `XUpdate`, `X` with `from_attributes = True`)
- [ ] `profile.py` — `ProfileUpdate`, `Profile` (response schema must NOT include `password_hash` — exclude it explicitly, never just rely on the field not being set elsewhere)
- [ ] `auth.py` — `SignupRequest` (username, password — min 8 chars, validated via a Pydantic field validator —, display_name, avatar, age?, exam_target, region, phone_number?, emergency_contact_name?, emergency_contact_phone?), `LoginRequest` (username, password)
- [ ] `mood_checkin.py` — `MoodCheckInCreate` (mood_score, note — no `profile_id`, it comes from the auth dependency), `MoodCheckIn` (includes stress_triggers, ai_summary). Add a response wrapper schema `CheckInResponse` = `{ checkin: MoodCheckIn, suggested_interventions: List[Intervention] }` returned by `POST /checkins/`
- [ ] `intervention.py` — `Intervention` (read-only, no Create/Update needed — seeded data)
- [ ] `intervention_log.py` — `InterventionLogCreate` (intervention_id, mood_checkin_id?, mood_before — no `profile_id`), `InterventionLogRecheck` (mood_after), `InterventionLog`
- [ ] `helpline.py` — `Helpline` (read-only)
- [ ] `success_story.py` — `SuccessStory` (read-only)
- [ ] `quote.py` — `Quote` (read-only)
- [ ] `chat_message.py` — `ChatMessageCreate` (content — no `profile_id`), `ChatMessage`. Response wrapper `ChatResponse` = `{ user_message: ChatMessage, assistant_message: ChatMessage }`
- [ ] `resilience.py` — `ResilienceScore` = `{ score: int, trend: List[{date: str, score: int}] }`

### Auth core (`app/core/security.py` — new file)
- [ ] `hash_password(password: str) -> str` / `verify_password(password: str, hashed: str) -> bool` using `passlib.hash.bcrypt`
- [ ] `create_access_token(profile_id: int) -> str` — JWT with `sub=str(profile_id)`, `exp` = now + `settings.JWT_EXPIRE_MINUTES`, signed HS256 with `settings.JWT_SECRET`
- [ ] `decode_access_token(token: str) -> int` — verifies signature + expiry, returns the profile id from `sub`, raises on any failure (expired, bad signature, malformed)
- [ ] In `app/config.py`, add to `Settings`: `JWT_SECRET: str` (no default — fail loudly if unset, this must come from `.env`/env), `JWT_ALGORITHM: str = "HS256"`, `JWT_EXPIRE_MINUTES: int = 1440`, `COOKIE_SECURE: bool = False` (set `True` via env in production, where Caddy terminates HTTPS)

### Routers (`app/routers/`, register each in `app/main.py` via `app.include_router(..., prefix=settings.API_V1_STR)`)
- [ ] `auth.py` — exports `get_current_user(request: Request, db: Session = Depends(get_db)) -> Profile` (reads the `access_token` cookie, calls `decode_access_token`, loads the `Profile`, raises `HTTPException(401)` if the cookie is missing/invalid/expired or the profile no longer exists). Also defines:
  - `POST /auth/signup` — checks username uniqueness (400 "username already taken" if not), hashes password, creates `Profile`, calls `create_access_token`, sets it as an httpOnly/`SameSite=Lax`/`Secure=settings.COOKIE_SECURE` cookie named `access_token`, returns the created profile (no password_hash)
  - `POST /auth/login` — looks up by username, `verify_password`; on success sets the same cookie and returns the profile; on any mismatch, generic `401 "invalid username or password"` (never reveal which field was wrong) — rate-limited (see Security hardening below)
  - `POST /auth/logout` — re-sets `access_token` with `max_age=0` to clear it
  - `GET /auth/me` — `Depends(get_current_user)`, returns the current profile
- [ ] `profiles.py` — `PUT /profiles/me` (`Depends(get_current_user)`, updates the current profile only)
- [ ] `checkins.py` — `POST /checkins/` (`Depends(get_current_user)`; calls `ai.py` to populate stress_triggers + ai_summary, then queries this profile's `intervention_logs` history to rank `interventions` by category-effectiveness and returns top 3), `GET /checkins/` (`Depends(get_current_user)`, scoped to that profile)
- [ ] `interventions.py` — `GET /interventions/` (no auth — shared template list)
- [ ] `intervention_logs.py` — `POST /intervention-logs/`, `PUT /intervention-logs/{id}/recheck` (look up the log, 404 if `log.profile_id != current_user.id` — never just trust the path id), `GET /intervention-logs/` — all `Depends(get_current_user)`
- [ ] `resilience.py` — `GET /resilience/me` (`Depends(get_current_user)`) — compute score from last-14-days average mood + check-in streak bonus + average intervention effectiveness bonus, clamped 0–100; also return a per-day trend array for the growth chart
- [ ] `helplines.py` — `GET /helplines/?region=` (no auth) — returns rows where `region == region` OR `region == "National"`
- [ ] `success_stories.py` — `GET /success-stories/` (no auth)
- [ ] `quotes.py` — `GET /quotes/` (no auth)
- [ ] `chat.py` — `POST /chat/`, `GET /chat/` — both `Depends(get_current_user)`, scoped to that profile's `chat_messages`

### Security hardening
- [ ] Add `passlib[bcrypt]` and `python-jose[cryptography]` to `backend/requirements.txt`
- [ ] Add `slowapi` to `backend/requirements.txt`; rate-limit `POST /auth/login` to ~10 requests/minute per client IP to blunt brute-force guessing
- [ ] Confirm `app/main.py`'s CORS middleware keeps `allow_credentials=True` with an explicit origin list (already the case) — required for the cookie to be sent cross-origin between the Vite dev server and the API
- [ ] Double-check every protected router actually uses `Depends(get_current_user)` rather than accepting an id from the request — this is the actual security boundary, not just having a login screen
- [ ] Never log the raw password or the JWT; never return `password_hash` from any endpoint

### AI Service
- [ ] Create `app/services/ai.py` with `ask_gemini(prompt: str, system_instruction: str) -> str`, reading `GEMINI_API_KEY` from `.env` via `app/config.py` (add `GEMINI_API_KEY: str = ""` to `Settings`). Use the `google-generativeai` SDK (or `google-genai`, whichever is already pinned in `backend/requirements.txt` — add it if missing).
- [ ] In `checkins.py`, system instruction asks Gemini to return concise JSON: `{"stress_triggers": ["..."], "summary": "one empathetic sentence"}` — parse defensively (fallback to empty triggers + generic summary if parsing fails, so a malformed AI response never 500s the endpoint).
- [ ] In `chat.py`, system instruction: calm, empathetic, always-available companion. Tone example to encode: "How can I help you today? Don't worry, this will pass. Talk to people around you — it can help." Instruct the model to gently point to the Emergency/helpline flow if the message contains crisis or self-harm language, rather than attempting to handle it alone.

### Seeder (`@app.on_event("startup")` in `app/main.py`, insert only if table is empty)
- [ ] `interventions` — at least 8 templates across all 4 categories (mindfulness, exercise, social, academic_break), e.g. "4-7-8 Breathing" (mindfulness, 4 min), "10-Minute Walk" (exercise, 10 min), "Call a Friend" (social, 10 min), "5-Minute Stretch Break" (academic_break, 5 min), plus 4 more
- [ ] `helplines` — seed real Indian government / national mental health helplines as `region = "National"`: **Tele-MANAS** (14416 / 1-800-891-4416), **KIRAN Mental Health Helpline** (1800-599-0019), **iCall** (9152987821), **Vandrevala Foundation** (1860-2662-345). No state-specific numbers are reliably public — keep all seeded entries as `"National"` so they always show regardless of the student's region
- [ ] `success_stories` — seed 4–6 well-known dropout-to-success stories relevant to Indian students preparing for competitive exams, e.g. Bill Gates (Harvard dropout, Microsoft), Steve Jobs (Reed College dropout, Apple), Dhirubhai Ambani (no formal degree, built Reliance), and 2–3 others — short headline + 2–3 sentence story each
- [ ] `quotes` — seed 10–15 motivational quotes for the banner, e.g. "A piece of paper does not decide your future." / "This exam is one chapter, not your whole story." — mix of attributed and unattributed
- [ ] **Judge demo account** — seed one `Profile` with `username="judge"`, `password="Judge@2026"` (hash it through `hash_password` from `app/core/security.py` — same path signup uses, don't insert a raw hash), fully filled out (display_name e.g. "Demo Student", an avatar, age, exam_target, region, phone_number, emergency contact), plus 3–5 seeded `mood_checkins` and a couple `intervention_logs` with both `mood_before`/`mood_after` set, so the dashboard and resilience trend chart have real data the moment a judge logs in

---

## Frontend (`frontend/src/`)

### Theme (must happen before any page work — every component below depends on it)
- [ ] Add a **light, calm** `.theme-ocean` palette to `frontend/src/index.css` as the default active theme class on the root container: soft off-white/pale-blue background, teal/blue primary accent, gentle shadows — explicitly light, not the existing dark slate/purple default. Keep the existing dark variables as a fallback theme if a toggle is added later, but ship light-and-calm as default per this product's requirement.
- [ ] Create `frontend/src/hooks/useTheme.ts` toggling `data-theme` on `document.documentElement`; add `.theme-transition` to `body` in `index.css`.

### Services (`frontend/src/services/`)
- [ ] Replace `api.ts` Todo interfaces/methods with this product's types and calls: `Profile`, `MoodCheckIn`, `Intervention`, `InterventionLog`, `Helpline`, `SuccessStory`, `Quote`, `ChatMessage`, `ResilienceScore` — one fetch wrapper method per endpoint in `architecture.md` section 2 (`signup`, `login`, `logout`, `getMe`, `updateProfile`, `createCheckIn`, `getCheckIns`, `getInterventions`, `createInterventionLog`, `recheckInterventionLog`, `getInterventionLogs`, `getResilienceScore`, `getHelplines`, `getSuccessStories`, `getQuotes`, `sendChatMessage`, `getChatHistory`). **Every call must set `credentials: 'include'`** on the `fetch()` options — this is what makes the browser send the httpOnly JWT cookie; omitting it silently breaks every authenticated request. `login`/`signup` should throw a typed error with the backend's message on 401/400 so the form can show it inline.
- [ ] Create `frontend/src/hooks/useAuth.ts` — calls `getMe()` once on mount to determine logged-in state (catch 401 → not logged in), exposes `{ user, isLoading, login, signup, logout }`. There is no client-side "profile id" to store anymore — the cookie is the only session state, and it's invisible to JS by design (httpOnly). Do not reintroduce a `localStorage` profile id; it would just be unused dead state since the backend never trusts it.

### Components — reuse from `frontend/src/components/`
- [ ] `StatCard` for resilience score + streak count on the dashboard
- [ ] `Modal` for the Emergency popup and the post-intervention mood re-check prompt
- [ ] `Skeleton` for every first-load data fetch (see Loading & UX states below)
- [ ] `LoadingSpinner` for in-place waits after a user action (button submits, AI replies)
- [ ] `EmptyState` for "no check-ins yet" / "no intervention history yet"

### Loading & UX states (cross-cutting — apply everywhere data is fetched, not just one page)
- [ ] **Initial page loads** use `Skeleton` placeholders shaped like the real content (card outlines, line bars), never a blank screen or layout jump when data arrives: `DashboardPage` (stat cards, trend chart, success-stories carousel all skeleton individually so fast endpoints render before slow ones), the root app shell (brief skeleton/spinner while `useAuth`'s initial `getMe()` check resolves, before deciding `LoginPage` vs. `DashboardPage`), `SuccessStoriesPage`, `EmergencyModal`'s helpline list.
- [ ] **Button/action waits** use `LoadingSpinner` inside the button itself (disable + spinner replacing label) for: login submit, signup submit, check-in submit (journal → AI analysis), intervention "Start", mood re-check submit, chat message send. Never let a second click queue a duplicate request — disable the control while pending.
- [ ] **Chat widget** shows a typing/"thinking" indicator (animated dots, not a full-panel spinner) while waiting on the Gemini reply, so the conversation feels alive rather than frozen.
- [ ] **Error states** are explicit, not silent failures: a failed fetch shows a retry affordance (e.g. "Couldn't load your data — Retry" inline where the skeleton was), not a console-only error. Login/signup failures surface the backend's message inline near the form, not a generic alert.
- [ ] **Transitions** use the existing `animate-fade-in` utility (already in `index.css`) when content replaces a skeleton, so it doesn't pop in abruptly.

### Components — new, in `frontend/src/components/`
- [ ] `DemoCredentialsInfo.tsx` — small circular "i" info button placed right next to the login form's submit button. On click/hover, opens a popover/tooltip showing the literal demo credentials (`username: judge`, `password: Judge@2026`) in a copyable format (click-to-copy each field) so judges don't have to type them by hand
- [ ] `AvatarPicker.tsx` — grid of selectable preset avatars for onboarding
- [ ] `MoodSlider.tsx` — 1–10 mood input control used on both check-in and re-check
- [ ] `QuoteBanner.tsx` — auto-rotating banner cycling through `getQuotes()` results
- [ ] `InterventionCard.tsx` — name, category badge, duration, "Start" button
- [ ] `ResilienceTrendChart.tsx` — lightweight inline SVG sparkline/line chart rendering the `trend` array from `getResilienceScore()` (no new chart library dependency)
- [ ] `SuccessStoryCard.tsx` + a horizontal scroll/carousel section using it
- [ ] `EmergencyButton.tsx` — fixed-position floating button (always visible) that opens `EmergencyModal`
- [ ] `EmergencyModal.tsx` — lists helplines from `getHelplines(region)` as `tel:` links, plus the profile's own `emergency_contact_phone`/name if set, plus a "Talk to Help" button that opens `ChatWidget`
- [ ] `ChatWidget.tsx` — floating chat bubble + expandable panel; opening greeting hardcoded as the soothing prompt ("How can I help you today? Don't worry, this will pass."), then streams `sendChatMessage` turns

### Pages/Views
- [ ] `LoginPage` — shown when `useAuth().user` is null (post `getMe()` check). Username + password fields, submit button, `DemoCredentialsInfo` "i" button next to submit, a "New here? Sign up" link to `SignupPage`. On submit → `login` → `useAuth` refetches `getMe()` → navigate to Dashboard. Show inline error on 401 without saying which field was wrong.
- [ ] `SignupPage` — username, password (client-side validate min 8 chars before submit, mirroring the backend rule), display name, `AvatarPicker`, age, exam_target (select), region (Indian state select), phone_number (optional), emergency_contact_name + emergency_contact_phone (optional, clearly marked skippable). On submit → `signup` → navigate to Dashboard.
- [ ] `DashboardPage` — `QuoteBanner` at top, `StatCard`s for resilience score + streak, `ResilienceTrendChart`, "How are you feeling today?" CTA into the check-in flow, success-stories carousel section, `EmergencyButton` always rendered (e.g. in the page shell/layout, not per-page), a visible "Log out" action that calls `logout()`.
- [ ] `CheckInFlow` (page or modal sequence) — journal text area + `MoodSlider` → submit → show `ai_summary` + ranked `InterventionCard` list from the response → user picks one → `InterventionLog` created → timer/instructions shown for `duration_minutes` → on finish, `Modal` with `MoodSlider` re-check → `recheckInterventionLog` → resilience score refetched.
- [ ] `SuccessStoriesPage` (or in-dashboard section, builder's call) — full list view using `SuccessStoryCard`.
- [ ] Wire root layout/router (`App.tsx`) so `EmergencyButton` + `ChatWidget` are present on every logged-in page, and the app redirects to `LoginPage` whenever `useAuth()` resolves with no user (after its initial `getMe()` check completes — show a brief loading state during that check, not a flash of the login page).

### Seed-data dependency
- [ ] Frontend assumes backend seeder has already populated `interventions`, `helplines`, `success_stories`, `quotes` — no frontend-side fallback/mock data needed once backend seeding (above) is in place.

---

## Database

**PostgreSQL is the database for both local dev and production** — not SQLite. `app/database.py`'s existing `connect_args` branch (`{"check_same_thread": False}` only for `sqlite://` URLs) is a no-op for Postgres URLs, so no code change is needed there; the only requirement is `DATABASE_URL` pointing at a real Postgres instance.

- [ ] Add `psycopg2-binary` to `backend/requirements.txt`
- [ ] Local dev needs a running Postgres instance (e.g. `docker run -e POSTGRES_PASSWORD=... -p 5432:5432 postgres:15`, or a local install) with `DATABASE_URL` in `backend/.env` pointing to it, e.g. `postgresql://appuser:apppassword@localhost:5432/appdb`
- [ ] `Base.metadata.create_all(bind=engine)` in `app/main.py` still works unchanged against Postgres — no migration tool (Alembic) needed at hackathon scope, tables are created fresh from models on startup

## Deployment

Target infra is already provisioned (a VM running Postgres + Caddy reverse proxy + Node/Python). Full deploy steps, IP/domain, GCP project ID, and secret names live only in `server/DEPLOY.md` (gitignored, local-only — **never** commit or reference those specifics in tracked files). This section covers only what the app code itself needs to be deploy-ready:

- [ ] Confirm `app/config.py`'s `Settings` reads `DATABASE_URL`, `GEMINI_API_KEY`, and `JWT_SECRET` purely from environment (via `.env` locally, via injected env vars/Secret Manager in production) — never hardcode any of them.
- [ ] `COOKIE_SECURE` must be `True` in production (the provisioned VM serves HTTPS via Caddy) so the `access_token` cookie is never sent over plain HTTP — set this via an env var, default `False` for local dev.
- [ ] Frontend: `npm run build` output (`frontend/dist`) is what gets deployed as the static bundle — confirm no `import.meta.env.VITE_API_URL` hardcoding that would break when served from the production domain (should default to a same-origin relative `/api/v1` path, or be set via a build-time env var). Same-origin deployment (Caddy proxies `/api/*` to the backend on the same domain) avoids needing cross-site cookie settings (`SameSite=None`) in production.
- [ ] Leave actual VM deploy/SSH/systemd steps to `server/DEPLOY.md` — do not duplicate infra secrets into this file or any committed doc.
