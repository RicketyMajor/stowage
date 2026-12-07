// Runs the Supabase CLI with .env.local loaded (SUPABASE_ACCESS_TOKEN, SUPABASE_DB_PASSWORD, project ref).
import { spawnSync } from 'node:child_process'

process.loadEnvFile('.env.local')
const args = process.argv.slice(2)
if (args[0] === 'link' && !args.includes('--project-ref')) {
  args.push('--project-ref', process.env.SUPABASE_PROJECT_REF ?? '')
}
const r = spawnSync('npx', ['supabase', ...args], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
})
process.exit(r.status ?? 1)
