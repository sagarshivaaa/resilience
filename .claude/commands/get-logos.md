---
description: Generate 3 SVG logo concepts matching the product name and brand style
argument-hint: <style description>
model: opus
---

Style direction: $ARGUMENTS

There's no image-generation tool available here, so build the logos directly as hand-crafted SVG — this is actually an advantage: they're infinitely scalable, themeable, and need no external API or asset pipeline during the demo.

Design 3 distinct logo concepts for the locked-in product name (check `frontend/package.json`'s `name` field, or ask if no name is locked yet), each as a clean, self-contained SVG (viewBox, no external fonts/images, using colors that match one of the theme palettes in `frontend/src/index.css`):

- `documentation/images/logo_option_1.svg`
- `documentation/images/logo_option_2.svg`
- `documentation/images/logo_option_3.svg`

Vary concept (wordmark vs. icon+wordmark vs. abstract mark), not just color. Describe each option in one line after writing the files. Tell the user to lock one in with `/select-logo <option number>`.
