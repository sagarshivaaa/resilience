# Resilience — Product Requirements Document

**Tagline:** _Grow stronger with every insight._

Resilience is an adaptive wellness companion for Indian students preparing for high-stakes competitive exams (NEET, JEE, CUET, CAT, GATE, UPSC). It closes the loop between *how a student feels*, *what they do about it*, and *what actually works for them* — learning each student's personal playbook of stress interventions over time.

This document describes the **product as actually implemented** in the codebase, cross-checked against the SQLAlchemy models, Pydantic schemas, and FastAPI routers — not the aspirational plan.

---

## 1. Problem Statement

Students in competitive-exam prep face sustained, high-intensity stress: burnout, self-doubt, sleep loss, and social comparison. Generic mood trackers log a number and stop there. They don't interpret *why* a student feels the way they do, don't suggest anything actionable, and never learn which coping strategies help *this specific person*.

The result: students either get no support, or get one-size-fits-all advice that ignores what has actually worked for them before.

## 2. Target User

**Primary persona:** A 17–22 year old Indian student in an intensive exam-prep cycle.
- Under recurring, predictable stress spikes (mock results, syllabus pressure, family expectations).
- Has a smartphone/laptop and a few spare minutes between study blocks.
- Needs low-friction emotional support and a sense of measurable progress, plus an always-available safety net in a crisis.

## 3. Shipped Feature List

Only features that are actually wired end-to-end (model → schema → route → UI) are listed.

- **Secure account + onboarding** — username/password sign-up with profile (display name, avatar, age, exam target, region, optional phone + emergency contact). JWT issued as an httpOnly cookie.
- **AI mood check-in loop** — student logs a 1–10 mood score plus an optional free-text journal note. Claude extracts stress-trigger tags and writes a one-line empathetic reflection.
- **Personalized intervention ranking** — after each check-in, interventions are ranked by *this student's* historical effectiveness per category (computed from past mood deltas), not a generic list.
- **Guided intervention + re-check** — student starts a suggested exercise (timed), then records how they feel afterward; the mood delta feeds back into future ranking.
- **Resilience score + trend** — a computed 0–100 score with a 14-day trend line and a check-in streak, derived live from check-ins and intervention outcomes.
- **Soothing companion chatbot** — a calm, always-available Claude chat persona with conversation memory that gently surfaces the Emergency flow on crisis language.
- **Emergency support** — always-visible Emergency button surfacing region-aware mental-health helplines plus the student's own emergency contact.
- **Motivation surfaces** — rotating quote banner and a "dropout success stories" wall to reframe exam pressure.
- **Demo seed data** — a fully populated `judge` account so the dashboard is never empty in a demo.

## 4. Database Schema (as implemented)

SQLAlchemy models, SQLite in local/dev (`DATABASE_URL` is configurable to PostgreSQL). Every model is registered in `app/models/__init__.py` so `Base.metadata.create_all` picks it up.

### `profiles`
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| username | String, unique, not null | login identity |
| password_hash | String, not null | bcrypt via passlib — never returned |
| display_name | String, not null | |
| avatar | String, not null | key into frontend avatar set |
| age | Integer, nullable | |
| exam_target | String, not null | NEET / JEE / CUET / CAT / GATE / UPSC / Other |
| region | String, not null | drives helpline lookup |
| phone_number | String, nullable | |
| emergency_contact_name | String, nullable | |
| emergency_contact_phone | String, nullable | |
| created_at | DateTime | default now |

### `mood_checkins`
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| profile_id | Integer, FK → profiles.id | indexed |
| mood_score | Integer, not null | 1–10 |
| note | Text, nullable | journal entry |
| stress_triggers | Text, nullable | JSON-encoded list of AI tags |
| ai_summary | Text, nullable | one-line AI reflection |
| created_at | DateTime | default now |

### `interventions` (seeded, read-only via API)
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| name | String, not null | |
| category | String, not null | mindfulness / exercise / social / academic_break / games |
| description | Text, not null | |
| duration_minutes | Integer, not null | 0 for games (no timer) |
| instructions | Text, not null | for games, holds the URL |
| link | String, nullable | optional external link |

### `intervention_logs`
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| profile_id | Integer, FK → profiles.id | indexed |
| intervention_id | Integer, FK → interventions.id | |
| mood_checkin_id | Integer, FK → mood_checkins.id, nullable | triggering check-in |
| mood_before | Integer, not null | |
| mood_after | Integer, nullable | filled by re-check |
| started_at | DateTime | default now |
| completed_at | DateTime, nullable | |

Effectiveness (`mood_after − mood_before`) is computed in Python at read time — no stored column.

