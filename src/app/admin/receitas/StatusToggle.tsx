'use client';
import { useTransition } from 'react';
import { cn } from '@/components/ui/cn';
import { setRecipeStatus } from '@/lib/actions/admin';

export function StatusToggle({ id, status }: { id: string; status: 'draft' | 'published' }) {
  const [pending, start] = useTransition();
  const pub = status === 'published';
  return (
    <button
      disabled={pending}
      onClick={() => start(() => setRecipeStatus(id, pub ? 'draft' : 'published'))}
      className={cn('rounded-full px-3 py-1 text-xs font-bold transition disabled:opacity-50', pub ? 'bg-lime-100 text-forest-900 hover:bg-lime-300' : 'bg-sand text-muted hover:bg-line')}
      title={pub ? 'Clique para voltar a rascunho' : 'Clique para publicar'}
    >
      {pending ? '…' : pub ? 'Publicada' : 'Rascunho'}
    </button>
  );
}
