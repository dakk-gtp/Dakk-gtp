-- Run this in Supabase SQL Editor.
create table if not exists public.payment_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 utr text not null unique,
 plan text not null check (plan in ('pro_monthly','power_monthly')),
 amount_inr integer not null check (amount_inr in (99,199)),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(),
 reviewed_at timestamptz
);
alter table public.payment_requests enable row level security;

-- Signed-in users can submit requests through the server only.
-- Do not grant public INSERT/UPDATE/DELETE policies.
create policy "Users can view their own payment requests"
on public.payment_requests for select
to authenticated
using (auth.uid() = user_id);

-- Membership table: activation is performed only by a trusted admin workflow.
create table if not exists public.memberships (
 user_id uuid primary key references auth.users(id) on delete cascade,
 plan text not null,
 expires_at timestamptz not null,
 updated_at timestamptz not null default now()
);
alter table public.memberships enable row level security;
create policy "Users can view their own membership"
on public.memberships for select
to authenticated
using (auth.uid() = user_id);

-- Keep service-role key secret. Never put it in browser code.
