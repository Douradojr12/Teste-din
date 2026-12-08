'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireViewer } from '@/lib/auth';
import { integrations } from '@/lib/env';
import { cancelPreapproval } from '@/lib/payments/mercadopago';
import { createClient, createServiceClient } from '@/lib/supabase/server';

export interface State { error?: string; success?: string }

export async function updateProfile(_: State, form: FormData): Promise<State> {
  const v = await requireViewer('/conta');
  const parsed = z.object({ name: z.string().trim().min(2, 'Informe seu nome.').max(80) }).safeParse({ name: form.get('name') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const db = await createClient();
  const { error } = await db.from('profiles').update({ full_name: parsed.data.name, marketing_opt_in: form.get('marketing') === 'on' }).eq('id', v.id);
  if (error) return { error: 'Não foi possível salvar.' };
  revalidatePath('/', 'layout');
  return { success: 'Dados atualizados.' };
}

export async function changePassword(_: State, form: FormData): Promise<State> {
  await requireViewer('/conta');
  const parsed = z
    .object({ password: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.').max(72), confirm: z.string() })
    .refine((d) => d.password === d.confirm, { message: 'As senhas não conferem.' })
    .safeParse({ password: form.get('password'), confirm: form.get('confirm') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const db = await createClient();
  const { error } = await db.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: 'Não foi possível alterar a senha. Se fez login há muito tempo, saia e entre novamente.' };
  return { success: 'Senha alterada.' };
}

/** LGPD: exclusão definitiva da conta e dos dados pessoais. */
export async function deleteAccount(_: State, form: FormData): Promise<State> {
  const v = await requireViewer('/conta');
  if (String(form.get('confirm') ?? '').trim().toUpperCase() !== 'EXCLUIR') return { error: 'Digite EXCLUIR para confirmar.' };
  const admin = createServiceClient();
  // Interrompe cobranças futuras antes de apagar
  const { data: subs } = await admin.from('subscriptions').select('provider_subscription_id, status').eq('user_id', v.id).in('status', ['active', 'paused', 'pending']);
  for (const s of subs ?? []) {
    if (!s.provider_subscription_id) continue;
    if (!integrations.payments) return { error: 'Não foi possível cancelar a cobrança recorrente agora (pagamentos não configurados). Fale com o suporte.' };
    try {
      await cancelPreapproval(s.provider_subscription_id);
    } catch (e) {
      console.error('[delete-account] cancel', e);
      return { error: 'Não conseguimos cancelar sua assinatura no Mercado Pago. Tente novamente em instantes.' };
    }
  }
  const { error } = await admin.auth.admin.deleteUser(v.id);
  if (error) return { error: 'Não foi possível excluir a conta agora.' };
  const db = await createClient();
  await db.auth.signOut();
  redirect('/?conta=excluida');
}
