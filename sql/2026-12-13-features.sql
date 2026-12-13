-- Masar: columns for the 2026-12 features (suppliers, links, task time)
-- Run once in the Supabase SQL editor for the Masar project.
-- Safe to run more than once.

alter table public.tasks          add column if not exists time text;
alter table public.calc_expenses  add column if not exists sup text;
alter table public.calc_expenses  add column if not exists link_page text;
alter table public.calc_expenses  add column if not exists link_product text;
