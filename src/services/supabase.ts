/**
 * Supabase Client — singleton instance for the app
 *
 * Credentials come from EXPO_PUBLIC_ env vars (safe to bundle — anon key only).
 * Set these in your .env.local or EAS secrets before building.
 *
 * EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
 * EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
 */

import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Persist sessions via AsyncStorage (standard React Native pattern)
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    // Required: disable URL-based session detection (not applicable in RN)
    detectSessionInUrl: false,
  },
});

/** Returns true if Supabase credentials are configured */
export function isSupabaseConfigured(): boolean {
  return supabaseUrl.length > 0 && supabaseAnonKey.length > 0;
}
