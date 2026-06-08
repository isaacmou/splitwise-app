-- Per-expense and per-payment currency (mixed-currency trips)

alter table public.expenses
  add column currency text;

update public.expenses e
set currency = t.currency
from public.trips t
where e.trip_id = t.id;

alter table public.expenses
  alter column currency set not null,
  alter column currency set default 'USD';

alter table public.payments
  add column currency text;

update public.payments p
set currency = t.currency
from public.trips t
where p.trip_id = t.id;

alter table public.payments
  alter column currency set not null,
  alter column currency set default 'USD';
