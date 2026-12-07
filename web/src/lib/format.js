export const aed = (n) => (n == null ? '' : `AED ${Number(n).toLocaleString('en-AE', { maximumFractionDigits: 2 })}`)
export const pick = (obj, locale) => {
  if (obj == null) return ''
  if (typeof obj === 'string') return obj
  const v = obj[locale]
  if (Array.isArray(v) ? v.length : v) return v
  return obj.en ?? ''
}
export const today = () => new Date(Date.now() + 4 * 3600 * 1000).toISOString().slice(0, 10) // Dubai date
export function periodFor(option, date) {
  const d = date || today()
  return (option.price_periods || []).filter((p) => p.starts_on <= d && p.ends_on >= d).sort((a, b) => (a.starts_on < b.starts_on ? 1 : -1))[0] || null
}
export function fromPrice(exp) {
  const t = today()
  let min = null, perTrip = false, list = null
  for (const o of exp.ticket_options || []) {
    if (o.is_addon) continue
    for (const p of o.price_periods || []) {
      if (p.ends_on < t) continue
      const v = p.sell_adult ?? p.sell_trip
      if (v != null && (min == null || Number(v) < min)) { min = Number(v); perTrip = p.sell_adult == null; const l = Number(p.list_adult ?? p.list_trip); list = l > min ? l : null }
    }
  }
  return min == null ? null : { amount: min, perTrip, list }
}
export const offPct = (sell, list) => (list != null && sell != null && Number(list) > Number(sell) ? Math.round(100 * (1 - Number(sell) / Number(list))) : 0)
export const waLink = (number, text) => `https://wa.me/${String(number || '').replace(/[^0-9]/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
export const localePath = (locale, path = '/') => (locale === 'en' ? path : `/${locale}${path === '/' ? '' : path}`)
