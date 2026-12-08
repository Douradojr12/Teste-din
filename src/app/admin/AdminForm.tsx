'use client';
import { useActionState, type ReactNode } from 'react';
import { FormMessage } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import type { AdminState } from '@/lib/actions/admin';

/** Formulário genérico do admin com mensagem de retorno. */
export function AdminForm({ action, children, submit = 'Salvar', className }: { action: (s: AdminState, f: FormData) => Promise<AdminState>; children: ReactNode; submit?: string; className?: string }) {
  const [state, formAction] = useActionState<AdminState, FormData>(action, {});
  return (
    <form action={formAction} className={className ?? 'space-y-4'}>
      <FormMessage error={state.error} success={state.success} />
      {children}
      <SubmitButton size="sm" pendingText="Salvando…">{submit}</SubmitButton>
    </form>
  );
}
