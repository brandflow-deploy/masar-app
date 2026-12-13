-- Masar: customer + links on income rows (same as suppliers on expenses)
-- Run once in the Supabase SQL editor for the Masar project.
-- Safe to run more than once.

alter table public.calc_incomes add column if not exists customer     text;
alter table public.calc_incomes add column if not exists link_page    text;
alter table public.calc_incomes add column if not exists link_product text;
