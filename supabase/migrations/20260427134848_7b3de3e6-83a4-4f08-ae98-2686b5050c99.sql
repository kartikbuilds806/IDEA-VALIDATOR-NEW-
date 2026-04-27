
-- Profiles table
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null default '',
  daily_count integer not null default 0,
  last_validated date,
  created_at timestamptz not null default now()
);

-- Ideas table
create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  idea_text text not null,
  domain text,
  created_at timestamptz not null default now()
);

-- Reports table
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid references public.ideas(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  score integer check (score >= 0 and score <= 100),
  target_users text,
  problem_solved text,
  features jsonb not null default '[]'::jsonb,
  tech_stack jsonb not null default '[]'::jsonb,
  monetization text,
  risks jsonb not null default '[]'::jsonb,
  improvements jsonb not null default '[]'::jsonb,
  mvp_roadmap jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.ideas enable row level security;
alter table public.reports enable row level security;

-- Profiles policies
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Ideas policies
create policy "Users can view own ideas" on public.ideas for select using (auth.uid() = user_id);
create policy "Users can insert own ideas" on public.ideas for insert with check (auth.uid() = user_id);
create policy "Users can update own ideas" on public.ideas for update using (auth.uid() = user_id);
create policy "Users can delete own ideas" on public.ideas for delete using (auth.uid() = user_id);

-- Reports policies
create policy "Users can view own reports" on public.reports for select using (auth.uid() = user_id);
create policy "Users can insert own reports" on public.reports for insert with check (auth.uid() = user_id);
create policy "Users can update own reports" on public.reports for update using (auth.uid() = user_id);
create policy "Users can delete own reports" on public.reports for delete using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
