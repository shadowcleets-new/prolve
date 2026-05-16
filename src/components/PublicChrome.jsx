'use client';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SupportWidget from '@/components/SupportWidget';

/**
 * Renders the public Header, Footer, and SupportWidget only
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
      {children}
      <Footer />
      <SupportWidget />
    </div>
  );
}
