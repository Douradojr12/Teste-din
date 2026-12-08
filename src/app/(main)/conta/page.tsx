import { Download } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { buttonClass } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { requireViewer } from '@/lib/auth';
import { getCatalog } from '@/lib/catalog';
import { formatBRL } from '@/lib/domain/units';
import { createClient } from '@/lib/supabase/server';
import { CancelSubscription, DeleteAccount, PasswordForm, ProfileForm } from './Forms';

export const metadata: Metadata = { title: 'Conta e assinatura', robots: { index: false } };

const STATUS: Record<string, { label: string; tone: 'forest' | 'lime' | 'tomato' | 'honey' | 'neutral' }> = {
  active: { label: 'Ativa', tone: 'lime' },
  pending: { label: 'Aguardando pagamento', tone: 'honey' },
  paused: { label: 'Pausada', tone: 'honey' },
  cancelled: { label: 'Cancelada', tone: 'neutral' },
  expired: { label: 'Expirada', tone: 'tomato' },
};
const PAY_STATUS: Record<string, string> = { approved: 'Aprovado', processed: 'Processado', rejected: 'Recusado', pending: 'Pendente', refunded: 'Estornado', scheduled: 'Agendado', recycling: 'Nova tentativa', cancelled: 'Cancelado' };
const fmtDate = (d: string | null) => (d ? new Date(d).toLocaleDateString('pt-BR') : '—');

export default async function Page() {
  const v = await requireViewer('/conta');
  const db = await createClient();
  const [{ data: profile }, { data: payments }, { plans }] = await Promise.all([
    db.from('profiles').select('full_name, marketing_opt_in, terms_accepted_at, created_at').eq('id', v.id).single(),
    db.from('payments').select('id, amount_cents, status, paid_at, created_at').order('created_at', { ascending: false }).limit(24),
    getCatalog(),
  ]);
  const sub = v.subscription;
  const plan = plans.find((p) => p.id === sub?.plan_id);
  const st = sub ? STATUS[sub.status] : null;
  const canCancel = sub && sub.status === 'active' && !sub.cancel_requested_at;

  return (
    <div className="container-page max-w-4xl py-12">
      <h1 className="text-4xl text-forest-950">Conta e assinatura</h1>
      <p className="mt-2 text-muted">{v.email}</p>

      <div className="mt-10 grid gap-6">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl text-forest-950">Assinatura</h2>
              {sub && st ? (
                <div className="mt-3 space-y-1 text-sm">
                  <p className="flex items-center gap-2">Plano {plan?.name ?? sub.plan_id} <Badge tone={st.tone}>{st.label}</Badge></p>
                  {plan && <p className="text-muted">{formatBRL(plan.price_cents / 100)} a cada {plan.interval_months === 1 ? 'mês' : `${plan.interval_months} meses`}</p>}
                  {sub.status === 'active' && !sub.cancel_requested_at && sub.current_period_end && <p className="text-muted">Próxima cobrança: {fmtDate(sub.current_period_end)}</p>}
                  {(sub.cancel_requested_at || sub.status === 'cancelled') && sub.current_period_end && new Date(sub.current_period_end) > new Date() && (
                    <p className="text-muted">Renovação cancelada. Acesso até {fmtDate(sub.current_period_end)}.</p>
                  )}
                  {v.role === 'admin' && <p className="text-muted">Você é administrador e tem acesso ao conteúdo sem assinatura.</p>}
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted">{v.role === 'admin' ? 'Administradores têm acesso ao conteúdo sem assinatura.' : 'Você ainda não tem uma assinatura.'}</p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              {canCancel && <CancelSubscription periodEnd={sub.current_period_end} />}
              {!v.isSubscriber && <Link href="/assinar" className={buttonClass('lime', 'sm')}>{sub?.status === 'pending' ? 'Ver status do pagamento' : 'Assinar agora'}</Link>}
            </div>
          </div>
          <p className="mt-5 text-xs text-muted">Pagamentos processados pelo Mercado Pago. Não armazenamos dados de cartão. Para trocar o cartão, acesse sua conta no Mercado Pago, em Assinaturas.</p>
        </Card>

        <Card>
          <h2 className="text-2xl text-forest-950">Pagamentos</h2>
          {payments?.length ? (
            <table className="mt-4 w-full text-left text-sm">
              <thead className="text-muted"><tr><th className="py-2 font-medium">Data</th><th className="font-medium">Valor</th><th className="font-medium">Situação</th></tr></thead>
              <tbody className="divide-y divide-line">
                {payments.map((p) => (
                  <tr key={p.id}><td className="py-2.5">{fmtDate(p.paid_at ?? p.created_at)}</td><td>{formatBRL(p.amount_cents / 100)}</td><td>{PAY_STATUS[p.status] ?? p.status}</td></tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-3 text-sm text-muted">Nenhum pagamento registrado ainda.</p>
          )}
        </Card>

        <Card>
          <h2 className="mb-5 text-2xl text-forest-950">Perfil</h2>
          <ProfileForm name={profile?.full_name ?? v.name} marketing={profile?.marketing_opt_in ?? false} />
        </Card>

        <Card>
          <h2 className="mb-5 text-2xl text-forest-950">Senha</h2>
          <PasswordForm />
        </Card>

        <Card>
          <h2 className="text-2xl text-forest-950">Seus dados (LGPD)</h2>
          <p className="mt-2 text-sm text-muted">
            Termos aceitos em {fmtDate(profile?.terms_accepted_at ?? null)}. Você pode baixar uma cópia de todos os seus dados ou excluir sua conta. Veja a <Link href="/privacidade" className="underline">Política de Privacidade</Link>.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="/api/conta/exportar" className={buttonClass('outline', 'sm')}><Download className="size-4" />Baixar meus dados</a>
            {v.isSubscriber && <Link href="/preferencias" className={buttonClass('outline', 'sm')}>Editar preferências e alergias</Link>}
            <DeleteAccount />
          </div>
        </Card>
      </div>
    </div>
  );
}
