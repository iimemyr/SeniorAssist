# SeniorAssist palette: "Pine & Marigold"

Every text/background pair below was checked with the WCAG 2.x contrast formula.
Text pairs meet **AAA (7:1 or higher)**. Input borders and focus rings meet the 3:1 rule for interface parts.

## Why these colors work for older eyes

- **Warm cream background, not pure white.** Pure white on a bright screen causes glare, which bothers eyes with cataracts or dry eye. Cream (#FBF7EE) cuts the glare and still gives 13.8:1 with the ink color.
- **Near-black ink, not grey.** Light grey text (Tailwind `gray-400/500`) is the most common reason seniors cannot read a page. Body text is #1B2A2F and secondary text is never lighter than #3F4E52 (8.1:1).
- **Deep pine teal for actions.** The aging lens yellows and darkens blues; pale blues and blue-vs-green pairs become hard to tell apart. A deep, dark teal stays clearly visible, keeps the calm "health and care" feeling of the current green, and is easy to tell from the warm accent.
- **Marigold as a warm accent, always with dark text on it.** It makes the page feel cheerful and welcoming, and marks "look here" (highlights, the current step, the focus ring on dark backgrounds). White text is never placed on marigold.
- **No meaning by color alone.** Every status has a word and an icon as well as a color.
- **Admin uses a navy slate family.** Staff can tell at a glance that they are in the management area, not the senior's site.

## Senior site (public pages, user portal)

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `bg` | `#FBF7EE` | Page background (cream) | — |
| `surface` | `#FFFFFF` | Cards, forms, panels | — |
| `surface-tint` | `#F3EEE2` | Section bands, alternate rows | — |
| `ink` | `#1B2A2F` | Body text, headings | 13.8 on bg, 14.8 on surface |
| `ink-muted` | `#3F4E52` | Secondary text, dates, hints | 8.1 on bg, 8.7 on surface |
| `primary` | `#0F5C56` | Main buttons, links, active nav | white text on it 7.8; as text on bg 7.3 |
| `primary-strong` | `#0B4642` | Button hover/pressed, text on tint | white on it 10.7; on tint 9.2 |
| `primary-tint` | `#E3F1EC` | Selected chip, info band, hero wash | use `primary-strong` text |
| `accent` | `#F4B740` | Highlights, current step, focus on dark | ink on it 8.2 (never white text) |
| `accent-tint` | `#FDECC8` | Soft highlight boxes ("Good to know") | ink 12.7; `accent-strong` 7.7 |
| `accent-strong` | `#6B3F00` | Text/icons on accent tint | 7.7 on accent-tint |
| `border` | `#D9D3C4` | Card dividers (decorative only) | — |
| `border-strong` | `#7C8985` | Input borders, outlined buttons | 3.6 on white |
| `focus` | `#0F5C56` + 3px offset ring | Keyboard focus on light | 7.8 on white |

## Request status colors (always with icon + word)

| Status | Text | Background | Icon idea | Contrast |
|---|---|---|---|---|
| Pending | `#7C3D00` | `#FEF0C7` | clock | 7.3 |
| In review | `#4A3A8C` | `#ECE8F8` | magnifying glass | 7.7 |
| Approved | `#14532D` | `#DCF2E3` | check | 7.8 |
| Completed | `#0B4642` | `#E3F1EC` | check in circle | 9.2 |
| Declined | `#8A1C1C` | `#FDE3E1` | x in circle | 7.6 |
| Info notice | `#1E3A8A` | `#E0E9FB` | i in circle | 8.5 |

## Admin area (navy slate)

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `admin-bg` | `#F3F5F9` | Page background (cool grey) | ink 13.6 |
| `admin-chrome` | `#24344D` | Sidebar, top bar | white 12.6 |
| `admin-chrome-strong` | `#1A2638` | Active nav item, hover | white 15.2 |
| `admin-primary` | `#24344D` | Admin main buttons | white 12.6 |
| `admin-muted` | `#3B4759` | Table secondary text | 7.7 on admin tint, 8.6 on admin page |
| Admin keeps the same status colors and the marigold `accent` for "ADMIN" badges and focus on the dark sidebar (8.2). |

## Ready-to-paste tokens for `src/app/globals.css` (Tailwind v4)

```css
@import "tailwindcss";

:root {
  --sa-bg: #FBF7EE;
  --sa-surface: #FFFFFF;
  --sa-surface-tint: #F3EEE2;
  --sa-ink: #1B2A2F;
  --sa-ink-muted: #3F4E52;
  --sa-primary: #0F5C56;
  --sa-primary-strong: #0B4642;
  --sa-primary-tint: #E3F1EC;
  --sa-accent: #F4B740;
  --sa-accent-tint: #FDECC8;
  --sa-accent-strong: #6B3F00;
  --sa-border: #D9D3C4;
  --sa-border-strong: #7C8985;
  --sa-chrome: #0F5C56;          /* nav bar color; admin overrides it */
  --sa-chrome-strong: #0B4642;
}

/* The admin layout sets <div data-area="admin"> so the same utilities re-skin. */
[data-area="admin"] {
  --sa-bg: #F3F5F9;
  --sa-ink-muted: #3B4759;
  --sa-primary: #24344D;
  --sa-primary-strong: #1A2638;
  --sa-primary-tint: #E4E9F2;
  --sa-chrome: #24344D;
  --sa-chrome-strong: #1A2638;
}

@theme inline {
  --color-bg: var(--sa-bg);
  --color-surface: var(--sa-surface);
  --color-surface-tint: var(--sa-surface-tint);
  --color-ink: var(--sa-ink);
  --color-ink-muted: var(--sa-ink-muted);
  --color-primary: var(--sa-primary);
  --color-primary-strong: var(--sa-primary-strong);
  --color-primary-tint: var(--sa-primary-tint);
  --color-accent: var(--sa-accent);
  --color-accent-tint: var(--sa-accent-tint);
  --color-accent-strong: var(--sa-accent-strong);
  --color-line: var(--sa-border);
  --color-line-strong: var(--sa-border-strong);
  --color-chrome: var(--sa-chrome);
  --color-chrome-strong: var(--sa-chrome-strong);

  --color-status-pending: #7C3D00;   --color-status-pending-bg: #FEF0C7;
  --color-status-review: #4A3A8C;    --color-status-review-bg: #ECE8F8;
  --color-status-approved: #14532D;  --color-status-approved-bg: #DCF2E3;
  --color-status-completed: #0B4642; --color-status-completed-bg: #E3F1EC;
  --color-status-declined: #8A1C1C;  --color-status-declined-bg: #FDE3E1;
  --color-status-info: #1E3A8A;      --color-status-info-bg: #E0E9FB;

  --font-sans: var(--font-body);
  --font-display: var(--font-heading);
}

/* Text size control: the senior site defaults to 18px; users can go larger. */
html { font-size: 112.5%; }                     /* 18px */
html[data-text-size="large"] { font-size: 125%; }   /* 20px */
html[data-text-size="larger"] { font-size: 137.5%; } /* 22px */
html[data-area-root="admin"] { font-size: 100%; }    /* admin: 16px, denser */

body {
  background: var(--sa-bg);
  color: var(--sa-ink);
  font-family: var(--font-body), system-ui, sans-serif;
  line-height: 1.6;
}

:focus-visible {
  outline: 3px solid var(--sa-primary);
  outline-offset: 3px;
  border-radius: 6px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```

Then use `bg-bg`, `bg-surface`, `text-ink`, `text-ink-muted`, `bg-primary`, `hover:bg-primary-strong`, `bg-accent`, `font-display`, `bg-status-pending-bg text-status-pending`, and so on. Do not use raw hex values or Tailwind's `gray-400/500` in components.

## Fonts

- **Body: Atkinson Hyperlegible Next** — designed by the Braille Institute for low-vision readers; letters such as I/l/1 and O/0 are clearly different.
- **Headings: Literata** — a warm reading serif that makes headings feel friendly and polished without hurting legibility.

```tsx
// src/app/layout.tsx
import { Atkinson_Hyperlegible_Next, Literata } from "next/font/google";
const body = Atkinson_Hyperlegible_Next({ variable: "--font-body", subsets: ["latin"] });
const heading = Literata({ variable: "--font-heading", subsets: ["latin"] });
// <html className={`${body.variable} ${heading.variable}`}>
```

## Alternatives considered (also AAA-checked)

- **Harbor Navy & Sunflower** — primary `#1F3A68` (white on it 11.3), accent `#FFC845` (ink on it 9.6), cream `#FAF7F0`. Very high contrast and "official", but feels more like a government office than a caring service, and the admin area would need a different color to stand apart.
- **Terracotta & Sage** — primary `#9A3B1E` (white on it 7.0), sage `#DDE8D6`, sage text `#3E5A36`. Warm and homely, but a red-orange primary is easily confused with error and "Declined" states.
