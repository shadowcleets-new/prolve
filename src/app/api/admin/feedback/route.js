import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { db } from '@/lib/supabase';

export async function GET(req) {
  try {
    const supabase = await createClient();
    
    // Verify session
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await db.getFeedback();

    if (error) throw error;

    return NextResponse.json({ feedback: data });
  } catch (err) {
    console.error('Fetch feedback error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
