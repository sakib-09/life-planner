-- Database security tests (pgTAP). Run with: npm run test:db
-- Needs the local database running with seed data (npm run db:reset).
-- Everything runs inside a transaction that is rolled back at the end.
begin;
create extension if not exists pgtap with schema extensions;

select plan(11);

-- --- One user per copy -------------------------------------------------------
select throws_ok(
  $$ insert into auth.users (id, instance_id, aud, role, email)
     values ('33333333-3333-4333-8333-333333333333', '00000000-0000-0000-0000-000000000000',
             'authenticated', 'authenticated', 'intruder@example.com') $$,
  'P0001', null,
  'a second account cannot be created'
);

-- --- RLS is switched on ------------------------------------------------------
select ok((select relrowsecurity from pg_class where oid = 'public.items'::regclass), 'RLS is on for items');
select ok((select relrowsecurity from pg_class where oid = 'public.settings'::regclass), 'RLS is on for settings');

-- --- Another signed-in user (a forged token for a different id) --------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}';

select is((select count(*)::int from public.items), 0, 'another user sees none of the owner''s items');
select is((select count(*)::int from public.settings), 0, 'another user sees none of the owner''s settings');

update public.items set title = 'changed by someone else'
  where user_id = '11111111-1111-4111-8111-111111111111';
delete from public.items where user_id = '11111111-1111-4111-8111-111111111111';

select throws_ok(
  $$ insert into public.items (user_id, title) values ('11111111-1111-4111-8111-111111111111', 'planted') $$,
  '42501', null,
  'another user cannot add items to the owner''s planner'
);

-- --- Signed-out visitor -------------------------------------------------------
reset role;
set local role anon;
select throws_ok($$ select * from public.items $$, '42501', null, 'signed-out visitors cannot read items');
select throws_ok($$ select * from public.settings $$, '42501', null, 'signed-out visitors cannot read settings');

-- --- The owner -----------------------------------------------------------------
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}';

select is((select count(*)::int from public.items), 10, 'the owner still has all 10 sample items (nothing deleted)');
select is(
  (select count(*)::int from public.items where title = 'changed by someone else'), 0,
  'nothing was changed by the other user'
);
select lives_ok(
  $$ insert into public.items (title, planned_date) values ('Owner task', current_date) $$,
  'the owner can add an item (user_id is filled in automatically)'
);

select * from finish();
rollback;
