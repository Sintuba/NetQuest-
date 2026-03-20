create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create table if not exists public.domains (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  weight int check (weight between 0 and 100),
  sort_order int not null default 0,
  exam_version text not null default 'N10-009',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  exam_target_date date,
  study_goal_minutes int not null default 20 check (study_goal_minutes between 5 and 180),
  daily_notification_enabled boolean not null default true,
  review_notification_enabled boolean not null default true,
  locale text not null default 'ja-JP',
  current_level int not null default 1 check (current_level between 1 and 5),
  preferred_exam_mode text not null default 'practice' check (preferred_exam_mode in ('practice', 'timed', 'mixed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vocabulary (
  id uuid primary key default gen_random_uuid(),
  domain_id uuid references public.domains (id) on delete set null,
  word_name_en text not null unique,
  word_name_ja text,
  definition text not null,
  exam_tips text,
  related_links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  domain_id uuid not null references public.domains (id) on delete restrict,
  slug text not null unique,
  title text not null,
  scenario_body text not null,
  canonical_answer text not null,
  why_it_matters text not null,
  mission_type text not null default 'hybrid' check (mission_type in ('hybrid', 'multiple_choice', 'free_text')),
  difficulty_level int not null default 1 check (difficulty_level between 1 and 5),
  estimated_time_sec int not null default 300 check (estimated_time_sec between 30 and 7200),
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  version int not null default 1 check (version > 0),
  rubric jsonb not null default '{"required_points":[],"keywords":[],"common_mistakes":[]}'::jsonb,
  options jsonb not null default '[]'::jsonb,
  explanation_blocks jsonb not null default '[]'::jsonb,
  ai_prompt_version text,
  created_by uuid references auth.users (id) on delete set null,
  reviewed_by uuid references auth.users (id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mission_vocabulary (
  mission_id uuid not null references public.missions (id) on delete cascade,
  vocabulary_id uuid not null references public.vocabulary (id) on delete cascade,
  display_order int not null default 0,
  is_required boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (mission_id, vocabulary_id)
);

create table if not exists public.user_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_id uuid not null references public.missions (id) on delete cascade,
  is_correct boolean,
  answer_text text,
  selected_option_ids jsonb not null default '[]'::jsonb,
  confidence_level int check (confidence_level between 1 and 3),
  self_score numeric(5,2) check (self_score between 0 and 100),
  ai_score numeric(5,2) check (ai_score between 0 and 100),
  ai_feedback jsonb not null default '{}'::jsonb,
  time_taken_sec int check (time_taken_sec between 0 and 14400),
  paused_ms int not null default 0 check (paused_ms >= 0),
  started_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.review_queue (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  vocabulary_id uuid not null references public.vocabulary (id) on delete cascade,
  mission_id uuid references public.missions (id) on delete set null,
  source_answer_id uuid references public.user_answers (id) on delete set null,
  review_type text not null default 'retry' check (review_type in ('retry', 'spaced_repetition', 'quick_quiz')),
  scheduled_offsets_days int[] not null default array[3, 7],
  due_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'completed', 'skipped', 'expired')),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, vocabulary_id, due_at, review_type)
);

create table if not exists public.exam_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mode text not null default 'timed' check (mode in ('timed', 'untimed')),
  duration_sec int check (duration_sec between 60 and 10800),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'abandoned')),
  score numeric(5,2) check (score between 0 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.exam_session_items (
  id uuid primary key default gen_random_uuid(),
  exam_session_id uuid not null references public.exam_sessions (id) on delete cascade,
  mission_id uuid not null references public.missions (id) on delete restrict,
  display_order int not null,
  answer_id uuid references public.user_answers (id) on delete set null,
  flagged boolean not null default false,
  created_at timestamptz not null default now(),
  unique (exam_session_id, display_order)
);

create table if not exists public.ai_prompt_versions (
  id uuid primary key default gen_random_uuid(),
  prompt_key text not null,
  version text not null,
  system_prompt text not null,
  rubric_template jsonb not null default '{}'::jsonb,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  unique (prompt_key, version)
);

create table if not exists public.ai_generation_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  mission_id uuid references public.missions (id) on delete set null,
  answer_id uuid references public.user_answers (id) on delete set null,
  prompt_key text not null,
  prompt_version text,
  model_name text not null,
  latency_ms int,
  input_tokens int,
  output_tokens int,
  cache_hit boolean not null default false,
  success boolean not null default true,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_domains_exam_version on public.domains (exam_version, sort_order);
create index if not exists idx_vocabulary_domain_id on public.vocabulary (domain_id);
create index if not exists idx_missions_domain_status on public.missions (domain_id, status);
create index if not exists idx_missions_status_published_at on public.missions (status, published_at desc);
create index if not exists idx_user_answers_user_id_created_at on public.user_answers (user_id, created_at desc);
create index if not exists idx_user_answers_mission_id on public.user_answers (mission_id);
create index if not exists idx_review_queue_user_due_at on public.review_queue (user_id, due_at);
create index if not exists idx_exam_sessions_user_id_started_at on public.exam_sessions (user_id, started_at desc);
create index if not exists idx_exam_session_items_session_order on public.exam_session_items (exam_session_id, display_order);
create index if not exists idx_ai_generation_logs_user_created_at on public.ai_generation_logs (user_id, created_at desc);

create trigger domains_set_updated_at
before update on public.domains
for each row
execute function public.set_updated_at();

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create trigger vocabulary_set_updated_at
before update on public.vocabulary
for each row
execute function public.set_updated_at();

create trigger missions_set_updated_at
before update on public.missions
for each row
execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)))
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

