import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isMock = !supabaseUrl || supabaseUrl.includes('your-project') || !supabaseUrl || !supabaseAnonKey;

export const supabase = !isMock ? createClient(supabaseUrl, supabaseAnonKey) : null;
