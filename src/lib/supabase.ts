import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { BloomState } from '../types/bloom';

const STORAGE_CONFIG_KEY = 'bloom_supabase_runtime_config_v1';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (envUrl && envKey) {
    return { url: envUrl.trim(), anonKey: envKey.trim() };
  }

  try {
    const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
    if (parsed.url && parsed.anonKey) {
      return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
    }
  } catch {
    return null;
  }

  return null;
}

export function saveRuntimeSupabaseConfig(config: SupabaseConfig | null): void {
  if (!config) {
    localStorage.removeItem(STORAGE_CONFIG_KEY);
    cachedClient = null;
    cachedSignature = '';
    return;
  }
  localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
  cachedClient = null;
  cachedSignature = '';
}

let cachedClient: SupabaseClient | null = null;
let cachedSignature = '';

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  const sig = `${cfg.url}::${cfg.anonKey}`;
  if (cachedClient && cachedSignature === sig) return cachedClient;
  try {
    cachedClient = createClient(cfg.url, cfg.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    cachedSignature = sig;
    return cachedClient;
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseConfig());
}

export async function fetchCloudState(userId: string): Promise<{ state: BloomState; updatedAt: string } | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from('bloom_user_state').select('state, updated_at').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data?.state ? { state: data.state as BloomState, updatedAt: data.updated_at as string } : null;
}

/** Inserts, or updates only when the cloud row still matches `base`. */
export async function pushCloudState(userId: string, state: BloomState, base: string | null): Promise<string> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured');
  const now = new Date().toISOString();
  const row = { user_id: userId, state, updated_at: now };
  const table = client.from('bloom_user_state');
  const { data, error } = base
    ? await table.update(row).eq('user_id', userId).eq('updated_at', base).select('updated_at')
    : await table.insert(row).select('updated_at');
  if (error) throw error;
  if (!data?.length) throw new Error('Cloud copy changed');
  const p = state.profile;
  await client.from('profiles').upsert({
    id: userId, display_name: p.name, water_goal: p.waterGoal, sleep_goal: p.sleepGoal,
    reading_goal: p.readingGoal, step_goal: p.stepGoal, theme_warmth: p.themeWarmth, updated_at: now,
  });
  return data[0].updated_at as string;
}
