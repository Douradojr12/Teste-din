import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Política de privacidade (LGPD)' };

export default function Page() {
  return (
    <article className="container-page prose-legal max-w-3xl py-14">
      <h1 className="text-4xl text-forest-950">Política de privacidade</h1>
      <p className="mt-2 text-sm text-muted">Versão de 8 de dezembro de 2026, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018). Modelo inicial: preencha os dados do controlador e do encarregado (DPO) antes de publicar.</p>
      <h2>Quais dados coletamos</h2>
      <ul>
        <li><strong>Cadastro:</strong> nome, e-mail e senha (armazenada de forma criptografada pelo provedor de autenticação).</li>
        <li><strong>Preferências:</strong> ingredientes de que gosta ou não, objetivo, horários, porções, orçamento, tempo e utensílios.</li>
        <li><strong>Alergias e restrições alimentares:</strong> podem revelar informações de saúde (dado sensível). São usadas exclusivamente para filtrar receitas, com seu consentimento dado no cadastro.</li>
        <li><strong>Uso:</strong> favoritos, receitas vistas, preparadas, avaliações e planejamentos.</li>
        <li><strong>Pagamento:</strong> status da assinatura e dos pagamentos informados pelo Mercado Pago. Dados de cartão ficam somente com o Mercado Pago.</li>
      </ul>
      <h2>Para que usamos</h2>
      <p>Prestar o serviço contratado (execução de contrato), personalizar recomendações (consentimento), cumprir obrigações legais e fiscais, prevenir fraudes e, se você autorizar, enviar novidades por e-mail.</p>
      <h2>Com quem compartilhamos</h2>
      <p>Provedores necessários à operação: hospedagem e banco de dados (Supabase), pagamentos (Mercado Pago) e, quando o assistente de IA está ativo, o provedor de IA recebe apenas sua pergunta e dados do catálogo, sem nome ou e-mail. Não vendemos dados.</p>
      <h2>Seus direitos</h2>
      <p>Você pode, a qualquer momento: acessar e baixar seus dados, corrigir informações, revogar consentimentos e excluir a conta. Faça isso em <Link href="/conta">Conta e assinatura</Link> ou pelo canal de atendimento.</p>
      <h2>Retenção</h2>
      <p>Mantemos os dados enquanto a conta estiver ativa. Ao excluir a conta, apagamos perfil, preferências e histórico. Registros de pagamento podem ser mantidos pelo prazo exigido em lei, desvinculados do perfil.</p>
      <h2>Segurança</h2>
      <p>Conexões criptografadas (HTTPS), controle de acesso por linha no banco de dados (cada pessoa só acessa os próprios dados) e chaves de integração mantidas apenas no servidor.</p>
      <h2>Cookies</h2>
      <p>Usamos apenas cookies essenciais para manter sua sessão. Não usamos cookies de publicidade.</p>
    </article>
  );
}
