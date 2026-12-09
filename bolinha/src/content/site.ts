/**
 * ============================================================
 *  DADOS DO ESTABELECIMENTO — edite aqui.
 *  Tudo o que aparece no site (cabeçalho, contato, rodapé,
 *  metadados de busca) vem deste arquivo.
 * ============================================================
 */

export const site = {
  nome: 'Bolinha Restaurante e Lanchonete',
  nomeCurto: 'Bolinha',
  subtitulo: 'Restaurante e Lanchonete',

  cidade: 'Douradina',
  estado: 'PR',

  endereco: {
    logradouro: 'PR-082, 115',
    cidade: 'Douradina',
    estado: 'PR',
    cep: '87485-000',
  },

  /** Telefone exibido no site. */
  telefone: '(44) 99900-8917',
  /** Mesmo número, só com dígitos e código do país (usado nos links tel: e WhatsApp). */
  telefoneInternacional: '5544999008917',

  /** Mensagem inicial quando o cliente toca em "Pedir pelo WhatsApp". */
  mensagemWhatsApp: 'Olá! Gostaria de consultar o cardápio e fazer um pedido.',

  instagram: {
    usuario: 'bolinharestaurante_lanchonete',
    url: 'https://www.instagram.com/bolinharestaurante_lanchonete/',
  },

  /**
   * Horários de funcionamento. Use o formato 24h "HH:MM".
   * Um turno que termina depois da meia-noite (ex.: 19:00 → 01:00) é tratado corretamente.
   */
  horarios: {
    dias: 'Todos os dias',
    turnos: [
      { abre: '10:00', fecha: '15:00' },
      { abre: '19:00', fecha: '01:00' },
    ],
  },

  atendimento: {
    noLocal: true,
    delivery: true,
  },

  /** Faixa de preço típica informada pelo estabelecimento. Deixe `null` para esconder. */
  faixaDePreco: { min: 20, max: 40 } as { min: number; max: number } | null,
} as const;

export const enderecoCompleto = `${site.endereco.logradouro}, ${site.endereco.cidade} – ${site.endereco.estado}, CEP ${site.endereco.cep}`;
