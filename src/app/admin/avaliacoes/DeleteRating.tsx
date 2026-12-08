'use client';
import { useTransition } from 'react';
import { deleteRating } from '@/lib/actions/admin';

export function DeleteRating({ userId, recipeId }: { userId: string; recipeId: string }) {
  const [pending, start] = useTransition();
  return <button disabled={pending} onClick={() => confirm('Remover esta avaliação?') && start(() => deleteRating(userId, recipeId))} className="text-xs font-semibold text-tomato-500 hover:underline">Remover</button>;
}
