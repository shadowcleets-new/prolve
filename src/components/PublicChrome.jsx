'use client';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SupportWidget from '@/components/SupportWidget';
import MobileNav from '@/components/MobileNav';

/**
 * Renders the public Header, Footer, SupportWidget, and MobileNav only
 * on non-admin routes. Admin routes (/mira) get a clean slate.
 */
export default function PublicChrome({ children }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/mira');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <div className="flex-grow">
        {children}
      </div>
      <div className="safe-pb-mobile-nav">
        <Footer />
      </div>
      <SupportWidget />
      <MobileNav />
    </div>
  );
}
