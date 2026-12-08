-- =====================================================================
-- Garfo Leve — esquema principal
-- Todas as tabelas têm Row Level Security ativado. Escritas sensíveis
-- (assinaturas, pagamentos, webhooks) só acontecem com a service role,
-- a partir do servidor.
-- =====================================================================

create extension if not exists "unaccent" with schema extensions;
create extension if not exists "pg_trgm" with schema extensions;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.user_role as enum ('user', 'admin');
create type public.subscription_status as enum (
  'pending',     -- checkout criado, pagamento ainda não confirmado
  'active',      -- pagamento confirmado pelo gateway (via webhook)
  'paused',      -- pausada no gateway
  'cancelled',   -- cancelada; acesso até current_period_end
  'expired'      -- período terminou sem renovação
);
create type public.recipe_status as enum ('draft', 'published');
create type public.difficulty as enum ('facil', 'media', 'dificil');
create type public.nutrient_source as enum ('taco', 'usda', 'rotulo');

-- ---------------------------------------------------------------------
-- Perfis
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role public.user_role not null default 'user',
  onboarding_completed boolean not null default false,
  terms_accepted_at timestamptz,
  marketing_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Cria o perfil automaticamente quando um usuário se cadastra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, terms_accepted_at, marketing_opt_in)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when (new.raw_user_meta_data ->> 'terms_accepted')::boolean then now() end,
    coalesce((new.raw_user_meta_data ->> 'marketing_opt_in')::boolean, false)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Funções auxiliares de autorização (security definer para evitar
-- recursão de RLS; search_path vazio por segurança)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------
-- Preferências do onboarding
-- ---------------------------------------------------------------------
create table public.user_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  liked_ingredients text[] not null default '{}',     -- ids de ingredientes
  disliked_ingredients text[] not null default '{}',
  avoid_ingredients text[] not null default '{}',
  custom_liked text[] not null default '{}',          -- texto livre
  custom_avoid text[] not null default '{}',
  allergies text[] not null default '{}',             -- códigos de alérgenos (obrigatório)
  restrictions text[] not null default '{}',          -- vegetariano, vegano, sem_lactose...
  taste text not null default 'ambos' check (taste in ('doce', 'salgado', 'ambos')),
  complexity text not null default 'tanto_faz' check (complexity in ('simples', 'elaboradas', 'tanto_faz')),
  goal text not null default 'equilibrio',
  occasions text[] not null default '{}',
  portion_size text not null default 'media' check (portion_size in ('pequena', 'media', 'grande', 'escolher')),
  default_servings int not null default 1 check (default_servings between 1 and 12),
  budget_min numeric(8,2),
  budget_max numeric(8,2),
  max_minutes int,
  methods text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Ingredientes e composição nutricional (por 100 g)
-- ---------------------------------------------------------------------
create table public.ingredients (
  id text primary key,                       -- slug estável, ex.: 'frango-peito'
  name text not null,
  plural text,
  shopping_section text not null,
  source public.nutrient_source not null,
  source_ref text not null,                  -- ex.: 'TACO 4ª ed. #409 — Frango, peito, sem pele, cru'
  kcal numeric(8,2),                          -- null = sem dado (receita fica sem cálculo)
  protein_g numeric(8,2),
  carbs_g numeric(8,2),
  fat_g numeric(8,2),
  fiber_g numeric(8,2),                       -- null = sem dado de fibra
  unit_grams jsonb not null default '{}',     -- {"un": 50, "colher_sopa": 15}
  price_per_kg numeric(10,2),                 -- estimativa em R$ por kg (ou litro)
  price_updated_at date,
  allergens text[] not null default '{}',     -- leite, ovo, gluten, amendoim, castanhas, peixe, crustaceos, soja, gergelim
  diet_flags text[] not null default '{}',    -- carne, peixe, frutos_do_mar, ovo, laticinio, mel, gluten, lactose, origem_animal
  aliases text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Categorias
-- ---------------------------------------------------------------------
create table public.categories (
  id text primary key,
  name text not null,
  description text not null default '',
  sort int not null default 0
);

-- ---------------------------------------------------------------------
-- Receitas
-- ---------------------------------------------------------------------
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  image_url text,
  image_alt text,
  cover_tone text not null default 'verde',   -- capa ilustrada enquanto não há foto
  servings int not null check (servings between 1 and 24),
  prep_minutes int not null check (prep_minutes >= 0),
  cook_minutes int not null default 0 check (cook_minutes >= 0),
  rest_minutes int not null default 0 check (rest_minutes >= 0),
  difficulty public.difficulty not null,
  occasions text[] not null default '{}',
  methods text[] not null default '{}',
  taste text not null check (taste in ('doce', 'salgado')),
  complexity text not null default 'simples' check (complexity in ('simples', 'elaboradas')),
  utensils text[] not null default '{}',
  to_taste text[] not null default '{}',       -- "sal", "pimenta": exibidos, fora do cálculo
  is_free boolean not null default false,      -- amostra liberada para não assinantes
  featured boolean not null default false,
  status public.recipe_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    to_tsvector('portuguese', coalesce(title, '') || ' ' || coalesce(description, ''))
  ) stored
);
create index recipes_search_idx on public.recipes using gin (search);
create index recipes_status_idx on public.recipes (status);

