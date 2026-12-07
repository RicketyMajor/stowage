import { describe, expect, it } from 'vitest'
import { parseEnv } from './env'

describe('parseEnv', () => {
  it('returns the Supabase settings when both are present', () => {
    expect(
      parseEnv({
        VITE_SUPABASE_URL: 'https://abcd1234.supabase.co',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x',
      }),
    ).toEqual({
      supabaseUrl: 'https://abcd1234.supabase.co',
      supabasePublishableKey: 'sb_publishable_x',
    })
  })

  it('names every missing variable in one error', () => {
    expect(() => parseEnv({})).toThrow(/VITE_SUPABASE_URL.*VITE_SUPABASE_PUBLISHABLE_KEY/s)
  })

  it('treats an empty value as missing', () => {
    expect(() =>
      parseEnv({
        VITE_SUPABASE_URL: 'https://abcd1234.supabase.co',
        VITE_SUPABASE_PUBLISHABLE_KEY: '',
      }),
    ).toThrow(/VITE_SUPABASE_PUBLISHABLE_KEY/)
  })

  it('rejects a URL that is not a URL', () => {
    expect(() =>
      parseEnv({ VITE_SUPABASE_URL: 'abcd1234', VITE_SUPABASE_PUBLISHABLE_KEY: 'k' }),
    ).toThrow(/VITE_SUPABASE_URL/)
  })
})