create or replace function public.calculate_readiness_percentage(p_user_id uuid)
returns integer
language sql
stable
as $$
  with scored_answers as (
    select
      ua.user_id,
      case when ua.is_correct then 1 else 0 end as correct_flag,
      coalesce(m.difficulty_level, 1) as difficulty_level,
      coalesce(ua.confidence_level, 2) as confidence_level,
      coalesce(ua.time_taken_sec, m.estimated_time_sec, 60) as actual_time_sec,
      coalesce(m.estimated_time_sec, 60) as expected_time_sec
    from public.user_answers ua
    join public.missions m on m.id = ua.mission_id
    where ua.user_id = p_user_id
  ),
  weighted_scores as (
    select
      avg(
        least(
          100,
          greatest(
            0,
            (correct_flag * 55)
            + (difficulty_level * 7)
            + (confidence_level * 8)
            + case
                when actual_time_sec <= expected_time_sec then 17
                when actual_time_sec <= expected_time_sec * 1.5 then 10
                else 3
              end
          )
        )
      ) as readiness_score
    from scored_answers
  )
  select coalesce(round(readiness_score)::int, 0)
  from weighted_scores;
$$;

alter table public.domains enable row level security;
alter table public.profiles enable row level security;
alter table public.vocabulary enable row level security;
alter table public.missions enable row level security;
alter table public.mission_vocabulary enable row level security;
alter table public.user_answers enable row level security;
alter table public.review_queue enable row level security;
alter table public.exam_sessions enable row level security;
alter table public.exam_session_items enable row level security;
alter table public.ai_prompt_versions enable row level security;
alter table public.ai_generation_logs enable row level security;

create policy "domains are readable by authenticated users"
on public.domains
for select
to authenticated
using (true);

create policy "admins can manage domains"
on public.domains
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "vocabulary is readable by authenticated users"
on public.vocabulary
for select
to authenticated
using (true);

create policy "admins can manage vocabulary"
on public.vocabulary
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "published missions are readable by authenticated users"
on public.missions
for select
to authenticated
using (status = 'published' or public.is_admin());

create policy "admins can manage missions"
on public.missions
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "mission vocabulary is readable with published missions"
on public.mission_vocabulary
for select
to authenticated
using (
  exists (
    select 1
    from public.missions m
    where m.id = mission_id
      and (m.status = 'published' or public.is_admin())
  )
);

create policy "admins can manage mission vocabulary"
on public.mission_vocabulary
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "users can view their own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "users can create their own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = user_id or public.is_admin());

create policy "users can update their own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "users can view their own answers"
on public.user_answers
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "users can insert their own answers"
on public.user_answers
for insert
to authenticated
with check (auth.uid() = user_id or public.is_admin());

create policy "users can update their own answers"
on public.user_answers
for update
to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "users can view their own review queue"
on public.review_queue
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "users can insert their own review queue"
on public.review_queue
for insert
to authenticated
with check (auth.uid() = user_id or public.is_admin());

create policy "users can update their own review queue"
on public.review_queue
for update
to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "users can view their own exam sessions"
on public.exam_sessions
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "users can create their own exam sessions"
on public.exam_sessions
for insert
to authenticated
with check (auth.uid() = user_id or public.is_admin());

create policy "users can update their own exam sessions"
on public.exam_sessions
for update
to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "users can view items for their own exam sessions"
on public.exam_session_items
for select
to authenticated
using (
  exists (
    select 1
    from public.exam_sessions es
    where es.id = exam_session_id
      and (es.user_id = auth.uid() or public.is_admin())
  )
);

create policy "users can manage items for their own exam sessions"
on public.exam_session_items
for all
to authenticated
using (
  exists (
    select 1
    from public.exam_sessions es
    where es.id = exam_session_id
      and (es.user_id = auth.uid() or public.is_admin())
  )
)
with check (
  exists (
    select 1
    from public.exam_sessions es
    where es.id = exam_session_id
      and (es.user_id = auth.uid() or public.is_admin())
  )
);

create policy "prompt versions are readable by admins"
on public.ai_prompt_versions
for select
to authenticated
using (public.is_admin());

create policy "admins can manage prompt versions"
on public.ai_prompt_versions
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "users can view their own ai logs"
on public.ai_generation_logs
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "admins can manage ai logs"
on public.ai_generation_logs
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

comment on function public.calculate_readiness_percentage(uuid) is
'Deterministic readiness score using correctness, difficulty, confidence, and response time.';

