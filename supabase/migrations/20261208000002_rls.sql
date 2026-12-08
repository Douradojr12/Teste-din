-- =====================================================================
-- Row Level Security
-- Regra geral: cada usuário só vê e altera os próprios dados.
-- Catálogo público (receitas publicadas, ingredientes, planos) é legível
-- por todos para SEO; o passo a passo e os detalhes exclusivos só para
-- assinantes ativos (ou receitas marcadas como amostra grátis).
-- Administradores (profiles.role = 'admin') têm acesso de gestão.
-- =====================================================================

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.ingredients enable row level security;
alter table public.categories enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_categories enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_steps enable row level security;
alter table public.recipe_details enable row level security;
alter table public.favorites enable row level security;
alter table public.recipe_views enable row level security;
alter table public.cook_history enable row level security;
alter table public.ratings enable row level security;
alter table public.meal_plans enable row level security;
alter table public.meal_plan_items enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;
alter table public.site_content enable row level security;

-- ---------- Perfis ----------
create policy "perfil: dono lê" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_admin());
create policy "perfil: dono atualiza" on public.profiles
  for update to authenticated using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

-- ---------- Preferências ----------
create policy "prefs: dono gerencia" on public.user_preferences
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "prefs: admin lê" on public.user_preferences
  for select to authenticated using (public.is_admin());

-- ---------- Catálogo público ----------
create policy "ingredientes: todos leem" on public.ingredients for select using (true);
create policy "ingredientes: admin gerencia" on public.ingredients for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "categorias: todos leem" on public.categories for select using (true);
create policy "categorias: admin gerencia" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "receitas: publicadas para todos" on public.recipes
  for select using (status = 'published' or public.is_admin());
create policy "receitas: admin gerencia" on public.recipes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "receita_categorias: todos leem" on public.recipe_categories for select using (
  exists (select 1 from public.recipes r where r.id = recipe_id and (r.status = 'published' or public.is_admin()))
);
create policy "receita_categorias: admin gerencia" on public.recipe_categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "receita_ingredientes: todos leem" on public.recipe_ingredients for select using (
  exists (select 1 from public.recipes r where r.id = recipe_id and (r.status = 'published' or public.is_admin()))
);
create policy "receita_ingredientes: admin gerencia" on public.recipe_ingredients for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Conteúdo exclusivo
create policy "passos: assinantes ou amostra" on public.recipe_steps for select using (
  public.is_admin()
  or exists (
    select 1 from public.recipes r
    where r.id = recipe_id and r.status = 'published'
      and (r.is_free or public.has_active_subscription())
  )
);
create policy "passos: admin gerencia" on public.recipe_steps for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "detalhes: assinantes ou amostra" on public.recipe_details for select using (
  public.is_admin()
  or exists (
    select 1 from public.recipes r
    where r.id = recipe_id and r.status = 'published'
      and (r.is_free or public.has_active_subscription())
  )
);
create policy "detalhes: admin gerencia" on public.recipe_details for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Favoritos, histórico ----------
create policy "favoritos: dono" on public.favorites for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "visualizações: dono lê" on public.recipe_views for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "visualizações: dono registra" on public.recipe_views for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "preparos: dono" on public.cook_history for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "preparos: admin lê" on public.cook_history for select to authenticated
  using (public.is_admin());

-- ---------- Avaliações ----------
-- Todos leem; só assinantes ativos avaliam, e somente receitas que já
-- registraram como preparadas (avaliações reais de quem cozinhou).
create policy "avaliações: todos leem" on public.ratings for select using (true);
create policy "avaliações: assinante que preparou cria" on public.ratings for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.has_active_subscription()
    and exists (select 1 from public.cook_history h where h.user_id = (select auth.uid()) and h.recipe_id = ratings.recipe_id)
  );
create policy "avaliações: dono edita" on public.ratings for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "avaliações: dono ou admin remove" on public.ratings for delete to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- ---------- Planejamento ----------
create policy "planos semanais: dono" on public.meal_plans for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "itens do plano: dono" on public.meal_plan_items for all to authenticated
  using (exists (select 1 from public.meal_plans p where p.id = plan_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.meal_plans p where p.id = plan_id and p.user_id = (select auth.uid())));

-- ---------- Planos de assinatura ----------
create policy "planos: ativos para todos" on public.plans for select using (active or public.is_admin());
create policy "planos: admin gerencia" on public.plans for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Assinaturas e pagamentos (somente leitura para o cliente) ----------
create policy "assinaturas: dono ou admin lê" on public.subscriptions for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "pagamentos: dono ou admin lê" on public.payments for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "webhooks: admin lê" on public.webhook_events for select to authenticated
  using (public.is_admin());

-- ---------- Conteúdo do site ----------
create policy "conteúdo: todos leem" on public.site_content for select using (true);
create policy "conteúdo: admin gerencia" on public.site_content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Permissões de coluna em perfis ----------
-- O usuário só pode alterar estes campos do próprio perfil
revoke update on public.profiles from authenticated;
grant update (full_name, onboarding_completed, marketing_opt_in) on public.profiles to authenticated;

-- ---------- Métricas para o admin ----------
create or replace function public.admin_recipe_metrics(days int default 30)
returns table (recipe_id uuid, title text, slug text, views bigint, favorites bigint, cooks bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Acesso negado';
  end if;
  return query
  select r.id, r.title, r.slug,
    (select count(*) from public.recipe_views v where v.recipe_id = r.id and v.viewed_at > now() - make_interval(days => days)),
    (select count(*) from public.favorites f where f.recipe_id = r.id),
    (select count(*) from public.cook_history h where h.recipe_id = r.id and h.cooked_at > now() - make_interval(days => days))
  from public.recipes r
  order by 4 desc, 6 desc, 5 desc;
end;
$$;

-- ---------- Storage: imagens de receitas ----------
insert into storage.buckets (id, name, public)
values ('recipe-images', 'recipe-images', true)
on conflict (id) do nothing;

create policy "imagens: todos leem" on storage.objects for select
  using (bucket_id = 'recipe-images');
create policy "imagens: admin envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'recipe-images' and public.is_admin());
create policy "imagens: admin atualiza" on storage.objects for update to authenticated
  using (bucket_id = 'recipe-images' and public.is_admin());
create policy "imagens: admin remove" on storage.objects for delete to authenticated
  using (bucket_id = 'recipe-images' and public.is_admin());
