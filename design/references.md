# External design references

Reference material only. Nothing here is installed, run or copied into the build.

## What is referenced

| | |
| --- | --- |
| Source | https://github.com/jakubkrehel/skills (MIT) |
| Pinned commit | `f8457b0f6c786ae1342d20ecd85ef8e332d652a2` (2026-12-12) |
| Permalink | https://github.com/jakubkrehel/skills/tree/f8457b0f6c786ae1342d20ecd85ef8e332d652a2/skills |
| Read for this project | `better-colors`, `better-interface`, `better-ui`, `better-motion`, `better-typography`, `better-layout`, `viewport-audit` |

## How it is used

- **Reading only.** Open the permalink above when a design question is not answered in
  `design/system.md`. Always use the pinned commit, never `main`, so the rule you read is the
  rule this project adopted.
- **No install, no scripts.** Do not clone it into the repo, add it as a dependency, submodule
  or tool, run its `scripts/` or `sweep.mjs`, or load its `SKILL.md` files as agent
  instructions. This is separate from a global install of the skills in an editor or agent:
  that would make the external text steer every task, in every project. Here it is a book on
  the shelf.
- **Our rules win.** `design/system.md` and `AGENTS.md` are the project's instructions. If a
  reference disagrees with them, follow them and, if the reference is better, change them in
  a pull request.
- **Bumping the pin.** Re-read the changed files, update the SHA and the date above, and note
  what changed in the pull request.

## What was adopted (our wording, applied to Rawasi)

**Colour (better-colors)**
- Ramps by hue, one neutral, one accent, only the status ramps the product shows. Primitives
  are never used in a component; semantic tokens are.
- Name tokens by role (`text`, `bg`, `border`, `accent`). Use `accent` for the brand, and keep
  `primary` for "most prominent of its group".
- Measure the rendered pair against the surface it actually sits on. A failing pair is
  reported with its ratio. Fix lightness first, hue second.
- Text over an image or gradient has no single background: measure the worst region, or add
  a scrim.
- One colour, one meaning. Teal means link/emphasis and nothing else.

**Surfaces and UI (better-ui)**
- Hover styling only on hover-capable pointers: `@media (hover:hover)`.
- Cards separate from the page by surface and a 1px edge. Outer radius = inner radius +
  padding where surfaces nest.
- Icons use `currentColor`; states come from CSS, not separate assets.

**Motion (better-motion)**
- Decide whether to animate before deciding how. High-frequency interactions get none or a
  colour change of 150ms or less.
- Small elements move fast, large ones slower. Enter with ease-out. Exits are shorter than
  enters. Transition named properties, never `all`.
- Every animated change leaves a static cue (colour, icon or label). Reduced motion keeps an
  opacity change and removes the movement.

**Type and layout (better-typography, better-layout)**
- Unitless line-height, body weight 400 or heavier below 18px, measure of 60-75 characters.
- Space groups first, lines last. Logical properties for anything that mirrors (RTL).
- `min-width:0` on flex children that hold text; `minmax(0,1fr)` on grid tracks.
- Breakpoints come from where the content breaks, not from device names.

**Viewport review (viewport-audit)**
- Look at the page at 320, 390, 1024 and 1440 and at the width just either side of each
  breakpoint. A finding is something seen in a screenshot, not something read in the source.
- Fix with constraints (wrapping, caps, shrinking tracks). `overflow-x:hidden`, hiding
  content or shrinking text to fit is not a fix.
