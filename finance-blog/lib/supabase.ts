import { createClient, SupabaseClient } from '@supabase/supabase-js'

let _client: SupabaseClient | null = null
let _admin: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!_client) {
    _client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'
    )
  }
  return _client
}

export function getSupabaseAdmin(): SupabaseClient {
  if (!_admin) {
    _admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
      process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
    )
  }
  return _admin
}

// Named exports used throughout the codebase — these call the lazy factories
export const supabase = {
  from: (table: string) => getSupabase().from(table),
  storage: { 
    get from() { return getSupabase().storage.from.bind(getSupabase().storage) }
  },
} as unknown as SupabaseClient

export const supabaseAdmin = {
  from: (table: string) => getSupabaseAdmin().from(table),
  storage: {
    get from() { return getSupabaseAdmin().storage.from.bind(getSupabaseAdmin().storage) }
  },
} as unknown as SupabaseClient
