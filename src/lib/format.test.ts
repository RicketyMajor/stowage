import { describe, expect, it } from 'vitest'
import {
  currencyOptions,
  formatDate,
  formatMoney,
  formatNumber,
  guessDefaults,
  localeOptions,
} from './format'

describe('formatMoney', () => {
  it('uses the currency digits and the locale separators', () => {
    expect(formatMoney(1234.5, 'CLP', 'es-CL')).toBe('$1.235')
    expect(formatMoney(1234.5, 'USD', 'en-US')).toBe('$1,234.50')
    expect(formatMoney(1234.5, 'USD', 'es-CL')).toBe('US$1.234,50')
    // de-DE puts a no-break space (U+00A0) before the symbol.
    expect(formatMoney(1234.5, 'EUR', 'de-DE')).toBe('1.234,50\u00a0€')
  })

  it('keeps the sign', () => {
    expect(formatMoney(-1234.5, 'USD', 'en-US')).toBe('-$1,234.50')
  })
})

describe('formatNumber', () => {
  it('groups digits the way the locale does', () => {
    expect(formatNumber(1234567.891, 'en-US')).toBe('1,234,567.891')
    expect(formatNumber(1234567.891, 'es-CL')).toBe('1.234.567,891')
  })
})

describe('invalid locale', () => {
  it('falls back to en-US instead of throwing', () => {
    expect(formatNumber(1, 'en-12')).toBe('1')
    expect(formatMoney(1234.5, 'USD', 'en-12')).toBe('$1,234.50')
    expect(formatDate(new Date(2026, 11, 4), 'en-12')).toBe('Dec 4, 2026')
  })
})

describe('formatDate', () => {
  it('formats a Date in the medium style', () => {
    expect(formatDate(new Date(2026, 11, 4), 'en-US')).toBe('Dec 4, 2026')
    expect(formatDate(new Date(2026, 11, 4), 'es-CL')).toBe('04-12-2026')
  })

  it('reads a bare date as that calendar day in any time zone', () => {
    expect(formatDate('2026-12-04', 'en-US')).toBe('Dec 4, 2026')
  })

  it('accepts a timestamp string', () => {
    expect(formatDate('2026-12-04T12:00:00', 'en-GB')).toBe('4 Dec 2026')
  })
})

describe('currencyOptions', () => {
  const options = currencyOptions()

  it('labels each ISO 4217 code with its English name', () => {
    expect(options).toContainEqual({ id: 'CLP', label: 'CLP — Chilean Peso' })
    expect(options).toContainEqual({ id: 'USD', label: 'USD — US Dollar' })
  })

  it('lists unique three-letter codes sorted by code', () => {
    const ids = options.map((option) => option.id)
    expect(ids).toEqual([...ids].sort())
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[A-Z]{3}$/)
  })

  it('returns the same list on every call', () => {
    expect(currencyOptions()).toBe(options)
  })
})

describe('localeOptions', () => {
  it('names each locale in English', () => {
    expect(localeOptions).toContainEqual({ id: 'es-CL', label: 'Spanish (Chile)' })
    expect(localeOptions).toContainEqual({ id: 'en-US', label: 'English (United States)' })
  })

  it('offers about 40 unique locales sorted by label', () => {
    const ids = localeOptions.map((option) => option.id)
    const labels = localeOptions.map((option) => option.label)
    expect(ids.length).toBeGreaterThanOrEqual(35)
    expect(ids.length).toBeLessThanOrEqual(45)
    expect(new Set(ids).size).toBe(ids.length)
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, 'en')))
  })

  it('pairs every locale with a currency the currency list offers', () => {
    const currencies = new Set(currencyOptions().map((option) => option.id))
    for (const { id } of localeOptions) {
      const guess = guessDefaults([id])
      expect(guess.locale).toBe(id)
      expect(currencies.has(guess.currency), `${id} → ${guess.currency}`).toBe(true)
    }
  })
})

describe('guessDefaults', () => {
  it('takes the first browser language that matches a locale', () => {
    expect(guessDefaults(['es-CL', 'en-US'])).toEqual({ locale: 'es-CL', currency: 'CLP' })
    expect(guessDefaults(['xx-YY', 'de-AT'])).toEqual({ locale: 'de-AT', currency: 'EUR' })
  })

  it('completes a bare language with its likely region', () => {
    expect(guessDefaults(['pt'])).toEqual({ locale: 'pt-BR', currency: 'BRL' })
    expect(guessDefaults(['es'])).toEqual({ locale: 'es-ES', currency: 'EUR' })
  })

  it('skips invalid or unknown tags and falls back to en-US and USD', () => {
    expect(guessDefaults(['not a tag', 'es-419'])).toEqual({ locale: 'en-US', currency: 'USD' })
    expect(guessDefaults([])).toEqual({ locale: 'en-US', currency: 'USD' })
  })
})
