import type { SupabaseClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  addMembership,
  admin,
  anonClient,
  cleanup,
  createOwner,
  createUser,
  type Owner,
  type TestUser,
} from './helpers.ts'

// A owns Alpha, with member M (catalog only); B owns Bravo. Every "blocked" check sits next to
// a positive control, so an empty result means RLS, not a wrong id.
let a: Owner
let b: Owner
let m: TestUser

beforeAll(async () => {
  a = await createOwner('rls-a', 'Alpha Supplies')
  b = await createOwner('rls-b', 'Bravo Parts')
  m = await createUser('rls-m')
  await addMembership(m, a.companyId, ['catalog'])
})

afterAll(cleanup)

const sorted = (values: string[]) => values.toSorted()

describe('companies', () => {
  it('select: each user sees only their own company', async () => {
    expect((await a.client.from('companies').select('id')).data).toEqual([{ id: a.companyId }])
    expect((await m.client.from('companies').select('id')).data).toEqual([{ id: a.companyId }])
    const other = await b.client.from('companies').select('id').eq('id', a.companyId)
    expect(other.error).toBeNull()
    expect(other.data).toEqual([])
  })

  it('update: the owner edits it; another owner changes nothing', async () => {
    const own = await a.client
      .from('companies')
      .update({ currency: 'EUR', locale: 'es-ES' })
      .eq('id', a.companyId)
      .select('currency, locale')
    expect(own.error).toBeNull()
    expect(own.data).toEqual([{ currency: 'EUR', locale: 'es-ES' }])

    const other = await b.client
      .from('companies')
      .update({ name: 'Hijacked' })
      .eq('id', a.companyId)
      .select('id')
    expect(other.error).toBeNull()
    expect(other.data).toEqual([])
    const row = await admin.from('companies').select('name').eq('id', a.companyId).single()
    expect(row.data?.name).toBe('Alpha Supplies')
  })

  it('update: a member without settings cannot edit the company', async () => {
    const res = await m.client
      .from('companies')
      .update({ name: 'By member' })
      .eq('id', a.companyId)
      .select('id')
    expect(res.error).toBeNull()
    expect(res.data).toEqual([])
  })

  it('update: is_demo is not writable, not even by the owner', async () => {
    const res = await a.client.from('companies').update({ is_demo: true }).eq('id', a.companyId)
    expect(res.error?.code).toBe('42501')
  })

  it('delete and insert: never directly', async () => {
    const own = await a.client.from('companies').delete().eq('id', a.companyId)
    expect(own.error?.code).toBe('42501')
    const other = await b.client.from('companies').delete().eq('id', a.companyId)
    expect(other.error?.code).toBe('42501')
    const insert = await a.client
      .from('companies')
      .insert({ name: 'Second', currency: 'USD', locale: 'en-US' })
    expect(insert.error?.code).toBe('42501')
  })
})

describe('profiles', () => {
  it('select: your own and your company mates, nobody else', async () => {
    const mates = await a.client.from('profiles').select('id').in('id', [a.id, m.id, b.id])
    expect(sorted((mates.data ?? []).map((row) => row.id))).toEqual(sorted([a.id, m.id]))
    const other = await b.client.from('profiles').select('id').in('id', [a.id, m.id])
    expect(other.error).toBeNull()
    expect(other.data).toEqual([])
  })

  it('update: only your own full_name', async () => {
    const own = await a.client
      .from('profiles')
      .update({ full_name: 'Ana Alpha' })
      .eq('id', a.id)
      .select('full_name')
    expect(own.data).toEqual([{ full_name: 'Ana Alpha' }])
    const mate = await a.client
      .from('profiles')
      .update({ full_name: 'Renamed' })
      .eq('id', m.id)
      .select('id')
    expect(mate.data).toEqual([])
    const other = await b.client
      .from('profiles')
      .update({ full_name: 'Renamed' })
      .eq('id', a.id)
      .select('id')
    expect(other.data).toEqual([])
    const email = await a.client
      .from('profiles')
      .update({ email: 'other@example.com' })
      .eq('id', a.id)
    expect(email.error?.code).toBe('42501')
  })

  it('delete and insert: never directly', async () => {
    expect((await a.client.from('profiles').delete().eq('id', a.id)).error?.code).toBe('42501')
    expect((await b.client.from('profiles').delete().eq('id', a.id)).error?.code).toBe('42501')
    const insert = await b.client
      .from('profiles')
      .insert({ id: b.id, full_name: 'Copy', email: b.email })
    expect(insert.error?.code).toBe('42501')
  })
})

