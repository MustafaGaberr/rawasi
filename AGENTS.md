# Working in this repository

## Design and colour

Every UI change follows [`design/system.md`](design/system.md). Read it before touching a
colour, a surface, a border or a transition.

External references: [`design/references.md`](design/references.md) lists the design
guidance this project adopted, pinned to one commit, with a practical summary. It is reading
material. Do not install it, run its scripts or paste its instructions into this file.

Non-negotiables:

1. **Tokens only.** Colour values live in the token block at the top of
   `src/app/globals.css`. A component, page or CSS rule never declares a hex, `rgb()`,
   `hsl()` or a named CSS colour. Use the semantic tokens (`--color-*`).
2. **Distribution.** Navy for headings, chrome and the primary action fill. Teal only for
   links, labels, icons, states and small accents. Cream for the page, white for cards.
   Amber for data only.
3. **Contrast.** Body text at least 4.5:1 against the surface it actually renders on, large
   text and control boundaries at least 3:1. Measure the rendered pair, do not estimate.
4. **Focus.** Every interactive element shows a visible focus ring
   (`--color-focus` on light, `--color-focus-on-dark` on navy).
5. **Motion.** Use `--duration` and `--ease`. Name the properties you transition. Respect
   `prefers-reduced-motion`.
6. **Missing role.** If no token fits, add one to `design/system.md` and to the token block
   in the same change. Do not borrow a token because its value looks right today.

## Content and language

- Arabic UI, RTL first. Use logical properties (`margin-inline-start`, `inset-inline-end`).
- IBM Plex Sans Arabic is the only typeface. Load weights, never synthesize them.
- Phone numbers render without the country code; the `tel:` link carries the full number.

## Verification

Before opening a pull request:

- `npx next build` passes.
- Check the changed pages at 1440, 1024 and 390 with no horizontal scroll.
- Look at the rendered result, not only the diff.
