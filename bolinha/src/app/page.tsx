import { Cabecalho } from '@/components/Cabecalho';
import { Revelar } from '@/components/Revelar';
import { AcoesFlutuantes } from '@/components/pedido/AcoesFlutuantes';
import { PedidoProvider } from '@/components/pedido/PedidoContext';
import { RevisaoPedido } from '@/components/pedido/RevisaoPedido';
import { Abertura } from '@/components/secoes/Abertura';
import { Cardapio } from '@/components/secoes/Cardapio';
import { Contato } from '@/components/secoes/Contato';
import { Galeria } from '@/components/secoes/Galeria';
import { Localizacao } from '@/components/secoes/Localizacao';
import { Rodape } from '@/components/secoes/Rodape';
import { Sobre } from '@/components/secoes/Sobre';

export default function Inicio() {
  return (
    <PedidoProvider>
      <Cabecalho />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <Abertura />
        <Cardapio />
        <Sobre />
        <Galeria />
        <Localizacao />
        <Contato />
      </main>
      <Rodape />
      <AcoesFlutuantes />
      <RevisaoPedido />
      <Revelar />
    </PedidoProvider>
  );
}
