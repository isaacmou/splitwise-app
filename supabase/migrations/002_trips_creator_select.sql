-- Allow trip creators to read their trip before they are added to trip_members
-- (required for INSERT ... RETURNING / .select() after create)

create policy "Creators can view own trips"
  on public.trips for select
  to authenticated
  using (auth.uid() = created_by);
