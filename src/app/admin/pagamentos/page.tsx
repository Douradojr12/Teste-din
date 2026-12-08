import { Badge } from '@/components/ui/Badge';
import { formatBRL } from '@/lib/domain/units';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { AdminTitle, Table } from '../ui';

export const metadata = { title: 'Pagamentos' };

export default async function Page() {
  const db = await createClient();
  const [{ data }, auth] = await Promise.all([
    db.from('payments').select('id, user_id, provider_payment_id, amount_cents, status, paid_at, created_at').order('created_at', { ascending: false }).limit(500),
    createServiceClient().auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);
  const emails = new Map((auth.data?.users ?? []).map((u) => [u.id, u.email ?? '']));
  return (
    <div>
      <AdminTitle title="Pagamentos" description="Cobranças recorrentes informadas pelo Mercado Pago. Estornos e reembolsos são feitos no painel do Mercado Pago e chegam aqui pelo webhook." />
      {data?.length ? (
        <Table head={['Data', 'Usuário', 'Valor', 'Status', 'Id no Mercado Pago']}>
          {data.map((p) => (
            <tr key={p.id}>
              <td>{new Date(p.paid_at ?? p.created_at).toLocaleString('pt-BR')}</td>
              <td>{p.user_id ? emails.get(p.user_id) : '—'}</td>
              <td>{formatBRL(p.amount_cents / 100)}</td>
              <td><Badge tone={p.status === 'approved' || p.status === 'processed' ? 'lime' : p.status === 'rejected' ? 'tomato' : 'honey'}>{p.status}</Badge></td>
              <td className="font-mono text-xs">{p.provider_payment_id}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">Nenhum pagamento registrado.</p>
      )}
    </div>
  );
}
