import { db } from '@/lib/supabase';
import { NextResponse } from 'next/server';
import { isRateLimited, getClientIp } from '@/lib/rateLimit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    if (await isRateLimited(ip, 20, 60_000)) { // 20 votes per minute per IP
      return NextResponse.json({ error: 'Too many votes. Slow down.' }, { status: 429 });
    }
    const { problemId } = await request.json();
    const voterCookie = request.cookies.get('prolve_voter')?.value;
    if (!problemId || !voterCookie) {
      return NextResponse.json({ error: 'Missing required session cookie. Please refresh the page.' }, { status: 400 });
    }

    const already = await db.hasVoted(problemId, voterCookie);
    if (already) {
      return NextResponse.json({ error: 'Already voted' }, { status: 409 });
    }

    const { data, error } = await db.voteProblem(problemId, voterCookie);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, vote_count: data?.vote_count });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
