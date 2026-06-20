# PromptWars Judging Criteria — Score Maximization Guide

> **Your complete playbook for winning the hackathon.** Use this document to align your team on what judges care about most and how to maximize every point.

---

## 1. Scoring Overview

| Dimension | Weight | What It Measures |
|---|---|---|
| 🚀 **Innovation** | 25% | Originality, creative problem-solving, unique AI application |
| ⚙️ **Technical Execution** | 25% | Code quality, architecture, reliability, completeness |
| 🎥 **Demo Quality** | 20% | Live demo polish, storytelling, "wow" moments |
| 📈 **Market Potential** | 15% | Problem size, target audience, business viability |
| 🎤 **Presentation** | 15% | Clarity, confidence, Q&A handling, slide quality |

**Total: 100 points across 5 dimensions.**

---

## 2. Dimension Breakdowns

### 🚀 Innovation (25 pts)

#### What Judges Look For
- A novel application of AI that goes beyond the obvious chatbot wrapper
- Creative combination of existing technologies to solve a real problem
- "Aha!" moments — ideas that make judges think *"why hasn't this been built before?"*
- Thoughtful use of Gemini API features (multi-modal, streaming, function calling, system instructions)

#### Common Mistakes That Cost Points
- Building yet another generic chatbot or Q&A interface
- Not clearly articulating *what is new* about your approach
- Copying a tutorial project without meaningful extension
- Using AI as a gimmick rather than a core, value-driving component

#### Tactics to Score Maximum Points
- **Lead with the "why now"**: Explain what recent AI capability unlocks your idea
- **Show an unexpected use case**: Surprise judges with a non-obvious vertical
- **Stack features**: Combine Gemini with other APIs (maps, payments, real-time data) to amplify uniqueness
- **Name your novel technique**: Give your approach a memorable name judges can reference in scoring discussions

---

### ⚙️ Technical Execution (25 pts)

#### What Judges Look For
- A working end-to-end product (not a mockup)
- Clean, maintainable code structure
- Proper error handling and edge case management
- Secure implementation (auth, secrets management, input validation)
- Scalable architecture choices

#### Common Mistakes That Cost Points
- Hardcoded secrets or API keys visible in code
- Demo that crashes or requires multiple retries
- No authentication or data validation
- Monolithic spaghetti code with no separation of concerns
- Missing or broken API endpoints

#### Tactics to Score Maximum Points
- **Use this starter kit's structure**: FastAPI routers, SQLAlchemy models, JWT auth are already production-ready
- **Show your `.env` setup**: Demonstrates security awareness (use `backend/.env` + `python-dotenv`)
- **Add at least one test**: Even a single working `pytest` test signals engineering maturity
- **Handle the unhappy path**: Show an error state in your demo — judges notice graceful degradation
- **Deploy it**: A live URL (even on Railway/Render free tier) scores significantly higher than localhost-only

---

### 🎥 Demo Quality (20 pts)

#### What Judges Look For
- A smooth, rehearsed walkthrough of the core user journey
- Visual polish — not just functional but *beautiful*
- Real data, real responses (not lorem ipsum or placeholder text)
- A clear "before vs. after" narrative showing the problem and your solution
- A memorable moment that makes your project stick in judges' minds

#### Common Mistakes That Cost Points
- Spending more than 30 seconds on slides before showing the actual product
- Demoing on a slow laptop with no mock data pre-loaded
- Getting lost in features instead of telling a story
- Letting technical glitches eat into your demo time without a backup plan
- Forgetting to show the AI output prominently

#### Tactics to Score Maximum Points
- **Pre-seed your database**: Register a test user and create sample data *before* the demo starts
- **Use a fast network or mobile hotspot**: Gemini API calls must be snappy live
- **Script your opening line**: "Imagine you are a [persona] trying to [problem]..." hooks judges immediately
- **Fullscreen your browser**: No taskbar, no notifications, no distractions
- **Record a 60-second backup video**: If live demo fails, cut to the video without hesitation

---

### 📈 Market Potential (15 pts)

#### What Judges Look For
- A clearly defined target user persona
- Evidence that the problem is painful enough to pay for
- Realistic go-to-market path
- Awareness of competitive landscape
- Revenue model (even if nascent)

#### Common Mistakes That Cost Points
- "Our market is everyone" — no focus = no credibility
- Ignoring existing competitors or claiming there are none
- No monetization idea whatsoever
- Overly optimistic TAM calculations with no bottom-up reasoning
- Building a solution in search of a problem

#### Tactics to Score Maximum Points
- **Name a specific persona**: "Mid-sized law firms with 10-50 attorneys" beats "businesses"
- **Quote a real stat**: Cite a market size, survey result, or news article
- **Show one paying customer signal**: A waitlist signup, a user interview quote, or an LOI lifts credibility enormously
- **Map a simple revenue model**: Per-seat SaaS, usage-based API fees, or marketplace take-rate — pick one and defend it
- **Identify your beachhead**: One vertical, one geography, one use case to win first

