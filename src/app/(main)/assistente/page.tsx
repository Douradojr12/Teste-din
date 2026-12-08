import type { Metadata } from 'next';
import { requireMember } from '@/lib/auth';
import { integrations } from '@/lib/env';
import { AssistantChat } from './AssistantChat';

export const metadata: Metadata = { title: 'Assistente de receitas', robots: { index: false } };

export default async function Page() {
  const v = await requireMember('/assistente');
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-4xl text-forest-950">Assistente de receitas</h1>
      <p className="mt-2 text-muted">
        Peça do seu jeito. As respostas usam somente receitas do nosso catálogo e respeitam suas alergias e restrições.
        {!integrations.ai && ' (Modo de busca no catálogo: a redação por IA não está configurada neste ambiente.)'}
      </p>
      <AssistantChat firstName={v.name.split(' ')[0]} />
    </div>
  );
}
