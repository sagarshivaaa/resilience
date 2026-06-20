# Implementation Plan — Resilience (Adaptive Wellness Companion)

Reference: `documentation/technical_architecture/architecture.md` for full schema/endpoint detail. This checklist is the handoff to `frontend-builder` and `backend-builder` — each works only in its own lane.

---

## Backend (`backend/app/`)

### Models (`app/models/`, one file per entity, import every model into `app/models/__init__.py`)
- [ ] `profile.py` — `Profile`: id, display_name, avatar, age (nullable), exam_target, region, phone_number (nullable), emergency_contact_name (nullable), emergency_contact_phone (nullable), created_at
- [ ] `mood_checkin.py` — `MoodCheckIn`: id, profile_id (FK), mood_score, note (nullable), stress_triggers (Text, JSON-encoded string), ai_summary (nullable), created_at
- [ ] `intervention.py` — `Intervention`: id, name, category, description, duration_minutes, instructions
- [ ] `intervention_log.py` — `InterventionLog`: id, profile_id (FK), intervention_id (FK), mood_checkin_id (FK, nullable), mood_before, mood_after (nullable), started_at, completed_at (nullable)
- [ ] `helpline.py` — `Helpline`: id, region, org_name, phone_number, description (nullable)
- [ ] `success_story.py` — `SuccessStory`: id, name, headline, story, image_url (nullable)
- [ ] `quote.py` — `Quote`: id, text, author (nullable)
- [ ] `chat_message.py` — `ChatMessage`: id, profile_id (FK), role, content, created_at
- [ ] Remove `app/models/todo.py`, `app/schemas/todo.py`, `app/routers/todos.py`, and the `todos` import/include in `app/main.py` (placeholder starter entity, not part of this product)

### Schemas (`app/schemas/`, one file per entity, mirror naming pattern from old `todo.py`: `XBase`, `XCreate`, `XUpdate`, `X` with `from_attributes = True`)
- [ ] `profile.py` — `ProfileCreate`, `ProfileUpdate`, `Profile`
- [ ] `mood_checkin.py` — `MoodCheckInCreate` (profile_id, mood_score, note), `MoodCheckIn` (includes stress_triggers, ai_summary). Add a response wrapper schema `CheckInResponse` = `{ checkin: MoodCheckIn, suggested_interventions: List[Intervention] }` returned by `POST /checkins/`
- [ ] `intervention.py` — `Intervention` (read-only, no Create/Update needed — seeded data)
- [ ] `intervention_log.py` — `InterventionLogCreate` (profile_id, intervention_id, mood_checkin_id?, mood_before), `InterventionLogRecheck` (mood_after), `InterventionLog`
- [ ] `helpline.py` — `Helpline` (read-only)
- [ ] `success_story.py` — `SuccessStory` (read-only)
- [ ] `quote.py` — `Quote` (read-only)
- [ ] `chat_message.py` — `ChatMessageCreate` (profile_id, content), `ChatMessage`. Response wrapper `ChatResponse` = `{ user_message: ChatMessage, assistant_message: ChatMessage }`
- [ ] `resilience.py` — `ResilienceScore` = `{ score: int, trend: List[{date: str, score: int}] }`

### Routers (`app/routers/`, register each in `app/main.py` via `app.include_router(..., prefix=settings.API_V1_STR)`)
- [ ] `profiles.py` — `POST /profiles/`, `GET /profiles/{profile_id}`, `PUT /profiles/{profile_id}`
- [ ] `checkins.py` — `POST /checkins/` (calls `ai.py` to populate stress_triggers + ai_summary, then queries `intervention_logs` history for this profile to rank `interventions` by category-effectiveness and returns top 3), `GET /checkins/?profile_id=`
- [ ] `interventions.py` — `GET /interventions/`
- [ ] `intervention_logs.py` — `POST /intervention-logs/`, `PUT /intervention-logs/{id}/recheck`, `GET /intervention-logs/?profile_id=`
- [ ] `resilience.py` — `GET /resilience/{profile_id}` — compute score from last-14-days average mood + check-in streak bonus + average intervention effectiveness bonus, clamped 0–100; also return a per-day trend array for the growth chart
- [ ] `helplines.py` — `GET /helplines/?region=` — returns rows where `region == region` OR `region == "National"`
- [ ] `success_stories.py` — `GET /success-stories/`
- [ ] `quotes.py` — `GET /quotes/`
- [ ] `chat.py` — `POST /chat/` (loads recent `chat_messages` for profile as context, calls `ai.py`, persists both messages), `GET /chat/?profile_id=`

