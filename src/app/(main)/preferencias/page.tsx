import type { Metadata } from 'next';
import { PreferencesWizard } from '@/components/preferences/PreferencesWizard';
import { getPreferences, requireSubscriber } from '@/lib/auth';
import { getCatalog } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Minhas preferências', robots: { index: false } };

export default async function Page() {
  const v = await requireSubscriber('/preferencias');
  const [{ ingredients }, prefs] = await Promise.all([getCatalog(), getPreferences(v.id)]);
  const picker = ingredients.map((i) => ({ id: i.id, name: i.name, section: i.shopping_section })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  return (
    <div className="container-page py-10">
      <div className="mx-auto mb-6 max-w-3xl">
        <h1 className="text-4xl text-forest-950">Minhas preferências</h1>
        <p className="mt-3 text-muted">Navegue pelas etapas e salve quando quiser. As recomendações são recalculadas na hora.</p>
      </div>
      <PreferencesWizard initial={prefs} ingredients={picker} mode="edit" />
    </div>
  );
}
