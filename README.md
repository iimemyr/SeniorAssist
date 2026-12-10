# SeniorAssist

SeniorAssist is a web application for senior citizen service information, assistance requests, and staff coordination. It follows the revised IT415 final scope: predefined FAQs replace the earlier AI chatbot proposal.

## Stack

- Next.js, React, TypeScript, Tailwind CSS
- Supabase Authentication and PostgreSQL with row level security
- Git and GitHub; Vercel can be used for deployment

## Set up

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and enter the Supabase project URL and publishable key. Never use a service role key in a `NEXT_PUBLIC_` variable.
3. Run every file in [supabase/migrations](supabase/migrations) in the Supabase SQL editor, oldest first (the file names start with the date), or apply them with the Supabase CLI. Each one is safe to run again. [The first one](supabase/migrations/202612070001_seniorassist_core.sql) upgrades the existing services and announcements without discarding their rows, creates missing profile and request fields, and applies role and request policies; the later ones add service details, eligibility, the activity log, staff replies and the table relationships described under [Data model](#data-model).
4. Create a normal account through the signup screen.
5. Promote the first administrator in the Supabase SQL editor, replacing the email with that account's email:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'admin@example.com';
   ```

6. Allow the password reset link: in Supabase, open **Authentication → URL Configuration** and add `http://localhost:3000/reset-password` to **Redirect URLs** (and your deployed address, such as `https://your-site.vercel.app/reset-password`). Without it, the "Forgot your password?" email opens the Site URL instead of the page where people choose a new password.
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
