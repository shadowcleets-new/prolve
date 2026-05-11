import { NextResponse } from 'next/server';

export function middleware(request) {
  const userAgent = request.headers.get('user-agent') || '';

  // 1. Block empty User-Agents (most simple scrapers don't bother setting one)
  if (!userAgent || userAgent.trim() === '') {
    return new NextResponse('Access Denied: Missing User-Agent', { status: 403 });
  }

  const userAgentLower = userAgent.toLowerCase();

  // 2. Define known good crawlers that we WANT to allow
  const allowedBots = [
    'googlebot',
    'bingbot',
    'yandexbot',
    'duckduckbot',
    'slurp',
    'baiduspider',
    'applebot',
    'twitterbot',
    'facebookexternalhit',
    'linkedinbot',
    'embedly',
    'outbrain',
    'pinterest',
    'slackbot',
    'discordbot',
    'whatsapp'
  ];

  const isAllowedBot = allowedBots.some(bot => userAgentLower.includes(bot));

  if (isAllowedBot) {
    return NextResponse.next();
  }

  // 3. Define known scraper tools and malicious bot patterns
  // Note: We include generic terms like 'bot', 'crawler', 'spider', 'scraper' 
  // because good bots were already allowed in the previous step.
  const blockedAgents = [
    'curl',
    'wget',
    'python-requests',
    'python-urllib',
    'scrapy',
    'postmanruntime',
    'axios',
    'node-fetch',
    'got',
    'puppeteer',
    'headlesschrome',
    'phantomjs',
    'selenium',
    'playwright',
    'cypress',
    'java/',
    'ruby/',
    'php/',
    'go-http-client',
    'httpclient',
    'libwww-perl',
    'mechanize',
    'dataminr',
    'nikto',
    'nmap',
    'sqlmap',
    'httpx',
    'nuclei',
    'zgrab',
    'masscan',
    'bot',
    'crawler',
    'spider',
    'scraper',
    'extract',
    'archiver',
    'harvest',
    'http-client',
    'appengine-google',
    'fetch',
    'dataprovider'
  ];

  const isBlocked = blockedAgents.some(agent => userAgentLower.includes(agent));

  if (isBlocked) {
    return new NextResponse('Access Denied: Automated Access Prohibited', { status: 403 });
  }

  // 4. Basic check for Missing Accept-Language
  // Modern browsers send this header, while many basic scraping scripts do not.
  const acceptLanguage = request.headers.get('accept-language');
  if (!acceptLanguage) {
     return new NextResponse('Access Denied: Automated Access Prohibited (Headers)', { status: 403 });
  }

  // 5. IP-based Capture Restriction
  // Detect client IP using Vercel/Next.js properties or standard headers
  const clientIp = request.ip || request.headers.get('x-forwarded-for') || '';
  const adminIp = process.env.ADMIN_IP || '';

  const requestHeaders = new Headers(request.headers);
  if (adminIp && clientIp.includes(adminIp)) {
    requestHeaders.set('x-restrict-capture', 'false');
  } else {
    requestHeaders.set('x-restrict-capture', 'true');
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
