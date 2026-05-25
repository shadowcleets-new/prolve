import { classifyProblem } from '@/lib/gemini';
import { NextResponse } from 'next/server';

// Rate limiting map (in-memory, resets on deploy)
const rateLimitMap = new Map();
const RATE_LIMIT = 10; // requests per window
const RATE_WINDOW = 30 * 60 * 1000; // 30 minutes

function isRateLimited(ip) {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now - record.windowStart > RATE_WINDOW) {
    rateLimitMap.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  record.count++;
  return record.count > RATE_LIMIT;
}

export async function POST(request) {
  try {
    const ip = request.ip || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: 'rate_limited', message: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const { text } = await request.json();
    if (!text || text.trim().length < 5) {
      return NextResponse.json({ error: 'invalid', message: 'Please provide a description of at least 5 characters.' }, { status: 400 });
    }
    if (text.length > 2000) {
      return NextResponse.json({ error: 'too_long', message: 'Please keep your description under 2000 characters.' }, { status: 400 });
    }

    const result = await classifyProblem(text.trim());
    return NextResponse.json(result);
  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json({ error: 'server_error', message: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
