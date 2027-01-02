export type Option = { id: string; label: string }

/** Runs an Intl formatter; an invalid locale tag falls back to en-US instead of throwing. */
function withLocale<T>(locale: string, make: (locale: string) => T): T {
  try {
    return make(locale)
  } catch {
    return make('en-US')
  }
}

export function formatMoney(amount: number, currency: string, locale: string): string {
  return withLocale(locale, (l) =>
    new Intl.NumberFormat(l, { style: 'currency', currency }).format(amount),
  )
}

export function formatNumber(value: number, locale: string): string {
  return withLocale(locale, (l) => new Intl.NumberFormat(l).format(value))
}

const BARE_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export function formatDate(value: Date | string, locale: string): string {
  const day = typeof value === 'string' ? BARE_DATE.exec(value) : null
  // `new Date('2026-12-04')` is UTC midnight, the 3rd west of Greenwich: a bare date is read as local.
  const date = day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(value)
  return withLocale(locale, (l) => new Intl.DateTimeFormat(l, { dateStyle: 'medium' }).format(date))
}

let currencies: Option[] | undefined

/** Every ISO 4217 code the runtime knows, labelled `CLP — Chilean Peso`; ECMA-402 returns them sorted. */
export function currencyOptions(): Option[] {
  if (!currencies) {
    const names = new Intl.DisplayNames(['en'], { type: 'currency' })
    currencies = Intl.supportedValuesOf('currency').map((id) => ({
      id,
      label: `${id} — ${names.of(id) ?? id}`,
    }))
  }
  return currencies
}

// Common locales and the currency of their region (the default guessDefaults proposes).
const LOCALE_CURRENCY = new Map([
  ['ar-AE', 'AED'],
  ['cs-CZ', 'CZK'],
  ['da-DK', 'DKK'],
  ['de-AT', 'EUR'],
  ['de-CH', 'CHF'],
  ['de-DE', 'EUR'],
  ['en-AU', 'AUD'],
  ['en-CA', 'CAD'],
  ['en-GB', 'GBP'],
  ['en-IE', 'EUR'],
  ['en-IN', 'INR'],
  ['en-NZ', 'NZD'],
  ['en-US', 'USD'],
  ['en-ZA', 'ZAR'],
  ['es-AR', 'ARS'],
  ['es-CL', 'CLP'],
  ['es-CO', 'COP'],
  ['es-ES', 'EUR'],
  ['es-MX', 'MXN'],
  ['es-PE', 'PEN'],
  ['es-UY', 'UYU'],
  ['fi-FI', 'EUR'],
  ['fr-CA', 'CAD'],
  ['fr-CH', 'CHF'],
  ['fr-FR', 'EUR'],
  ['he-IL', 'ILS'],
  ['hi-IN', 'INR'],
  ['id-ID', 'IDR'],
  ['it-IT', 'EUR'],
  ['ja-JP', 'JPY'],
  ['ko-KR', 'KRW'],
  ['nb-NO', 'NOK'],
  ['nl-NL', 'EUR'],
  ['pl-PL', 'PLN'],
  ['pt-BR', 'BRL'],
  ['pt-PT', 'EUR'],
  ['sv-SE', 'SEK'],
  ['tr-TR', 'TRY'],
  ['uk-UA', 'UAH'],
  ['zh-CN', 'CNY'],
  ['zh-TW', 'TWD'],
])

const languageNames = new Intl.DisplayNames(['en'], {
  type: 'language',
  languageDisplay: 'standard',
})

/** About 40 common locales, labelled `Spanish (Chile)`, sorted by label. */
export const localeOptions: Option[] = [...LOCALE_CURRENCY.keys()]
  .map((id) => ({ id, label: languageNames.of(id) ?? id }))
  .sort((a, b) => a.label.localeCompare(b.label, 'en'))

/** The first browser language that maps to a listed locale (filling in its likely region), else en-US. */
export function guessDefaults(languages: readonly string[]): { locale: string; currency: string } {
  for (const tag of languages) {
    let id: string
    try {
      const { language, region } = new Intl.Locale(tag).maximize()
      id = `${language}-${region}`
    } catch {
      continue // not a BCP 47 tag
    }
    const currency = LOCALE_CURRENCY.get(id)
    if (currency) return { locale: id, currency }
  }
  return { locale: 'en-US', currency: 'USD' }
}
