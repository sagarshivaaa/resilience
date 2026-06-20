---
description: Lock in the chosen logo option
argument-hint: <option number>
model: haiku
---

Chosen option: $ARGUMENTS

Copy `documentation/images/logo_option_$ARGUMENTS.svg` to:
- `frontend/src/assets/logo.svg`
- `documentation/images/logo.svg`

If a component already renders a hardcoded icon in place of a logo (check `frontend/src/components/Icons.tsx` and `App.tsx`), wire it to import `logo.svg` instead. Report which files changed.
