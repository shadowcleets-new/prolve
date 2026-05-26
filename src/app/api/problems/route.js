import { db } from '@/lib/supabase';
import { NextResponse } from 'next/server';
import { isRateLimited, getClientIp } from '@/lib/rateLimit';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'votes';
  const limit = parseInt(searchParams.get('limit') || '50');

  const { data, error } = await db.getProblems({ category, sort, limit });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ problems: data }, {
    headers: {
      'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=59'
    }
  });
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    if (isRateLimited(ip, 5, 5 * 60_000)) { // 5 submissions per 5 minutes per IP
      return NextResponse.json({ error: 'Too many submissions. Please wait a few minutes.' }, { status: 429 });
    }
    const body = await request.json();
    const { original_text, translated_text, detected_language, category, issue_type, suggested_title, severity, sentiment, confidence, user_edited, city, state, major_outfit_source } = body;

    if (!original_text || !category) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const { data, error } = await db.createProblem({
      original_text, translated_text, detected_language, category, issue_type,
      suggested_title, severity, sentiment, confidence: parseFloat(confidence) || 0,
      user_edited: !!user_edited, city, state, major_outfit_source
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ problem: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
