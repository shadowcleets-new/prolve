export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/admin/'],
    },
    // sitemap: 'https://prolve.com/sitemap.xml', // Uncomment and set when a sitemap is ready
  };
}
