import { signOut } from '@/app/(auth)/actions';
import { getViewer } from '@/lib/auth';
import { HeaderClient } from './HeaderClient';

export async function SiteHeader() {
  const v = await getViewer();
  return <HeaderClient viewer={v ? { name: v.name, isAdmin: v.role === 'admin', isSubscriber: v.isSubscriber } : null} signOut={signOut} />;
}
