# SeniorAssist accessibility check (Phase 7)

**Date:** 8 December 2026 · **Branch:** `ui/phase-7-checks` · **Standard:** WCAG 2.2 level AA, plus AAA text contrast (7:1) and the project's own senior-friendly rules in [.claude/skills/senior-friendly-ui/SKILL.md](../.claude/skills/senior-friendly-ui/SKILL.md).

## Summary

All 24 pages checked (14 public and senior pages signed out, 10 admin pages) pass with **zero automated issues**, including the strict AAA contrast rule. Every button and link is at least 44px tall and wide; the one exception is explained under the table. No page scrolls sideways on a 360px phone at the largest text size (22px). The keyboard reaches everything on the landing page in a sensible order with a visible focus ring.

The check found 11 problems; all were fixed on this branch (see "Found and fixed").

## How it was checked

| Check | Tool / method | Pass rule |
|---|---|---|
| Automated rules | [axe-core](https://github.com/dequelabs/axe-core) 4.14.1 in the browser, tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `wcag2aaa`, `best-practice` | 0 violations |
| Tap target size | Script measuring every link, button, field and switch | ≥ 44 × 44px (project target 48px); text links inside a sentence are exempt (WCAG 2.5.8) |
| Zoom / large text | Every page in a 360px-wide frame with text size A++ (22px) | No sideways scrolling of the page |
| Keyboard | Pressing Tab through the landing page and logging each focused item | Logical order, skip link first, focus ring ≥ 2px on every stop |
| Page titles | Reading `document.title` on each page | Each page names itself, e.g. "Services \| SeniorAssist" |

Senior and public pages were checked signed out, on a production build (`npm run build`, then `npm run start -- -p 3100`). Admin pages were checked with an administrator account on the development server, read-only (nothing was saved or deleted).

## Results by page

| Page | Automated issues | Small targets | 360px + A++ | Tab title |
|---|---|---|---|---|
| `/` landing | 0 | none | fits | SeniorAssist \| Help for senior citizens |
| `/dashboard` | 0 | none | fits | Home \| SeniorAssist |
| `/services` | 0 *(after fix 1)* | card title links\* | fits | Services \| SeniorAssist |
| `/services/[id]` | 0 | none | fits *(after fix 9)* | *service name* \| SeniorAssist |
| `/saved` | 0 | none | fits | Saved services \| SeniorAssist |
| `/requests` | 0 | none | fits | My requests \| SeniorAssist |
| `/requests/new` | 0 | none | fits | Ask for help \| SeniorAssist |
| `/requests/[id]` | 0 *(after fix 10)* | none | fits | Your request \| SeniorAssist |
| `/announcements` | 0 | none | fits | News \| SeniorAssist |
| `/help` | 0 | none | fits | Help \| SeniorAssist |
| `/login` | 0 | none *(after fix 3)* | fits | Log in \| SeniorAssist |
| `/signup` | 0 | none | fits | Create an account \| SeniorAssist |
| `/forgot-password` | 0 | none | fits | Forgot your password \| SeniorAssist |
| `/reset-password` | 0 | none | fits | Choose a new password \| SeniorAssist |
| `/admin` | 0 *(after fix 4)* | none *(after fix 5)* | fits | Overview · Admin \| SeniorAssist |
| `/admin/requests` | 0 | none *(after fix 6)* | fits | Requests · Admin \| SeniorAssist |
| `/admin/requests/[id]` | 0 *(after fix 7)* | none *(after fix 8)* | fits | Request · Admin \| SeniorAssist |
| `/admin/services` | 0 | none *(after fix 8)* | fits | Services · Admin \| SeniorAssist |
| `/admin/services/[id]`, `/new` | 0 | none | fits | Edit service · Admin \| SeniorAssist |
| `/admin/announcements` | 0 | none *(after fix 11)* | fits | News · Admin \| SeniorAssist |
| `/admin/announcements/[id]`, `/new` | 0 | none | fits | Edit news · Admin \| SeniorAssist |
| `/admin/users` | 0 | none | fits | Users · Admin \| SeniorAssist |

\* The service name link on each card is 40px tall, but the whole card is the clickable area (the link is stretched over the card), so the real target is far larger than 48px.

## Found and fixed

1. **Heading levels skipped on Services and Saved.** Card titles were level 3 directly under the level-1 page title. They are now level 2 there (still level 3 on Home, under "Your saved services").
2. **Pages had no titles of their own.** Every tab read "SeniorAssist | Senior Citizen Support Portal". Each page now names itself (WCAG 2.4.2), including the service's own name on service pages; nested pages keep the "| SeniorAssist" ending.
3. **Small links under the login, signup and forgot-password forms** ("Create an account", "Log in", "Back to log in") were 26px tall. Now 54px.
4. **"Off" on the High contrast switch** was 6.5:1 in the admin colors (below the 7:1 AAA target). Now uses the main text color.
5. **Admin logo link** was 32px tall. Now 48px.
6. **Reference links in the admin requests table** (`SA-…`) were 21px tall. Now 48px.
7. **Grey help text on a selected status choice** (admin request page) was 6.5:1. The admin grey was darkened from `#455266` to `#3B4759` (7.7:1 on the lightest admin background; [palette.md](../.claude/skills/senior-friendly-ui/palette.md) updated).
8. **Phone link on an admin request and service links in the admin services table** were 28–32px tall. Now 48px.
9. **Service page scrolled sideways** on a 360px phone at A++, because a long word in the title ("Community") could not fit beside the large icon. On small screens the icon now sits above the title, and long words can wrap.
10. **No main heading** on the request page when signed out, and on the "not found" and "could not load" states of the request and service pages. Each now has a level-1 page heading.
11. **News titles in the admin News table** were 21px-tall links. Now 48px.

## Not covered by this check

These need a person, or an account the check could not use:

- **Signed-in senior screens:** the dashboard with real requests, the 4-step request form, the "Your request was sent" page and the request tracker. They use the same components that passed, but should be checked signed in with a test senior account (keyboard through all four form steps; send a test request).
- **Screen readers:** listen to the main tasks with NVDA (Windows) or TalkBack (Android). Automated tools cannot judge whether what is read out makes sense.
- **Real phones and tablets**, especially an older Android phone with the system font size turned up.
- **Saving in the admin area:** status changes with Undo, saving a service, publishing news.
- **Real people:** use the [senior usability test](senior-usability-test.md) with 3–5 older adults.

## How to run the automated check again

1. `npm install --no-save axe-core` (does not change `package.json`).
2. Copy `node_modules/axe-core/axe.min.js` to `public/zz-axe.min.js` (**temporary — do not commit it**).
3. `npm run build`, then start the production server on port 3100 (the `seniorassist-prod-3100` entry in `.claude/launch.json`, or `npm run start -- -p 3100`). Port 3100 keeps its own empty login, so pages are checked signed out.
4. In the browser console on each page, load `/zz-axe.min.js` and run `await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "wcag2aaa", "best-practice"] } })`. `violations` should be an empty list.
5. Delete `public/zz-axe.min.js` when finished.
