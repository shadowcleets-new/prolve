import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';

export async function POST(req) {
  try {
    const { password } = await req.json();

    // Verify admin password
    if (password !== process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Delete all problems (cascades to votes)
    const { error } = await db.clearProblems();

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Clear DB error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
