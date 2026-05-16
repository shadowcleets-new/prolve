/**
 * Mira Admin Layout
 * This layout is used for all routes under /mira.
 * The root layout renders PublicChrome which checks the pathname and
 * bypasses the public Header/Footer/SupportWidget for /mira routes.
 * This layout simply passes children through.
 */
export const metadata = {
  title: 'Mira Intelligence Center — Prolve',
  description: 'Restricted administrative intelligence hub.',
  robots: 'noindex, nofollow',
};

export default function MiraLayout({ children }) {
  return children;
}
