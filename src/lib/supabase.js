import { createClient } from '@supabase/supabase-js';
import { db as sheetsDb } from './sheets';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isMock = !supabaseUrl || supabaseUrl.includes('your-project');

export let supabase = null;
if (!isMock) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

// Redirect all database operations to Google Sheets
export const db = sheetsDb;
