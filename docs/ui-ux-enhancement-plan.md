# SeniorAssist UI/UX Enhancement Plan

**Goal:** make SeniorAssist warm, beautiful and easy for older adults to use, give it a proper public landing page, and give administrators a separate, clearly different workspace.

## Status (8 December 2026)

All phases are built, each on its own branch stacked on the one before. `ui/phase-7-checks` contains everything; merge it into `main` with one pull request.

| Phase | Branch | Status |
|---|---|---|
| 0 Foundation | `ui/phase-0-foundation` | Done |
| 1 Landing page | `ui/phase-1-landing` | Done |
| 2 Portal pages | `ui/phase-2-portal` | Done |
| 3 Request flow | `ui/phase-3-requests` | Done |
| 4 Login, signup, passwords (+ admin routing on `ui/admin-routing`) | `ui/phase-4-auth` | Done |
| 5 Admin workspace | `ui/phase-5-admin` | Done |
| 6 Polish | `ui/phase-6-polish` | Done |
| 7 Checks | `ui/phase-7-checks` | Done — see [accessibility-check.md](accessibility-check.md); next: [senior usability test](senior-usability-test.md) |

Still open: fill in the help phone number and hours in `src/lib/site.ts`, fill in each service's "What this service offers" and "What to bring" in the admin area, add the Supabase redirect URL for password resets (README step 6), and run the senior usability test.

**Design rules and colors:** [.claude/skills/senior-friendly-ui/SKILL.md](../.claude/skills/senior-friendly-ui/SKILL.md) and [palette.md](../.claude/skills/senior-friendly-ui/palette.md). In Claude Code, ask for `/senior-friendly-ui` (or just ask for UI work) and the skill loads these rules.

## Where the app is today

| Area | Today | Problem for seniors |
|---|---|---|
| `/` ([page.tsx](../src/app/page.tsx)) | One 300-line client page; "tabs" are React state | The browser **Back button does not work**; links cannot be bookmarked or shared; no landing page for first-time visitors |
| Text | `text-sm`, `text-xs`, uppercase `tracking-widest` labels, `text-gray-500/600` | Too small and too light; all-caps tiny text is the hardest to read |
| Colors | Hard-coded hex (`#174d38`, `#1d6547`, `#397354`, `#f5f7f2`) repeated in every file | No single source of truth; a palette change means editing every line |
| Buttons | Star "☆" bookmark icon, "View information →" text links, `py-2` chips | Small targets; icons without words |
| Status | Same green pill for every status | "Declined" looks the same as "Approved" |
| Request list | Shows raw request UUID | Meaningless and alarming to a senior |
| Admin ([admin/page.tsx](../src/app/admin/page.tsx)) | Same green, same cards as the user site | Staff cannot tell which area they are in; cards are slow for managing many requests |
| Login/signup | Separate green shades, `text-sm` labels, no show-password | Small labels; passwords are hard to type blind |
| Dark mode | `globals.css` switches body to near-black, but pages hard-code light cards | Half-dark, half-light pages on devices set to dark mode |

## Target structure

Move from state tabs to real routes, so Back works, every page has its own address, and each area has its own layout. (Route groups in parentheses do not appear in the URL — see `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route-groups.md`.)

```
src/app/
  layout.tsx                 root: fonts, tokens, <html>, text-size script
  page.tsx                   NEW public landing page  →  /
  login/page.tsx             restyled
  signup/page.tsx            restyled
  (portal)/                  senior-facing site, shared layout
    layout.tsx               top bar + big labeled nav + text-size control + help line
    dashboard/page.tsx       →  /dashboard   "Hello, Maria" home after login
    services/page.tsx        →  /services
    services/[id]/page.tsx   →  /services/abc   one service, big "Ask for help" button
    saved/page.tsx           →  /saved
    requests/page.tsx        →  /requests       my requests + status tracker
    requests/new/page.tsx    →  /requests/new   3-step request form
    announcements/page.tsx   →  /announcements
    help/page.tsx            →  /help           FAQ + phone/office contacts
  admin/
    layout.tsx               admin shell: navy sidebar, ADMIN badge, role guard
    page.tsx                 →  /admin           overview: counts + "needs attention" list
    requests/page.tsx        →  /admin/requests  table with filters/search
    services/page.tsx        →  /admin/services
    announcements/page.tsx   →  /admin/announcements
    users/page.tsx           →  /admin/users
src/components/
  ui/        Button, LinkButton, Card, Field, Select, TextArea, Alert, StatusBadge, PageHeader, EmptyState, Icon
  portal/    PortalNav, TextSizeControl, ServiceCard, RequestTracker, HelpBanner
  admin/     AdminSidebar, DataTable, StatusSelect, StatCard
src/lib/
  useSession.ts              shared user + role hook (replaces the copies in page.tsx and admin/page.tsx)
```

