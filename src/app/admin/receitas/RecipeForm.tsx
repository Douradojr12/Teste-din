'use client';
import { Plus, Trash2 } from 'lucide-react';
import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { FormMessage, Input, Label, Select, Textarea } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { deleteRecipe, saveRecipe, type AdminState } from '@/lib/actions/admin';
import { METHODS, OCCASIONS } from '@/lib/domain/labels';
import { UNIT_LABELS } from '@/lib/domain/units';

export interface FormLine { ingredient_id: string; quantity: number; unit: string; note: string | null; optional: boolean; group_name: string | null }
export interface RecipeFormValues {
  id?: string;
  title: string; slug: string; description: string; servings: number; prep_minutes: number; cook_minutes: number; rest_minutes: number;
  difficulty: string; taste: string; complexity: string; cover_tone: string; occasions: string[]; methods: string[]; utensils: string[]; to_taste: string[];
  is_free: boolean; featured: boolean; status: string; image_url: string | null; image_alt: string | null; image_credit: string | null;
  lines: FormLine[]; steps: string[]; tips: string[]; substitutions: string[]; storage: string; shelf_life: string;
}

export function RecipeForm({ initial, ingredients }: { initial: RecipeFormValues; ingredients: { id: string; name: string; units: string[] }[] }) {
  const [state, action] = useActionState<AdminState, FormData>(saveRecipe, {});
  const [lines, setLines] = useState<FormLine[]>(initial.lines.length ? initial.lines : [{ ingredient_id: '', quantity: 100, unit: 'g', note: null, optional: false, group_name: null }]);
  const ingMap = new Map(ingredients.map((i) => [i.id, i]));
  const upd = (i: number, patch: Partial<FormLine>) => setLines((ls) => ls.map((l, k) => (k === i ? { ...l, ...patch } : l)));

  return (
    <form action={action} className="space-y-8">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="lines" value={JSON.stringify(lines.filter((l) => l.ingredient_id))} />
      <FormMessage error={state.error} success={state.success} />

      <section className="grid gap-4 rounded-3xl border border-line bg-paper p-6 md:grid-cols-2">
        <div className="md:col-span-2"><Label htmlFor="title">Título</Label><Input id="title" name="title" defaultValue={initial.title} required /></div>
        <div><Label htmlFor="slug" hint="vazio = gerado do título">Slug (URL)</Label><Input id="slug" name="slug" defaultValue={initial.slug} pattern="[a-z0-9\-]{3,80}" /></div>
        <div><Label htmlFor="status">Situação</Label><Select id="status" name="status" defaultValue={initial.status}><option value="draft">Rascunho</option><option value="published">Publicada</option></Select></div>
        <div className="md:col-span-2"><Label htmlFor="description">Descrição</Label><Textarea id="description" name="description" defaultValue={initial.description} required className="min-h-20" /></div>
        <div className="grid grid-cols-4 gap-3 md:col-span-2">
          <div><Label htmlFor="servings">Porções</Label><Input id="servings" name="servings" type="number" min={1} max={24} defaultValue={initial.servings} required /></div>
          <div><Label htmlFor="prep">Preparo (min)</Label><Input id="prep" name="prep_minutes" type="number" min={0} defaultValue={initial.prep_minutes} /></div>
          <div><Label htmlFor="cook">Cozimento (min)</Label><Input id="cook" name="cook_minutes" type="number" min={0} defaultValue={initial.cook_minutes} /></div>
          <div><Label htmlFor="rest">Descanso (min)</Label><Input id="rest" name="rest_minutes" type="number" min={0} defaultValue={initial.rest_minutes} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:col-span-2 md:grid-cols-4">
          <div><Label>Dificuldade</Label><Select name="difficulty" defaultValue={initial.difficulty}><option value="facil">Fácil</option><option value="media">Média</option><option value="dificil">Difícil</option></Select></div>
          <div><Label>Sabor</Label><Select name="taste" defaultValue={initial.taste}><option value="salgado">Salgado</option><option value="doce">Doce</option></Select></div>
          <div><Label>Tipo</Label><Select name="complexity" defaultValue={initial.complexity}><option value="simples">Simples</option><option value="elaboradas">Elaborada</option></Select></div>
          <div><Label>Cor da capa ilustrada</Label><Select name="cover_tone" defaultValue={initial.cover_tone}>{['verde', 'limao', 'terra', 'tomate', 'cacau', 'creme', 'frutas'].map((t) => <option key={t}>{t}</option>)}</Select></div>
        </div>
        <fieldset className="md:col-span-2"><legend className="mb-2 text-sm font-semibold text-forest-900">Ocasiões</legend><div className="flex flex-wrap gap-3">{OCCASIONS.map((o) => <label key={o.id} className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="occasions" value={o.id} defaultChecked={initial.occasions.includes(o.id)} className="accent-forest-800" />{o.label}</label>)}</div></fieldset>
        <fieldset className="md:col-span-2"><legend className="mb-2 text-sm font-semibold text-forest-900">Modos de preparo</legend><div className="flex flex-wrap gap-3">{METHODS.map((o) => <label key={o.id} className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="methods" value={o.id} defaultChecked={initial.methods.includes(o.id)} className="accent-forest-800" />{o.label}</label>)}</div></fieldset>
        <div className="flex flex-wrap gap-6 md:col-span-2">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_free" defaultChecked={initial.is_free} className="accent-forest-800" />Amostra grátis (visível sem assinatura)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={initial.featured} className="accent-forest-800" />Destaque</label>
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-paper p-6">
        <h2 className="text-xl text-forest-950">Foto</h2>
        <p className="mt-1 text-sm text-muted">Use imagens com direito de uso. Sem imagem, o site mostra a capa ilustrada. O crédito aparece abaixo da imagem na página da receita: ao trocar por uma foto real do prato, atualize ou apague o aviso de imagem gerada por IA.</p>
        {initial.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={initial.image_url} alt="" className="mt-3 h-32 rounded-xl object-cover" />
        )}
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Input type="file" name="image" accept="image/jpeg,image/png,image/webp" />
          <Input name="image_alt" defaultValue={initial.image_alt ?? ''} placeholder="Texto alternativo (descrição da foto)" />
          <Input name="image_credit" defaultValue={initial.image_credit ?? ''} placeholder="Crédito (ex.: Foto: Ana Lima)" className="md:col-span-2" />
        </div>
        {initial.image_url && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="remove_image" className="accent-forest-800" />Remover foto</label>}
      </section>

      <section className="rounded-3xl border border-line bg-paper p-6">
        <h2 className="text-xl text-forest-950">Ingredientes</h2>
        <p className="mt-1 text-sm text-muted">As gramas são calculadas pelas unidades cadastradas em cada ingrediente. Nutrição e custo vêm dos dados do ingrediente.</p>
        <div className="mt-4 space-y-2">
          {lines.map((l, i) => {
            const ing = ingMap.get(l.ingredient_id);
            const units = ['g', 'ml', ...(ing?.units ?? []).filter((u) => u !== 'ml')];
            return (
              <div key={i} className="grid grid-cols-12 gap-2 rounded-2xl bg-cream p-2">
                <Select className="col-span-12 md:col-span-4" value={l.ingredient_id} onChange={(e) => upd(i, { ingredient_id: e.target.value, unit: 'g' })} aria-label="Ingrediente">
                  <option value="">Ingrediente…</option>
                  {ingredients.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </Select>
                <Input className="col-span-4 md:col-span-1" type="number" step="any" min={0} value={l.quantity} onChange={(e) => upd(i, { quantity: Number(e.target.value) })} aria-label="Quantidade" />
                <Select className="col-span-8 md:col-span-2" value={l.unit} onChange={(e) => upd(i, { unit: e.target.value })} aria-label="Unidade">{units.map((u) => <option key={u} value={u}>{UNIT_LABELS[u]?.one ?? u}</option>)}</Select>
                <Input className="col-span-6 md:col-span-2" value={l.note ?? ''} onChange={(e) => upd(i, { note: e.target.value || null })} placeholder="observação" />
                <Input className="col-span-6 md:col-span-1" value={l.group_name ?? ''} onChange={(e) => upd(i, { group_name: e.target.value || null })} placeholder="grupo" />
                <label className="col-span-6 flex items-center gap-1 text-xs md:col-span-1"><input type="checkbox" checked={l.optional} onChange={(e) => upd(i, { optional: e.target.checked })} className="accent-forest-800" />opcional</label>
                <button type="button" onClick={() => setLines((ls) => ls.filter((_, k) => k !== i))} className="col-span-6 grid place-items-center rounded-xl text-tomato-500 hover:bg-tomato-100 md:col-span-1" aria-label="Remover"><Trash2 className="size-4" /></button>
              </div>
            );
          })}
        </div>
        <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={() => setLines((ls) => [...ls, { ingredient_id: '', quantity: 1, unit: 'g', note: null, optional: false, group_name: null }])}><Plus className="size-4" />Ingrediente</Button>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div><Label hint="um por linha">A gosto (fora do cálculo)</Label><Textarea name="to_taste" defaultValue={initial.to_taste.join('\n')} className="min-h-20" /></div>
          <div><Label hint="um por linha">Utensílios</Label><Textarea name="utensils" defaultValue={initial.utensils.join('\n')} className="min-h-20" required /></div>
        </div>
      </section>

      <section className="grid gap-4 rounded-3xl border border-line bg-paper p-6">
        <div><Label hint='um passo por linha; termine com "[5 min]" para criar um timer'>Modo de preparo</Label><Textarea name="steps" defaultValue={initial.steps.join('\n')} className="min-h-40" required /></div>
        <div><Label hint="uma por linha">Dicas</Label><Textarea name="tips" defaultValue={initial.tips.join('\n')} className="min-h-20" /></div>
        <div><Label hint='formato: "ingrediente => substituto | observação"'>Substituições</Label><Textarea name="substitutions" defaultValue={initial.substitutions.join('\n')} className="min-h-20" /></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><Label>Como armazenar</Label><Textarea name="storage" defaultValue={initial.storage} className="min-h-20" required /></div>
          <div><Label>Validade</Label><Input name="shelf_life" defaultValue={initial.shelf_life} required /></div>
        </div>
      </section>

      <div className="flex flex-wrap justify-between gap-3">
        <SubmitButton size="lg" pendingText="Salvando…">Salvar receita</SubmitButton>
        {initial.id && (
          <Button type="button" variant="danger" onClick={() => confirm('Excluir esta receita definitivamente? Favoritos, histórico e avaliações dela também serão apagados.') && deleteRecipe(initial.id!)}>
            <Trash2 className="size-4" />Excluir
          </Button>
        )}
      </div>
    </form>
  );
}
