'use client';

import { useState } from 'react';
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
    <div className="grid size-full place-items-center bg-cafe-800 p-6 text-center">
      <div>
        <p className="text-creme/80">O mapa é carregado do Google Maps.</p>
        <button type="button" onClick={() => setCarregar(true)} className="btn-vazado-claro mt-4">
          Mostrar mapa
        </button>
      </div>
    </div>
  );
}
