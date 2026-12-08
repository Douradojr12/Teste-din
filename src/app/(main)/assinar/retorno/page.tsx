import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonClass } from '@/components/ui/Button';
import { requireViewer } from '@/lib/auth';
import { integrations } from '@/lib/env';
import { syncPreapprovalById } from '@/lib/payments/sync';
import { createClient } from '@/lib/supabase/server';
import { AutoRefresh } from './AutoRefresh';

export const metadata: Metadata = { title: 'Confirmação da assinatura', robots: { index: false } };

/**
 * Página de retorno do checkout. Nunca confia nos parâmetros da URL:
 * consulta o Mercado Pago no servidor e só então mostra o status salvo no banco.
 */
export default async function Page({ searchParams }: { searchParams: Promise<{ preapproval_id?: string }> }) {
  const viewer = await requireViewer('/assinar/retorno');
  const { preapproval_id } = await searchParams;
  const db = await createClient();

  // Assinatura mais recente do próprio usuário (RLS garante que só vê as suas)
  const { data: own } = await db
    .from('subscriptions')
    .select('id, provider_subscription_id, status')
    .order('created_at', { ascending: false })
    .limit(5);
  const target = own?.find((s) => s.provider_subscription_id && s.provider_subscription_id === preapproval_id) ?? own?.[0];

  if (integrations.payments && target?.provider_subscription_id && target.status === 'pending') {
    try {
      await syncPreapprovalById(target.provider_subscription_id);
    } catch (e) {
      console.error('[retorno] falha ao consultar o Mercado Pago', e);
    }
  }
  const fresh = target ? (await db.from('subscriptions').select('status').eq('id', target.id).single()).data : null;
  // Consulta nova (getViewer fica em cache durante a requisição, antes da sincronização)
  const { data: active } = await db.rpc('has_active_subscription');
  const v = viewer;
  const status = active || viewer.role === 'admin' ? 'active' : fresh?.status ?? 'none';

  return (
    <div className="container-page max-w-xl py-20 text-center">
      {status === 'active' ? (
        <div className="animate-pop">
          <CheckCircle2 className="mx-auto size-16 text-forest-600" />
          <h1 className="mt-6 text-4xl text-forest-950">Assinatura confirmada!</h1>
          <p className="mt-3 text-muted">O Mercado Pago confirmou seu pagamento. Agora conte o que você gosta para montarmos suas recomendações.</p>
          <Link href={v.onboardingCompleted ? '/painel' : '/onboarding'} className={buttonClass('primary', 'lg', 'mt-8')}>
            {v.onboardingCompleted ? 'Ir para o painel' : 'Personalizar minhas receitas'}
          </Link>
        </div>
      ) : status === 'pending' ? (
        <div>
          <Clock className="mx-auto size-16 text-honey-500" />
          <h1 className="mt-6 text-4xl text-forest-950">Aguardando confirmação</h1>
          <p className="mt-3 text-muted">
            Ainda não recebemos a confirmação do Mercado Pago. Se você concluiu o pagamento, isso costuma levar poucos minutos. Esta página se atualiza sozinha.
          </p>
          <AutoRefresh seconds={10} />
          <Link href="/assinar" className={buttonClass('outline', 'md', 'mt-8')}>Voltar aos planos</Link>
        </div>
      ) : (
        <div>
          <XCircle className="mx-auto size-16 text-tomato-500" />
          <h1 className="mt-6 text-4xl text-forest-950">Assinatura não concluída</h1>
          <p className="mt-3 text-muted">Não encontramos um pagamento confirmado. Nenhuma cobrança foi feita por nós; você pode tentar novamente.</p>
          <Link href="/assinar" className={buttonClass('primary', 'lg', 'mt-8')}>Escolher um plano</Link>
        </div>
      )}
    </div>
  );
}
