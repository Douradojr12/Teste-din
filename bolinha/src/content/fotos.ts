/**
 * ============================================================
 *  FOTOS — edite aqui.
 * ============================================================
 *
 *  ⚠️ IMAGENS PROVISÓRIAS: todas as fotos atuais são de banco de
 *  imagens (Unsplash, licença gratuita) e NÃO mostram o Bolinha nem
 *  os pratos reais. Troque pelas fotos oficiais assim que possível:
 *
 *    1. Coloque a foto real em `imagens/` com o mesmo nome
 *       (ex.: imagens/galeria-1.jpg).
 *    2. Rode `npm run images`.
 *    3. Mude `provisoria` para `false` e ajuste o `alt` abaixo
 *       descrevendo o que a foto realmente mostra.
 *
 *  Enquanto `provisoria` for `true`, o site mostra o selo
 *  "Imagem ilustrativa" sobre a foto.
 */

export type Foto = {
  /** Nome do arquivo em public/fotos, sem o sufixo -640.webp / -1280.webp. */
  arquivo: string;
  /** Descrição da imagem para leitores de tela. */
  alt: string;
  provisoria: boolean;
};

export const fotoDestaque: Foto = {
  arquivo: 'destaque',
  alt: 'Imagem ilustrativa de um hambúrguer duplo com queijo',
  provisoria: true,
};

export const fotoSobre: Foto = {
  arquivo: 'sobre',
  alt: 'Imagem ilustrativa de um hambúrguer com batatas fritas sobre uma tábua',
  provisoria: true,
};

export const galeria: Foto[] = [
  { arquivo: 'galeria-1', alt: 'Imagem ilustrativa de um hambúrguer servido em tábua de madeira', provisoria: true },
  { arquivo: 'galeria-2', alt: 'Imagem ilustrativa de um hambúrguer com salada', provisoria: true },
  { arquivo: 'galeria-3', alt: 'Imagem ilustrativa de batatas fritas em uma cesta', provisoria: true },
  { arquivo: 'galeria-4', alt: 'Imagem ilustrativa de um hambúrguer com bacon', provisoria: true },
  { arquivo: 'galeria-5', alt: 'Imagem ilustrativa de batatas fritas em um copo de metal', provisoria: true },
  { arquivo: 'galeria-6', alt: 'Imagem ilustrativa de um hambúrguer duplo', provisoria: true },
];

/** Quando ainda não há nenhuma foto real, a galeria mostra um aviso pedindo as fotos oficiais. */
export const galeriaTemFotosReais = galeria.some((f) => !f.provisoria);
