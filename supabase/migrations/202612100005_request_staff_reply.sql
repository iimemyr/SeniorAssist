-- A written reply from office staff on each request, shown to the senior on their request page.
-- Administrators already have update rights on assistance_requests ("admin update requests"), so no new policy is needed.
-- Run once in the Supabase SQL editor, after the earlier files. Safe to run again.

alter table public.assistance_requests
  add column if not exists staff_reply text,
  add column if not exists replied_at timestamptz;
