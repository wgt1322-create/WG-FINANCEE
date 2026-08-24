import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileTabBar, MobileMenu } from './MobileNav';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { QuickView } from '@/components/product/QuickView';
import { AiShopper } from '@/components/ai/AiShopper';
import { ImageSearchModal } from '@/components/search/ImageSearchModal';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { Toasts } from '@/components/ui/Toasts';
import { PageTransition } from './PageTransition';
import { CompareBar } from '@/components/product/CompareBar';

export function StoreLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-ink-950">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:text-white">
        Pular para o conteúdo
      </a>
      <div data-intro-step style={{ '--step': 0 } as React.CSSProperties}><TopBar /></div>
      <div data-intro-step style={{ '--step': 1 } as React.CSSProperties}><Header /></div>

      <main id="main" className="relative z-10 flex-1 pb-16 lg:pb-0">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>

      <Footer />
      <MobileTabBar />
      <MobileMenu />
      <CartDrawer />
      <QuickView />
      <AiShopper />
      <ImageSearchModal />
      <ChatWidget />
      <CompareBar />
      <Toasts />
    </div>
  );
}
