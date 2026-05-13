import { db } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'votes';
  const limit = parseInt(searchParams.get('limit') || '50');

  const { data, error } = await db.getProblems({ category, sort, limit });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ problems: data });
}

export async function POST(request) {
  try {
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
