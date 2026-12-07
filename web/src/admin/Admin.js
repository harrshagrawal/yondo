'use client'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/browser'
import { aed } from '@/lib/format'
import { useSession, SignIn, NewPassword } from './Auth'
import Crud from './Crud'
import Bookings from './Bookings'
import Prices from './Prices'
import Offers from './Offers'
import Partners from './Partners'
import { Texts, Settings } from './Texts'
import { Btn, Card, Badge, cx } from './ui'

const EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah']
const yes = (k) => (r) => (r[k] ? <Badge tone="green">Yes</Badge> : <Badge tone="red">No</Badge>)

function Costs({ period }) {
  const [c, setC] = useState(null); const [msg, setMsg] = useState('')
  useEffect(() => { supabase().from('price_costs').select('*').eq('period_id', period.id).maybeSingle().then(({ data, error }) => setC(error ? false : data || { period_id: period.id })) }, [period.id])
  if (c === false) return <p className="text-sm text-ink-soft">Supplier costs are visible to the owner and finance only.</p>
  if (!c) return null
  const F = ([k, label]) => <div key={k}><label className="label !text-[13px]">{label}</label><input className="field text-sm" type="number" step="any" value={c[k] ?? ''} onChange={(e) => setC({ ...c, [k]: e.target.value === '' ? null : Number(e.target.value) })} /></div>
  return (
    <div><h4 className="font-bold">Supplier cost and partner price for this period</h4>
      <p className="mt-1 text-sm text-ink-soft">Leave partner prices empty to use each partner's own margin share.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">{[['cost_adult', 'Cost per adult'], ['cost_child', 'Cost per child'], ['cost_trip', 'Cost per booking'], ['agent_adult', 'Fixed partner price, adult'], ['agent_child', 'Fixed partner price, child'], ['agent_trip', 'Fixed partner price, booking']].map(F)}</div>
      <Btn kind="primary" className="mt-3" onClick={async () => { const { error } = await supabase().from('price_costs').upsert(c); setMsg(error?.message || 'Costs saved') }}>Save costs</Btn>{msg ? <span className="ms-3 text-sm">{msg}</span> : null}</div>
  )
}

const periodsCfg = (optionId) => ({ table: 'price_periods', title: 'Prices by date', singular: 'price period', filter: { option_id: optionId }, order: [['starts_on']], keepOpen: true,
  list: [['starts_on', 'From'], ['ends_on', 'To'], ['sell_adult', 'Adult', (r) => aed(r.sell_adult)], ['sell_child', 'Child', (r) => aed(r.sell_child)], ['sell_trip', 'Per booking', (r) => aed(r.sell_trip)], ['active', 'On website', yes('active')]],
  fields: [{ key: 'starts_on', label: 'Valid from', type: 'date' }, { key: 'ends_on', label: 'Valid to', type: 'date' }, { key: 'list_adult', label: 'Standard price per adult (shown crossed out)', type: 'number' }, { key: 'list_child', label: 'Standard price per child', type: 'number' }, { key: 'list_trip', label: 'Standard price per booking', type: 'number' }, { key: 'sell_adult', label: 'Selling price per adult (AED)', type: 'number' }, { key: 'sell_child', label: 'Selling price per child (AED)', type: 'number', help: 'Empty means children pay the adult price.' }, { key: 'sell_trip', label: 'Selling price per booking (AED)', type: 'number', help: 'For jet skis, private flights and other per-vehicle tickets.' }, { key: 'active', label: 'Sell on the website', type: 'bool' }],
  defaults: { active: true }, extra: (row) => <Costs period={row} /> })
