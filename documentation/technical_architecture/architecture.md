# Technical Architecture — Resilience (Adaptive Wellness Companion)

Selected concept: personalized intervention loop ("Resilience" from `brainstorming.md`, Concept 3) with JWT-secured username/password sign-up, emergency helpline support, a soothing Gemini-powered chatbot, a motivational quote banner, and a "dropout success stories" wall. Visual theme: **`theme-ocean`**, re-skinned as a **light, calm palette** (soft blue/teal, off-white background) per explicit requirement — not the dark default. Database: **PostgreSQL** for both local dev and production (not SQLite) — see Deployment section.

---

## 0. Authentication & Security Model

JWT-based auth, not just a login screen for show:

- **Password storage**: hashed with `passlib`'s `bcrypt` scheme. Plaintext never touches the DB or logs.
- **Token**: signed JWT (HS256), `sub` claim = `profile.id`, short-lived (24h — long enough for a judging session, short enough to limit blast radius if leaked). Secret read from `JWT_SECRET` env var (already provisioned in GCP Secret Manager as `jwt-secret` per `server/DEPLOY.md`) — never hardcoded.
- **Transport**: the JWT is set as an **httpOnly, SameSite=Lax cookie** (`access_token`), not stored in `localStorage`. This means client-side JS (and any injected/XSS script) cannot read the token — closes the most common token-theft vector. `Secure` flag is on in production (HTTPS via Caddy) and off for local HTTP dev, controlled by a `COOKIE_SECURE` setting.
- **Identity comes from the token, not the client.** Every protected endpoint resolves the acting profile via a `get_current_user` dependency that decodes the cookie's JWT — **no endpoint trusts a client-supplied `profile_id` anymore.** (The earlier draft of this doc had `?profile_id=` query params; that was an IDOR hole — anyone could pass any id and read/write another student's data. This revision removes that pattern entirely.)
- **Login response is generic on failure** — "invalid username or password" regardless of which field was wrong, to avoid username enumeration.
- **Rate limiting** on `/auth/login` (e.g. 10 attempts/minute per IP via `slowapi`) to blunt brute-force guessing.
- **CORS**: `allow_credentials=True` with an explicit origin allowlist (already the case in `app/main.py`) — required for the cookie to be sent cross-origin in local dev (frontend on `:5173`, backend on `:8000`).

## 1. Database Tables

A `Profile` row is the account: created at sign-up with a `username` + hashed `password`. After login/signup, the client holds an httpOnly JWT cookie — there is no client-readable "current profile id" to manage; every authenticated request just relies on the cookie being sent automatically by the browser.

### `profiles`
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| username | String, unique, not null | collected at sign-up; used to log in |
| password_hash | String, not null | hashed with `passlib`/`bcrypt` — never store or return plaintext |
| display_name | String, not null | collected at onboarding |
| avatar | String, not null | key into a fixed frontend avatar set, e.g. `"avatar-3"` |
| age | Integer, nullable | collected at onboarding |
| exam_target | String, not null | `NEET`, `JEE`, `CUET`, `CAT`, `GATE`, `UPSC`, `Other` |
| region | String, not null | Indian state/UT name — drives helpline lookup |
| phone_number | String, nullable | student's own contact number; shown back to them as a quick-dial shortcut, never required to use the app |
| emergency_contact_name | String, nullable | trusted person to reach out to in a crisis (parent, sibling, friend, counselor) |
| emergency_contact_phone | String, nullable | shown prominently inside the Emergency modal alongside the official helplines |
| created_at | DateTime, default now | |

Phone fields stay optional/skippable at sign-up — they exist purely so the Emergency flow can surface a personal contact, not for login or SMS delivery.

