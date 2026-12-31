// Cases from the adversarial review of the base (session 006): locale, membership invariants,
// create_company edge cases, a member with settings, users without a company, and anon.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  addMembership,
  admin,
  anonClient,
  cleanup,
  countRows,
  createOwner,
  createUser,
  trackCompany,
  userExists,
  type Owner,
  type TestUser,
} from './helpers.ts'

afterAll(cleanup)

const company = {
  p_name: 'Echo Supplies',
  p_currency: 'CLP',
  p_locale: 'es-CL',
  p_full_name: 'Eva Echo',
}

describe('locale', () => {
  let owner: Owner
  beforeAll(async () => {
    owner = await createOwner('hd-locale', 'Foxtrot Parts')
  })

  it("rejects 'en-12', which makes Intl throw (23514)", async () => {
    const { error } = await owner.client
      .from('companies')
      .update({ locale: 'en-12' })
      .eq('id', owner.companyId)
    expect(error?.code).toBe('23514')
  })

  it.each(['es-419', 'es-CL', 'zh-Hant-TW', 'fil'])('accepts %s', async (locale) => {
    const { data, error } = await owner.client
      .from('companies')
      .update({ locale })
      .eq('id', owner.companyId)
      .select('locale')
      .single()
    expect(error).toBeNull()
    expect(data?.locale).toBe(locale)
  })
})

describe('a member with the settings module', () => {
  it('can update the company; one without it cannot', async () => {
    const owner = await createOwner('hd-settings-o', 'Golf Tools')
    const withSettings = await createUser('hd-settings-m')
    const without = await createUser('hd-settings-n')
    await addMembership(withSettings, owner.companyId, ['settings'])
    await addMembership(without, owner.companyId, ['catalog'])

    const denied = await without.client
      .from('companies')
      .update({ name: 'Nope' })
      .eq('id', owner.companyId)
      .select('name')
    expect(denied.data).toEqual([])

    const ok = await withSettings.client
      .from('companies')
      .update({ name: 'Golf Tools Ltd' })
      .eq('id', owner.companyId)
      .select('name')
    expect(ok.error).toBeNull()
    expect(ok.data).toEqual([{ name: 'Golf Tools Ltd' }])
    const row = await admin.from('companies').select('name').eq('id', owner.companyId).single()
    expect(row.data?.name).toBe('Golf Tools Ltd')
  })
})

describe('a signed-in user without a company', () => {
  it('sees no rows in any of the 4 tables', async () => {
    const owner = await createOwner('hd-none-o', 'Hotel Goods')
    const lone = await createUser('hd-none')
    expect((await owner.client.from('companies').select('id')).data).toHaveLength(1) // control
    for (const table of ['companies', 'profiles', 'memberships', 'member_permissions'] as const) {
      const { data, error } = await lone.client.from(table).select('*')
      expect(error).toBeNull()
      expect(data).toEqual([])
    }
  })
})

describe('anon', () => {
  const tables = ['companies', 'profiles', 'memberships', 'member_permissions'] as const

  it('reads nothing from any table', async () => {
    await createOwner('hd-anon-o', 'India Hardware') // data exists
    for (const table of tables) {
      const { data, error } = await anonClient().from(table).select('*')
      expect(error?.code).toBe('42501')
      expect(data).toBeNull()
    }
  })

  it('cannot write any table', async () => {
    const owner = await createOwner('hd-anon-w', 'Juliet Hardware')
    const anon = anonClient()
    const attempts = [
      anon.from('companies').insert({ name: 'x', currency: 'CLP', locale: 'es-CL' }),
      anon.from('companies').update({ name: 'Hacked' }).eq('id', owner.companyId),
      anon.from('companies').delete().eq('id', owner.companyId),
      anon.from('profiles').insert({ id: owner.id, full_name: 'x', email: 'x@example.com' }),
      anon.from('profiles').update({ full_name: 'Hacked' }).eq('id', owner.id),
      anon.from('profiles').delete().eq('id', owner.id),
      anon
        .from('memberships')
        .insert({ user_id: owner.id, company_id: owner.companyId, role: 'owner' }),
      anon.from('memberships').update({ role: 'member' }).eq('user_id', owner.id),
      anon.from('memberships').delete().eq('user_id', owner.id),
      anon.from('member_permissions').insert({ user_id: owner.id, module: 'staff' }),
      anon.from('member_permissions').delete().eq('user_id', owner.id),
    ]
    for (const result of await Promise.all(attempts)) {
      expect(result.error?.code).toBe('42501')
    }
    const row = await admin.from('companies').select('name').eq('id', owner.companyId).single()
    expect(row.data?.name).toBe('Juliet Hardware')
    expect(await countRows('memberships', 'user_id', owner.id)).toBe(1)
  })
})

