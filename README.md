# SeniorAssist

SeniorAssist is a web application where senior citizens can read about services for them, send a request for help to the office, and follow that request until there is a decision. It follows the revised IT415 final scope: predefined FAQs replace the earlier AI chatbot proposal.

**Live site:** [senior-assist-pi.vercel.app](https://senior-assist-pi.vercel.app)

## The problem

Senior citizens often do not know which services they can get, what documents to bring, or where their request stands once they hand it in. The answers are spread across offices, notice boards and phone calls. SeniorAssist puts service information and request tracking in one place, so a person can go from "what is this service?" to "my request is in review" without a trip to the office.

## Who it is for

- **Senior citizens (60 and over)**, often with a family member helping. They browse services, save the ones they need, send requests and follow them.
- **Office staff** of the local Office for Senior Citizens Affairs (OSCA) or social welfare office. They review requests, reply to seniors, and keep services and announcements up to date in a separate admin area.

## Core features

| For seniors | For office staff |
| --- | --- |
| Browse services: what each offers, who can get it, what to bring, which office | Admin home with requests waiting for review and recent activity |
| Save services to the account | Review requests, change their status and reply to the senior |
| Tick off a "what to bring" checklist | Add, edit and remove services |
| Send a request through a guided, step-by-step form | Draft, publish and remove announcements |
| Track each request: Sent, In review, Approved, Completed or Declined | Make other accounts administrators |
| Read the office's reply on the request page | An activity log of every staff change |
| Benefits under national law, FAQs, announcements | |
| Larger text and high contrast settings | |

## Stack

- Front end: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Back end: Supabase Authentication and PostgreSQL with row level security
- Version control and hosting: Git and GitHub, deployed on Vercel from the `main` branch

## Environment variables

Copy `.env.example` to `.env.local` and fill in both values from your Supabase project (**Project Settings → API**). Set the same two variables in Vercel under **Settings → Environment Variables**.

| Variable | What it is |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | The Supabase project URL, such as `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The project's publishable (public) key. Row level security protects the data. |

Never put a service role or secret key in a `NEXT_PUBLIC_` variable: those are sent to every visitor's browser.

## Set up

1. Install dependencies with `npm ci`.
2. Set up the two [environment variables](#environment-variables) in `.env.local`.
3. Run every file in [supabase/migrations](supabase/migrations) in the Supabase SQL editor, oldest first (the file names start with the date), or apply them with the Supabase CLI. Each one is safe to run again. [The first one](supabase/migrations/202612070001_seniorassist_core.sql) upgrades the existing services and announcements without discarding their rows, creates missing profile and request fields, and applies role and request policies; the later ones add service details, eligibility, the activity log, staff replies and the table relationships described under [Data model](#data-model).
4. Create a normal account through the signup screen.
5. Promote the first administrator in the Supabase SQL editor, replacing the email with that account's email:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'admin@example.com';
   ```

6. Allow the password reset link: in Supabase, open **Authentication → URL Configuration** and add `http://localhost:3000/reset-password` to **Redirect URLs** (and the live address, `https://senior-assist-pi.vercel.app/reset-password`). Without it, the "Forgot your password?" email opens the Site URL instead of the page where people choose a new password.
7. Run `npm run dev` and open [http://localhost:3000](http://localhost:3000). Administrators are taken to the admin area when they log in, where they can assign roles to other users; everyone else goes to their dashboard.

New accounts have the `user` role. Database policies allow users to read their own requests and submit new pending requests. Administrators can review all requests, update their statuses, manage services and announcements, and assign roles to other accounts. The admin page checks the role for navigation, while Supabase row level policies enforce the actual data access.

The migration seeds six service topics only if the services table is empty. Existing request rows remain in the database. Older rows with no `user_id` are visible to administrators, but cannot be linked to an account automatically.

## Data model

Supabase (PostgreSQL) holds six tables. Every table has row level security turned on.

```mermaid
erDiagram
    profiles ||--o{ assistance_requests : "sends"
    services ||--o{ assistance_requests : "is requested in"
    profiles ||--o{ saved_services : "saves"
    services ||--o{ saved_services : "is saved in"
    profiles ||--o{ activity_log : "acts in"

    profiles {
        uuid id PK "same as auth.users id"
        text full_name
        text email
        text role "user or admin"
    }
    services {
        uuid id PK
        text title
        text category
        text description
        text_array details
        text_array requirements
        text_array eligibility
        text office
    }
    assistance_requests {
        uuid id PK
        uuid user_id FK "profiles.id"
        uuid service_id FK "services.id, empty for Not sure"
        text service_type "service name when sent"
        text full_name
        text contact_number
        text message
        text status "pending, in_review, approved, completed, declined"
        text staff_reply
    }
    saved_services {
        uuid user_id PK, FK "profiles.id"
        uuid service_id PK, FK "services.id"
    }
    announcements {
        uuid id PK
        text title
        text body
        boolean published
    }
    activity_log {
        bigint id PK
        uuid actor_id FK "auth.users.id"
        text action
        text item_type
        text item_label
    }
```

| Table | What it holds | Who can read / change it |
| --- | --- | --- |
| `profiles` | One row per account, with its role. Made automatically when someone signs up. | Each person reads their own; administrators read all and change roles. |
| `services` | The services seniors can ask about. | Everyone reads; administrators add, edit and remove. |
| `assistance_requests` | Requests for help, linked to the person who sent them and the service. | Seniors read and send their own; administrators read all and change status and reply. |
| `saved_services` | Which services each person saved (a many-to-many link between profiles and services). | Each person reads, adds and removes their own. |
| `announcements` | News from the office. | Everyone reads published news; administrators manage it. |
| `activity_log` | A record of administrator actions, written by database triggers. | Administrators read only; no one can edit it. |

## Design and accessibility

- [UI/UX enhancement plan](docs/ui-ux-enhancement-plan.md): what was built in each phase and what is still open.
- [Senior-friendly design rules](.claude/skills/senior-friendly-ui/SKILL.md) and the [color palette](.claude/skills/senior-friendly-ui/palette.md) (WCAG AAA text contrast).
- [Accessibility check](docs/accessibility-check.md): results for every page and how to run the check again.
- [Senior usability test](docs/senior-usability-test.md): a 30-minute test script for trying SeniorAssist with older adults and office staff.

## Development checks

```bash
npm run lint
npm run build
```

This is a student project. Confirm service details with the responsible office, and use test data until access controls and privacy procedures have been reviewed for real community use.
