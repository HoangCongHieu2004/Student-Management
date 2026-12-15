-- Migration 3/3: owner-only RLS and least-privilege table grants.
-- NULL-owner rows remain inaccessible and cannot be claimed by an account.

alter table public.students enable row level security;

drop policy if exists "students_anon_select" on public.students;
drop policy if exists "students_anon_insert" on public.students;
drop policy if exists "students_anon_update" on public.students;
drop policy if exists "students_anon_delete" on public.students;
drop policy if exists "students_authenticated_select" on public.students;
drop policy if exists "students_authenticated_insert" on public.students;
drop policy if exists "students_authenticated_update" on public.students;
drop policy if exists "students_authenticated_delete" on public.students;

-- Remove inherited/public and role-specific table privileges, then grant only
-- the operations needed by authenticated users.
revoke all on table public.students from public;
revoke all on table public.students from anon;
revoke all on table public.students from authenticated;

grant select, insert, update, delete on table public.students
  to authenticated;

create policy "students_authenticated_select"
on public.students
for select
to authenticated
using (user_id = auth.uid());

create policy "students_authenticated_insert"
on public.students
for insert
to authenticated
with check (
  auth.uid() is not null
  and (user_id is null or user_id = auth.uid())
);

create policy "students_authenticated_update"
on public.students
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "students_authenticated_delete"
on public.students
for delete
to authenticated
using (user_id = auth.uid());
