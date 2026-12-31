// Prints the /auth/confirm link the email templates would send, without sending an email.
// usage: npm run auth:link -- <signup|recovery> <email> [password]
// signup: an unconfirmed user keeps their password; a new one is created with [password] (random if
// omitted). recovery: the user must exist. Needs VITE_SUPABASE_URL and SUPABASE_SECRET_KEY.
import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const SITE_URL = 'http://localhost:5173' // auth.site_url in supabase/config.jsonc
const LINK_TYPE = new Map([
  ['signup', 'email'], // the confirmation template uses type=email
  ['recovery', 'recovery'],
])

const [kind = '', email, password = randomUUID()] = process.argv.slice(2)
const type = LINK_TYPE.get(kind)
if (!type || !email) {
  console.error('usage: npm run auth:link -- <signup|recovery> <email> [password]')
  process.exit(1)
}

process.loadEnvFile('.env.local')
const admin = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})
const { data, error } = await admin.auth.admin.generateLink(
  kind === 'signup' ? { type: 'signup', email, password } : { type: 'recovery', email },
)
if (error) {
  console.error(`${error.code ?? error.name}: ${error.message}`)
  process.exit(1)
}

const link = new URL('/auth/confirm', SITE_URL)
link.search = new URLSearchParams({ token_hash: data.properties.hashed_token, type }).toString()
console.log(link.href)
