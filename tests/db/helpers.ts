// Real users on stowage-dev for the database suite. Each test file gets its own module state,
// so cleanup() only deletes what that file created.
import { randomUUID } from 'node:crypto'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../../src/types/database.ts'

export type Client = SupabaseClient<Database>
export type ModuleName = 'catalog' | 'stock' | 'reports' | 'staff' | 'settings'
export type Account = { id: string; email: string }
export type TestUser = Account & { client: Client }
export type Owner = TestUser & { companyId: string }
type TableName = keyof Database['public']['Tables']

function env(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing ${name} in .env.local (see .env.example).`)
  return value
}

const url = env('VITE_SUPABASE_URL')
const publishableKey = env('VITE_SUPABASE_PUBLISHABLE_KEY')
const secretKey = env('SUPABASE_SECRET_KEY')
const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
}

/** Service role (secret key): bypasses RLS. Only for setup, checks and cleanup. */
export const admin: Client = createClient<Database>(url, secretKey, options)

/** A client without a session: its requests run as `anon`. */
export function anonClient(): Client {
  return createClient<Database>(url, publishableKey, options)
}

const password = `Db-${randomUUID()}`
const userIds: string[] = []
const companyIds: string[] = []

/** A confirmed account made with the admin API (no email is sent). */
export async function createAccount(label: string): Promise<Account> {
  const email = `stowage-db-${label}-${randomUUID().slice(0, 8)}@example.com`
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (error) throw error
  userIds.push(data.user.id)
  return { id: data.user.id, email }
}

/** A confirmed account signed in with the publishable key, as the browser does. */
export async function createUser(label: string): Promise<TestUser> {
  const account = await createAccount(label)
  const client = anonClient()
  const { error } = await client.auth.signInWithPassword({ email: account.email, password })
  if (error) throw error
  return { ...account, client }
}

/** Users don't cascade to companies: every company a test creates goes through here. */
export function trackCompany(id: string): void {
  companyIds.push(id)
}

/** A signed-in owner whose company was made by create_company. */
export async function createOwner(label: string, companyName: string): Promise<Owner> {
  const user = await createUser(label)
  const { data, error } = await user.client.rpc('create_company', {
    p_name: companyName,
    p_currency: 'CLP',
    p_locale: 'es-CL',
    p_full_name: `Owner ${label}`,
  })
  if (error) throw error
  trackCompany(data.id)
  return { ...user, companyId: data.id }
}

/** Adds a member the way phase 5 will (service role): profile, membership and modules. */
export async function addMembership(
  account: Account,
  companyId: string,
  modules: ModuleName[],
): Promise<void> {
  const profile = await admin
    .from('profiles')
    .insert({ id: account.id, full_name: 'Test Member', email: account.email })
  if (profile.error) throw profile.error
  const membership = await admin
    .from('memberships')
    .insert({ user_id: account.id, company_id: companyId, role: 'member' })
  if (membership.error) throw membership.error
  if (modules.length === 0) return
  const permissions = await admin
    .from('member_permissions')
    .insert(modules.map((module) => ({ user_id: account.id, module })))
  if (permissions.error) throw permissions.error
}

/** Rows seen by the service role, to check what RLS hides from the users. */
export async function countRows(table: TableName, column: string, value: string): Promise<number> {
  const { count, error } = await admin
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq(column, value)
  if (error) throw error
  return count ?? 0
}

export async function userExists(id: string): Promise<boolean> {
  const { data, error } = await admin.auth.admin.getUserById(id)
  if (error?.code === 'user_not_found') return false
  if (error) throw error
  return data.user !== null
}

/** Deletes this file's companies, then its users; the cascades take the rest. */
export async function cleanup(): Promise<void> {
  if (companyIds.length > 0) {
    const { error } = await admin.from('companies').delete().in('id', companyIds)
    if (error) throw error
  }
  for (const id of userIds) {
    const { error } = await admin.auth.admin.deleteUser(id)
    if (error && error.code !== 'user_not_found') throw error
  }
}
