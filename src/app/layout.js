import './globals.css';

export const metadata = {
  title: 'Prolve — Your Clothes Have a Problem. We\'re Listening.',
  description: 'Tell us what frustrates you about Indian fashion. Anonymous, multilingual, voice-enabled. Your problems drive better manufacturing.',
  keywords: 'women apparel, fashion feedback, Indian clothing, kurti problems, jeans issues, activewear feedback',
  openGraph: {
    title: 'Prolve — Problems Are Products Waiting To Be Born',
    description: 'Report apparel problems anonymously. Join thousands of women making Indian fashion better.',
    type: 'website',
  },
};

import { headers } from 'next/headers';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SecurityGuard from '@/components/SecurityGuard';
import SupportWidget from '@/components/SupportWidget';
import { Analytics } from "@vercel/analytics/next"

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const restrictCapture = headersList.get('x-restrict-capture') !== 'false';

  return (
    <html lang="en">
      <body>
        <SecurityGuard restrictCapture={restrictCapture} />
        <div className="page-bg" aria-hidden="true" />
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Header />
          <main style={{ flex: 1 }}>
            {children}
          </main>
          <Footer />
        </div>
        <SupportWidget />
        <Analytics />
      </body>
    </html>
  );
}
