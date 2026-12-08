'use client';
import { RefreshCw } from 'lucide-react';
import { useTransition } from 'react';
import { useToast } from '@/components/ui/Toast';
import { resyncSubscription } from '@/lib/actions/admin';

export function ResyncButton({ providerId }: { providerId: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <button disabled={pending} onClick={() => start(async () => { const r = await resyncSubscription(providerId); toast(r.error ?? `Sincronizada: ${r.status}`, r.error ? 'error' : 'success'); })} className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline disabled:opacity-50" title="Consultar o status no Mercado Pago">
      <RefreshCw className={`size-3 ${pending ? 'animate-spin' : ''}`} />Sincronizar
    </button>
  );
}
