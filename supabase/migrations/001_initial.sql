-- Trip Split: initial schema, RLS, and helper functions

create extension if not exists "pgcrypto";

-- Profiles (synced from auth.users)
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now()
);

-- Trips
create table public.trips (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  currency text not null default 'USD',
  invite_code text not null unique,
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

create index trips_invite_code_idx on public.trips (invite_code);

-- Trip members
create table public.trip_members (
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);

-- Expenses
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  paid_by uuid not null references public.profiles (id),
  amount numeric(12, 2) not null check (amount > 0),
  description text not null default '',
  created_at timestamptz not null default now()
);

create index expenses_trip_id_idx on public.expenses (trip_id);

-- Expense splits
create table public.expense_splits (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses (id) on delete cascade,
  user_id uuid not null references public.profiles (id),
  share_amount numeric(12, 2) not null check (share_amount >= 0),
  unique (expense_id, user_id)
);

create index expense_splits_expense_id_idx on public.expense_splits (expense_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      split_part(coalesce(new.email, 'user'), '@', 1)
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Membership check helper
create or replace function public.is_trip_member(p_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trip_members
    where trip_id = p_trip_id and user_id = auth.uid()
  );
$$;

-- Join trip by invite code (bypasses RLS for insert when code is valid)
create or replace function public.join_trip_by_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trip_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select id into v_trip_id
  from public.trips
  where invite_code = upper(trim(p_code));

  if v_trip_id is null then
    raise exception 'Invalid invite code';
  end if;

  insert into public.trip_members (trip_id, user_id, role)
  values (v_trip_id, auth.uid(), 'member')
  on conflict (trip_id, user_id) do nothing;

  return v_trip_id;
end;
$$;

grant execute on function public.join_trip_by_code(text) to authenticated;

-- RLS
alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;

-- Profiles
create policy "Users can view all profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Trips
create policy "Members can view trips"
  on public.trips for select
  to authenticated
  using (public.is_trip_member(id));

create policy "Creators can view own trips"
  on public.trips for select
  to authenticated
  using (auth.uid() = created_by);

create policy "Authenticated users can create trips"
  on public.trips for insert
  to authenticated
  with check (auth.uid() = created_by);

-- Trip members
create policy "Members can view trip members"
  on public.trip_members for select
  to authenticated
  using (public.is_trip_member(trip_id));

create policy "Owners can add members"
  on public.trip_members for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and (
      exists (
        select 1 from public.trips t
        where t.id = trip_id and t.created_by = auth.uid()
      )
      or public.is_trip_member(trip_id)
    )
  );

-- Expenses
create policy "Members can view expenses"
  on public.expenses for select
  to authenticated
  using (public.is_trip_member(trip_id));

create policy "Members can create expenses"
  on public.expenses for insert
  to authenticated
  with check (public.is_trip_member(trip_id));

create policy "Members can delete own trip expenses"
  on public.expenses for delete
  to authenticated
  using (public.is_trip_member(trip_id));

-- Expense splits
create policy "Members can view splits"
  on public.expense_splits for select
  to authenticated
  using (
    exists (
      select 1 from public.expenses e
      where e.id = expense_id and public.is_trip_member(e.trip_id)
    )
  );

create policy "Members can insert splits"
  on public.expense_splits for insert
  to authenticated
  with check (
    exists (
      select 1 from public.expenses e
      where e.id = expense_id and public.is_trip_member(e.trip_id)
    )
  );

-- Realtime (enable in Supabase dashboard for expenses, expense_splits, trip_members)
alter publication supabase_realtime add table public.expenses;
alter publication supabase_realtime add table public.expense_splits;
alter publication supabase_realtime add table public.trip_members;
