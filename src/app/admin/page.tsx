import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { getCatalog } from '@/lib/catalog';
import { formatBRL } from '@/lib/domain/units';
import { integrations } from '@/lib/env';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { AdminTitle, Stat, Table } from './ui';

export const metadata = { title: 'Métricas' };

const daysAgoISO = (days: number) => new Date(Date.now() - days * 864e5).toISOString();

export default async function Page({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const days = [7, 30, 90].includes(Number((await searchParams).dias)) ? Number((await searchParams).dias) : 30;
  await createServiceClient().rpc('expire_subscriptions');
  const db = await createClient();
  const since = daysAgoISO(days);
  const [{ plans, recipes }, users, newUsers, subs, pays, metrics, hooks, onboarded] = await Promise.all([
    getCatalog(),
    db.from('profiles').select('id', { count: 'exact', head: true }),
    db.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', since),
    db.from('subscriptions').select('status, plan_id, current_period_end'),
    db.from('payments').select('amount_cents, status, paid_at').gte('created_at', since),
    db.rpc('admin_recipe_metrics', { days }),
    db.from('webhook_events').select('id, event_key, topic, error, received_at, processed_at').order('received_at', { ascending: false }).limit(8),
    db.from('profiles').select('id', { count: 'exact', head: true }).eq('onboarding_completed', true),
  ]);
  const byStatus = (s: string) => (subs.data ?? []).filter((x) => x.status === s).length;
  const active = (subs.data ?? []).filter((x) => x.status === 'active');
  const mrr = active.reduce((sum, s) => {
    const p = plans.find((x) => x.id === s.plan_id);
    return sum + (p ? p.price_cents / 100 / p.interval_months : 0);
  }, 0);
  const revenue = (pays.data ?? []).filter((p) => p.status === 'approved' || p.status === 'processed').reduce((s, p) => s + p.amount_cents / 100, 0);
  const top = [...(metrics.data ?? [])].sort((a, b) => Number(b.views) - Number(a.views)).slice(0, 10);

  return (
    <div>
      <AdminTitle
        title="Métricas"
        description="Números reais do banco de dados. Receita mensal recorrente estimada pelos planos das assinaturas ativas."
        action={<div className="flex gap-1">{[7, 30, 90].map((d) => <Link key={d} href={`/admin?dias=${d}`} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${d === days ? 'bg-forest-900 text-cream' : 'bg-paper text-forest-900'}`}>{d} dias</Link>)}</div>}
      />
      {!integrations.payments && <p className="mb-6 rounded-2xl bg-honey-100 p-4 text-sm text-cacao-600">Pagamentos não configurados: defina MERCADOPAGO_ACCESS_TOKEN e MERCADOPAGO_WEBHOOK_SECRET. Veja o README.</p>}
      {!integrations.ai && <p className="mb-6 rounded-2xl bg-sand p-4 text-sm text-muted">IA do assistente não configurada (AI_API_KEY). O assistente funciona em modo de busca no catálogo.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Usuários" value={users.count ?? 0} hint={`${newUsers.count ?? 0} novos em ${days} dias · ${onboarded.count ?? 0} com preferências`} />
        <Stat label="Assinaturas ativas" value={active.length} hint={`${byStatus('pending')} pendentes · ${byStatus('cancelled')} canceladas · ${byStatus('expired')} expiradas`} />
        <Stat label="Receita mensal recorrente" value={formatBRL(mrr)} hint="estimativa pelos planos ativos" />
        <Stat label={`Pagamentos aprovados (${days} dias)`} value={formatBRL(revenue)} hint={`${recipes.length} receitas publicadas`} />
      </div>

      <h2 className="mb-3 mt-10 text-xl text-forest-950">Receitas mais acessadas ({days} dias)</h2>
      {top.length && top.some((t) => Number(t.views) > 0) ? (
        <Table head={['Receita', 'Visualizações', 'Favoritos (total)', 'Preparos']}>
          {top.map((t) => (
            <tr key={t.recipe_id}><td><Link href={`/receitas/${t.slug}`} className="font-medium hover:underline">{t.title}</Link></td><td>{t.views}</td><td>{t.favorites}</td><td>{t.cooks}</td></tr>
          ))}
        </Table>
      ) : (
        <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">Ainda não há visualizações registradas neste período.</p>
      )}

      <h2 className="mb-3 mt-10 text-xl text-forest-950">Últimos webhooks do Mercado Pago</h2>
      {hooks.data?.length ? (
        <Table head={['Recebido', 'Tópico', 'Evento', 'Situação']}>
          {hooks.data.map((h) => (
            <tr key={h.id}>
              <td>{new Date(h.received_at).toLocaleString('pt-BR')}</td>
              <td>{h.topic}</td>
              <td className="font-mono text-xs">{h.event_key}</td>
              <td>{h.error ? <Badge tone="tomato">{h.error.slice(0, 60)}</Badge> : h.processed_at ? <Badge tone="lime">Processado</Badge> : <Badge tone="honey">Pendente</Badge>}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">Nenhum webhook recebido ainda.</p>
      )}
    </div>
  );
}
