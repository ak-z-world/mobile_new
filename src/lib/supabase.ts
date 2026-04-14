import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Replace these with your actual values ────────────────────────────────────
export const SUPABASE_URL    = 'https://fxnoqerkbgivaoszgayl.supabase.co';
export const SUPABASE_ANON   = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4bm9xZXJrYmdpdmFvc3pnYXlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyODE3OTcsImV4cCI6MjA4OTg1Nzc5N30._Vmxs6WpTigtmmQduZNiLx7BBMEEOCixPbHewtW7tEY';
export const BASE_URL        = 'https://faceless-studio-sigma.vercel.app/';
// ─────────────────────────────────────────────────────────────────────────────

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    storage:          AsyncStorage,
    autoRefreshToken: true,
    persistSession:   true,
    detectSessionInUrl: false,
  },
});

export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const session = await getSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }
  return fetch(`${BASE_URL}${path}`, { ...options, headers });
}