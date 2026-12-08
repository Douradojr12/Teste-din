'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { env } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';

export interface FormState {
  error?: string;
  success?: string;
  fields?: Record<string, string>;
}

/** Só aceita caminhos internos para evitar redirecionamento aberto. */
function safeNext(v: FormDataEntryValue | null, fallback = '/painel') {
  const s = typeof v === 'string' ? v : '';
  return s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/\\') ? s : fallback;
}

function translate(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'E-mail ou senha incorretos.';
  if (m.includes('email not confirmed')) return 'Confirme seu e-mail pelo link que enviamos antes de entrar.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Já existe uma conta com este e-mail. Tente entrar ou recuperar a senha.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.';
  if (m.includes('password should be') || m.includes('weak')) return 'Escolha uma senha mais forte, com pelo menos 8 caracteres.';
  if (m.includes('same password') || m.includes('should be different')) return 'A nova senha precisa ser diferente da anterior.';
  return 'Não foi possível concluir agora. Tente novamente em instantes.';
}

const emailSchema = z.string().trim().toLowerCase().email('Informe um e-mail válido.');
const passwordSchema = z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.').max(72, 'Use no máximo 72 caracteres.');

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({ email: emailSchema, password: z.string().min(1, 'Informe sua senha.') }).safeParse({
    email: form.get('email'),
    password: form.get('password'),
  });
  const fields = { email: String(form.get('email') ?? '') };
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };
  const db = await createClient();
  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error) return { error: translate(error.message), fields };
  redirect(safeNext(form.get('next')));
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const fields = { name: String(form.get('name') ?? ''), email: String(form.get('email') ?? '') };
  const parsed = z
    .object({
      name: z.string().trim().min(2, 'Informe seu nome.').max(80),
      email: emailSchema,
      password: passwordSchema,
      terms: z.literal('on', { message: 'Para criar a conta, aceite os Termos de Uso e a Política de Privacidade.' }),
      marketing: z.string().optional(),
    })
    .safeParse({
      name: form.get('name'),
      email: form.get('email'),
      password: form.get('password'),
      terms: form.get('terms') ?? undefined,
      marketing: form.get('marketing') ?? undefined,
    });
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };
  const db = await createClient();
  const { data, error } = await db.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/confirm?next=/assinar`,
      data: { full_name: parsed.data.name, terms_accepted: true, marketing_opt_in: parsed.data.marketing === 'on' },
    },
  });
  if (error) return { error: translate(error.message), fields };
  // Supabase devolve usuário sem identidades quando o e-mail já existe (proteção contra enumeração).
  if (data.user && data.user.identities?.length === 0) {
    return { error: 'Já existe uma conta com este e-mail. Tente entrar ou recuperar a senha.', fields };
  }
  if (!data.session) {
    return { success: `Enviamos um link de confirmação para ${parsed.data.email}. Abra o e-mail para ativar sua conta.` };
  }
  redirect('/assinar');
}

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse(form.get('email'));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const db = await createClient();
  const { error } = await db.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/confirm?next=/redefinir-senha`,
  });
  if (error && !error.message.toLowerCase().includes('not found')) return { error: translate(error.message) };
  // Mesma resposta exista ou não a conta, para não revelar quem é cadastrado.
  return { success: 'Se houver uma conta com este e-mail, você vai receber um link para criar uma nova senha.' };
}

export async function updatePassword(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z
    .object({ password: passwordSchema, confirm: z.string() })
    .refine((d) => d.password === d.confirm, { message: 'As senhas não conferem.' })
    .safeParse({ password: form.get('password'), confirm: form.get('confirm') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const db = await createClient();
  const { data: u } = await db.auth.getUser();
  if (!u.user) return { error: 'O link expirou. Peça um novo link de recuperação.' };
  const { error } = await db.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: translate(error.message) };
  redirect('/painel?senha=atualizada');
}

export async function signOut() {
  const db = await createClient();
  await db.auth.signOut();
  redirect('/');
}