### `helplines`, `success_stories`, `quotes` (seeded, read-only)
- **helplines**: id, region, org_name, phone_number, description?
- **success_stories**: id, name, headline, story, image_url?
- **quotes**: id, text, author?

### `chat_messages`
| Field | Type | Notes |
|---|---|---|
| id | Integer, PK | |
| profile_id | Integer, FK → profiles.id | indexed |
| role | String, not null | "user" / "assistant" |
| content | Text, not null | |
| created_at | DateTime | default now |

## 5. API Endpoint Reference

All routes are under `/api/v1`. Endpoints marked 🔒 require a valid `access_token` cookie and resolve identity via `get_current_user` — none accept a client-supplied profile id.

| Method | Path | Request | Response |
|---|---|---|---|
| POST | `/auth/signup` | username, password, display_name, avatar, exam_target, region, + optional fields | Profile (no password_hash); sets cookie |
| POST | `/auth/login` | username, password | Profile; sets cookie. Generic 401 on failure |
| POST | `/auth/logout` | — | clears cookie |
| GET 🔒 | `/auth/me` | — | current Profile |
| PUT 🔒 | `/profiles/me` | partial ProfileUpdate | updated Profile |
| POST 🔒 | `/checkins/` | mood_score, note? | `{ checkin, suggested_interventions[] }` |
| GET 🔒 | `/checkins/` | — | MoodCheckIn[] (chronological) |
| GET | `/interventions/` | — | Intervention[] |
| POST 🔒 | `/intervention-logs/` | intervention_id, mood_checkin_id?, mood_before | InterventionLog |
| PUT 🔒 | `/intervention-logs/{id}/recheck` | mood_after | InterventionLog (404 if not owner) |
| GET 🔒 | `/intervention-logs/` | — | InterventionLog[] |
| GET 🔒 | `/resilience/me` | — | `{ score, streak, trend[] }` |
| GET | `/helplines/?region=` | region query | Helpline[] (region + National) |
| GET | `/success-stories/` | — | SuccessStory[] |
| GET | `/quotes/` | — | Quote[] |
| POST 🔒 | `/chat/` | content | `{ user_message, assistant_message }` |
| GET 🔒 | `/chat/` | — | ChatMessage[] |

## 6. Security Model

- **Passwords** hashed with passlib/bcrypt — plaintext never stored or returned (`Profile` schema deliberately omits `password_hash`).
- **JWT** (HS256, 24h) delivered as an **httpOnly, SameSite=Lax cookie**, so client JS / XSS cannot read it. `Secure` flag toggled by `COOKIE_SECURE` for prod HTTPS.
- **Identity from token, not client** — every protected route derives the profile from the cookie; the recheck endpoint returns 404 (not 403) for another user's log, avoiding IDOR + existence leaks.
- **Generic login failures** to prevent username enumeration.
- **Rate limiting** on `/auth/login` (10/min/IP via slowapi).
- **Secrets in `.env`** — `ANTHROPIC_API_KEY` / `JWT_SECRET` are never hardcoded.

## 7. AI Integration

All model calls route through a single service, `app/services/ai.py` (`ask_gemini(prompt, system_instruction)`, backed by Claude `claude-sonnet-4-6`). The call is guarded — on any failure it returns an empty string so callers degrade gracefully. Two call sites:
1. **Check-in analysis** — extracts `stress_triggers` + an empathetic `summary` as strict JSON (defensively parsed; never raises).
2. **Companion chat** — a calm persona with recent-message context that never diagnoses and surfaces the Emergency flow on crisis language.

## 8. Testing

- **28 pytest tests** (`backend/app/tests/`) cover auth, profile updates, check-ins, intervention log create/recheck/ownership, resilience scoring, chat, and seeded reference data — run against an isolated in-memory SQLite DB with the AI calls stubbed.
- **Playwright UAT script** walks the signup → check-in → intervention → re-check journey plus a login error state, capturing screenshots.

## 9. Known Limitations

- **AI dependence for tags/summary** — with no API key set, check-ins still save but fall back to an empty trigger list and a generic summary.
- **Intervention ranking is cold-start neutral** — until a student completes a few interventions, ranking has no personal signal and returns the default order.
- **Region helplines are National-only in seed data** — region-specific lines fall back to National entries until more rows are seeded.
- **No password reset / email flow** — accounts are recoverable only via known credentials.
- **Single-process SQLite by default** — fine for demo/dev; production would point `DATABASE_URL` at PostgreSQL.
- **Frontend dev server needs a backend proxy** — `/api/v1` calls assume a proxy or `VITE_API_URL`; this is not yet committed.
</content>
