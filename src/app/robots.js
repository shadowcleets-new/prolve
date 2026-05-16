export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/mira/', '/api/mira/', '/admin/', '/api/admin/', '/dashboard/'],
    },
    // sitemap: 'https://prolve.com/sitemap.xml', // Uncomment and set when a sitemap is ready
  };
}
