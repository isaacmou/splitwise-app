-- Receipt images for expenses (path in private storage bucket)

alter table public.expenses
  add column if not exists receipt_path text;

comment on column public.expenses.receipt_path is
  'Object path in storage bucket receipts, format: {trip_id}/{expense_id}.{ext}';

insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

create policy "Trip members can view receipts"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'receipts'
    and public.is_trip_member(((storage.foldername(name))[1])::uuid)
  );

create policy "Trip members can upload receipts"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'receipts'
    and public.is_trip_member(((storage.foldername(name))[1])::uuid)
  );

create policy "Trip members can update receipts"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'receipts'
    and public.is_trip_member(((storage.foldername(name))[1])::uuid)
  )
  with check (
    bucket_id = 'receipts'
    and public.is_trip_member(((storage.foldername(name))[1])::uuid)
  );

create policy "Trip members can delete receipts"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'receipts'
    and public.is_trip_member(((storage.foldername(name))[1])::uuid)
  );
