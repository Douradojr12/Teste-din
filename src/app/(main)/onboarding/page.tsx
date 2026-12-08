import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PreferencesWizard } from '@/components/preferences/PreferencesWizard';
import { getPreferences, requireSubscriber } from '@/lib/auth';
import { getCatalog } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Personalize suas receitas', robots: { index: false } };

export default async function Page() {
  const v = await requireSubscriber('/onboarding');
  if (v.onboardingCompleted) redirect('/preferencias');
  const [{ ingredients }, prefs] = await Promise.all([getCatalog(), getPreferences(v.id)]);
  const picker = ingredients.map((i) => ({ id: i.id, name: i.name, section: i.shopping_section })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  return (
    <div className="container-page py-10">
      <div className="mx-auto mb-6 max-w-3xl">
        <h1 className="text-4xl text-forest-950 sm:text-5xl">Vamos conhecer seu paladar, {v.name.split(' ')[0]}</h1>
        <p className="mt-3 text-muted">São 7 etapas rápidas. Você pode mudar tudo depois em Minhas preferências.</p>
      </div>
      <PreferencesWizard initial={prefs} ingredients={picker} mode="onboarding" />
    </div>
  );
}
