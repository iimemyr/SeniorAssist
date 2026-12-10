---
name: senior-friendly-ui
description: Design rules, color palette and component patterns for SeniorAssist's senior-friendly interface. Use before building or restyling any page or component in this project — the landing page, the senior portal, login/signup, or the admin area — and when reviewing UI changes for readability and accessibility for older adults.
---

# Senior-friendly UI for SeniorAssist

SeniorAssist serves senior citizens (60+), often with weaker eyesight, less steady hands, and less confidence with apps, plus the family members and staff who help them. The interface must be **beautiful and warm** so it feels caring and trustworthy, and **plain and large** so nobody gets lost.

Before writing code:
1. Read [palette.md](palette.md) for tokens, fonts and the reasons behind them.
2. Read [docs/ui-ux-enhancement-plan.md](../../../docs/ui-ux-enhancement-plan.md) for the route structure and which phase the task belongs to.
3. This is Next.js 16: check `node_modules/next/dist/docs/` before using routing, layout, font or proxy APIs (`middleware.ts` is now `proxy.ts`).

## Two areas, two personalities

| | Senior site (`/`, `(portal)/*`, login, signup) | Admin area (`/admin/*`) |
|---|---|---|
| Who | Seniors and their families | Office staff |
| Look | Cream page, pine teal, marigold warmth, Literata headings | `data-area="admin"`: cool grey page, navy slate sidebar, marigold "ADMIN" badge |
| Base text | 18px, adjustable to 20/22px | 16px |
| Layout | One main action per screen, cards, generous space | Tables, filters, counts, denser |
| Voice | Friendly and reassuring: "Your request was sent." | Brief and factual: "Status changed to Approved. Undo" |

Never mix them. Administrators work only in the admin area: they land on `/admin` after login, the `(portal)` layout redirects admins to `/admin`, and portal pages contain no admin controls or admin links. The admin shell must always show it is the admin area.

## Hard rules (senior site)

**Reading**
- Body text at least `text-base` (18px at default size). Nothing smaller than `text-sm` (15.75px), and only for footers or fine print.
- Headings use `font-display` (Literata); page titles `text-3xl` or larger.
- Line height 1.5–1.7; lines no wider than ~70 characters (`max-w-prose`).
- **No** all-caps small labels, no `tracking-widest`, no italic paragraphs, no light font weights (minimum 400; buttons 600–700).
- Text color only `text-ink` or `text-ink-muted`. **Never** `text-gray-400/500` or opacity on text.
- Plain words. "Ask for help" not "Submit assistance request"; "News" or "Announcements", not "Bulletins". Sentence case.
- Dates in full: `toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })`. Never show UUIDs; use a short reference like `SA-4F2C1A`.

**Touching and clicking**
- Every clickable thing at least **48×48px** (`min-h-12 min-w-12`); main buttons 56px tall (`min-h-14 px-6 text-lg`).
- At least 8px between neighboring targets.
- Icons always have a visible word next to them ("★ Save", not "★"). Icon-only buttons only where a word truly cannot fit, and then with `aria-label`.
- Whole cards clickable when they lead somewhere, plus a visible button inside them.
- Nothing appears only on hover. No swipe-only, drag-only, or double-click actions.

**Color and state**
- Use the tokens (`bg-primary`, `text-ink`, `bg-status-pending-bg`…). No raw hex in components.
- Never color alone: status = icon + word + color; selected nav = filled background + bold + `aria-current="page"`.
- Visible focus ring on everything focusable (global `:focus-visible` rule; do not remove outlines).
- White text never on `accent` (marigold); use `text-ink`.

