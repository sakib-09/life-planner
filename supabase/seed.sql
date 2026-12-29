-- Fake sample data for LOCAL development and automated tests only.
-- `npm run db:reset` loads it into the local Docker database. It never runs
-- against your hosted Supabase project.
--
-- Local demo login:  demo@example.com  /  demo-password-123

-- The demo user (fixed id so tests can refer to it).
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
) values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-4111-8111-111111111111',
  'authenticated', 'authenticated', 'demo@example.com',
  extensions.crypt('demo-password-123', extensions.gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(),
  '', '', '', '', '', '', '', ''
);

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values (
  gen_random_uuid(),
  '11111111-1111-4111-8111-111111111111',
  '11111111-1111-4111-8111-111111111111',
  '{"sub":"11111111-1111-4111-8111-111111111111","email":"demo@example.com","email_verified":true}',
  'email', now(), now(), now()
);

insert into public.settings (user_id, display_name, time_zone)
values ('11111111-1111-4111-8111-111111111111', 'Demo', 'America/Toronto');

-- Sample items, placed relative to "today" in the demo user's time zone.
do $$
declare
  uid   constant uuid := '11111111-1111-4111-8111-111111111111';
  tz    constant text := 'America/Toronto';
  today date := (now() at time zone tz)::date;
begin
  insert into public.items (user_id, type, title, planned_date, start_at, end_at, due_at, estimated_minutes, status, notes) values
    (uid, 'shift',    'Work shift (sample)',                today,     (today + time '16:00') at time zone tz, (today + time '22:00') at time zone tz, null, null, 'planned', null),
    (uid, 'class',    'Lecture: Intro to Networking (sample)', today,  (today + time '10:00') at time zone tz, (today + time '11:15') at time zone tz, null, null, 'planned', 'Room 101'),
    (uid, 'task',     'Read chapter 4 (sample)',            today,     null, null, null, 60, 'planned', 'Pages 1-30'),
    (uid, 'task',     'Practice subnetting questions (sample)', today, null, null, null, 30, 'planned', null),
    (uid, 'task',     'Buy groceries (sample)',             today,     null, null, null, 20, 'done', null),
    (uid, 'task',     'Email lab partner (sample)',         today - 1, null, null, null, 10, 'planned', null),
    (uid, 'deadline', 'Essay draft due (sample)',           today + 2, null, null, (today + 2 + time '23:59') at time zone tz, null, 'planned', null),
    (uid, 'deadline', 'Quiz 3 closes (sample)',             today + 5, null, null, (today + 5 + time '17:00') at time zone tz, null, 'planned', null),
    (uid, 'shift',    'Work shift (sample)',                today + 1, (today + 1 + time '09:00') at time zone tz, (today + 1 + time '17:00') at time zone tz, null, null, 'planned', null),
    (uid, 'task',     'Set up home lab VM (sample)',        today + 3, null, null, null, 90, 'planned', null);

  update public.items set completed_at = now() where user_id = uid and status = 'done';
end $$;