describe('memberships', () => {
  it('select: only within your company', async () => {
    const own = await a.client.from('memberships').select('user_id').eq('company_id', a.companyId)
    expect(sorted((own.data ?? []).map((row) => row.user_id))).toEqual(sorted([a.id, m.id]))
    const other = await b.client.from('memberships').select('user_id').eq('company_id', a.companyId)
    expect(other.error).toBeNull()
    expect(other.data).toEqual([])
  })

  it('update: nobody writes memberships directly (no self-promotion)', async () => {
    const promote = await m.client.from('memberships').update({ role: 'owner' }).eq('user_id', m.id)
    expect(promote.error?.code).toBe('42501')
    const move = await b.client
      .from('memberships')
      .update({ company_id: b.companyId })
      .eq('user_id', m.id)
    expect(move.error?.code).toBe('42501')
  })

  it('delete and insert: never directly', async () => {
    expect((await a.client.from('memberships').delete().eq('user_id', m.id)).error?.code).toBe(
      '42501',
    )
    expect((await b.client.from('memberships').delete().eq('user_id', a.id)).error?.code).toBe(
      '42501',
    )
    const insert = await b.client
      .from('memberships')
      .insert({ user_id: b.id, company_id: a.companyId, role: 'member' })
    expect(insert.error?.code).toBe('42501')
  })
})

describe('member_permissions', () => {
  it('select: only within your company', async () => {
    const owner = await a.client.from('member_permissions').select('user_id, module')
    expect(owner.data).toEqual([{ user_id: m.id, module: 'catalog' }])
    const self = await m.client.from('member_permissions').select('module').eq('user_id', m.id)
    expect(self.data).toEqual([{ module: 'catalog' }])
    const other = await b.client.from('member_permissions').select('module').eq('user_id', m.id)
    expect(other.error).toBeNull()
    expect(other.data).toEqual([])
  })

  it('update, delete and insert: never directly (no self-granted modules)', async () => {
    const update = await m.client
      .from('member_permissions')
      .update({ module: 'settings' })
      .eq('user_id', m.id)
    expect(update.error?.code).toBe('42501')
    const own = await a.client.from('member_permissions').delete().eq('user_id', m.id)
    expect(own.error?.code).toBe('42501')
    const other = await b.client.from('member_permissions').delete().eq('user_id', m.id)
    expect(other.error?.code).toBe('42501')
    const insert = await m.client
      .from('member_permissions')
      .insert({ user_id: m.id, module: 'settings' })
    expect(insert.error?.code).toBe('42501')
  })
})

describe('private helpers', () => {
  it('are not reachable through the Data API', async () => {
    const raw = a.client as unknown as SupabaseClient
    const viaSchema = await raw.schema('private').rpc('current_company_id')
    expect(viaSchema.error?.code).toBe('PGRST106')
    const viaPublic = await raw.rpc('has_module', { module: 'settings' })
    expect(viaPublic.error?.code).toBe('PGRST202')
  })
})

describe('without a session', () => {
  it('anon cannot read the tables', async () => {
    const anon = anonClient()
    expect((await anon.from('companies').select('id')).error?.code).toBe('42501')
    expect((await anon.from('profiles').select('id')).error?.code).toBe('42501')
  })
})
