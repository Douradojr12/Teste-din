import { AdminTitle } from '../../ui';
import { loadIngredientOptions } from '../load';
import { RecipeForm } from '../RecipeForm';

export const metadata = { title: 'Nova receita' };

export default async function Page() {
  const ingredients = await loadIngredientOptions();
  return (
    <div className="max-w-5xl">
      <AdminTitle title="Nova receita" description="Cadastre apenas receitas testadas. Ingredientes sem dados nutricionais deixam a receita com nutrição incompleta (o site não exibe números nesse caso)." />
      <RecipeForm
        ingredients={ingredients}
        initial={{ title: '', slug: '', description: '', servings: 2, prep_minutes: 10, cook_minutes: 10, rest_minutes: 0, difficulty: 'facil', taste: 'salgado', complexity: 'simples', cover_tone: 'verde', occasions: [], methods: [], utensils: [], to_taste: ['sal', 'pimenta-do-reino'], is_free: false, featured: false, status: 'draft', image_url: null, image_alt: null, image_credit: null, lines: [], steps: [], tips: [], substitutions: [], storage: '', shelf_life: '' }}
      />
    </div>
  );
}