### Demo account for judges
The seeder creates one fully-filled-out demo profile so judges can log in immediately without going through sign-up:
- `username: "judge"`, `password: "Judge@2026"` (hashed in DB, plaintext only ever lives in this doc + the frontend's info tooltip)
- Full profile fields populated (display name, avatar, age, exam_target, region, phone, emergency contact) plus a few seeded `mood_checkins` and `intervention_logs` so the dashboard isn't empty on first login.

### `mood_checkins`
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| profile_id | Integer, FK → profiles.id | |
| mood_score | Integer, not null | 1–10 scale |
| note | Text, nullable | open-ended journal entry |
| stress_triggers | Text (JSON string), nullable | AI-extracted trigger tags, e.g. `["exam_anxiety","sleep_deprivation"]` |
| ai_summary | Text, nullable | one-line empathetic AI reflection on the entry |
| created_at | DateTime, default now | |

### `interventions`
Seeded template library — not user-editable via API.
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| name | String, not null | e.g. "10-Minute Walk" |
| category | String, not null | `mindfulness`, `exercise`, `social`, `academic_break` |
| description | Text, not null | |
| duration_minutes | Integer, not null | |
| instructions | Text, not null | step-by-step guidance shown during the exercise |

### `intervention_logs`
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| profile_id | Integer, FK → profiles.id | |
| intervention_id | Integer, FK → interventions.id | |
| mood_checkin_id | Integer, FK → mood_checkins.id, nullable | the check-in that triggered this suggestion, if any |
| mood_before | Integer, not null | snapshot at start |
| mood_after | Integer, nullable | filled in by the post-exercise re-check |
| started_at | DateTime, default now | |
| completed_at | DateTime, nullable | |

Effectiveness (`mood_after - mood_before`) is computed in Python at read time — no stored column, avoids drift.

### `helplines`
Seeded, read-only via API.
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| region | String, not null | Indian state name, or `"National"` for pan-India lines |
| org_name | String, not null | e.g. "Tele-MANAS", "KIRAN Mental Health Helpline" |
| phone_number | String, not null | e.g. `"14416"`, `"1800-599-0019"` |
| description | String, nullable | short note on hours/language support |

### `success_stories`
Seeded, read-only via API.
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| name | String, not null | |
| headline | String, not null | e.g. "Dropped out, built a unicorn" |
| story | Text, not null | 2–4 sentence summary |
| image_url | String, nullable | |

### `quotes`
Seeded, read-only via API.
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| text | String, not null | |
| author | String, nullable | |

### `chat_messages`
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| profile_id | Integer, FK → profiles.id | |
| role | String, not null | `"user"` or `"assistant"` |
| content | Text, not null | |
| created_at | DateTime, default now | |

### Relationships
- `Profile` 1—N `MoodCheckIn`, `InterventionLog`, `ChatMessage`
- `Intervention` 1—N `InterventionLog`
- `MoodCheckIn` 1—N `InterventionLog` (nullable FK)

---

## 2. API Endpoints

All under `API_V1_STR` (`/api/v1`). Endpoints marked **🔒** require a valid `access_token` cookie and resolve the acting profile via `get_current_user` — none of them accept a client-supplied profile id.

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/signup` | Create profile (username, password, display_name, avatar, age, exam_target, region, phone_number?, emergency_contact_name?, emergency_contact_phone?) — hashes password, issues JWT cookie, returns the created profile (no password_hash) |
| POST | `/auth/login` | Verify username + password; on success issues the JWT cookie and returns the profile; on failure, generic 401 "invalid username or password" |
| POST | `/auth/logout` | Clears the `access_token` cookie |
| GET 🔒 | `/auth/me` | Returns the current profile from the cookie — used on app load to decide login vs. dashboard, replacing any client-side "am I logged in" state |
| PUT 🔒 | `/profiles/me` | Edit the current profile's details |
| POST 🔒 | `/checkins/` | Create a mood check-in for the current profile; backend calls Gemini to extract `stress_triggers` + `ai_summary`, then returns the check-in plus a ranked list of suggested interventions |
| GET 🔒 | `/checkins/` | List the current profile's check-in history (for trend charting) |
| GET | `/interventions/` | List all seeded intervention templates (not profile-specific, no auth needed) |
| POST 🔒 | `/intervention-logs/` | Start an intervention (intervention_id, mood_checkin_id?, mood_before) for the current profile |
| PUT 🔒 | `/intervention-logs/{id}/recheck` | Record `mood_after` + `completed_at` after the exercise (ownership of `{id}` checked against the current profile, 404 if it belongs to someone else) |
| GET 🔒 | `/intervention-logs/` | List the current profile's intervention history, used to compute personal effectiveness ranking |
| GET 🔒 | `/resilience/me` | Computed resilience score (0–100) + a time-series of recent scores for the growth chart, for the current profile |
| GET | `/helplines/?region=` | Helplines for the given region + all `"National"` entries (not profile-specific) |
| GET | `/success-stories/` | List seeded success stories |
| GET | `/quotes/` | List seeded quotes for the rotating banner |
| POST 🔒 | `/chat/` | Send a message to the soothing companion chatbot; persists both the user message and the AI reply against the current profile |
| GET 🔒 | `/chat/` | Fetch the current profile's chat history to repopulate the widget on reload |

### Resilience score computation (in router, not a stored table)
`score = clamp(0, 100, base_from_avg_mood(last_14_days) + streak_bonus(checkins) + improvement_bonus(avg effectiveness of intervention_logs))`. Time-series points are derived by computing the same formula over a rolling window per day from existing `mood_checkins` rows — no separate snapshot table needed.

---

## 3. Third-Party / AI Integration

All AI calls go through `backend/app/services/ai.py`, calling `ask_gemini(prompt, system_instruction)`. Two call sites, both reading `GEMINI_API_KEY` from `backend/.env`:

1. **Journal analysis** (`POST /checkins/`) — system instruction directs Gemini to read the journal `note` and return a short structured result: a list of stress-trigger tags (exam anxiety, sleep, comparison, family pressure, etc.) and a one-line empathetic summary. Parsed from the AI response and stored on the `mood_checkins` row. This same trigger category is used to rank `interventions` by the profile's historical effectiveness for that category (computed from `intervention_logs`).

2. **Soothing chatbot** (`POST /chat/`) — system instruction sets a calm, empathetic, always-available companion persona ("How can I help you today? Don't worry, this will pass. Talk to people, you may feel better."). Recent `chat_messages` for the profile are passed as conversation context. The chatbot must never attempt clinical diagnosis; if the message contains crisis/self-harm language, the AI response should gently surface the Emergency button / helpline flow rather than trying to handle it alone (frontend additionally always keeps the Emergency button visible).

No other external APIs. Helplines and success stories are static seeded data — no live web calls.
