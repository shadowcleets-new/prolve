import { db } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const revalidate = 30; // Cache stats for 30 seconds

export async function GET() {
  try {
    const stats = await db.getStats();
    return NextResponse.json(stats);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
