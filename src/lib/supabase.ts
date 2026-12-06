import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || "";
export const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const PIN_SESSION_KEY = "jga_admin_pin_session_v1";

export function getSessionAdminPin(): string {
  try {
    return sessionStorage.getItem(PIN_SESSION_KEY) || "";
  } catch {
    return "";
  }
}

export function setSessionAdminPin(pin: string): void {
  try {
    if (pin) sessionStorage.setItem(PIN_SESSION_KEY, pin);
    else sessionStorage.removeItem(PIN_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getAdminSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  const pin = getSessionAdminPin();
  return createClient(supabaseUrl, supabaseKey, {
    global: {
      headers: pin ? { "x-admin-pin": pin } : {},
    },
  });
}
