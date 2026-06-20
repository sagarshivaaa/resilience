---
description: Build the pitch deck markdown and compile it to HTML + PPTX
model: opus
---

Using the locked-in name, logo, `documentation/prd/PRD.md`, and `documentation/technical_architecture/implementation_plan.md`, write `documentation/pitch_presentation/PITCH_DECK.md` as slide-by-slide markdown (slides separated by `---`), structured per [JUDGING_CRITERIA.md](../../JUDGING_CRITERIA.md)'s Presentation section: Problem → Solution → Demo callout → Tech stack → Market → Roadmap → Ask. Keep each slide low-text/high-impact — this gets read aloud, not read silently.

Then compile both formats:
```
python scripts/compile_docs.py pitch documentation/pitch_presentation/PITCH_DECK.md documentation/pitch_presentation/pitch.html
python scripts/generate_pptx.py documentation/pitch_presentation/PITCH_DECK.md documentation/pitch_presentation/pitch.pptx
```

Confirm both outputs exist and report their paths: `pitch.html` (browser presentation) and `pitch.pptx` (16:9 dark theme PowerPoint).
