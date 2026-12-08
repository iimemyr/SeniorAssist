# SeniorAssist

SeniorAssist is a web application for senior citizen service information, assistance requests, and staff coordination. It follows the revised IT415 final scope: predefined FAQs replace the earlier AI chatbot proposal.

## Stack

- Next.js, React, TypeScript, Tailwind CSS
- Supabase Authentication and PostgreSQL with row level security
- Git and GitHub; Vercel can be used for deployment

## Set up

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and enter the Supabase project URL and publishable key. Never use a service role key in a `NEXT_PUBLIC_` variable.
3. Run [the migration](supabase/migrations/202612070001_seniorassist_core.sql) in the Supabase SQL editor, or apply it with the Supabase CLI. It upgrades the existing services and announcements without discarding their rows, creates missing profile and request fields, and applies role and request policies.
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
