import { NextResponse } from 'next/server';
import { updateSession } from './utils/supabase/middleware';

export async function middleware(request) {
  const userAgent = request.headers.get('user-agent') || '';

  // 1. Block empty User-Agents
  if (!userAgent || userAgent.trim() === '') {
    return new NextResponse('Access Denied: Missing User-Agent', { status: 403 });
  }

  const userAgentLower = userAgent.toLowerCase();

  // 2. Define known good crawlers
  const allowedBots = [
    'googlebot', 'bingbot', 'yandexbot', 'duckduckbot', 'slurp', 'baiduspider',
    'applebot', 'twitterbot', 'facebookexternalhit', 'linkedinbot', 'embedly',
    'outbrain', 'pinterest', 'slackbot', 'discordbot', 'whatsapp'
  ];

  const isAllowedBot = allowedBots.some(bot => userAgentLower.includes(bot));

  // 3. Define known scraper tools and malicious bot patterns
  const blockedAgents = [
    'curl', 'wget', 'python-requests', 'python-urllib', 'scrapy', 'postmanruntime',
    'axios', 'node-fetch', 'got', 'puppeteer', 'headlesschrome', 'phantomjs',
    'selenium', 'playwright', 'cypress', 'java/', 'ruby/', 'php/', 'go-http-client',
    'httpclient', 'libwww-perl', 'mechanize', 'dataminr', 'nikto', 'nmap',
    'sqlmap', 'httpx', 'nuclei', 'zgrab', 'masscan', 'bot', 'crawler', 'spider',
    'scraper', 'extract', 'archiver', 'harvest', 'http-client', 'appengine-google',
    'fetch', 'dataprovider'
  ];

  const isBlocked = blockedAgents.some(agent => userAgentLower.includes(agent)) && !isAllowedBot;

  if (isBlocked) {
    return new NextResponse('Access Denied: Automated Access Prohibited', { status: 403 });
  }

  // 4. Basic check for Missing Accept-Language
  const acceptLanguage = request.headers.get('accept-language');
  if (!acceptLanguage && !isAllowedBot) {
     return new NextResponse('Access Denied: Automated Access Prohibited (Headers)', { status: 403 });
  }

  // 5. Supabase Session Management & Admin Protection
  return await updateSession(request);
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
