import { SUPABASE_URL, SUPABASE_KEY, REVALIDATE } from './config'
import { DICT } from './dict'

async function rest(path) {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      next: { revalidate: REVALIDATE },
    })
    if (!r.ok) return []
    return await r.json()
  } catch { return [] }
}

const EXP_LIST = 'id,slug,name,blurb,emirate,area,image,image_alt,featured,on_request,sort,category_id'
const OPTIONS = 'ticket_options(id,name,note,origins,is_addon,sort,price_periods(id,starts_on,ends_on,sell_adult,sell_child,sell_trip,list_adult,list_child,list_trip))'

export async function getSettings() {
  const rows = await rest('site_settings?select=key,value')
  const s = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  return {
    brand: { name: 'Yondo Experiences', legal_name: 'Bindal Univentures LLC', ...(s.brand || {}) },
    contact: { whatsapp: '971503676042', phone: '+971 50 367 6042', email: 'hello@yondo.global', hours: '24/7', address: 'Sharjah Media City (Shams), United Arab Emirates', ...(s.contact || {}) },
    reviews: s.reviews || {}, seo: s.seo || {},
  }
}
export async function getTexts(locale) {
  const rows = await rest('site_content?select=key,value')
  const over = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  return (key, vars) => {
    let v = over[key]?.[locale] || DICT[locale]?.[key] || over[key]?.en || DICT.en[key] || key
    if (vars) for (const k in vars) v = v.replaceAll(`{${k}}`, vars[k] ?? '')
    return v
  }
}
export const getCategories = () => rest('categories?select=id,slug,name,blurb,intro,image,on_request,sort&active=eq.true&order=sort')
export async function getExperiences() {
  const [exps, prices] = await Promise.all([
    rest(`experiences?select=${EXP_LIST}&active=eq.true&order=sort,slug`),
    rest('experience_from_price?select=experience_id,from_price,from_list,per_trip,max_off'),
  ])
  const p = Object.fromEntries(prices.map((x) => [x.experience_id, x]))
  return exps.map((e) => ({ ...e, from: p[e.id]?.from_price != null ? { amount: Number(p[e.id].from_price), perTrip: p[e.id].per_trip, list: Number(p[e.id].from_list) > Number(p[e.id].from_price) ? Number(p[e.id].from_list) : null, off: Number(p[e.id].max_off) > 0 ? Number(p[e.id].max_off) : null } : null }))
}
export async function getExperience(slug) {
  const rows = await rest(`experiences?select=*,${OPTIONS}&slug=eq.${encodeURIComponent(slug)}&active=eq.true&ticket_options.active=eq.true&ticket_options.price_periods.active=eq.true`)
  const e = rows[0]
  if (!e) return null
  e.ticket_options = (e.ticket_options || []).sort((a, b) => a.sort - b.sort)
  return e
}
export const getFaqs = (scope = 'general') => rest(`faqs?select=question,answer&active=eq.true&scope=eq.${scope}&order=sort`)
export const getReviews = () => rest('reviews?select=author,rating,body,source,reviewed_on&published=eq.true&order=reviewed_on.desc.nullslast&limit=12')
export const getPages = (kind) => rest(`pages?select=slug,kind,title,summary,image,updated_at&published=eq.true${kind ? `&kind=eq.${kind}` : ''}&order=sort,updated_at.desc`)
export async function getPage(slug) { return (await rest(`pages?select=*&slug=eq.${encodeURIComponent(slug)}&published=eq.true`))[0] || null }
export async function getPartnerPage(slug) { return (await rest(`partner_pages?select=slug,name,logo,headline,intro,coupon_code,experience_slugs&slug=eq.${encodeURIComponent(slug)}&active=eq.true`))[0] || null }
export const getPartnerPages = () => rest('partner_pages?select=slug&active=eq.true')
