---
description: Compile the official PRD from the verified working code, in markdown, HTML, and docx
model: sonnet
---

Generate `documentation/prd/PRD.md` documenting the **actual implemented** product, not the aspirational plan — cross-check against the real DB models in `backend/app/models/`, schemas in `backend/app/schemas/`, and routers in `backend/app/routers/` rather than just copying `architecture.md`.

Cover: problem statement, target user, feature list (only shipped features), DB schema (tables + fields, as implemented), API endpoint reference (method, path, request/response shape), and a short "known limitations" section (honesty here reads as engineering maturity to judges).

Then compile it:
```
python scripts/compile_docs.py prd documentation/prd/PRD.md documentation/prd/prd.html documentation/prd/PRD.docx
```

Confirm both output files were created and report their paths.
