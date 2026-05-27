export const metadata = {
  title: 'Share Your Clothing Frustration — Anonymous & Free | Prolve',
  description: 'Tell us what frustrates you about women\'s clothing in your own words — sizing, fabric, pockets, durability. Anonymous. No login required. We push brands to fix it.',
  openGraph: {
    title: 'Share Your Clothing Frustration | Prolve',
    description: 'Anonymous. No login. Share in Hindi, English, or Hinglish. Your voice drives better design.',
    type: 'website',
    url: 'https://prolve.vercel.app/submit',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Share Your Frustration | Prolve',
    description: 'Tell us what\'s wrong with women\'s clothing. Anonymous. No login needed.',
  },
  alternates: {
    canonical: 'https://prolve.vercel.app/submit',
  },
};

export default function SubmitLayout({ children }) {
  return children;
}