const optionsCfg = (expId) => ({ table: 'ticket_options', title: 'Ticket types', singular: 'ticket type', filter: { experience_id: expId }, order: [['sort']], keepOpen: true,
  list: [['name', 'Ticket'], ['is_addon', 'Add-on', (r) => (r.is_addon ? 'Yes' : '')], ['active', 'On website', yes('active')], ['sort', 'Order']],
  fields: [{ key: 'name', label: 'Ticket name', type: 'i18n', wide: true }, { key: 'note', label: 'Short note under the name', type: 'i18n', wide: true }, { key: 'source_name', label: 'Name in the supplier price list', help: 'Used to match rows when you upload a new price list.' }, { key: 'origins', label: 'Emirates this ticket is available from', type: 'tags' }, { key: 'is_addon', label: 'Add-on', type: 'bool', hint: 'Extra such as fast track or meal voucher; not used for the "from" price' }, { key: 'active', label: 'Sell on the website', type: 'bool' }, { key: 'sort', label: 'Order', type: 'number' }],
  defaults: { active: true, sort: 0, name: {}, note: {}, origins: [] }, extra: (row) => <Crud cfg={periodsCfg(row.id)} /> })

function configs(cats, partners) {
  const catOpts = cats.map((c) => [c.id, c.name?.en || c.slug]); const partnerOpts = partners.map((p) => [p.id, p.name])
  return {
    experiences: { table: 'experiences', title: 'Experiences', singular: 'experience', order: [['sort'], ['slug']], keepOpen: true,
      list: [['name', 'Name'], ['category_id', 'Type', (r) => catOpts.find((c) => c[0] === r.category_id)?.[1] || ''], ['emirate', 'Emirate'], ['featured', 'Featured', (r) => (r.featured ? 'Yes' : '')], ['active', 'On website', yes('active')]],
      fields: [{ key: 'name', label: 'Name', type: 'i18n' }, { key: 'slug', label: 'Web address ending', help: 'Lowercase words joined by hyphens. Changing it breaks existing links.' }, { key: 'category_id', label: 'Type', type: 'select', options: catOpts, nullable: true }, { key: 'emirate', label: 'Emirate', type: 'select', options: EMIRATES, nullable: true },
        { key: 'area', label: 'Area or venue location' }, { key: 'address', label: 'Street address' }, { key: 'duration', label: 'Typical visit length' }, { key: 'opening_hours', label: 'Opening hours' },
        { key: 'blurb', label: 'One-line summary (cards and search results)', type: 'i18narea', rows: 2, wide: true }, { key: 'description', label: 'Description', type: 'i18narea', rows: 6, wide: true },
        { key: 'highlights', label: 'What to expect', type: 'i18nlist' }, { key: 'good_to_know', label: 'Good to know (replaces the standard notes)', type: 'i18nlist' },
        { key: 'faqs', label: 'Extra questions and answers', type: 'json', help: 'A list like [{"q":{"en":"Question"},"a":{"en":"Answer"}}]', wide: true },
        { key: 'image', label: 'Main photo', type: 'image', wide: true }, { key: 'image_alt', label: 'Photo description (for accessibility and search)' }, { key: 'image_credit', label: 'Photo credit' },
        { key: 'seo_title', label: 'Search title (optional)', type: 'i18n' }, { key: 'seo_description', label: 'Search description (optional)', type: 'i18narea', rows: 2 },
        { key: 'featured', label: 'Featured on the home page', type: 'bool' }, { key: 'active', label: 'Show on the website', type: 'bool' }, { key: 'on_request', label: 'Price on request', type: 'bool' }, { key: 'sort', label: 'Order (lower first)', type: 'number' }],
      defaults: { active: false, sort: 10, name: {}, blurb: {}, description: {}, highlights: {}, good_to_know: {}, faqs: [], seo_title: {}, seo_description: {} }, extra: (row) => <Crud cfg={optionsCfg(row.id)} /> },
    categories: { table: 'categories', title: 'Types of experience', singular: 'type', order: [['sort']], list: [['name', 'Name'], ['slug', 'Address'], ['on_request', 'On request', (r) => (r.on_request ? 'Yes' : '')], ['active', 'On website', yes('active')], ['sort', 'Order']],
      fields: [{ key: 'name', label: 'Name', type: 'i18n' }, { key: 'slug', label: 'Web address ending' }, { key: 'blurb', label: 'One-line summary', type: 'i18narea', rows: 2, wide: true }, { key: 'intro', label: 'Page introduction', type: 'i18narea', rows: 5, wide: true }, { key: 'image', label: 'Photo', type: 'image', wide: true }, { key: 'on_request', label: 'Priced on request (shows a quote form)', type: 'bool' }, { key: 'active', label: 'Show on the website', type: 'bool' }, { key: 'sort', label: 'Order', type: 'number' }], defaults: { active: true, sort: 10, name: {}, blurb: {}, intro: {} } },
    quotes: { table: 'quote_requests', title: 'Quote requests', singular: 'quote request', order: [['created_at', 'desc']], canCreate: false,
      list: [['ref', 'Reference'], ['status', 'Status', (r) => <Badge tone={{ new: 'sun', quoted: 'ink', won: 'green', lost: 'red' }[r.status]}>{r.status}</Badge>], ['kind', 'Kind'], ['name', 'Name'], ['phone', 'Phone'], ['pax', 'People'], ['wanted_date', 'Date'], ['created_at', 'Received', (r) => String(r.created_at).slice(0, 10)]],
      fields: [{ key: 'ref', label: 'Reference', readOnly: true }, { key: 'status', label: 'Status', type: 'select', options: ['new', 'quoted', 'won', 'lost'] }, { key: 'name', label: 'Name' }, { key: 'company', label: 'Company or group' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' }, { key: 'kind', label: 'Kind', type: 'select', options: ['group', 'corporate', 'school', 'yacht', 'desert', 'transport', 'custom'] }, { key: 'pax', label: 'People', type: 'number' }, { key: 'wanted_date', label: 'Date wanted', type: 'date' }, { key: 'quoted_amount', label: 'Amount quoted (AED)', type: 'number' }, { key: 'details', label: 'What they asked for', type: 'textarea', rows: 4, wide: true }, { key: 'internal_notes', label: 'Team notes', type: 'textarea', wide: true }] },
    partners: { table: 'partners', title: 'Partners and resellers', singular: 'partner', order: [['created_at', 'desc']],
      list: [['name', 'Name'], ['kind', 'Kind'], ['status', 'Status', (r) => <Badge tone={{ pending: 'sun', approved: 'green', suspended: 'red' }[r.status]}>{r.status}</Badge>], ['phone', 'Phone'], ['margin_share_pct', 'Margin share %'], ['city', 'City']],
      fields: [{ key: 'name', label: 'Business or person' }, { key: 'kind', label: 'Kind', type: 'select', options: ['agent', 'driver', 'hotel', 'company', 'school', 'other'] }, { key: 'status', label: 'Status', type: 'select', options: ['pending', 'approved', 'suspended'], help: 'Only approved partners see net rates and can book.' }, { key: 'margin_share_pct', label: 'Share of margin given to the partner (%)', type: 'number', help: 'Partner price = cost + margin x (100 - share)%. 50 splits the margin evenly.' }, { key: 'contact_name', label: 'Contact person' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' }, { key: 'city', label: 'City' }, { key: 'notes', label: 'Notes', type: 'textarea', wide: true }], defaults: { kind: 'agent', status: 'approved', margin_share_pct: 50 } },
    partner_pages: { table: 'partner_pages', title: 'Partner pages', singular: 'partner page', order: [['slug']], list: [['name', 'Name'], ['slug', 'Address', (r) => `/p/${r.slug}`], ['coupon_code', 'Code'], ['active', 'Live', yes('active')]],
      fields: [{ key: 'name', label: 'Partner name shown on the page' }, { key: 'slug', label: 'Web address ending', help: 'The page lives at yondo.global/p/your-ending' }, { key: 'partner_id', label: 'Partner account', type: 'select', options: partnerOpts, nullable: true }, { key: 'coupon_code', label: 'Code applied to bookings from this page' }, { key: 'logo', label: 'Partner logo', type: 'image', wide: true }, { key: 'headline', label: 'Headline', type: 'i18n', wide: true }, { key: 'intro', label: 'Introduction', type: 'i18narea', wide: true }, { key: 'experience_slugs', label: 'Experiences to show (address endings; empty shows the featured ones)', type: 'tags', wide: true }, { key: 'active', label: 'Live', type: 'bool' }], defaults: { active: true, headline: {}, intro: {}, experience_slugs: [] } },
    coupons: { table: 'coupons', pk: 'code', title: 'Promo and referral codes', singular: 'code', order: [['created_at', 'desc']], list: [['code', 'Code'], ['kind', 'Kind'], ['label', 'Label'], ['discount_value', 'Discount', (r) => (r.discount_type === 'percent' ? `${r.discount_value}%` : r.discount_type === 'amount' ? aed(r.discount_value) : 'None')], ['commission_value', 'Commission', (r) => (r.commission_type === 'none' ? 'None' : `${r.commission_value} (${r.commission_type.replace('_', ' of ')})`)], ['uses', 'Used'], ['active', 'Active', yes('active')]],
      fields: [{ key: 'code', label: 'Code (capital letters and numbers)' }, { key: 'kind', label: 'Kind', type: 'select', options: ['coupon', 'referral'] }, { key: 'label', label: 'Label' }, { key: 'partner_id', label: 'Partner who earns from it', type: 'select', options: partnerOpts, nullable: true }, { key: 'discount_type', label: 'Customer discount', type: 'select', options: [['percent', 'Percent off'], ['amount', 'AED off'], ['none', 'No discount']] }, { key: 'discount_value', label: 'Discount value', type: 'number' }, { key: 'commission_type', label: 'Commission', type: 'select', options: [['percent_profit', 'Percent of net profit'], ['percent_sale', 'Percent of the sale'], ['amount_booking', 'AED per booking'], ['none', 'No commission']] }, { key: 'commission_value', label: 'Commission value', type: 'number' }, { key: 'starts_on', label: 'Valid from', type: 'date' }, { key: 'ends_on', label: 'Valid to', type: 'date' }, { key: 'max_uses', label: 'Maximum uses', type: 'number' }, { key: 'uses', label: 'Times used', readOnly: true }, { key: 'active', label: 'Active', type: 'bool' }], defaults: { kind: 'coupon', discount_type: 'percent', discount_value: 0, commission_type: 'percent_profit', commission_value: 0, active: true } },
    faqs: { table: 'faqs', title: 'Extra questions and answers', singular: 'question', order: [['sort']], list: [['question', 'Question'], ['scope', 'Where'], ['active', 'Shown', yes('active')]], fields: [{ key: 'question', label: 'Question', type: 'i18n', wide: true }, { key: 'answer', label: 'Answer', type: 'i18narea', wide: true }, { key: 'scope', label: 'Where it shows', type: 'select', options: [['general', 'Home page']] }, { key: 'sort', label: 'Order', type: 'number' }, { key: 'active', label: 'Shown', type: 'bool' }], defaults: { scope: 'general', sort: 0, active: true, question: {}, answer: {} } },
    reviews: { table: 'reviews', title: 'Customer reviews', singular: 'review', order: [['created_at', 'desc']], list: [['author', 'Customer'], ['rating', 'Stars'], ['body', 'Review'], ['source', 'Source'], ['published', 'Shown', yes('published')]], fields: [{ key: 'author', label: 'Customer name' }, { key: 'rating', label: 'Stars (1 to 5)', type: 'number' }, { key: 'body', label: 'Review, in the customer\'s own words', type: 'textarea', rows: 4, wide: true }, { key: 'source', label: 'Where it was posted (Google, WhatsApp)' }, { key: 'source_url', label: 'Link to the original' }, { key: 'reviewed_on', label: 'Date', type: 'date' }, { key: 'published', label: 'Show on the website', type: 'bool' }], defaults: { rating: 5, published: false } },
    pages: { table: 'pages', title: 'Guides and policy pages', singular: 'page', order: [['kind'], ['sort']], list: [['title', 'Title'], ['kind', 'Kind'], ['slug', 'Address'], ['published', 'Live', yes('published')]], fields: [{ key: 'title', label: 'Title', type: 'i18n', wide: true }, { key: 'slug', label: 'Web address ending' }, { key: 'kind', label: 'Kind', type: 'select', options: [['guide', 'Guide (at /guides/...)'], ['legal', 'Policy (at /legal/...)']] }, { key: 'summary', label: 'Short answer shown at the top and in search results', type: 'i18narea', rows: 3, wide: true }, { key: 'body', label: 'Page text', type: 'i18narea', rows: 16, wide: true, help: 'Start a line with ## for a heading or - for a list item. Links: [text](https://address)' }, { key: 'image', label: 'Photo', type: 'image', wide: true }, { key: 'sort', label: 'Order', type: 'number' }, { key: 'published', label: 'Live', type: 'bool' }], defaults: { kind: 'guide', sort: 0, published: false, title: {}, summary: {}, body: {} } },
    team: { table: 'staff', pk: 'email', title: 'Team', singular: 'team member', order: [['email']], list: [['email', 'Email'], ['name', 'Name'], ['role', 'Role'], ['active', 'Active', yes('active')]], fields: [{ key: 'email', label: 'Email (lowercase)', help: 'They create their own password at /admin with this email.' }, { key: 'name', label: 'Name' }, { key: 'role', label: 'Role', type: 'select', options: [['owner', 'Owner: everything'], ['ops', 'Operations: bookings, quotes, catalogue, partners'], ['marketing', 'Marketing: catalogue, website, codes'], ['finance', 'Finance: bookings, prices, costs, partners, codes']] }, { key: 'active', label: 'Active', type: 'bool' }], defaults: { role: 'ops', active: true } },
  }
}

const NAV = [
  ['dashboard', 'Overview', ['owner', 'ops', 'marketing', 'finance']], ['bookings', 'Bookings', ['owner', 'ops', 'finance']], ['quotes', 'Quote requests', ['owner', 'ops', 'finance']],
  ['experiences', 'Experiences', ['owner', 'ops', 'marketing', 'finance']], ['categories', 'Types', ['owner', 'ops', 'marketing']], ['offers', 'Offers and margins', ['owner', 'finance']], ['prices', 'Price list upload', ['owner', 'finance']],
  ['partners', 'Partner approvals', ['owner', 'ops', 'finance']], ['partner_pages', 'Partner pages', ['owner', 'marketing', 'finance']], ['coupons', 'Codes', ['owner', 'marketing', 'finance']],
  ['texts', 'Website texts', ['owner', 'marketing']], ['pages', 'Guides and policies', ['owner', 'marketing']], ['faqs', 'Questions', ['owner', 'marketing']], ['reviews', 'Reviews', ['owner', 'marketing']],
  ['site', 'Site settings', ['owner', 'marketing']], ['private', 'Fees and alerts', ['owner']], ['team', 'Team', ['owner']],
]

function Dashboard({ role, go }) {
  const [n, setN] = useState({})
  useEffect(() => { (async () => {
    const sb = supabase(); const count = async (t, f) => { let q = sb.from(t).select('*', { count: 'exact', head: true }); q = f(q); const { count: c, error } = await q; return error ? null : c }
    const today = new Date().toISOString().slice(0, 10)
    const [a, b, c, d, e, f] = await Promise.all([count('bookings', (q) => q.eq('status', 'new')), count('bookings', (q) => q.eq('status', 'confirmed')), count('bookings', (q) => q.eq('status', 'paid')), count('quote_requests', (q) => q.eq('status', 'new')), count('partners', (q) => q.eq('status', 'pending')), count('price_periods', (q) => q.eq('active', false).gte('ends_on', today))])
    setN({ a, b, c, d, e, f })
  })() }, [])
  const tiles = [['New requests to confirm', n.a, 'bookings'], ['Confirmed, waiting for payment', n.b, 'bookings'], ['Paid, tickets to send', n.c, 'bookings'], ['New quote requests', n.d, 'quotes'], ['Partners waiting for approval', n.e, 'partners'], ['Prices hidden from the website', n.f, 'prices']]
  return (
    <div><h2 className="text-xl font-extrabold">Overview</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.filter(([, v]) => v != null).map(([label, v, tab]) => <button type="button" key={label} onClick={() => go(tab)} className="rounded-xl border border-line bg-paper p-5 text-start hover:border-ink"><p className="text-3xl font-extrabold tabular-nums">{v}</p><p className="mt-1 text-sm text-ink-soft">{label}</p></button>)}
      </div>
      <p className="mt-6 text-sm text-ink-soft">Signed in as {role}. Changes to the catalogue, prices and texts reach the website within a minute.</p></div>
  )
}

export default function Admin() {
  const { loading, session, access } = useSession()
  const [tab, setTab] = useState('dashboard'); const [cats, setCats] = useState([]); const [partners, setPartners] = useState([]); const [menu, setMenu] = useState(false)
  const role = access?.role
  useEffect(() => { if (!role) return; supabase().from('categories').select('id,slug,name').order('sort').then(({ data }) => setCats(data || [])); supabase().from('partners').select('id,name').order('name').then(({ data }) => setPartners(data || [])) }, [role, tab])
  const cfg = useMemo(() => configs(cats, partners), [cats, partners])
  if (loading) return <p className="p-8 text-ink-soft">Loading…</p>
  if (!session) return <SignIn title="Team sign in" note="For Yondo Experiences staff. Use the email your account was added with." redirect="/admin" />
  if (!role) return (
    <div className="grid min-h-screen place-items-center p-5"><Card className="max-w-md p-6"><h1 className="text-xl font-extrabold">This account is not on the team list</h1>
      <p className="mt-2 text-ink-soft">{access?.email} has no access to the panel. Ask the owner to add this email under Team, then sign in again.</p>
      <Btn className="mt-4" onClick={() => supabase().auth.signOut()}>Sign out</Btn></Card></div>
  )
  const nav = NAV.filter(([, , roles]) => roles.includes(role))
  return (
    <div className="lg:grid lg:grid-cols-[230px_1fr] min-h-screen">
      <aside className="bg-ink text-white lg:min-h-screen">
        <div className="flex items-center justify-between p-4"><span className="flex items-center gap-2 font-extrabold"><img src="/mascot/head.webp" alt="" className="h-8 w-8" />Yondo panel</span>
          <button className="rounded border border-white/40 px-3 py-1 text-sm lg:hidden" onClick={() => setMenu(!menu)}>Menu</button></div>
        <nav className={cx('px-2 pb-4 lg:block', menu ? 'block' : 'hidden')}>
          {nav.map(([k, label]) => <button key={k} onClick={() => { setTab(k); setMenu(false) }} aria-current={tab === k ? 'page' : undefined} className={cx('block w-full rounded-lg px-3 py-2 text-start text-[15px]', tab === k ? 'bg-sun font-bold text-ink' : 'text-white/85 hover:bg-white/10')}>{label}</button>)}
          <div className="mt-4 border-t border-white/15 px-3 pt-3 text-xs text-white/60"><p className="truncate">{access.email}</p>
            <a href="/" target="_blank" className="mt-2 block underline">Open the website</a><button className="mt-2 underline" onClick={() => supabase().auth.signOut()}>Sign out</button></div>
        </nav>
      </aside>
      <section className="p-4 md:p-7 min-w-0">
        <NewPassword />
        {tab === 'dashboard' ? <Dashboard role={role} go={setTab} /> : tab === 'bookings' ? <Bookings role={role} /> : tab === 'prices' ? <Prices /> : tab === 'offers' ? <Offers /> : tab === 'partners' ? <Partners cfg={cfg.partners} /> : tab === 'texts' ? <Texts /> : tab === 'site' ? <Settings table="site_settings" /> : tab === 'private' ? <Settings table="private_settings" /> : <Crud key={tab} cfg={cfg[tab]} />}
      </section>
    </div>
  )
}