### AI Service
- [ ] Create `app/services/ai.py` with `ask_gemini(prompt: str, system_instruction: str) -> str`, reading `GEMINI_API_KEY` from `.env` via `app/config.py` (add `GEMINI_API_KEY: str = ""` to `Settings`). Use the `google-generativeai` SDK (or `google-genai`, whichever is already pinned in `backend/requirements.txt` — add it if missing).
- [ ] In `checkins.py`, system instruction asks Gemini to return concise JSON: `{"stress_triggers": ["..."], "summary": "one empathetic sentence"}` — parse defensively (fallback to empty triggers + generic summary if parsing fails, so a malformed AI response never 500s the endpoint).
- [ ] In `chat.py`, system instruction: calm, empathetic, always-available companion. Tone example to encode: "How can I help you today? Don't worry, this will pass. Talk to people around you — it can help." Instruct the model to gently point to the Emergency/helpline flow if the message contains crisis or self-harm language, rather than attempting to handle it alone.

### Seeder (`@app.on_event("startup")` in `app/main.py`, insert only if table is empty)
- [ ] `interventions` — at least 8 templates across all 4 categories (mindfulness, exercise, social, academic_break), e.g. "4-7-8 Breathing" (mindfulness, 4 min), "10-Minute Walk" (exercise, 10 min), "Call a Friend" (social, 10 min), "5-Minute Stretch Break" (academic_break, 5 min), plus 4 more
- [ ] `helplines` — seed real Indian government / national mental health helplines as `region = "National"`: **Tele-MANAS** (14416 / 1-800-891-4416), **KIRAN Mental Health Helpline** (1800-599-0019), **iCall** (9152987821), **Vandrevala Foundation** (1860-2662-345). No state-specific numbers are reliably public — keep all seeded entries as `"National"` so they always show regardless of the student's region
- [ ] `success_stories` — seed 4–6 well-known dropout-to-success stories relevant to Indian students preparing for competitive exams, e.g. Bill Gates (Harvard dropout, Microsoft), Steve Jobs (Reed College dropout, Apple), Dhirubhai Ambani (no formal degree, built Reliance), and 2–3 others — short headline + 2–3 sentence story each
- [ ] `quotes` — seed 10–15 motivational quotes for the banner, e.g. "A piece of paper does not decide your future." / "This exam is one chapter, not your whole story." — mix of attributed and unattributed

---

## Frontend (`frontend/src/`)

### Theme (must happen before any page work — every component below depends on it)
- [ ] Add a **light, calm** `.theme-ocean` palette to `frontend/src/index.css` as the default active theme class on the root container: soft off-white/pale-blue background, teal/blue primary accent, gentle shadows — explicitly light, not the existing dark slate/purple default. Keep the existing dark variables as a fallback theme if a toggle is added later, but ship light-and-calm as default per this product's requirement.
- [ ] Create `frontend/src/hooks/useTheme.ts` toggling `data-theme` on `document.documentElement`; add `.theme-transition` to `body` in `index.css`.

