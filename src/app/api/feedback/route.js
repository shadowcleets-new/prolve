import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { scrubPII } from '@/lib/gemini';
import { isRateLimited, getClientIp } from '@/lib/rateLimit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    if (await isRateLimited(ip, 5, 10 * 60_000)) { // 5 feedback submissions per 10 minutes per IP
      return NextResponse.json({ error: 'Too many feedback submissions. Please slow down.' }, { status: 429 });
    }
    const body = await request.json();
    const { type, message, screenshot, page, userAgent, timestamp, purchaseLocation } = body;

    if (!type || !message) {
      return NextResponse.json({ error: 'Type and message are required.' }, { status: 400 });
    }

    // Pre-scrub messages for PII (phone numbers and emails)
    const scrubbedMessage = scrubPII(message);

    const { error } = await db.createFeedback({
      type,
      message: scrubbedMessage,
      screenshot: screenshot || null,
      page: page || '/',
      user_agent: userAgent || '',
      purchase_location: purchaseLocation || '',
      created_at: timestamp || new Date().toISOString(),
    });

    if (error) {
      console.error('Feedback insert error:', error);
      return NextResponse.json({ error: 'Failed to save feedback.' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Feedback API error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
