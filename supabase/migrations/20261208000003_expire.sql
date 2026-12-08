-- Marca como expiradas as assinaturas cujo período pago terminou.
-- O acesso já é negado por has_active_subscription() quando o período acaba;
-- esta função só mantém o status coerente para relatórios e para a tela da conta.
create or replace function public.expire_subscriptions()
returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  update public.subscriptions
     set status = 'expired'
   where status in ('cancelled', 'paused', 'active')
     and current_period_end is not null
     and current_period_end < now() - interval '3 days';
  get diagnostics n = row_count;
  -- checkouts abandonados há mais de 7 dias
  update public.subscriptions
     set status = 'expired'
   where status = 'pending' and created_at < now() - interval '7 days';
  return n;
end $$;

revoke all on function public.expire_subscriptions() from public, anon, authenticated;
grant execute on function public.expire_subscriptions() to service_role;
