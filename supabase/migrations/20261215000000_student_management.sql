-- Migration 1/3: preserve the existing students table and add soft-delete
-- columns only if they are missing. This file does not rename or convert
-- date_of_birth or any other existing column.

alter table public.students
  add column if not exists is_deleted boolean not null default false,
  add column if not exists deleted_at timestamptz,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists students_is_deleted_idx
  on public.students (is_deleted);

create or replace function public.set_students_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_students_updated_at on public.students;

create trigger set_students_updated_at
before update on public.students
for each row
execute function public.set_students_updated_at();

-- Enable RLS early. Before migration 2/3, no public or authenticated policy
-- is installed, so partially applied migrations fail closed.
alter table public.students enable row level security;
