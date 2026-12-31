import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import { parseEnv } from './env'

const env = parseEnv(import.meta.env)

// PKCE: OAuth returns a one-time ?code= the client exchanges on load; email links use token_hash.
export const supabase = createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
  auth: { flowType: 'pkce' },
})
