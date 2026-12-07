import { z } from 'zod'

const schema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
})

export type AppEnv = { supabaseUrl: string; supabasePublishableKey: string }

/** Validates the browser env, naming every missing or invalid variable at once. */
export function parseEnv(raw: Record<string, unknown>): AppEnv {
  const result = schema.safeParse(raw)
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join('.')).join(', ')
    throw new Error(
      `Missing or invalid env: ${names}. Copy .env.example to .env.local and fill it in.`,
    )
  }
  return {
    supabaseUrl: result.data.VITE_SUPABASE_URL,
    supabasePublishableKey: result.data.VITE_SUPABASE_PUBLISHABLE_KEY,
  }
}
