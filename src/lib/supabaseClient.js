import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Server-side uses service_role key to bypass RLS, client-side uses anon key
const supabaseKey = (typeof window === 'undefined' && process.env.SUPABASE_SERVICE_ROLE_KEY)
  ? process.env.SUPABASE_SERVICE_ROLE_KEY
  : (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY);

const isMock = !supabaseUrl || supabaseUrl.includes('your-project') || !supabaseUrl || !supabaseKey;

export const supabase = !isMock ? createClient(supabaseUrl, supabaseKey) : null;
