-- Social layer for the Lintasku community. Precise GPS points remain private to their owner.
create table if not exists public.user_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint user_follows_no_self check (follower_id <> following_id)
);

create table if not exists public.activity_kudos (
  activity_id uuid not null references public.activities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (activity_id, user_id)
);

create index if not exists user_follows_following_idx on public.user_follows(following_id);
create index if not exists activity_kudos_activity_idx on public.activity_kudos(activity_id);

alter table public.user_follows enable row level security;
alter table public.activity_kudos enable row level security;

-- Profiles contain only public-facing profile fields; never store email or secrets here.
drop policy if exists profiles_select_discoverable on public.profiles;
create policy profiles_select_discoverable on public.profiles
  for select to authenticated using (true);

drop policy if exists activities_select_visible on public.activities;
create policy activities_select_visible on public.activities
  for select to authenticated using (
    auth.uid() = user_id
    or visibility = 'public'
    or (visibility = 'followers' and exists (
      select 1 from public.user_follows f
      where f.follower_id = auth.uid() and f.following_id = activities.user_id
    ))
  );

create policy follows_select_own on public.user_follows
  for select to authenticated using (auth.uid() = follower_id or auth.uid() = following_id);
create policy follows_insert_own on public.user_follows
  for insert to authenticated with check (auth.uid() = follower_id and follower_id <> following_id);
create policy follows_delete_own on public.user_follows
  for delete to authenticated using (auth.uid() = follower_id);

create policy kudos_select_visible on public.activity_kudos
  for select to authenticated using (exists (
    select 1 from public.activities a where a.id = activity_id
    and (a.user_id = auth.uid() or a.visibility = 'public'
      or (a.visibility = 'followers' and exists (
        select 1 from public.user_follows f
        where f.follower_id = auth.uid() and f.following_id = a.user_id
      )))
  ));
create policy kudos_insert_own on public.activity_kudos
  for insert to authenticated with check (
    auth.uid() = user_id and exists (
      select 1 from public.activities a where a.id = activity_id
      and a.user_id <> auth.uid()
      and (a.visibility = 'public' or (a.visibility = 'followers' and exists (
        select 1 from public.user_follows f
        where f.follower_id = auth.uid() and f.following_id = a.user_id
      )))
    )
  );
create policy kudos_delete_own on public.activity_kudos
  for delete to authenticated using (auth.uid() = user_id);

grant select on public.user_follows, public.activity_kudos to authenticated;
grant insert, delete on public.user_follows, public.activity_kudos to authenticated;
