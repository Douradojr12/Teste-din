import { formatarPreco } from '@/lib/contato';
import type { ItemCardapio } from '@/content/cardapio';

export type Modalidade = 'delivery' | 'local';

export type DadosCliente = {
  nome: string;
  endereco: string;
  referencia: string;
  observacoes: string;
};

/** Monta o texto que vai pré-preenchido no WhatsApp. Nenhum dado é guardado. */
export function montarMensagemPedido(
  linhas: { item: ItemCardapio; quantidade: number }[],
  modalidade: Modalidade,
  dados: DadosCliente,
  subtotal: number | null,
) {
  const l: string[] = ['Olá! Gostaria de fazer um pedido pelo site:', ''];

  l.push('*Itens*');
  for (const { item, quantidade } of linhas) {
    const preco = typeof item.preco === 'number' ? ` (${formatarPreco(item.preco)} cada)` : '';
    l.push(`• ${quantidade}x ${item.nome}${preco}`);
  }
  if (subtotal !== null) {
    l.push('', `Subtotal dos itens: ${formatarPreco(subtotal)}`);
  }

  l.push('', `*Modalidade:* ${modalidade === 'delivery' ? 'Delivery' : 'Retirada / consumo no local'}`);
  l.push(`*Nome:* ${dados.nome.trim()}`);
  if (modalidade === 'delivery') {
    l.push(`*Endereço:* ${dados.endereco.trim()}`);
    if (dados.referencia.trim()) l.push(`*Referência:* ${dados.referencia.trim()}`);
  }
  if (dados.observacoes.trim()) l.push(`*Observações:* ${dados.observacoes.trim()}`);

  l.push('');
  if (modalidade === 'delivery') {
    l.push('Poderiam me informar o valor total com a entrega e a previsão? Aguardo a confirmação. Obrigado(a)!');
  } else {
    l.push('Aguardo a confirmação. Obrigado(a)!');
  }
  return l.join('\n');
}
