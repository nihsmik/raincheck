-- This project does not auto-grant new tables to the API roles, so give the
-- service role (Edge Functions, admin scripts) full access explicitly.
grant all on public.profiles, public.bets, public.withdrawals, public.transactions, public.analytics_events to service_role;
grant usage, select on all sequences in schema public to service_role;
