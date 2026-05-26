export const metadata = {
  title: 'Shared Voices Feed — Women\'s Clothing Frustrations | Prolve',
  description: 'Read real experiences from women about clothing quality issues, sizing problems, and fabric defects. Validate experiences that match yours to create pressure on brands.',
  openGraph: {
    title: 'Shared Voices Feed | Prolve',
    description: 'Real clothing frustrations from women across India — pockets, sizing, transparency, fabric quality. Add your voice.',
    type: 'website',
    url: 'https://prolve.vercel.app/feed',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shared Voices Feed | Prolve',
    description: 'Real clothing frustrations from women across India.',
  },
  alternates: {
    canonical: 'https://prolve.vercel.app/feed',
  },
};

export default function FeedLayout({ children }) {
  return children;
}
