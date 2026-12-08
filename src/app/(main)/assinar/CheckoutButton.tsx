'use client';
import { useActionState } from 'react';
import { Lock } from 'lucide-react';
import { FormMessage } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { startCheckout, type CheckoutState } from '@/lib/payments/subscriptions';

export function CheckoutButton({ planId, label, highlight, disabled }: { planId: string; label: string; highlight?: boolean; disabled?: boolean }) {
  const [state, action] = useActionState<CheckoutState, FormData>(startCheckout, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="plan" value={planId} />
      <FormMessage error={state.error} />
      <SubmitButton variant={highlight ? 'lime' : 'primary'} size="lg" className="w-full" pendingText="Abrindo o Mercado Pago…" disabled={disabled}>
        <Lock className="size-4" /> {label}
      </SubmitButton>
    </form>
  );
}
