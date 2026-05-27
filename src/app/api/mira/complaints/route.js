import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { db } from '@/lib/supabase';

/**
 * DELETE /api/mira/complaints
 * Body: { ids: string[] }  — one or many problem UUIDs
 *
 * Auth: Supabase session cookie (admin only — protected by middleware /mira/*).
 * Cascade: Supabase FK cascade removes associated votes automatically.
 */
export async function DELETE(req) {
  try {
    // 1. Verify authenticated session
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse + validate body
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const { ids } = body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'ids must be a non-empty array of complaint IDs' }, { status: 400 });
    }

    // 3. Guard against accidental mass-deletion: cap single request at 200
    if (ids.length > 200) {
      return NextResponse.json({ error: 'Maximum 200 complaints may be deleted per request' }, { status: 400 });
    }

    // 4. Validate all IDs are non-empty strings (basic sanitation)
    const sanitizedIds = ids.map(id => String(id).trim()).filter(Boolean);
    if (sanitizedIds.length === 0) {
      return NextResponse.json({ error: 'No valid IDs after sanitation' }, { status: 400 });
    }

    // 5. Execute deletion
    const { error } = await db.deleteProblems(sanitizedIds);
    if (error) {
      console.error('[mira/complaints DELETE] db error:', error);
      return NextResponse.json({ error: error.message || 'Database error' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      deleted: sanitizedIds.length,
      ids: sanitizedIds,
    });
  } catch (err) {
    console.error('[mira/complaints DELETE] Unhandled error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * PATCH /api/mira/complaints
 * Body: { ids: string[], status: string }  — update status for many problem IDs
 *
 * Auth: Supabase session cookie (admin only).
 */
export async function PATCH(req) {
  try {
    // 1. Verify authenticated session
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse + validate body
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const { ids, status } = body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'ids must be a non-empty array of complaint IDs' }, { status: 400 });
    }
    if (!status) {
      return NextResponse.json({ error: 'status is required' }, { status: 400 });
    }

    const validStatuses = ['open', 'noted', 'in_progress', 'solved'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status value' }, { status: 400 });
    }

    // 3. Guard against accidental mass-update
    if (ids.length > 200) {
      return NextResponse.json({ error: 'Maximum 200 complaints may be updated per request' }, { status: 400 });
    }

    const sanitizedIds = ids.map(id => String(id).trim()).filter(Boolean);
    if (sanitizedIds.length === 0) {
      return NextResponse.json({ error: 'No valid IDs after sanitation' }, { status: 400 });
    }

    // 4. Execute update
    const { error } = await db.updateProblemsStatus(sanitizedIds, status);
    if (error) {
      console.error('[mira/complaints PATCH] db error:', error);
      return NextResponse.json({ error: error.message || 'Database error' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      updated: sanitizedIds.length,
      ids: sanitizedIds,
      status
    });
  } catch (err) {
    console.error('[mira/complaints PATCH] Unhandled error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
