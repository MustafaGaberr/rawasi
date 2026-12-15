# Rawasi colour system

The identity is fixed: navy `#0f2c59`, teal `#00796b`, cream `#f9f7f3`.
What this document controls is **distribution, hierarchy and contrast**, so the three
brand colours read as a system instead of three paints used everywhere.

Every colour in the app comes from the tokens in `src/app/globals.css`. No component
declares a hex, `rgb()` or `hsl()` value. If a role is missing, add a token here first.

## 1. The three tiers

| Tier | Example | Rule |
| --- | --- | --- |
| Primitives | `--navy-700`, `--teal-600`, `--neutral-200`, `--amber-400` | Named by hue and lightness step. Never used in a component. |
| Semantic | `--color-text-primary`, `--color-bg-surface`, `--color-accent` | Named by job. This is the only tier components reference. |
| Legacy aliases | `--navy`, `--teal-dark`, `--muted`, `--border` | Kept so older rules keep working. They point at semantic tokens. Do not add new ones. |

Ramps hold one hue end to end and step by perceived lightness (OKLCH `L`), finely at the
light end. Navy steps `50`–`900`, teal `50`–`900`, neutral `0`–`900`, amber `50`–`800`.
`--navy-700`, `--teal-600`, `--neutral-50` and `--amber-400` are the pinned brand values.

## 2. Where each colour goes

**Navy carries structure.** Headings, the header when solid, the footer, and the fill of the
primary action. Nothing else. Navy is the voice of the page, not its decoration.

| Role | Token | Where |
| --- | --- | --- |
| Headings h1–h6 | `--color-text-primary` | every page |
| Primary button fill | `--color-action-bg` / `--color-action-bg-hover` | one per view |
| Header when scrolled, footer | `--color-bg-inverse` | chrome |
| Body copy | `--color-text-body` | paragraphs, list items |

**Teal is emphasis, never structure.** Links, the eyebrow label above a section title,
icons that mark a state, the active nav item, the hover of a link, a focus ring on a dark
surface, and the "available" plot status. If a whole surface or a heading is teal, that is a
bug: switch it to navy or to the accent token for a small element only.

| Role | Token | Where |
| --- | --- | --- |
| Link, inline emphasis | `--color-accent` | text links, small labels |
| Link hover, pressed | `--color-accent-hover` | hover only |
| Tinted chip background | `--color-accent-subtle` | badges, tags |
| Chip border | `--color-accent-border` | badges, tags |
| Accent on a dark surface | `--color-accent-on-dark` | footer links, hero labels |

**Cream is the page, white is the card.** The page background is cream `--color-bg-page`.
Cards, panels and any surface that holds content on top of the page are white
`--color-bg-surface`. Every card on the cream page also carries a 1px `--color-border` edge, so it separates from the page by surface and edge together (hover raises the edge to `--color-border-strong`). A card that is cream on cream is a bug. A section that needs to sit back uses `--color-bg-subtle`. Never mix
a third near-white: no `#f8f8f8`, no `#fafafa`.

**Amber is data only.** The reserved plot status and nothing else. Never a button, never a
label.

## 3. Text hierarchy

| Role | Token | Contrast on cream | Contrast on white |
| --- | --- | --- | --- |
| Primary (headings) | `--color-text-primary` | 12.9:1 | 13.8:1 |
| Body | `--color-text-body` | 11.4:1 | 12.2:1 |
| Secondary (lead, captions) | `--color-text-secondary` | 7.3:1 | 7.8:1 |
| Muted (meta, hints) | `--color-text-muted` | 5.2:1 | 5.5:1 |
| Disabled, placeholder | `--color-text-disabled` | 3.7:1 | 4.0:1 |
| On a navy surface | `--color-text-inverse` | 12.9:1 on navy | — |
| Secondary on navy | `--color-text-inverse-muted` | 11.3:1 on navy | — |

Minimum is WCAG 2 AA: 4.5:1 for body text, 3:1 for text at 24px or 18.66px bold, and 3:1
for control boundaries and focus rings. `--color-text-disabled` is only for disabled and
placeholder text, which AA exempts.

## 4. Borders, focus and states

| Role | Token | Note |
| --- | --- | --- |
| Card edge, divider | `--color-border` | decorative, no contrast requirement |
| Stronger edge | `--color-border-strong` | hovered card, selected row |
| Input boundary | `--color-border-control` | 3.7:1 on cream, meets the 3:1 rule for controls |
| Divider on navy | `--color-border-on-dark` | footer columns |
| Focus ring, light surface | `--color-focus` | 2px outline, 3px offset |
| Focus ring, navy surface | `--color-focus-on-dark` | 7.3:1 on navy |

Hover and focus are never colour alone. A link hover changes colour **and** keeps its
underline or gains one; a focused control draws a ring; an active nav item keeps its bar.

## 5. Status colours

| Status | Token | Value | Use |
| --- | --- | --- | --- |
| Available | `--color-status-available` | teal-600 | plot fill, legend dot |
| Reserved | `--color-status-reserved` | amber-600 | plot fill, legend dot |
| Sold | `--color-status-sold` | neutral-500 | plot fill, legend dot |

A status is always paired with a label in the legend, never carried by hue alone.

## 6. Motion

One duration set and one curve, declared once:

| Token | Value | Use |
| --- | --- | --- |
| `--duration` | `180ms` | hover, colour, small state changes |
| `--ease` | `cubic-bezier(.2,.7,.2,1)` | every transition |

Rules:
- Transition named properties only (`background-color`, `color`, `transform`, `opacity`).
  Never `all`.
- Hover styling sits behind `@media (hover:hover)`.
- Nothing loops, autoplays or moves without the user acting, except the hero slideshow,
  which has visible controls.
- Every transition sits under `@media (prefers-reduced-motion: reduce)` with the movement
  removed and a plain opacity change kept.

## 7. Checklist before a UI change ships

- [ ] No hex, `rgb()`, `hsl()` in a component or page file.
- [ ] Headings navy, body `--color-text-body`, meta `--color-text-muted`.
- [ ] Teal appears only on links, labels, icons, states and small accents.
- [ ] Page cream, cards white, no third near-white.
- [ ] Every new text pair measured at 4.5:1 (3:1 for large text and control edges).
- [ ] Focus visible on every interactive element, with a ring that clears 3:1.
- [ ] Hover gated behind `@media (hover:hover)`; motion respects reduced motion.
