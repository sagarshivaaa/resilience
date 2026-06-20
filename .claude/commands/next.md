---
description: Autopilot — inspects workspace state and runs whichever workflow step is next
model: haiku
---

Check which of these exist (Glob, don't read full contents) and run the **first** missing one, in this order:

1. `documentation/idea/brainstorming.md` missing → run `/get-ideas` (ask the user for a problem statement first if none was given)
2. `documentation/technical_architecture/implementation_plan.md` missing → run `/build-implementation`
3. Real (non-placeholder) code missing in `backend/app/models/` or `frontend/src/` beyond the starter `todos` example → run `/build-project`
4. `documentation/images/uat_results/` empty or missing → run `/start-testing`
5. `documentation/prd/PRD.md` missing → run `/build-prd`
6. No product name locked in (check `frontend/package.json`'s `name` is still the placeholder) → run `/get-names` and wait for the user to `/select-name`
7. `documentation/images/logo.svg` missing → run `/get-logos` and wait for the user to `/select-logo`
8. `documentation/pitch_presentation/PITCH_DECK.md` missing → run `/build-pitch-deck`
9. `documentation/demo_script.md` missing → run `/generate-demo`
10. All present → output a summary: links to every generated doc, the two dev server URLs if running, and confirm nothing in the JUDGING_CRITERIA.md checklist is outstanding.
