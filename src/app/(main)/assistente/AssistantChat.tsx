'use client';
import { ArrowUp, Bot, Clock, Flame, Loader2, Wallet } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { compatLabel } from '@/components/recipe/CompatibilityBadge';
import { RecipeCover } from '@/components/recipe/RecipeCover';
import { cn } from '@/components/ui/cn';
import { formatBRL } from '@/lib/domain/units';

interface Card { slug: string; title: string; tone: string; image: string | null; score: number; minutes: number; kcal: number | null; protein: number | null; cost: number | null; missing: string[] | null; warnings: string[] }
interface Sub { ingredient: string; options: { to: string; ratio: string; note: string }[] }
interface Msg { role: 'user' | 'assistant'; text: string; source?: 'ia' | 'catalogo'; recipes?: Card[]; substitutions?: Sub[]; error?: boolean }

const EXAMPLES = [
  'Quero um jantar com frango, rápido e com menos de 500 calorias.',
  'Tenho ovos, aveia e banana. O que posso fazer?',
  'Preciso de uma sobremesa sem açúcar.',
  'Quero um café da manhã com mais de 20 g de proteína.',
  'Quero uma receita barata para levar ao trabalho.',
  'Não tenho farinha de trigo. O que posso usar?',
];

export function AssistantChat({ firstName }: { firstName: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs, loading]);

  const send = async (message: string) => {
    const m = message.trim();
    if (!m || loading) return;
    setText('');
    setMsgs((x) => [...x, { role: 'user', text: m }]);
    setLoading(true);
    try {
      const res = await fetch('/api/assistente', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: m }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Erro');
      setMsgs((x) => [...x, { role: 'assistant', text: data.reply, source: data.source, recipes: data.recipes, substitutions: data.substitutions }]);
    } catch (e) {
      setMsgs((x) => [...x, { role: 'assistant', text: e instanceof Error && e.message !== 'Erro' ? e.message : 'Não consegui responder agora. Tente de novo.', error: true }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8">
      {msgs.length === 0 && (
        <div className="animate-fade-up rounded-3xl border border-line bg-paper p-6">
          <p className="flex items-center gap-2 font-semibold text-forest-950"><Bot className="size-5 text-forest-600" />Olá, {firstName}! Experimente perguntar:</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((e) => <button key={e} onClick={() => send(e)} className="rounded-full border border-line bg-cream px-3.5 py-2 text-left text-sm transition hover:border-forest-600/40 hover:bg-forest-50">{e}</button>)}
          </div>
        </div>
      )}

      <div className="space-y-6" aria-live="polite">
        {msgs.map((m, i) =>
          m.role === 'user' ? (
            <div key={i} className="flex justify-end"><p className="max-w-[85%] animate-fade-in rounded-3xl rounded-br-lg bg-forest-900 px-5 py-3 text-cream">{m.text}</p></div>
          ) : (
            <div key={i} className="animate-fade-up">
              <div className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime-400 text-forest-950"><Bot className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className={cn('whitespace-pre-line rounded-3xl rounded-tl-lg px-5 py-3', m.error ? 'bg-tomato-100 text-tomato-500' : 'bg-paper border border-line')}>{m.text}</p>
                  {m.source && <p className="mt-1 px-2 text-[0.7rem] text-muted">{m.source === 'ia' ? 'Texto redigido por IA com base no catálogo · valores nutricionais vêm das receitas' : 'Resposta gerada pela busca no catálogo'}</p>}
                </div>
              </div>
              {!!m.recipes?.length && (
                <div className="mt-4 grid gap-3 pl-12 sm:grid-cols-2">
                  {m.recipes.map((r) => (
                    <Link key={r.slug} href={`/receitas/${r.slug}`} className="flex gap-3 rounded-2xl border border-line bg-paper p-2.5 transition hover:-translate-y-0.5 hover:shadow-lift">
                      <RecipeCover slug={r.slug} title={r.title} tone={r.tone} imageUrl={r.image} className="size-20 shrink-0 rounded-xl" sizes="80px" />
                      <span className="min-w-0">
                        <span className="text-xs font-bold text-forest-600">{compatLabel(r.score)}</span>
                        <span className="block font-semibold leading-snug text-forest-950">{r.title}</span>
                        <span className="mt-1 flex flex-wrap gap-x-2 text-xs text-muted">
                          <span className="inline-flex items-center gap-0.5"><Clock className="size-3" />{r.minutes} min</span>
                          {r.kcal != null && <span className="inline-flex items-center gap-0.5"><Flame className="size-3" />{r.kcal} kcal · {r.protein} g prot.</span>}
                          {r.cost != null && <span className="inline-flex items-center gap-0.5"><Wallet className="size-3" />{formatBRL(r.cost)}</span>}
                        </span>
                        {r.missing && <span className="mt-1 block text-xs text-cacao-600">{r.missing.length ? `Falta: ${r.missing.join(', ')}` : 'Você tem tudo!'}</span>}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
              {!!m.substitutions?.length && (
                <div className="mt-4 space-y-3 pl-12">
                  {m.substitutions.map((s) => (
                    <div key={s.ingredient} className="rounded-2xl border border-line bg-paper p-4">
                      <p className="font-semibold text-forest-950">No lugar de {s.ingredient}:</p>
                      <ul className="mt-2 space-y-2 text-sm">{s.options.map((o) => <li key={o.to}><strong>{o.to}</strong> — {o.ratio}<span className="block text-muted">{o.note}</span></li>)}</ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ),
        )}
        {loading && <p className="flex items-center gap-2 pl-12 text-sm text-muted"><Loader2 className="size-4 animate-spin" />Procurando no catálogo…</p>}
        <div ref={endRef} />
      </div>

      <form onSubmit={(e) => (e.preventDefault(), send(text))} className="sticky bottom-20 mt-8 flex items-end gap-2 rounded-3xl border border-line bg-paper p-2 shadow-lift lg:bottom-6">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }}
          rows={1}
          maxLength={800}
          placeholder="Ex.: jantar vegetariano em até 20 minutos"
          className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 focus:outline-none"
          aria-label="Sua pergunta"
        />
        <button disabled={!text.trim() || loading} className="grid size-11 shrink-0 place-items-center rounded-full bg-forest-900 text-cream transition hover:bg-forest-800 disabled:opacity-40" aria-label="Enviar"><ArrowUp className="size-5" /></button>
      </form>
    </div>
  );
}