describe('create_company edge cases', () => {
  it('the token of a deleted account fails with ST005', async () => {
    const user = await createUser('hd-deleted')
    const gone = await admin.auth.admin.deleteUser(user.id)
    expect(gone.error).toBeNull()
    const { error } = await user.client.rpc('create_company', company)
    expect(error?.code).toBe('ST005')
  })

  it('two concurrent calls: exactly one succeeds, the other fails with ST001', async () => {
    const user = await createUser('hd-race')
    const results = await Promise.all([
      user.client.rpc('create_company', company),
      user.client.rpc('create_company', company),
    ])
    const ok = results.filter((r) => r.error === null)
    const failed = results.filter((r) => r.error !== null)
    expect(ok).toHaveLength(1)
    expect(failed).toHaveLength(1)
    expect(failed[0]?.error?.code).toBe('ST001')
    const winner = ok[0]?.data
    if (!winner) throw new Error('no winner')
    trackCompany(winner.id)
    const membership = await admin
      .from('memberships')
      .select('company_id')
      .eq('user_id', user.id)
      .single()
    expect(membership.data?.company_id).toBe(winner.id)
  })

  // Sign-in refuses an unconfirmed email and the admin API cannot unset a confirmation, so the
  // user signs in confirmed and the confirmation is removed by SQL (Supabase CLI against
  // stowage-dev, this one test user only). The token stays valid, which is the real path.
  it('an unconfirmed email fails with ST006 and leaves nothing behind', async () => {
    const user = await createUser('hd-unconfirmed')
    const dir = mkdtempSync(join(tmpdir(), 'stowage-db-'))
    const file = join(dir, 'unconfirm.sql')
    writeFileSync(
      file,
      `update auth.users set email_confirmed_at = null where id = '${user.id}'::uuid;`,
    )
    const run = spawnSync(
      'node',
      ['scripts/sb.mjs', 'db', 'query', '--remote', '--yes', '--file', file],
      { encoding: 'utf8' },
    )
    expect(run.status).toBe(0)
    const check = await admin.auth.admin.getUserById(user.id)
    expect(check.data.user?.email_confirmed_at).toBeFalsy()

    const { error } = await user.client.rpc('create_company', company)
    expect(error?.code).toBe('ST006')
    expect(await countRows('memberships', 'user_id', user.id)).toBe(0)
    expect(await countRows('profiles', 'id', user.id)).toBe(0)
  }, 60_000)
})

describe('deleting a user outside the rpc (admin api)', () => {
  let owner: Owner
  let member: TestUser
  beforeAll(async () => {
    owner = await createOwner('hd-del-o', 'Kilo Stores')
    member = await createUser('hd-del-m')
    await addMembership(member, owner.companyId, ['catalog'])
  })

  it('the only owner with members is rejected and nothing changes', async () => {
    const { error } = await admin.auth.admin.deleteUser(owner.id)
    expect(error).not.toBeNull()
    expect(await userExists(owner.id)).toBe(true)
    expect(await countRows('memberships', 'company_id', owner.companyId)).toBe(2)
  })

  it('a solo owner takes the company with them', async () => {
    const solo = await createOwner('hd-del-solo', 'Lima Stores')
    const { error } = await admin.auth.admin.deleteUser(solo.id)
    expect(error).toBeNull()
    expect(await userExists(solo.id)).toBe(false)
    expect(await countRows('companies', 'id', solo.companyId)).toBe(0)
    expect(await countRows('memberships', 'company_id', solo.companyId)).toBe(0)
  })

  it('a member leaving does not remove the company', async () => {
    expect((await admin.auth.admin.deleteUser(member.id)).error).toBeNull()
    expect(await countRows('companies', 'id', owner.companyId)).toBe(1)
    expect(await countRows('memberships', 'company_id', owner.companyId)).toBe(1)
  })
})
