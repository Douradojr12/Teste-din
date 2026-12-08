import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { EMPTY_PREFERENCES, type UserPreferences } from './domain/types';
import { createClient } from './supabase/server';

/**
 * Camada de acesso a dados de autenticação (DAL).
 * Toda verificação de acesso das páginas passa por aqui; o banco reforça com RLS.
 */

export const getSessionUser = cache(async () => {
  const db = await createClient();
  const { data } = await db.auth.getUser();
  return data.user ?? null;
});

export interface Viewer {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  onboardingCompleted: boolean;
  isSubscriber: boolean;
  subscription: {
    id: string;
    plan_id: string;
    status: 'pending' | 'active' | 'paused' | 'cancelled' | 'expired';
    current_period_end: string | null;
    cancel_requested_at: string | null;
    created_at: string;
  } | null;
}

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const db = await createClient();
  const [profile, sub, active] = await Promise.all([
    db.from('profiles').select('full_name, role, onboarding_completed').eq('id', user.id).single(),
    db
      .from('subscriptions')
      .select('id, plan_id, status, current_period_end, cancel_requested_at, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    db.rpc('has_active_subscription'),
  ]);
  const isAdmin = profile.data?.role === 'admin';
  return {
    id: user.id,
    email: user.email ?? '',
    name: profile.data?.full_name || (user.email ?? '').split('@')[0],
    role: isAdmin ? 'admin' : 'user',
    onboardingCompleted: profile.data?.onboarding_completed ?? false,
    // Administradores têm acesso ao conteúdo para revisão
    isSubscriber: Boolean(active.data) || isAdmin,
    subscription: sub.data ?? null,
  };
});

export async function requireViewer(next?: string): Promise<Viewer> {
  const v = await getViewer();
  if (!v) redirect(`/entrar${next ? `?next=${encodeURIComponent(next)}` : ''}`);
  return v;
}

/** Exige assinatura ativa; caso contrário, manda para a página de assinatura. */
export async function requireSubscriber(next?: string): Promise<Viewer> {
  const v = await requireViewer(next);
  if (!v.isSubscriber) redirect('/assinar');
  return v;
}

/** Exige assinatura e onboarding concluído (páginas que dependem das preferências). */
export async function requireMember(next?: string): Promise<Viewer> {
  const v = await requireSubscriber(next);
  if (!v.onboardingCompleted) redirect('/onboarding');
  return v;
}

export async function requireAdmin(): Promise<Viewer> {
  const v = await requireViewer('/admin');
  if (v.role !== 'admin') redirect('/painel');
  return v;
}

export async function getPreferences(userId: string): Promise<UserPreferences> {
  const db = await createClient();
  const { data } = await db.from('user_preferences').select('*').eq('user_id', userId).maybeSingle();
  if (!data) return EMPTY_PREFERENCES;
  return {
    ...EMPTY_PREFERENCES,
    ...data,
    taste: data.taste as UserPreferences['taste'],
    complexity: data.complexity as UserPreferences['complexity'],
    portion_size: data.portion_size as UserPreferences['portion_size'],
    budget_min: data.budget_min == null ? null : Number(data.budget_min),
    budget_max: data.budget_max == null ? null : Number(data.budget_max),
  };
}
