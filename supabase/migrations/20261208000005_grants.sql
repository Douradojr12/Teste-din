-- Permissões explícitas das tabelas para os papéis da API do Supabase.
-- Projetos novos do Supabase na nuvem não concedem mais esses acessos automaticamente
-- (o banco local concede). Quem pode ver ou mudar cada linha continua definido pelas
-- políticas de RLS em 20261208000002_rls.sql; aqui só se libera o acesso à tabela.

grant usage on schema public to anon, authenticated, service_role;

-- Visitantes só leem (as políticas de RLS limitam a receitas publicadas e dados públicos).
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- Usuários só podem alterar estas colunas do próprio perfil (papel e dados de assinatura não).
revoke update on public.profiles from authenticated;
grant update (full_name, onboarding_completed, marketing_opt_in) on public.profiles to authenticated;

-- Tabelas criadas em migrações futuras recebem as mesmas permissões.
alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated, service_role;
alter default privileges in schema public grant usage, select on sequences to authenticated, service_role;