### Services (`frontend/src/services/`)
- [ ] Replace `api.ts` Todo interfaces/methods with this product's types and calls: `Profile`, `MoodCheckIn`, `Intervention`, `InterventionLog`, `Helpline`, `SuccessStory`, `Quote`, `ChatMessage`, `ResilienceScore` — one fetch wrapper method per endpoint in `architecture.md` section 2 (`createProfile`, `getProfile`, `updateProfile`, `createCheckIn`, `getCheckIns`, `getInterventions`, `createInterventionLog`, `recheckInterventionLog`, `getInterventionLogs`, `getResilienceScore`, `getHelplines`, `getSuccessStories`, `getQuotes`, `sendChatMessage`, `getChatHistory`)
- [ ] Create `frontend/src/services/profileStorage.ts` — tiny helper wrapping `localStorage` get/set/clear of `profile_id`, used by routing to decide onboarding vs. dashboard

### Components — reuse from `frontend/src/components/`
- [ ] `StatCard` for resilience score + streak count on the dashboard
- [ ] `Modal` for the Emergency popup and the post-intervention mood re-check prompt
- [ ] `LoadingSpinner` / `Skeleton` while check-in AI analysis or chat replies are pending
- [ ] `EmptyState` for "no check-ins yet" / "no intervention history yet"

### Components — new, in `frontend/src/components/`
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
- [ ] `OnboardingPage` — shown when no `profile_id` in `localStorage`. Form: display name, `AvatarPicker`, age, exam_target (select), region (Indian state select), phone_number (optional), emergency_contact_name + emergency_contact_phone (optional, clearly marked skippable). On submit → `createProfile` → store id → navigate to Dashboard.
- [ ] `DashboardPage` — `QuoteBanner` at top, `StatCard`s for resilience score + streak, `ResilienceTrendChart`, "How are you feeling today?" CTA into the check-in flow, success-stories carousel section, `EmergencyButton` always rendered (e.g. in the page shell/layout, not per-page).
- [ ] `CheckInFlow` (page or modal sequence) — journal text area + `MoodSlider` → submit → show `ai_summary` + ranked `InterventionCard` list from the response → user picks one → `InterventionLog` created → timer/instructions shown for `duration_minutes` → on finish, `Modal` with `MoodSlider` re-check → `recheckInterventionLog` → resilience score refetched.
- [ ] `SuccessStoriesPage` (or in-dashboard section, builder's call) — full list view using `SuccessStoryCard`.
- [ ] Wire root layout/router (`App.tsx`) so `EmergencyButton` + `ChatWidget` are present on every authenticated-by-profile page, and the app redirects to `OnboardingPage` whenever `profileStorage` has no id.

### Seed-data dependency
- [ ] Frontend assumes backend seeder has already populated `interventions`, `helplines`, `success_stories`, `quotes` — no frontend-side fallback/mock data needed once backend seeding (above) is in place.

---

## Deployment

Target infra is already provisioned (a VM running Postgres + Caddy reverse proxy + Node/Python). Full deploy steps, IP/domain, GCP project ID, and secret names live only in `server/DEPLOY.md` (gitignored, local-only — **never** commit or reference those specifics in tracked files). This section covers only what the app code itself needs to be deploy-ready:

- [ ] Add `psycopg2-binary` to `backend/requirements.txt` — production target is PostgreSQL, not SQLite. No other backend code changes needed: `app/database.py` already branches `connect_args` only for `sqlite://` URLs, so swapping `DATABASE_URL` to a Postgres connection string via env var is sufficient.
- [ ] Confirm `app/config.py`'s `Settings` reads `DATABASE_URL` and `GEMINI_API_KEY` purely from environment (via `.env` locally, via injected env vars in production) — never hardcode either.
- [ ] Frontend: `npm run build` output (`frontend/dist`) is what gets deployed as the static bundle — confirm no `import.meta.env.VITE_API_URL` hardcoding that would break when served from the production domain (should default to a same-origin relative `/api/v1` path, or be set via a build-time env var).
- [ ] Leave actual VM deploy/SSH/systemd steps to `server/DEPLOY.md` — do not duplicate infra secrets into this file or any committed doc.
