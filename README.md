# Resilience

A high-performance, beautiful vibe-coding starter template for React 19 (TypeScript, Vite) and Python FastAPI (SQLAlchemy, SQLite).

Key feature : 
Chat support - Anthropic,
Emergency contact for govt helplines,

Security key features:
JWT
Google Cloud Secret Manage
HTTPS connection

This kit is fully optimized for **Antigravity** (your AI coding agent) with workspace-level instructions that enable Claude-style commands to plan, build, design, name, and pitch your hackathon projects instantly.

---

## ⚡ Custom Commands (Prompt directly in AI chat)

You can run these commands directly inside the chat window when this folder is set as your active workspace:

| Command | Action | Description |
| :--- | :--- | :--- |
| `/get ideas <statement>` | **Idea Brainstorming** | Generates 3 distinct product concepts, target audience, core features, and visual style ideas. |
| `/getnames <statement/idea>` | **Name Generation** | Generates 10 creative, modern names with taglines and domain availability suggestions. |
| `/get prd <chosen idea>` | **PRD Authoring** | Generates a complete Product Requirements Document (`PRD.md`) with schemas and APIs. |
| `/get logo <name & style>` | **Logo Generation** | Runs AI image generation to output a professional app logo saved to `frontend/src/assets/logo.png`. |
| `/get started` | **Parallel Build** | Spins up 3 concurrent subagents: Frontend Builder, Backend & Database Builder, and QA/Integration Tester to implement the app concurrently. |
| `/get pitch <details>` | **Deck & Marketing** | Builds a full pitch deck (`PITCH_DECK.md`) with slides covering Problem, Solution, Tech Stack, and Roadmap. |


---

## 📁 Project Structure

```text
antigravity-starter-kit/
├── .agents/
│   └── AGENTS.md            # Workspace rules that enable slash commands & coding standards
├── backend/
│   ├── app/
│   │   ├── models/          # SQLAlchemy database models
│   │   ├── schemas/         # Pydantic schemas (request/response validation)
│   │   ├── routers/         # API endpoints (e.g., todos.py)
│   │   ├── config.py        # Environment variables & setting loaders
│   │   ├── database.py      # SQLite connection & DB session manager
│   │   └── main.py          # FastAPI application entrypoint (CORS & routes)
│   ├── .env                 # Backend environment variables
│   ├── requirements.txt     # Python libraries
│   └── sql_app.db           # SQLite local database (generated on startup)
├── frontend/
│   ├── src/
│   │   ├── assets/          # Logo and creative image assets
│   │   ├── components/      # UI components (e.g. Icons.tsx)
│   │   ├── services/        # API client fetch wrappers (e.g. api.ts)
│   │   ├── App.tsx          # Main premium dashboard & DB tester
│   │   ├── index.css        # Premium dark mode & CSS custom variable utility system
│   │   └── main.tsx         # React root mounting
│   ├── package.json
│   └── vite.config.ts
├── setup.bat                # Setup script (Installs python venv and npm modules)
├── start.bat                # Dev script (Concurrently starts backend and frontend)
└── README.md
```

---

## 🚀 How to Get Started

### 1. Project Initialization & Dependencies
Double-click `setup.bat` or run it from your terminal. This will automatically:
- Create a Python Virtual Environment (`venv`).
- Upgrade pip and install all python dependencies.
- Install all React frontend packages via npm.

```bash
.\setup.bat
```

### 2. Start the Development Servers
Double-click `start.bat` or run it from your terminal. This will concurrently run:
- **FastAPI backend** on [http://localhost:8000](http://localhost:8000) (Swagger Docs at [/docs](http://localhost:8000/docs))
- **React frontend** on [http://localhost:5173](http://localhost:5173)

```bash
.\start.bat
```

---

## 🎨 Creative Theme & HSL Styling System

Tailor the visuals instantly by modifying values in `frontend/src/index.css`:
- **Deep Dark Theme**: Defined with CSS HSL variables (`--bg-primary`, `--bg-secondary`, `--bg-tertiary`) using modern rich slate values.
- **Glassmorphism**: Add `.glass-panel` class for instantly frosted, glasslike cards.
- **Accent Gradients**: Use `.text-gradient` or `.btn-primary` to apply beautiful purple/indigo flows.
- **Micro-Animations**: Toggle classes like `animate-float` or `animate-fade-in` to make elements feel responsive.
