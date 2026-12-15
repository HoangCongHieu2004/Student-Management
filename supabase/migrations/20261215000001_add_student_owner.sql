-- Migration 2/3: add nullable ownership and enforce it in database triggers.
-- Existing rows keep user_id NULL. No existing row or Cloudinary asset is deleted.

alter table public.students
  add column if not exists user_id uuid;

-- Recreate the named constraint with a stable definition on rerun.
alter table public.students
  drop constraint if exists students_user_id_fkey;

alter table public.students
  add constraint students_user_id_fkey
  foreign key (user_id)
  references auth.users(id)
  on delete set null;

create index if not exists students_user_id_idx
  on public.students (user_id);

-- Scope active-code and active-email uniqueness by owner. Existing rows do
-- not participate in these indexes while user_id is NULL.
drop index if exists public.students_active_student_code_uidx;
drop index if exists public.students_active_email_uidx;

create unique index students_active_student_code_uidx
  on public.students (user_id, upper(btrim(student_code)))
  where is_deleted = false and user_id is not null;

create unique index students_active_email_uidx
  on public.students (user_id, lower(btrim(email)))
  where is_deleted = false and user_id is not null;

create or replace function public.enforce_student_owner()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if auth.uid() is null then
      raise exception 'Authentication required'
        using errcode = '42501';
    end if;

    -- Accept omitted ownership, reject an ownership value from another account.
    if new.user_id is not null and new.user_id is distinct from auth.uid() then
      raise exception 'Student ownership cannot be changed'
        using errcode = '42501';
    end if;

    new.user_id = auth.uid();

  elsif tg_op = 'UPDATE' then
    if new.user_id is distinct from old.user_id then
      raise exception 'Student ownership cannot be changed'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_student_owner_insert on public.students;
drop trigger if exists enforce_student_owner_update on public.students;

create trigger enforce_student_owner_insert
before insert on public.students
for each row
execute function public.enforce_student_owner();

create trigger enforce_student_owner_update
before update on public.students
for each row
execute function public.enforce_student_owner();
