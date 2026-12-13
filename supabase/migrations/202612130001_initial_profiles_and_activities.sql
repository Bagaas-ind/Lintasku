create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default 'Pengguna Lintasku',
 username text unique,
 avatar_url text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.activities (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 sport_type text not null check (sport_type in ('running','cycling','trail_running','swimming')),
 title text,
 started_at timestamptz not null,
 finished_at timestamptz,
 duration_seconds integer not null default 0 check (duration_seconds >= 0),
 distance_meters double precision check (distance_meters is null or distance_meters >= 0),
 visibility text not null default 'private' check (visibility in ('private','followers','public')),
 recording_source text not null default 'phone_gps' check (recording_source in ('phone_gps','manual','imported')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.activity_points (
 id bigint generated always as identity primary key,
 activity_id uuid not null references public.activities(id) on delete cascade,
 recorded_at timestamptz not null,
 latitude double precision not null check (latitude between -90 and 90),
 longitude double precision not null check (longitude between -180 and 180),
 altitude_meters double precision,
 accuracy_meters double precision check (accuracy_meters is null or accuracy_meters >= 0),
 unique(activity_id,recorded_at)
);

create index if not exists activities_user_started_idx on public.activities(user_id,started_at desc);
create index if not exists activity_points_activity_recorded_idx on public.activity_points(activity_id,recorded_at);

alter table public.profiles enable row level security;
alter table public.activities enable row level security;
alter table public.activity_points enable row level security;

create policy "profiles_select_own" on public.profiles for select to authenticated using (auth.uid()=id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (auth.uid()=id);
create policy "profiles_update_own" on public.profiles for update to authenticated using (auth.uid()=id) with check (auth.uid()=id);

create policy "activities_select_own" on public.activities for select to authenticated using (auth.uid()=user_id);
create policy "activities_insert_own" on public.activities for insert to authenticated with check (auth.uid()=user_id);
create policy "activities_update_own" on public.activities for update to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "activities_delete_own" on public.activities for delete to authenticated using (auth.uid()=user_id);

create policy "activity_points_select_own" on public.activity_points for select to authenticated using (
 exists(select 1 from public.activities a where a.id=activity_id and a.user_id=auth.uid())
);
create policy "activity_points_insert_own" on public.activity_points for insert to authenticated with check (
 exists(select 1 from public.activities a where a.id=activity_id and a.user_id=auth.uid())
);
create policy "activity_points_delete_own" on public.activity_points for delete to authenticated using (
 exists(select 1 from public.activities a where a.id=activity_id and a.user_id=auth.uid())
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.profiles(id,display_name)
 values(new.id,coalesce(nullif(new.raw_user_meta_data->>'display_name',''),'Pengguna Lintasku'));
 return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

grant select,insert,update on public.profiles to authenticated;
grant select,insert,update,delete on public.activities to authenticated;
grant select,insert,delete on public.activity_points to authenticated;