create table public.recipe_categories (
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  category_id text not null references public.categories (id) on delete cascade,
  primary key (recipe_id, category_id)
);

create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  ingredient_id text not null references public.ingredients (id) on update cascade,
  position int not null,
  quantity numeric(10,2) not null check (quantity > 0),
  unit text not null,                           -- g, ml, un, colher_sopa, ...
  grams numeric(10,2) not null check (grams >= 0), -- peso usado no cálculo
  note text,                                    -- "picada", "em cubos"
  optional boolean not null default false,
  group_name text                               -- "Massa", "Cobertura"
);
create index recipe_ingredients_recipe_idx on public.recipe_ingredients (recipe_id);
create index recipe_ingredients_ingredient_idx on public.recipe_ingredients (ingredient_id);

-- Conteúdo exclusivo de assinantes
create table public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  position int not null,
  text text not null,
  timer_seconds int check (timer_seconds is null or timer_seconds > 0)
);
create index recipe_steps_recipe_idx on public.recipe_steps (recipe_id);

create table public.recipe_details (
  recipe_id uuid primary key references public.recipes (id) on delete cascade,
  tips text[] not null default '{}',
  substitutions jsonb not null default '[]',   -- [{ "from": "...", "to": "...", "note": "..." }]
  storage text not null default '',
  shelf_life text not null default ''
);

-- ---------------------------------------------------------------------
-- Interações do usuário
-- ---------------------------------------------------------------------
create table public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create table public.recipe_views (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete set null,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  viewed_at timestamptz not null default now()
);
create index recipe_views_user_idx on public.recipe_views (user_id, viewed_at desc);
create index recipe_views_recipe_idx on public.recipe_views (recipe_id);

create table public.cook_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  servings int not null default 1,
  cooked_at timestamptz not null default now()
);
create index cook_history_user_idx on public.cook_history (user_id, cooked_at desc);

