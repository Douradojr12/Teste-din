import { ChevronDown } from 'lucide-react';

const FAQ = [
  ['Como as receitas são escolhidas para mim?', 'No cadastro você conta o que gosta, o que não come, alergias, objetivo, horários, orçamento, tempo e utensílios. Cada receita recebe uma nota de compatibilidade calculada com esses critérios, e você vê exatamente por que ela foi sugerida.'],
  ['E se eu tiver alergia alimentar?', 'Alergias e restrições são tratadas como regras obrigatórias: receitas com esses ingredientes não aparecem nas suas recomendações. Mesmo assim, confira sempre os rótulos dos produtos que você compra, porque marcas podem conter traços.'],
  ['De onde vêm as calorias e os macronutrientes?', 'Calculamos a partir das quantidades de cada ingrediente usando a Tabela Brasileira de Composição de Alimentos (TACO, NEPA/Unicamp). Quando um alimento não está na TACO, usamos a base USDA ou o rótulo e indicamos isso. São estimativas e não substituem um nutricionista.'],
  ['O custo por porção é exato?', 'É uma estimativa feita com preços médios de supermercado por quilo. O valor real muda com a cidade, a marca e a época, por isso tratamos como referência para comparar receitas.'],
  ['Vocês prometem emagrecimento ou ganho de massa?', 'Não. Ajudamos você a comer melhor com receitas saborosas e informação clara. Metas de saúde devem ser acompanhadas por profissionais.'],
  ['Como funciona o pagamento?', 'O pagamento é processado pelo Mercado Pago. Não armazenamos dados do seu cartão. O acesso premium é liberado somente depois que o Mercado Pago confirma a assinatura.'],
  ['Posso cancelar quando quiser?', 'Sim, na área Conta e assinatura. O acesso continua até o fim do período já pago e não há nova cobrança.'],
  ['Preciso cozinhar bem?', 'Não. A maioria das receitas é fácil, com passo a passo, temporizadores no modo de preparo e sugestões de substituição.'],
];

export function Faq() {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-paper">
      {FAQ.map(([q, a]) => (
        <details key={q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-forest-950">
            {q}
            <ChevronDown className="size-5 shrink-0 text-muted transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <p className="mt-3 animate-fade-in leading-relaxed text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}
