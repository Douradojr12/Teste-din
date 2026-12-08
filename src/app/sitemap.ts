import type { MetadataRoute } from 'next';
import { getCatalog } from '@/lib/catalog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  // Se o banco não estiver acessível no build, gera o sitemap só com as páginas fixas (revalida em 1 h).
  const { recipes, categories } = await getCatalog().catch(() => ({ recipes: [], categories: [] }));
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/receitas`, changeFrequency: 'weekly', priority: 0.9 },
    ...categories.map((c) => ({ url: `${base}/receitas?categoria=${c.id}`, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...recipes.map((r) => ({ url: `${base}/receitas/${r.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
    { url: `${base}/termos`, priority: 0.2 },
    { url: `${base}/privacidade`, priority: 0.2 },
  ];
}