**Navigation and layout**
- Real routes, not state tabs, so the Back button works.
- Labeled navigation always visible: one shared floating white header (`PortalHeader`) on the front page and every portal page, with the nav in it from laptop width; a bottom bar with icon + word on phones and tablets. No hamburger-only menus. Navigation changes with login: "My requests" only appears for logged-in users.
- Same layout on every page: title at top, main action in the same place, help link always reachable.
- Text size and high contrast live only on the **Settings** page (`/settings`; admin: `/admin/settings`, contrast only), reached from the gear "Settings" link in the header (user's choice, 10 December 2026). Do not add an Accessibility button or a settings strip to other pages.
- Show where they are: page title matches the nav label; breadcrumbs or "← Back to services" on detail pages.
- No carousels, autoplay, parallax, pop-ups on arrival, or timers that log them out mid-form.

**Forms**
- Label above every field (never placeholder-only); a short hint under the label when needed.
- Inputs 56px tall, `text-lg`, `border-2 border-line-strong`, rounded.
- Correct input types: `type="email"`, `type="tel" inputMode="tel"`, `autoComplete` set.
- "Show password" toggle on password fields.
- Long forms split into steps with "Step 2 of 3" and a review screen before sending.
- Errors: in words, next to the field, and summarized at the top with `role="alert"`; keep what the user typed.
- After an action, a clear confirmation screen or message (`role="status"`), not just a silent change.
- Destructive actions: in-page confirm that names the item; offer Undo where possible.

**Motion**
- Only short fades/slides (≤200ms) that explain a change. Respect `prefers-reduced-motion` (handled globally).

## Admin rules

Same tokens and focus/contrast rules, plus:
- Wrap the admin layout in `<div data-area="admin">` so `primary`/`chrome` switch to navy automatically.
- Base 16px is fine; keep table text `text-base`, secondary `text-ink-muted`.
- Prefer tables with sticky headers, status filter tabs with counts, search, and row actions in words ("Edit", "Delete").
- Status changes confirm with a toast + Undo rather than saving silently on `<select>` change.
- Always show the signed-in admin's name and a Log out button. Do not link admins into the senior portal.

## Component patterns

Build these once in `src/components/ui/` and reuse them. Keep them small and typed.

```tsx
// Button: primary / secondary / quiet / danger, always ≥48px
const variants = {
  primary: "bg-primary text-white hover:bg-primary-strong",
  secondary: "border-2 border-primary bg-surface text-primary hover:bg-primary-tint",
  quiet: "text-primary underline underline-offset-4 hover:bg-primary-tint",
  danger: "border-2 border-status-declined bg-surface text-status-declined hover:bg-status-declined-bg",
};
// base: "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
// size "lg": "min-h-14 px-7 text-xl"
```

```tsx
// StatusBadge: icon + word + color, from src/lib/models.ts statuses
const statusStyle = {
  pending:   { cls: "bg-status-pending-bg text-status-pending",     icon: Clock },
  in_review: { cls: "bg-status-review-bg text-status-review",       icon: Search },
  approved:  { cls: "bg-status-approved-bg text-status-approved",   icon: Check },
  completed: { cls: "bg-status-completed-bg text-status-completed", icon: CheckCircle2 },
  declined:  { cls: "bg-status-declined-bg text-status-declined",   icon: XCircle },
};
// <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-base font-semibold ${cls}`}><Icon aria-hidden className="size-5" />{statusLabel[status]}</span>
```

- **Card:** `rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line`.
- **Page header:** `font-display text-3xl sm:text-4xl text-ink` + one `text-lg text-ink-muted` sentence explaining the page.
- **Alert:** tinted background + icon + bold first sentence; `role="alert"` for errors, `role="status"` for success.
- **Empty state:** small illustration or large icon, one sentence, one button to the next useful step.
- **Help banner:** `bg-accent-tint` box with phone number and office hours, on dashboard, request form and login.

## Making it beautiful (without hurting readability)

- Layer cream (`bg`), white (`surface`) and warm tint (`surface-tint`) bands instead of borders everywhere.
- Large, soft radii (`rounded-2xl`/`rounded-3xl`), gentle `shadow-sm`, generous padding (`p-6`–`p-10`) and section spacing (`py-16` on the landing page).
- Literata headings with Atkinson body text give a warm, editorial feel.
- Use marigold sparingly as "sunlight": a highlight shape behind a hero word, the active step dot, a small badge. One accent moment per screen.
- Photos/illustrations of real, diverse older adults, smiling and active, with a helper or family; avoid frail or clinical imagery.
- Icons: one outlined family (lucide), 24px in nav, 32–40px in feature tiles.

## Review checklist (run before calling UI work done)

- [ ] No raw hex, `gray-*` text, `text-xs`, uppercase tracking labels in changed files
- [ ] Every text/background pair comes from palette.md (AAA) or is checked ≥7:1 (≥4.5:1 for text ≥24px)
- [ ] All interactive targets ≥48px, with visible words
- [ ] Keyboard only: can reach and use everything, focus ring always visible, logical order
- [ ] Zoom to 200% and set text size to "larger": no overlap, no sideways scrolling at 360px width
- [ ] Status never shown by color alone
- [ ] Back button returns to the previous screen
- [ ] Every form field has a label, errors are in words, success is confirmed
- [ ] Admin pages are inside `data-area="admin"`; portal pages contain no admin controls
- [ ] `npm run lint` and `npm run build` pass
