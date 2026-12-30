import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  addMembership,
  admin,
  anonClient,
  cleanup,
  countRows,
  createAccount,
  createOwner,
  createUser,
  trackCompany,
  userExists,
  type Account,
  type Owner,
  type TestUser,
} from './helpers.ts'

afterAll(cleanup)

const company = {
  p_name: 'Charlie Hardware',
  p_currency: 'CLP',
  p_locale: 'es-CL',
  p_full_name: 'Carla Charlie',
}

describe('create_company', () => {
  let user: TestUser
  beforeAll(async () => {
    user = await createUser('rpc-create')
  })

  it('creates the profile, the company and the owner membership', async () => {
    const { data, error } = await user.client.rpc('create_company', {
      p_name: '  Delta Tools  ',
      p_currency: 'CLP',
      p_locale: 'es-CL',
      p_full_name: '  Dana Delta  ',
    })
    if (error) throw error
    trackCompany(data.id)
    expect(data).toMatchObject({ name: 'Delta Tools', currency: 'CLP', is_demo: false })
    const profile = await admin
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single()
    expect(profile.data).toEqual({ full_name: 'Dana Delta', email: user.email })
    const membership = await admin
      .from('memberships')
      .select('company_id, role')
      .eq('user_id', user.id)
      .single()
    expect(membership.data).toEqual({ company_id: data.id, role: 'owner' })
  })

  it('a second company fails with ST001', async () => {
    const { error } = await user.client.rpc('create_company', company)
    expect(error?.code).toBe('ST001')
    expect(await countRows('memberships', 'user_id', user.id)).toBe(1)
  })

  it('invalid input fails with 23514 and leaves nothing behind', async () => {
    const other = await createUser('rpc-invalid')
    const { error } = await other.client.rpc('create_company', { ...company, p_currency: 'clp' })
    expect(error?.code).toBe('23514')
    expect(await countRows('profiles', 'id', other.id)).toBe(0)
    expect(await countRows('memberships', 'user_id', other.id)).toBe(0)
  })
})

describe('delete_company', () => {
  let owner: Owner
  let member: TestUser
  beforeAll(async () => {
    owner = await createOwner('rpc-dc-owner', 'Foxtrot Goods')
    member = await createUser('rpc-dc-member')
    await addMembership(member, owner.companyId, ['catalog', 'settings'])
  })

  it('a member fails with ST003, even with settings', async () => {
    const { error } = await member.client.rpc('delete_company')
    expect(error?.code).toBe('ST003')
    expect(await countRows('companies', 'id', owner.companyId)).toBe(1)
  })

  it('the owner deletes it: memberships and permissions go, profiles stay', async () => {
    const { error } = await owner.client.rpc('delete_company')
    expect(error).toBeNull()
    expect(await countRows('companies', 'id', owner.companyId)).toBe(0)
    expect(await countRows('memberships', 'company_id', owner.companyId)).toBe(0)
    expect(await countRows('member_permissions', 'user_id', member.id)).toBe(0)
    expect(await countRows('profiles', 'id', owner.id)).toBe(1)
    expect(await countRows('profiles', 'id', member.id)).toBe(1)
  })

  it('back at /setup, create_company keeps the profile and updates full_name', async () => {
    const { data, error } = await owner.client.rpc('create_company', {
      ...company,
      p_full_name: 'Frida Fox',
    })
    if (error) throw error
    trackCompany(data.id)
    const profile = await admin
      .from('profiles')
      .select('full_name, email')
      .eq('id', owner.id)
      .single()
    expect(profile.data).toEqual({ full_name: 'Frida Fox', email: owner.email })
  })
})

describe('delete_account', () => {
  let owner: Owner
  let member: TestUser
  let lone: Owner
  let other: Account
  beforeAll(async () => {
    owner = await createOwner('rpc-da-owner', 'Golf Store')
    member = await createUser('rpc-da-member')
    await addMembership(member, owner.companyId, ['stock'])
    lone = await createOwner('rpc-da-lone', 'Hotel Supply')
    other = await createAccount('rpc-da-other')
    await addMembership(other, lone.companyId, [])
  })

  it('a member: the account goes with its profile, membership and permissions', async () => {
    const { error } = await member.client.rpc('delete_account')
    expect(error).toBeNull()
    expect(await userExists(member.id)).toBe(false)
    expect(await countRows('profiles', 'id', member.id)).toBe(0)
    expect(await countRows('memberships', 'user_id', member.id)).toBe(0)
    expect(await countRows('member_permissions', 'user_id', member.id)).toBe(0)
    expect(await countRows('memberships', 'company_id', owner.companyId)).toBe(1)
  })

  it('a sole owner: the company goes with the account', async () => {
    const { error } = await owner.client.rpc('delete_account')
    expect(error).toBeNull()
    expect(await userExists(owner.id)).toBe(false)
    expect(await countRows('companies', 'id', owner.companyId)).toBe(0)
    expect(await countRows('profiles', 'id', owner.id)).toBe(0)
  })

  it('the only owner with other members fails with ST004 and nothing changes', async () => {
    const { error } = await lone.client.rpc('delete_account')
    expect(error?.code).toBe('ST004')
    expect(await userExists(lone.id)).toBe(true)
    expect(await countRows('memberships', 'company_id', lone.companyId)).toBe(2)
  })

  it('an owner next to another owner: the account goes, the company stays', async () => {
    const promote = await admin
      .from('memberships')
      .update({ role: 'owner' })
      .eq('user_id', other.id)
    if (promote.error) throw promote.error
    const { error } = await lone.client.rpc('delete_account')
    expect(error).toBeNull()
    expect(await userExists(lone.id)).toBe(false)
    expect(await countRows('companies', 'id', lone.companyId)).toBe(1)
    expect(await countRows('memberships', 'company_id', lone.companyId)).toBe(1)
  })
})

describe('without a session', () => {
  it('anon cannot execute the RPCs (42501)', async () => {
    const anon = anonClient()
    expect((await anon.rpc('create_company', company)).error?.code).toBe('42501')
    expect((await anon.rpc('delete_company')).error?.code).toBe('42501')
    expect((await anon.rpc('delete_account')).error?.code).toBe('42501')
  })

  it('a caller without a user fails with ST005', async () => {
    // The service role may execute them, but auth.uid() is null.
    expect((await admin.rpc('create_company', company)).error?.code).toBe('ST005')
    expect((await admin.rpc('delete_company')).error?.code).toBe('ST005')
    expect((await admin.rpc('delete_account')).error?.code).toBe('ST005')
  })
})