create table public.ratings (
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  stars int not null check (stars between 1 and 5),
  comment text check (char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

-- ---------------------------------------------------------------------
-- Planejamento semanal
-- ---------------------------------------------------------------------
create table public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  week_start date not null,
  checked_items text[] not null default '{}', -- itens marcados na lista de compras
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create table public.meal_plan_items (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.meal_plans (id) on delete cascade,
  day int not null check (day between 0 and 6),
  slot text not null check (slot in ('cafe', 'almoco', 'lanche', 'jantar')),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  servings int not null default 1 check (servings between 1 and 24),
  unique (plan_id, day, slot)
);

-- ---------------------------------------------------------------------
-- Planos, assinaturas e pagamentos
-- ---------------------------------------------------------------------
create table public.plans (
  id text primary key,                         -- 'mensal', 'anual'
  name text not null,
  description text not null default '',
  price_cents int not null check (price_cents > 0),
  interval_months int not null check (interval_months in (1, 3, 6, 12)),
  features text[] not null default '{}',
  highlight boolean not null default false,
  active boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id text not null references public.plans (id),
  provider text not null default 'mercadopago',
  provider_subscription_id text unique,
  status public.subscription_status not null default 'pending',
  current_period_end timestamptz,
  cancel_requested_at timestamptz,
  checkout_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index subscriptions_user_idx on public.subscriptions (user_id, created_at desc);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid references public.subscriptions (id) on delete set null,
  user_id uuid references public.profiles (id) on delete set null,
  provider text not null default 'mercadopago',
  provider_payment_id text not null unique,
  amount_cents int not null,
  status text not null,                         -- approved, rejected, pending, refunded...
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.webhook_events (
  id bigint generated always as identity primary key,
  provider text not null,
  event_key text not null,                      -- chave de idempotência
  topic text not null,
  resource_id text not null,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  error text,
  unique (provider, event_key)
);

-- Acesso premium: assinatura ativa, ou cancelada ainda dentro do período pago
create or replace function public.has_active_subscription(uid uuid default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = coalesce(uid, (select auth.uid()))
      and (
        (s.status = 'active' and (s.current_period_end is null or s.current_period_end > now()))
        or (s.status in ('cancelled', 'paused') and s.current_period_end > now())
      )
  );
$$;

-- ---------------------------------------------------------------------
-- Conteúdo editável (destaques da home, avisos)
-- ---------------------------------------------------------------------
create table public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger prefs_touch before update on public.user_preferences for each row execute function public.touch_updated_at();
create trigger ingredients_touch before update on public.ingredients for each row execute function public.touch_updated_at();
create trigger recipes_touch before update on public.recipes for each row execute function public.touch_updated_at();
create trigger ratings_touch before update on public.ratings for each row execute function public.touch_updated_at();
create trigger plans_touch before update on public.plans for each row execute function public.touch_updated_at();
create trigger subscriptions_touch before update on public.subscriptions for each row execute function public.touch_updated_at();
create trigger site_content_touch before update on public.site_content for each row execute function public.touch_updated_at();

-- Impede que um usuário comum altere o próprio papel (role)
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- auth.uid() só existe em requisições de usuários logados; a service role
  -- e o acesso direto ao banco (migrações, console) não têm uid.
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_admin() then
    raise exception 'Somente administradores podem alterar papéis';
  end if;
  return new;
end;
$$;
create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------
-- Visões de nutrição e custo (base para filtros e métricas)
-- Calcula a partir dos ingredientes: soma(gramas × valor/100g).
-- Se algum ingrediente obrigatório não tem kcal, a receita fica sem
-- cálculo (nutrition_complete = false) em vez de um número inventado.
-- ---------------------------------------------------------------------
create or replace view public.recipe_nutrition
with (security_invoker = true) as
select
  r.id as recipe_id,
  r.servings,
  bool_and(ri.optional or i.kcal is not null) as nutrition_complete,
  bool_and(ri.optional or i.fiber_g is not null) as fiber_complete,
  bool_and(ri.optional or i.price_per_kg is not null) as cost_complete,
  round(sum(case when ri.optional then 0 else ri.grams * coalesce(i.kcal, 0) / 100 end) / r.servings, 1) as kcal,
  round(sum(case when ri.optional then 0 else ri.grams * coalesce(i.protein_g, 0) / 100 end) / r.servings, 1) as protein_g,
  round(sum(case when ri.optional then 0 else ri.grams * coalesce(i.carbs_g, 0) / 100 end) / r.servings, 1) as carbs_g,
  round(sum(case when ri.optional then 0 else ri.grams * coalesce(i.fat_g, 0) / 100 end) / r.servings, 1) as fat_g,
  round(sum(case when ri.optional then 0 else ri.grams * coalesce(i.fiber_g, 0) / 100 end) / r.servings, 1) as fiber_g,
  round(sum(case when ri.optional then 0 else ri.grams * coalesce(i.price_per_kg, 0) / 1000 end) / r.servings, 2) as cost_per_serving
from public.recipes r
join public.recipe_ingredients ri on ri.recipe_id = r.id
join public.ingredients i on i.id = ri.ingredient_id
group by r.id, r.servings;

create or replace view public.recipe_rating_summary
with (security_invoker = true) as
select recipe_id, count(*)::int as ratings_count, round(avg(stars)::numeric, 1) as ratings_avg
from public.ratings
group by recipe_id;
