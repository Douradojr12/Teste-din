'use client';
import { useActionState, useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { FormMessage, Input, Label } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { cancelSubscription } from '@/lib/payments/subscriptions';
import { changePassword, deleteAccount, updateProfile, type State } from './actions';

export function ProfileForm({ name, marketing }: { name: string; marketing: boolean }) {
  const [state, action] = useActionState<State, FormData>(updateProfile, {});
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state.error} success={state.success} />
      <div>
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" defaultValue={name} required />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="marketing" defaultChecked={marketing} className="mt-0.5 size-4 accent-forest-800" />
        Quero receber novidades e receitas por e-mail.
      </label>
      <SubmitButton pendingText="Salvando…">Salvar</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState<State, FormData>(changePassword, {});
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state.error} success={state.success} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="password">Nova senha</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </div>
        <div>
          <Label htmlFor="confirm">Repita a senha</Label>
          <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
        </div>
      </div>
      <SubmitButton variant="outline" pendingText="Alterando…">Alterar senha</SubmitButton>
    </form>
  );
}

export function CancelSubscription({ periodEnd }: { periodEnd: string | null }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ error?: string; success?: string }>({});
  return (
    <>
      <FormMessage error={result.error} success={result.success} />
      {!result.success && (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Cancelar renovação</Button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Cancelar a renovação?">
        <p className="text-muted">
          Não haverá novas cobranças. Você continua com acesso completo{periodEnd ? ` até ${new Date(periodEnd).toLocaleDateString('pt-BR')}` : ' até o fim do período pago'}.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)}>Manter assinatura</Button>
          <Button
            variant="danger"
            disabled={pending}
            onClick={() =>
              start(async () => {
                setResult(await cancelSubscription());
                setOpen(false);
              })
            }
          >
            {pending ? 'Cancelando…' : 'Confirmar cancelamento'}
          </Button>
        </div>
      </Modal>
    </>
  );
}

export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState<State, FormData>(deleteAccount, {});
  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>Excluir minha conta</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Excluir conta definitivamente">
        <form action={action} className="space-y-4">
          <p className="text-sm text-muted">
            Isso apaga seu perfil, preferências, favoritos, histórico, avaliações e planejamentos, e cancela a cobrança recorrente. Registros de pagamento podem ser mantidos de forma anonimizada quando a lei exigir. Esta ação não pode ser desfeita.
          </p>
          <FormMessage error={state.error} />
          <div>
            <Label htmlFor="confirm-del">Digite EXCLUIR para confirmar</Label>
            <Input id="confirm-del" name="confirm" autoComplete="off" required />
          </div>
          <SubmitButton variant="danger" pendingText="Excluindo…">Excluir conta</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
