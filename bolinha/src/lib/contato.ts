import { enderecoCompleto, site } from '@/content/site';

/** Link do WhatsApp com mensagem pré-preenchida. */
export function linkWhatsApp(mensagem: string = site.mensagemWhatsApp) {
  return `https://wa.me/${site.telefoneInternacional}?text=${encodeURIComponent(mensagem)}`;
}

export const linkTelefone = `tel:+${site.telefoneInternacional}`;

/** Abre a rota até o endereço no Google Maps (app no celular, site no computador). */
export const linkRota = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `Bolinha Restaurante e Lanchonete, ${enderecoCompleto}`,
)}`;

/** Mapa incorporado (carregado só quando o visitante pede, para não pesar a página). */
export const linkMapaEmbed = `https://www.google.com/maps?q=${encodeURIComponent(enderecoCompleto)}&hl=pt-BR&output=embed`;

export const formatarPreco = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
