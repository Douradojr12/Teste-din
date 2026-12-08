import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { writeAssistantReply } from '@/lib/ai';
import { getPreferences, getViewer } from '@/lib/auth';
import { getCatalogMaps } from '@/lib/catalog';
import { searchCatalog } from '@/lib/domain/assistant';
import { formatBRL } from '@/lib/domain/units';
import { integrations } from '@/lib/env';

// Limite simples por usuário (por instância do servidor) para conter custo de IA.
const hits = new Map<string, number[]>();
function limited(userId: string) {
  const now = Date.now();
  const list = (hits.get(userId) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(userId, list);
  return list.length > 15;
}

export async function POST(request: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Entre na sua conta.' }, { status: 401 });
  if (!viewer.isSubscriber) return NextResponse.json({ error: 'Recurso exclusivo para assinantes.' }, { status: 403 });
  if (limited(viewer.id)) return NextResponse.json({ error: 'Muitas perguntas em pouco tempo. Aguarde um minuto.' }, { status: 429 });

  const body = z.object({ message: z.string().trim().min(2).max(800) }).safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: 'Escreva uma pergunta.' }, { status: 400 });

  const [{ recipes, ingredientMap }, prefs] = await Promise.all([getCatalogMaps(), getPreferences(viewer.id)]);
  const s = searchCatalog(body.data.message, recipes, prefs, ingredientMap);

  const evals = s.pantry.length ? s.pantry.map((p) => p.evaluation) : s.results;
  const cards = evals.map((e) => {
    const r = e.recipe;
    const p = s.pantry.find((x) => x.evaluation.recipe.id === r.id);
    return {
      slug: r.slug,
      title: r.title,
      tone: r.cover_tone,
      image: r.image_url,
      score: e.score,
      minutes: r.total_minutes,
      kcal: r.nutrition.complete ? Math.round(r.nutrition.kcal) : null,
      protein: r.nutrition.complete ? Math.round(r.nutrition.protein_g) : null,
      cost: r.nutrition.costComplete ? r.nutrition.cost : null,
      missing: p?.missing ?? null,
      warnings: e.warnings,
    };
  });

  // Contexto mínimo para a IA: só dados reais do catálogo
  const context = {
    resumo: s.summary,
    receitas: cards.map((c) => ({
      titulo: c.title,
      compatibilidade: `${c.score}%`,
      tempo_total: `${c.minutes} min`,
      kcal_por_porcao: c.kcal,
      proteina_g_por_porcao: c.protein,
      custo_por_porcao: c.cost != null ? formatBRL(c.cost) : null,
      falta_comprar: c.missing,
    })),
    substituicoes: s.substitutions.map((x) => ({ ingrediente: x.ingredient, opcoes: x.options })),
  };

  const aiText = integrations.ai ? await writeAssistantReply(body.data.message, context) : null;

  return NextResponse.json({
    reply: aiText ?? s.summary,
    source: aiText ? 'ia' : 'catalogo',
    recipes: cards,
    substitutions: s.substitutions,
  });
}
