-- Recorded settle-up payments between trip members

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  from_user_id uuid not null references public.profiles (id),
  to_user_id uuid not null references public.profiles (id),
  amount numeric(12, 2) not null check (amount > 0),
  note text not null default '',
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  check (from_user_id <> to_user_id)
);

create index payments_trip_id_idx on public.payments (trip_id);

alter table public.payments enable row level security;

create policy "Members can view payments"
  on public.payments for select
  to authenticated
  using (public.is_trip_member(trip_id));

create policy "Members can record payments"
  on public.payments for insert
  to authenticated
  with check (
    public.is_trip_member(trip_id)
    and auth.uid() = created_by
    and exists (
      select 1 from public.trip_members tm
      where tm.trip_id = payments.trip_id and tm.user_id = from_user_id
    )
    and exists (
      select 1 from public.trip_members tm
      where tm.trip_id = payments.trip_id and tm.user_id = to_user_id
    )
  );

create policy "Creator can delete own payment"
  on public.payments for delete
  to authenticated
  using (
    public.is_trip_member(trip_id)
    and auth.uid() = created_by
  );

alter publication supabase_realtime add table public.payments;
