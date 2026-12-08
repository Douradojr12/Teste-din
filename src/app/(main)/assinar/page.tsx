import { CreditCard, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PlanCard } from '@/components/landing/PlanCards';
import { buttonClass } from '@/components/ui/Button';
import { requireViewer } from '@/lib/auth';
import { getCatalog } from '@/lib/catalog';
import { integrations } from '@/lib/env';
import { CheckoutButton } from './CheckoutButton';

export const metadata: Metadata = { title: 'Assinar', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ plano?: string }> }) {
  const viewer = await requireViewer('/assinar');
  const { plans } = await getCatalog();
  const { plano } = await searchParams;
  const pending = viewer.subscription?.status === 'pending';

  if (viewer.isSubscriber && viewer.role !== 'admin') {
    return (
      <div className="container-page max-w-2xl py-20 text-center">
        <h1 className="text-4xl text-forest-950">Sua assinatura está ativa</h1>
        <p className="mt-3 text-muted">Você já tem acesso a todo o conteúdo.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/painel" className={buttonClass('primary')}>Ir para o painel</Link>
          <Link href="/conta" className={buttonClass('outline')}>Gerenciar assinatura</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-forest-600">Olá, {viewer.name.split(' ')[0]}</p>
        <h1 className="mt-3 text-4xl text-forest-950 sm:text-5xl">Escolha seu plano</h1>
        <p className="mt-4 text-muted">Você vai para o ambiente seguro do Mercado Pago. Seu acesso é liberado assim que o Mercado Pago confirmar o pagamento.</p>
      </div>

      {!integrations.payments && (
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-honey-500/40 bg-honey-100 p-5 text-sm text-cacao-600">
          <strong>Pagamentos ainda não configurados.</strong> Este ambiente não tem as credenciais do Mercado Pago (MERCADOPAGO_ACCESS_TOKEN e MERCADOPAGO_WEBHOOK_SECRET). A assinatura fica indisponível até o administrador configurá-las.
        </div>
      )}
      {pending && (
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl bg-forest-100 p-5 text-sm text-forest-900">
          Você começou uma assinatura e o pagamento ainda não foi confirmado. Se já pagou, a confirmação do Mercado Pago pode levar alguns minutos.{' '}
          <Link href="/assinar/retorno" className="font-semibold underline">Verificar status</Link>
        </div>
      )}

      <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
        {plans.map((p) => (
          <div key={p.id} className={plano === p.id ? 'rounded-[2.2rem] ring-4 ring-lime-400/60' : ''}>
            <PlanCard plan={p} action={<CheckoutButton planId={p.id} label={`Assinar o plano ${p.name.toLowerCase()}`} highlight={p.highlight} disabled={!integrations.payments} />} />
          </div>
        ))}
      </div>

      <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center justify-center gap-4 text-sm text-muted sm:flex-row sm:gap-8">
        <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-forest-600" />Não armazenamos dados de cartão</span>
        <span className="inline-flex items-center gap-2"><CreditCard className="size-4 text-forest-600" />Cartão de crédito via Mercado Pago</span>
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        Quer conhecer antes? Veja as <Link href="/receitas" className="font-semibold text-forest-700 underline">receitas grátis</Link>.
      </p>
    </div>
  );
}
