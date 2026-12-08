import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { AdminTitle, Table } from '../ui';
import { ResyncButton } from './ResyncButton';

export const metadata = { title: 'Assinaturas' };
const STATUSES = ['active', 'pending', 'paused', 'cancelled', 'expired'] as const;
const LABEL: Record<string, string> = { active: 'Ativa', pending: 'Pendente', paused: 'Pausada', cancelled: 'Cancelada', expired: 'Expirada' };

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const db = await createClient();
  let q = db.from('subscriptions').select('id, user_id, plan_id, status, provider_subscription_id, current_period_end, cancel_requested_at, created_at').order('created_at', { ascending: false }).limit(500);
  if (status && (STATUSES as readonly string[]).includes(status)) q = q.eq('status', status as (typeof STATUSES)[number]);
  const [{ data }, auth] = await Promise.all([q, createServiceClient().auth.admin.listUsers({ page: 1, perPage: 1000 })]);
  const emails = new Map((auth.data?.users ?? []).map((u) => [u.id, u.email ?? '']));
  return (
    <div>
      <AdminTitle title="Assinaturas" description="Status vindo do Mercado Pago (webhook + consulta à API). O acesso premium depende apenas desses dados." />
      <div className="mb-4 flex flex-wrap gap-1">
        <Link href="/admin/assinaturas" className={`rounded-full px-3 py-1.5 text-sm font-semibold ${!status ? 'bg-forest-900 text-cream' : 'bg-paper'}`}>Todas</Link>
        {STATUSES.map((s) => <Link key={s} href={`/admin/assinaturas?status=${s}`} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${status === s ? 'bg-forest-900 text-cream' : 'bg-paper'}`}>{LABEL[s]}</Link>)}
      </div>
      {data?.length ? (
        <Table head={['Usuário', 'Plano', 'Status', 'Período até', 'Criada', 'Mercado Pago']}>
          {data.map((s) => (
            <tr key={s.id}>
              <td>{emails.get(s.user_id) ?? s.user_id}</td>
              <td>{s.plan_id}</td>
              <td><Badge tone={s.status === 'active' ? 'lime' : s.status === 'pending' ? 'honey' : s.status === 'expired' ? 'tomato' : 'neutral'}>{LABEL[s.status]}</Badge>{s.cancel_requested_at && <span className="ml-1 text-xs text-muted">renovação cancelada</span>}</td>
              <td>{s.current_period_end ? new Date(s.current_period_end).toLocaleDateString('pt-BR') : '—'}</td>
              <td>{new Date(s.created_at).toLocaleDateString('pt-BR')}</td>
              <td>{s.provider_subscription_id ? <span className="flex flex-col gap-1"><span className="font-mono text-xs">{s.provider_subscription_id}</span><ResyncButton providerId={s.provider_subscription_id} /></span> : '—'}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">Nenhuma assinatura.</p>
      )}
    </div>
  );
}
