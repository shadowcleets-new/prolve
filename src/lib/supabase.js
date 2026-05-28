import { supabase } from './supabaseClient';
import { db as sheetsDb } from './sheets';

export { supabase };

// Redirect all database operations to Google Sheets
export const db = sheetsDb;
