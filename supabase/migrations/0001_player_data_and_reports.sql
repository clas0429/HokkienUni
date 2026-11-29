create table if not exists public.player_game_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);

alter table public.player_game_data enable row level security;
revoke all on public.player_game_data from anon, authenticated;
grant select, insert, update on public.player_game_data to authenticated;

create policy "Players can read their own game data"
  on public.player_game_data for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Players can create their own game data"
  on public.player_game_data for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Players can update their own game data"
  on public.player_game_data for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.line_reports (
  id uuid primary key default gen_random_uuid(),
  story_id text not null,
  episode_id text not null,
  line_id text not null,
  issue_type text not null check (issue_type in ('wording', 'translation', 'pronunciation', 'explanation')),
  details text not null default '' check (char_length(details) <= 2000),
  created_at timestamptz not null default now()
);

alter table public.line_reports enable row level security;
revoke all on public.line_reports from anon, authenticated;
grant insert on public.line_reports to anon, authenticated;
create policy "Anyone can submit an anonymous line report"
  on public.line_reports for insert to anon, authenticated
  with check (
    char_length(story_id) between 1 and 100 and
    char_length(episode_id) between 1 and 100 and
    char_length(line_id) between 1 and 120
  );
