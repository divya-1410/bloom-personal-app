-- LOCAL throwaway Postgres only (it stubs Supabase's auth schema). Never run on your project.
create schema auth;
create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
create role authenticated;
create publication supabase_realtime;
\i supabase/schema.sql
\i supabase/schema.sql
grant usage on schema public, auth to authenticated;
grant all on all tables in schema public to authenticated;
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
set role authenticated;
set app.uid = '00000000-0000-0000-0000-00000000000a';
insert into bloom_user_state (user_id, state) values (auth.uid(), '{}');
set app.uid = '00000000-0000-0000-0000-00000000000b';
do $$
declare n int;
begin
  select count(*) into n from bloom_user_state; assert n = 0, 'B can read A';
  update bloom_user_state set state = '{"x":1}'; get diagnostics n = row_count; assert n = 0, 'B can update A';
  delete from bloom_user_state; get diagnostics n = row_count; assert n = 0, 'B can delete A';
  select count(*) into n from profiles; assert n = 1, 'B sees other profiles';
  begin
    insert into bloom_user_state (user_id, state) values ('00000000-0000-0000-0000-00000000000a', '{}');
    raise exception 'B can insert as A';
  exception when insufficient_privilege then null;
  end;
end $$;
\echo RLS TESTS PASSED
