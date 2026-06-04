-- Delete expense and splits in one call (avoids RLS issues on cascade delete)

create or replace function public.delete_expense(p_expense_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if not exists (
    select 1
    from public.expenses e
    where e.id = p_expense_id
      and public.is_trip_member(e.trip_id)
  ) then
    raise exception 'Expense not found or access denied';
  end if;

  delete from public.expense_splits where expense_id = p_expense_id;
  delete from public.expenses where id = p_expense_id;
end;
$$;

grant execute on function public.delete_expense(uuid) to authenticated;
