'use client';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { FormMessage, Input, Label } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { requestPasswordReset, signIn, signUp, updatePassword, type FormState } from './actions';

function PasswordInput({ id, name, autoComplete }: { id: string; name: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} name={name} type={show ? 'text' : 'password'} autoComplete={autoComplete} required minLength={name === 'password' && autoComplete === 'current-password' ? undefined : 8} className="pr-12" />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-ink" aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}>
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? '/painel'} />
      <FormMessage error={state.error ?? notice} />
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.fields?.email} />
      </div>
      <div>
        <Label htmlFor="password" hint={<Link href="/recuperar-senha" className="font-semibold text-forest-700 hover:underline">Esqueci minha senha</Link>}>Senha</Label>
        <PasswordInput id="password" name="password" autoComplete="current-password" />
      </div>
      <SubmitButton className="w-full" size="lg" pendingText="Entrando…">Entrar</SubmitButton>
    </form>
  );
}

export function SignUpForm() {
  const [state, action] = useActionState<FormState, FormData>(signUp, {});
  if (state.success) return <FormMessage success={state.success} />;
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state.error} />
      <div>
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" autoComplete="name" required defaultValue={state.fields?.name} />
      </div>
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.fields?.email} />
      </div>
      <div>
        <Label htmlFor="password" hint="mínimo de 8 caracteres">Senha</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="terms" required className="mt-0.5 size-4 accent-forest-800" />
        <span>
          Li e aceito os <Link href="/termos" target="_blank" className="font-semibold text-forest-700 underline">Termos de Uso</Link> e a{' '}
          <Link href="/privacidade" target="_blank" className="font-semibold text-forest-700 underline">Política de Privacidade</Link>, incluindo o uso das minhas preferências e alergias para personalizar as receitas.
        </span>
      </label>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="marketing" className="mt-0.5 size-4 accent-forest-800" />
        <span>Quero receber novidades e receitas por e-mail (opcional, pode cancelar quando quiser).</span>
      </label>
      <SubmitButton className="w-full" size="lg" pendingText="Criando conta…">Criar conta</SubmitButton>
    </form>
  );
}

export function ResetRequestForm() {
  const [state, action] = useActionState<FormState, FormData>(requestPasswordReset, {});
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state.error} success={state.success} />
      <div>
        <Label htmlFor="email">E-mail da conta</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <SubmitButton className="w-full" size="lg" pendingText="Enviando…">Enviar link</SubmitButton>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(updatePassword, {});
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state.error} />
      <div>
        <Label htmlFor="password" hint="mínimo de 8 caracteres">Nova senha</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" />
      </div>
      <div>
        <Label htmlFor="confirm">Repita a nova senha</Label>
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" />
      </div>
      <SubmitButton className="w-full" size="lg" pendingText="Salvando…">Salvar nova senha</SubmitButton>
    </form>
  );
}
