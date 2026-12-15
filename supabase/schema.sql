-- ============================================================================
-- Sanjana Chinta Portfolio — Complete Supabase PostgreSQL Schema & RLS Policies
-- ============================================================================
-- Run this script in your Supabase Dashboard -> SQL Editor.
-- After running, create an Admin user in Authentication -> Users.

create extension if not exists "pgcrypto";

-- Helper function: verify authenticated admin user
-- Note: By default, any authenticated user in your single-admin Supabase project
-- is the portfolio owner (disable public signups in Supabase Auth Settings).
-- For extra strictness, you can restrict by your specific email below:
-- auth.jwt() ->> 'email' = 'sanjanachinta127@gmail.com'
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
as $$
  select auth.role() = 'authenticated';
$$;

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id text primary key default 'default-profile',
  full_name text not null,
  headline text not null,
  hero_subtitle text not null,
  intro text not null,
  about_me text not null,
  email text not null,
  location text not null default '',
  linkedin_url text not null default '',
  github_url text not null default '',
  avatar_url text not null default '',
  resume_url text not null default '',
  languages jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. PROJECTS TABLE
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  short_description text not null,
  description text not null,
  problem_solved text not null default '',
  features jsonb not null default '[]'::jsonb,
  technologies jsonb not null default '[]'::jsonb,
  contribution text not null default '',
  status_label text not null default '',
  image_url text not null default '',
  github_url text not null default '',
  live_demo_url text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. SKILLS TABLE
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  icon_key text not null default 'code',
  is_visible boolean not null default true,
  sort_order integer not null default 0
);

-- 4. EDUCATION TABLE
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  degree text not null,
  institution text not null,
  timeframe text not null,
  status text not null,
  score text not null default '',
  details text not null default '',
  sort_order integer not null default 0
);

-- 5. EXPERIENCE TABLE
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  role text not null,
  duration text not null,
  work_mode text not null default '',
  description text not null,
  highlights jsonb not null default '[]'::jsonb,
  certificate_url text not null default '',
  sort_order integer not null default 0
);

-- 6. CERTIFICATIONS TABLE
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  category text not null default 'Certification',
  description text not null default '',
  file_url text not null default '',
  file_type text not null default 'none',
  sort_order integer not null default 0
);

-- 7. CONTACT MESSAGES TABLE
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 8. SITE SETTINGS TABLE
create table if not exists public.site_settings (
  id text primary key default 'default-settings',
  site_title text not null default 'Sanjana Chinta',
  portfolio_tagline text not null default '',
  pdf_enabled boolean not null default true,
  pdf_title text not null default 'Sanjana Chinta — Software Engineer Portfolio',
  pdf_sections jsonb not null default '{"about":true,"education":true,"skills":true,"projects":true,"experience":true,"certifications":true,"contact":true}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.education enable row level security;
alter table public.experience enable row level security;
alter table public.certifications enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;

-- Public read access for published portfolio data
create policy "Public read profiles" on public.profiles
  for select using (true);

create policy "Public read published projects" on public.projects
  for select using (is_published = true or public.is_portfolio_admin());

create policy "Public read visible skills" on public.skills
  for select using (is_visible = true or public.is_portfolio_admin());

create policy "Public read education" on public.education
  for select using (true);

create policy "Public read experience" on public.experience
  for select using (true);

create policy "Public read certifications" on public.certifications
  for select using (true);

create policy "Public read site settings" on public.site_settings
  for select using (true);

-- Public visitors can submit contact messages (INSERT only, never SELECT/UPDATE/DELETE)
create policy "Public submit contact message" on public.contact_messages
  for insert with check (
    length(trim(name)) > 0 and
    length(trim(email)) > 2 and
    length(trim(subject)) > 0 and
    length(trim(message)) > 0
  );

-- Admin-only full mutations across all tables
create policy "Admin manage profiles" on public.profiles
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "Admin manage projects" on public.projects
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "Admin manage skills" on public.skills
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "Admin manage education" on public.education
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "Admin manage experience" on public.experience
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "Admin manage certifications" on public.certifications
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "Admin manage contact messages" on public.contact_messages
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "Admin manage site settings" on public.site_settings
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- ============================================================================
-- STORAGE BUCKET & POLICIES
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

create policy "Public read portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

create policy "Admin upload portfolio media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

create policy "Admin update portfolio media"
  on storage.objects for update
  using (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

create policy "Admin delete portfolio media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

-- ============================================================================
-- INITIAL SEED DATA
-- ============================================================================
insert into public.profiles (id, full_name, headline, hero_subtitle, intro, about_me, email, location, linkedin_url, github_url, languages)
values (
  'default-profile',
  'Sanjana Chinta',
  'Aspiring Software Engineer | AI & ML Enthusiast | Computer Engineering Student',
  'Passionate about building meaningful technology solutions through software development, artificial intelligence, and modern web technologies.',
  'I am a Computer Engineering student passionate about software development, artificial intelligence, machine learning, web development, and data analytics.',
  'I am a Direct Second Year B.Tech student in Computer Engineering at A.G. Patil Institute of Technology, Solapur (expected graduation 2029), building on a strong Diploma in Computer Engineering from Government Polytechnic, Solapur completed in 2026 with 90.18%.' || E'\n\n' || 'I enjoy learning new technologies and developing practical solutions through real-world projects across full-stack web development, database management, artificial intelligence, machine learning, and data analytics.',
  'sanjanachinta127@gmail.com',
  'Solapur, Maharashtra, India',
  'https://www.linkedin.com/in/sanjana-chinta-b27b7b384/',
  'https://github.com/sanj31ch',
  '["Marathi","English","Hindi","Telugu"]'::jsonb
)
on conflict (id) do nothing;

insert into public.site_settings (id, site_title, portfolio_tagline, pdf_enabled, pdf_title)
values (
  'default-settings',
  'Sanjana Chinta',
  'Building practical solutions through code, creativity, and continuous learning.',
  true,
  'Sanjana Chinta — Software Engineer Portfolio'
)
on conflict (id) do nothing;