Note on access control: the app uses the Supabase browser client, so the session lives in the browser, not in cookies. Role checks therefore stay in client layouts (as `admin/page.tsx` does now), and **Supabase row-level security remains the real protection**. A server-side redirect in `proxy.ts` (Next 16's replacement for `middleware.ts`) would first need `@supabase/ssr` cookie sessions — optional, later.

## Phase 0 — Foundation (do first; everything else uses it)

1. Replace `src/app/globals.css` with the tokens in [palette.md](../.claude/skills/senior-friendly-ui/palette.md). Remove the automatic dark-mode block.
2. Switch fonts in `layout.tsx` from Geist to **Atkinson Hyperlegible Next** (body) and **Literata** (headings).
3. Base text 18px with a **text-size control** ("A  A+  A++") saved in `localStorage` and applied as `data-text-size` on `<html>`. Add a tiny inline script in `layout.tsx` so the size is set before the page paints.
4. Build the `src/components/ui/` kit once, following the skill's component rules (48px+ targets, labels on every icon, visible focus ring).
5. `StatusBadge` with icon + word + color for all five statuses.
6. Add an icon set. Recommended: `lucide-react` (simple, outlined, consistent). Keep the emoji service icons from the database for services only.
7. Write `src/lib/useSession.ts` (user, role, loading, signOut).

**Done when:** no raw hex colors or `gray-*` text classes remain in components; lint and build pass.

## Phase 1 — Landing page at `/`

Purpose: a first-time visitor (or their family member) understands in five seconds what SeniorAssist is and what to click.

Sections, top to bottom:

1. **Top bar** — logo, "Services", "Help", text-size control, big "Log in" and "Create account" buttons.
2. **Hero** — cream background with a soft pine-tint shape; headline in Literata, e.g. *"Help for senior citizens, in one friendly place."*; one-sentence subtitle; two large buttons: **"Find a service"** (primary) and **"Create a free account"** (outlined). A warm photo or illustration of older adults with a helper on the right (local, respectful, not stock clichés).
3. **"How it works" — 3 numbered steps** with large icons: *Find the service → Send a request → Follow its progress.*
4. **Service categories** — 6 large tiles from the `services` table (icon + name + one line), each linking to `/services?category=…`.
5. **Latest announcements** — up to 3 published items, full dates ("Monday, 8 December 2026").
6. **Help band** (marigold tint) — "Need help using this site?" with the office phone number, office hours and a link to `/help`. Many seniors will phone rather than type.
7. **Footer** — About, privacy note, "Verify requirements with the responsible office" disclaimer, student-project note.

Signed-in visitors see "Go to my dashboard" instead of the login buttons. No carousel, no autoplay video, no animated counters.

## Phase 2 — Senior portal (`(portal)` layout)

- **Navigation:** on desktop a horizontal top bar with icon + word for each item (Home, Services, My requests, Saved, News, Help). On phones, a **bottom bar with 4–5 labeled buttons** instead of a hidden "Menu". Current page is shown with a filled pine background *and* bold text, not color alone.
- **Dashboard** ("Hello, Maria"): one hero card with the most useful next step — *"Your request for Social Pension is In review"* or *"Find a service"* if they have none; then "My requests" summary, saved services, latest news. Replace the three bare number tiles.
- **Services list:** large search box with a visible "Search" button (not just typing), category chips at 48px height, cards with the whole card clickable and a clear "Read more" button. Bookmark button says **"Save"/"Saved"** in words with the star.
- **Service detail page:** big title; "What this service offers"; "What to bring" as a **checklist with real checkboxes** they can tick at home; "Where to go" box with office name, address and phone; a sticky **"Ask for help with this"** button; "Print this page" button (print stylesheet).
- **Help page:** FAQ accordion with large `+`/`−` and full-width tap areas, plus contact card.

## Phase 3 — Request flow (the most important task)

- `/requests/new` as a **3-step form** with a progress bar "Step 1 of 3":
  1. *Which service?* — large radio cards, not a dropdown.
  2. *About you* — name (pre-filled), contact number (`type="tel"`, `inputMode="tel"`), with hints under each label.
  3. *Anything else?* — optional message; then a **review screen** showing everything with "Change" links, and a "Send request" button.
- After sending: a **confirmation page** with a big check icon, a short reference (e.g. last 6 characters, "SA-4F2C1A", not the UUID), what happens next, and the help phone number.
- Errors in plain words beside the field ("Please enter your name"), never only red outlines; keep what they typed.
- `/requests`: each request as a card with a **progress tracker** (Sent → In review → Approved → Completed, or Declined), the date in full, and the status badge. Remove the raw UUID.

## Phase 4 — Login, signup and role-based routing

- Restyle both pages with the tokens: 18px labels above fields, 56px inputs, **"Show password"** toggle, one clear primary button, link to the help phone number ("Trouble logging in? Call …").
- Error messages rewritten in plain words (map Supabase errors: "Invalid login credentials" → "That email and password do not match. Please try again.").
- After login, read the role from `profiles`: **admin → `/admin`**, **user → `/dashboard`**. *(Done early, on the `ui/admin-routing` branch.)* Admins never see the senior portal: the `(portal)` layout redirects them to `/admin`, the admin bar has Log out instead of a "View senior site" link, and the landing page offers them only "Go to the admin area".

## Phase 5 — Admin workspace (clearly different)

| | Senior portal | Admin workspace |
|---|---|---|
| Chrome | Pine teal top bar, cream page | **Navy slate sidebar**, cool grey page, marigold "ADMIN" badge |
| Base text | 18px, user-adjustable | 16px, still AA+ contrast |
| Layout | Cards, one action per screen | **Tables**, filters, bulk view, more per screen |
| Tone | Friendly ("Hello, Maria") | Task-focused ("12 requests need review") |
| Nav | Top bar / bottom bar | Fixed left sidebar with counts (Requests 12) |

- **Overview `/admin`:** stat cards (Pending, In review, This week, Published news) and a "Needs attention" list of the oldest pending requests.
- **Requests:** a table (Date, Name, Service, Contact, Status) with status filter tabs showing counts, search, and a side panel or detail page for the message. Status change through a select **plus a confirmation toast with Undo**, instead of saving instantly on change.
- **Services and announcements:** list + editor page with live preview of how the senior will see it ("Preview as senior"). Draft/Published shown as badges.
- **Users:** table with role badge; changing a role asks for confirmation.
- Replace `window.confirm` deletes with an in-page confirm dialog that names the item.

## Phase 6 — Polish and delight (still senior-safe)

- Soft, rounded shapes (12–20px radius), gentle shadows, cream/white layering, a few hand-drawn style illustrations for empty states ("You have no requests yet — Find a service").
- Loading: skeleton cards instead of blank screens; never a spinner alone for more than a second without text ("Loading your requests…").
- Motion: short (150–200ms) fades only; respect `prefers-reduced-motion`.
- Print styles for service pages and request confirmations.
- Optional later: Filipino/English language switch; high-contrast mode (black on white, yellow focus).

## Phase 7 — Check it

- `npm run lint` and `npm run build`.
- Run the checklist in the skill on every page (contrast, 48px targets, keyboard-only use, 200% zoom without sideways scrolling, screen reader labels).
- Lighthouse / axe accessibility score ≥ 95 on `/`, `/services`, `/requests/new`, `/admin/requests`.
- **Test with 3–5 seniors** (family members, a barangay senior group). Tasks: find the social pension service; send a request; check its status; make the text bigger. Note where they hesitate.

## Suggested order and size

| Phase | Effort | Depends on |
|---|---|---|
| 0 Foundation | 1 day | — |
| 1 Landing page | 1 day | 0 |
| 2 Portal routes + layout | 1–2 days | 0 |
| 3 Request flow | 1 day | 2 |
| 4 Auth + routing | ½ day | 0 |
| 5 Admin workspace | 1–2 days | 0 |
| 6 Polish | 1 day | 1–5 |
| 7 Testing | ½ day + user sessions | all |

Phases 1, 4 and 5 can be done in parallel once Phase 0 is in.

## Housekeeping

`src/app/page-before-auth-backup.tsx` and `page-changes-backup.txt` are old copies kept in the repo; git history already keeps them. Delete them when you are comfortable, so they do not get restyled by mistake.
