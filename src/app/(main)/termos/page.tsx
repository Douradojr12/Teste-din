import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Termos de uso' };

export default function Page() {
  return (
    <article className="container-page prose-legal max-w-3xl py-14">
      <h1 className="text-4xl text-forest-950">Termos de uso</h1>
      <p className="mt-2 text-sm text-muted">Versão de 8 de dezembro de 2026. Modelo inicial: revise com assessoria jurídica e preencha os dados da empresa antes de publicar.</p>
      <h2>1. O serviço</h2>
      <p>O Garfo Leve oferece receitas, informações nutricionais estimadas, recomendações personalizadas, planejamento semanal e ferramentas relacionadas, mediante assinatura.</p>
      <h2>2. Conta</h2>
      <p>Você é responsável pelas informações que fornece e pela guarda da sua senha. A conta é pessoal e intransferível.</p>
      <h2>3. Assinatura, cobrança e cancelamento</h2>
      <p>Os planos são cobrados de forma recorrente pelo Mercado Pago, no valor e na periodicidade exibidos no momento da contratação. O acesso premium é liberado após a confirmação do pagamento pelo Mercado Pago. Você pode cancelar a renovação a qualquer momento na área Conta e assinatura; o acesso continua até o fim do período já pago. Não armazenamos dados de cartão.</p>
      <p>Pelo Código de Defesa do Consumidor (art. 49), compras feitas pela internet podem ser desistidas em até 7 dias da contratação, com reembolso integral. Para exercer esse direito, entre em contato pelo canal de atendimento.</p>
      <h2>4. Informações nutricionais e saúde</h2>
      <p>Os valores nutricionais são estimativas calculadas a partir da Tabela Brasileira de Composição de Alimentos (TACO) e, quando indicado, de outras bases. Eles variam conforme marcas, tamanhos e modo de preparo. O conteúdo é informativo e não substitui orientação de nutricionista, médico ou outro profissional de saúde. Não prometemos perda de peso, ganho de massa muscular ou qualquer resultado de saúde.</p>
      <h2>5. Alergias</h2>
      <p>Usamos as alergias informadas para filtrar receitas, mas a responsabilidade final de verificar rótulos e possíveis contaminações cruzadas é sua.</p>
      <h2>6. Avaliações</h2>
      <p>Avaliações devem refletir sua experiência real com a receita. Podemos remover conteúdo ofensivo, enganoso ou que viole direitos de terceiros.</p>
      <h2>7. Propriedade intelectual</h2>
      <p>Textos, receitas, marca e interface pertencem ao Garfo Leve ou a seus licenciadores. É permitido compartilhar links e imprimir receitas para uso pessoal.</p>
      <h2>8. Alterações</h2>
      <p>Podemos atualizar estes termos. Mudanças relevantes serão avisadas por e-mail ou dentro da plataforma.</p>
    </article>
  );
}
