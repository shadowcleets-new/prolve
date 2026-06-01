import './globals.css';
import { Plus_Jakarta_Sans, Fraunces } from 'next/font/google';
import { headers } from 'next/headers';
import Script from 'next/script';
import SecurityGuard from '@/components/SecurityGuard';
import PublicChrome from '@/components/PublicChrome';
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import PageTransition from '@/components/PageTransition';

const sansFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const serifFont = Fraunces({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const GA_MEASUREMENT_ID = 'G-T5T13RW70Q';
const GTM_ID = 'GTM-T78CXDTJ';

export const metadata = {
  title: 'Prolve — Your Clothes Have a Problem. Share It Anonymously.',
  description: 'Tell us what frustrates you about Indian fashion. Anonymous and multilingual. Your problems drive better manufacturing.',
  keywords: 'women apparel, fashion feedback, Indian clothing, kurti problems, jeans issues, activewear feedback',
  metadataBase: new URL('https://prolve.vercel.app'),
  openGraph: {
    title: 'Prolve — Problems Are Products Waiting To Be Born',
    description: 'Report apparel problems anonymously. Join thousands of women making Indian fashion better.',
    type: 'website',
    url: 'https://prolve.vercel.app',
    images: [{
      url: '/og-image.png',
      width: 1200,
      height: 630,
      alt: 'Prolve — Women\'s Clothing Feedback Initiative',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Prolve — Share Your Clothing Frustrations',
    description: 'Anonymous apparel feedback platform for Indian women. No login required.',
  },
  alternates: {
    canonical: 'https://prolve.vercel.app',
  },
};

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const restrictCapture = headersList.get('x-restrict-capture') !== 'false';

  return (
    <html lang="en" className={`${sansFont.variable} ${serifFont.variable}`}>
      <head>
        {/* Dark mode flash prevention */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var supportDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (theme === 'dark' || (!theme && supportDark)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
        {/* Google Tag Manager — head snippet (raw SSR so crawlers detect it) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${GTM_ID}');`,
          }}
        />
      </head>
      <body>
        {/* Google Tag Manager — noscript fallback */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <SecurityGuard restrictCapture={restrictCapture} />
        <div className="page-bg" aria-hidden="true" />
        <PublicChrome>
          <PageTransition>
            {children}
          </PageTransition>
        </PublicChrome>
        <Analytics />
        <SpeedInsights />
        {/* Google Analytics 4 */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
      </body>
    </html>
  );
}
