/**
 * ============================================================
 *  CARDÁPIO — edite aqui.
 * ============================================================
 *
 *  Enquanto uma categoria estiver com `itens: []`, o site mostra
 *  "Consulte as opções e os preços pelo WhatsApp" para ela.
 *
 *  Assim que você preencher os itens, cada um ganha o botão
 *  "Adicionar ao pedido" e o carrinho passa a funcionar.
 *
 *  Exemplo de item (copie, cole dentro de `itens: [ ... ]` e ajuste):
 *
 *    {
 *      id: 'x-salada',                 // único, sem espaços nem acentos
 *      nome: 'X-Salada',
 *      descricao: 'Pão, hambúrguer, queijo, alface e tomate.',  // opcional
 *      preco: 22.0,                    // opcional: use null para "consultar preço"
 *      disponivel: true,               // opcional: false mostra "Indisponível no momento"
 *    },
 *
 *  Não coloque preços ou ingredientes que não tenham sido confirmados
 *  pelo estabelecimento.
 */

export type ItemCardapio = {
  id: string;
  nome: string;
  descricao?: string;
  /** Preço em reais. `null` ou ausente = "Consulte o preço". */
  preco?: number | null;
  disponivel?: boolean;
};

export type CategoriaCardapio = {
  id: string;
  nome: string;
  /** Frase curta exibida no cartão da categoria. */
  chamada: string;
  /** Nome da foto (sem extensão) em public/fotos — veja src/content/fotos.ts. */
  foto: string;
  fotoAlt: string;
  itens: ItemCardapio[];
};

export const cardapio: CategoriaCardapio[] = [
  {
    id: 'lanches',
    nome: 'Lanches',
    chamada: 'Para matar a fome com gosto.',
    foto: 'categoria-lanches',
    fotoAlt: 'Imagem ilustrativa de um hambúrguer com batatas fritas',
    itens: [],
  },
  {
    id: 'porcoes',
    nome: 'Porções',
    chamada: 'Para dividir com a turma (ou não).',
    foto: 'categoria-porcoes',
    fotoAlt: 'Imagem ilustrativa de uma porção de batata frita com molho',
    itens: [],
  },
  {
    id: 'bebidas',
    nome: 'Bebidas',
    chamada: 'Para acompanhar o pedido.',
    foto: 'categoria-bebidas',
    fotoAlt: 'Imagem ilustrativa de um copo de suco gelado',
    itens: [],
  },
];

export const cardapioTemItens = cardapio.some((c) => c.itens.length > 0);
