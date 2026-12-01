import { createClient } from "@supabase/supabase-js";

let client: ReturnType<typeof createClient> | null = null;

/** Solo upload con URL firmata: la chiave anonima è pubblica, il service role no. */
export function browserClient() {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Storage non configurato");
  client = createClient(url, anonKey, { auth: { persistSession: false } });
  return client;
}
