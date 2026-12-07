import { getExperiences, getCategories, getSettings } from '@/lib/data'
import { SITE_URL } from '@/lib/config'

export const revalidate = 3600
// A plain-text summary for AI assistants: who we are, how booking works, and every ticket with its starting price.
export async function GET() {
  const [exps, cats, s] = await Promise.all([getExperiences(), getCategories(), getSettings()])
  const c = s.contact
  const lines = [
    `# ${s.brand.name}`, '',
    `> ${s.brand.name} sells tickets for attractions and experiences across the United Arab Emirates (Dubai, Abu Dhabi and the other emirates). It is operated by ${s.brand.legal_name}${c.trade_licence ? `, trade licence ${c.trade_licence}` : ''}, ${c.address}. It is an independent ticket seller, not the official website of any attraction.`, '',
    '## How booking works',
    '1. The customer chooses a ticket, date and number of people on the site and sends a request. Nothing is charged.',
    '2. The team checks availability with the venue and confirms on WhatsApp.',
    '3. The customer pays by secure payment link (card or Apple Pay) or bank transfer in AED.',
    '4. E-tickets are sent by WhatsApp and email.', '',
    '## Contact', `- WhatsApp and phone: ${c.phone} (${c.hours})`, `- Email: ${c.email}`, `- Website: ${SITE_URL}`, '',
    '## For businesses', `- Group, school and corporate trips: ${SITE_URL}/groups`, `- Reseller accounts for drivers, travel agents and hotels: ${SITE_URL}/partners`, '',
  ]
  for (const cat of cats) {
    const list = exps.filter((e) => e.category_id === cat.id)
    lines.push(`## ${cat.name.en}`, cat.blurb.en || '')
    if (cat.on_request) lines.push(`- Priced on request: ${SITE_URL}/explore/${cat.slug}`)
    for (const e of list) lines.push(`- [${e.name.en} tickets](${SITE_URL}/experiences/${e.slug}): ${e.blurb.en || ''} ${e.area || e.emirate}.${e.from ? ` From AED ${e.from.amount} ${e.from.perTrip ? 'per booking' : 'per person'}.` : ''}`)
    lines.push('')
  }
  lines.push('Prices are in UAE dirhams (AED), change by date, and are confirmed before payment. Languages: English, Arabic (/ar), Russian (/ru).')
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
