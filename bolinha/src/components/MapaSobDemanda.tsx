'use client';

import { useState } from 'react';
import { MapPinned } from 'lucide-react';
import { linkMapaEmbed } from '@/lib/contato';

/**
 * O mapa do Google só carrega quando a pessoa toca no botão.
 * Assim a página continua leve e nenhum dado é enviado ao Google sem ação do visitante.
 */
export function MapaSobDemanda() {
  const [carregar, setCarregar] = useState(false);

  if (carregar) {
    return (
      <iframe
        src={linkMapaEmbed}
        title="Mapa com a localização do Bolinha Restaurante e Lanchonete"
        className="size-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setCarregar(true)}
      className="group relative grid size-full cursor-pointer place-items-center overflow-hidden bg-cafe-800 text-creme"
    >
      <span aria-hidden="true" className="bolinhas absolute inset-0 text-mostarda-400/15" />
      <span aria-hidden="true" className="absolute top-1/2 left-0 h-3 w-full -translate-y-8 -rotate-6 bg-mostarda-400/25" />
      <span aria-hidden="true" className="absolute top-0 left-1/3 h-full w-2.5 rotate-12 bg-white/10" />
      <span className="relative flex flex-col items-center gap-3 px-6 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-ketchup-600 shadow-alta transition duration-300 group-hover:scale-110">
          <MapPinned className="size-8 text-white" aria-hidden="true" />
        </span>
        <span className="font-display text-xl font-semibold">Mostrar mapa</span>
        <span className="text-sm text-creme/75">Carrega o Google Maps</span>
      </span>
    </button>
  );
}
