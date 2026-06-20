---
description: Lock in the chosen product name across the codebase
argument-hint: <name>
model: haiku
---

Set the product name to: $ARGUMENTS

Update it in all of these (use Edit, not Write — change only the name field/string in each):
- `backend/app/config.py` — `PROJECT_NAME` (or equivalent settings field)
- `frontend/package.json` — `name` field
- `frontend/index.html` — `<title>`
- `README.md` — top-level heading

Grep for any other obvious hardcoded occurrences of the old placeholder name first, and report which files you changed.
