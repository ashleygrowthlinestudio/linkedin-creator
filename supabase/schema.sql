-- Users table (extends Supabase auth.users)
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  created_at timestamp with time zone default now()
);

-- User profiles with course progress
create table if not exists public.user_profiles (
  user_id uuid references public.users on delete cascade primary key,
  positioning_statement text,
  voice_profile_json jsonb,
  completed_modules integer[] default '{}',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Posts created during the course
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users on delete cascade not null,
  draft_content text not null,
  scores_json jsonb,
  published boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Voice notes for exercises
create table if not exists public.voice_notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users on delete cascade not null,
  module integer not null,
  question_id text not null,
  audio_url text not null,
  transcription text,
  created_at timestamp with time zone default now()
);

-- Row Level Security policies
alter table public.users enable row level security;
alter table public.user_profiles enable row level security;
alter table public.posts enable row level security;
alter table public.voice_notes enable row level security;

-- Users can only read/update their own data
create policy "Users can read own data" on public.users
  for select using (auth.uid() = id);

create policy "Users can read own profile" on public.user_profiles
  for select using (auth.uid() = user_id);

create policy "Users can update own profile" on public.user_profiles
  for update using (auth.uid() = user_id);

create policy "Users can insert own profile" on public.user_profiles
  for insert with check (auth.uid() = user_id);

create policy "Users can read own posts" on public.posts
  for select using (auth.uid() = user_id);

create policy "Users can insert own posts" on public.posts
  for insert with check (auth.uid() = user_id);

create policy "Users can update own posts" on public.posts
  for update using (auth.uid() = user_id);

create policy "Users can read own voice notes" on public.voice_notes
  for select using (auth.uid() = user_id);

create policy "Users can insert own voice notes" on public.voice_notes
  for insert with check (auth.uid() = user_id);

-- Function to auto-create user profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email);

  insert into public.user_profiles (user_id)
  values (new.id);

  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
