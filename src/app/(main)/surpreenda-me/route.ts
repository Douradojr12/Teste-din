import { NextResponse, type NextRequest } from 'next/server';
import { getPreferences, getViewer } from '@/lib/auth';
import { getCatalogMaps } from '@/lib/catalog';
import { surprise } from '@/lib/domain/recommend';

/** Sorteia uma receita segura e compatível e redireciona para ela. */
export async function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.search = '';
  const viewer = await getViewer();
  if (!viewer?.isSubscriber) {
    url.pathname = viewer ? '/assinar' : '/entrar';
    return NextResponse.redirect(url);
  }
  const [{ recipes, ingredientMap }, prefs] = await Promise.all([getCatalogMaps(), getPreferences(viewer.id)]);
  const occasion = request.nextUrl.searchParams.get('ocasiao') ?? undefined;
  const pool = occasion ? recipes.filter((r) => r.occasions.includes(occasion)) : recipes;
  const pick = surprise(pool, prefs, ingredientMap);
  url.pathname = pick ? `/receitas/${pick.recipe.slug}` : '/receitas';
  return NextResponse.redirect(url);
}
