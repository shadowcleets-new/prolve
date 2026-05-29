import { classifyProblem } from '@/lib/gemini';
import { NextResponse } from 'next/server';
import { isRateLimited, getClientIp } from '@/lib/rateLimit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    if (await isRateLimited(ip, 10, 30 * 60_000)) { // 10 classification requests per 30 minutes per IP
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
