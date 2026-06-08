-- Trip owners can update name and currency
create policy "Owners can update trips"
  on public.trips for update
  to authenticated
  using (
    exists (
      select 1 from public.trip_members
      where trip_id = id and user_id = auth.uid() and role = 'owner'
    )
  )
  with check (
    exists (
      select 1 from public.trip_members
      where trip_id = id and user_id = auth.uid() and role = 'owner'
    )
  );