---

### 🎤 Presentation (15 pts)

#### What Judges Look For
- Clear, confident delivery at an appropriate pace
- Well-structured narrative (problem → solution → demo → traction → ask)
- Slide design that enhances rather than distracts
- Precise, honest answers to judge questions
- The team's passion and domain credibility

#### Common Mistakes That Cost Points
- Reading slides verbatim
- Exceeding the time limit (judges *will* penalize this)
- Vague or defensive answers to judge questions
- Slides crammed with text or inconsistent design
- Only one team member speaking (shows uneven contribution)

#### Tactics to Score Maximum Points
- **Time your run-through 3x**: Know exactly where you will be at the 2-min, 4-min, and 5-min marks
- **Prepare for the top 5 judge questions** (see Demo Day Tips below)
- **Use large fonts and high-contrast visuals**: Assume judges are sitting 10 feet away
- **End with energy**: Your closing line should be memorable — not just "thanks for listening"
- **Let every team member speak**: Divide the narrative so each person owns a section

---

## 3. How This Starter Kit Helps You Win

| Kit Feature | Judging Dimension | Why It Matters |
|---|---|---|
| **FastAPI + auto-generated `/docs`** | Technical Execution | Instant proof your API works — judges can test endpoints live |
| **JWT Auth (`/auth/register`, `/auth/login`, `/auth/me`)** | Technical Execution | Security-conscious implementation = credibility with technical judges |
| **SQLAlchemy ORM + SQLite** | Technical Execution | Persistent data survives server restarts during demo |
| **`ai.py` Gemini service** | Innovation | Drop-in AI integration lets you focus on your unique prompt engineering |
| **`GEMINI_API_KEY` via `.env`** | Technical Execution | No hardcoded secrets = professional security hygiene |
| **Vite + React frontend scaffold** | Demo Quality | Fast HMR means polished UI changes up to the last minute |
| **CORS pre-configured** | Technical Execution | Frontend talks to backend without friction — no debugging during demo |
| **Modular router structure** | Technical Execution | Judges reading your code see clean separation of concerns |
| **`requirements.txt` with pinned deps** | Technical Execution | Reproducible builds signal engineering maturity |
| **This JUDGING_CRITERIA.md** | Presentation | Team alignment on what to optimize — meta advantage over other teams |

---

## 4. Pre-Demo Day Checklist

- [ ] **1.** Set `GEMINI_API_KEY` in `backend/.env` to your real API key (not the placeholder)
- [ ] **2.** Set a strong `SECRET_KEY` in `backend/.env` (not the default hackathon value)
- [ ] **3.** Run `uvicorn app.main:app --reload` and confirm `/docs` loads without errors
- [ ] **4.** Register a test user via `/auth/register` and confirm login works end-to-end
- [ ] **5.** Pre-seed your database with realistic sample data (write a `seed.py` script)
- [ ] **6.** Test your Gemini prompt at least 5 times — verify output quality and latency
- [ ] **7.** Build and test the frontend production build (`npm run build`)
- [ ] **8.** Verify the app works on the demo machine's browser (not just your dev machine)
- [ ] **9.** Prepare a mobile hotspot as backup internet connection
- [ ] **10.** Record a 60-second screen capture of the happy path demo as insurance
- [ ] **11.** Rehearse the full demo end-to-end at least 3 times with a timer running
- [ ] **12.** Prepare written answers to the top 5 anticipated judge questions
- [ ] **13.** Confirm all team members know their section and have practiced their lines
- [ ] **14.** Check that slides are on a shared drive accessible from multiple devices
- [ ] **15.** Get 8 hours of sleep the night before — judgment (yours and the judges') improves dramatically

---

## 5. Demo Day Tips

**1. Open with the problem, not the product.**
Start with a 20-second story of a real person experiencing the pain you are solving. Judges lean in when they feel the problem before they see the solution.

**2. Make the AI response the visual centerpiece.**
When Gemini returns output, make it large and unmissable on screen. Narrate what is impressive about it: *"Notice it automatically restructured the contract clause — that would take a lawyer 30 minutes."*

**3. Handle judge questions with the "Yes, and..." technique.**
Never say "we didn't have time for that." Instead: *"Great point — our current MVP does X, and our roadmap for month 2 addresses exactly that with Y."* Acknowledge the gap, pivot to the vision.

**4. Use the time limit as a competitive weapon.**
If the limit is 5 minutes, finish in 4:45. Judges have been sitting through over-time pitches all day. Coming in under time is memorable and signals discipline.

**5. Assign a "technical guardian" role.**
One team member should be dedicated to monitoring the app during the demo — watching for API errors, slow responses, or auth issues — ready to switch to the backup video or gracefully ad-lib if something breaks.
