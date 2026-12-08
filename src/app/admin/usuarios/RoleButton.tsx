'use client';
import { useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { setUserRole } from '@/lib/actions/admin';

export function RoleButton({ userId, role }: { userId: string; role: 'user' | 'admin' }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const next = role === 'admin' ? 'user' : 'admin';
  return (
    <Button
      size="sm"
      variant={role === 'admin' ? 'outline' : 'ghost'}
      disabled={pending}
      onClick={() => confirm(next === 'admin' ? 'Dar acesso de administrador a este usuário?' : 'Remover acesso de administrador?') && start(async () => {
        const r = await setUserRole(userId, next);
        toast(r.error ?? 'Papel atualizado', r.error ? 'error' : 'success');
      })}
    >
      {role === 'admin' ? 'Remover admin' : 'Tornar admin'}
    </Button>
  );
}
