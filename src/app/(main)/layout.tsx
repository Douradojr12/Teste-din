import { MobileNav } from '@/components/layout/MobileNav';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { getViewer } from '@/lib/auth';

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  const member = viewer?.isSubscriber;
  return (
    <>
      <SiteHeader />
      <main id="conteudo" className={member ? 'flex-1 pb-20 lg:pb-0' : 'flex-1'}>
        {children}
      </main>
      <SiteFooter />
      {member && <MobileNav />}
    </>
  );
}
