import { notFound } from 'next/navigation'
import { getSettings, getTexts, getCategories, getExperiences, getExperience } from '@/lib/data'
import BookingPanel from '@/components/BookingPanel'
import BookBar from '@/components/BookBar'
import ExperienceCard from '@/components/ExperienceCard'
import { Faq, JsonLd, Crumbs } from '@/components/Shell'
import { img, srcSet } from '@/lib/img'
import { aed, pick, fromPrice, today, offPct, localePath as lp } from '@/lib/format'
import { meta, abs, crumbLd, faqLd } from '@/lib/seo'
import { LOCALES, SITE_URL } from '@/lib/config'
import { bookingLabels } from '@/lib/labels'

export const revalidate = 60
export async function generateStaticParams() {
  const exps = await getExperiences()
  return LOCALES.flatMap((locale) => exps.map((e) => ({ locale, slug: e.slug })))
}
function facts(e, t, locale) {
  const name = pick(e.name, locale)
  const from = fromPrice(e)
  const unit = from?.perTrip ? t('card.per_trip') : t('card.per_person')
  let child = null
  for (const o of e.ticket_options) for (const p of o.price_periods) if (p.sell_child != null && p.ends_on >= today() && (child == null || Number(p.sell_child) < child)) child = Number(p.sell_child)
  return { name, from, unit, child, area: e.area || e.emirate }
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params
  const [e, t] = await Promise.all([getExperience(slug), getTexts(locale)])
  if (!e) return {}
  const f = facts(e, t, locale)
  const title = pick(e.seo_title, locale) || `${t('exp.h1', { name: f.name })}${f.from ? ` ${t('card.from').toLowerCase()} ${aed(f.from.amount)}` : ''} | Yondo Experiences`
  const description = pick(e.seo_description, locale) || (f.from ? t('exp.answer', { name: f.name, price: aed(f.from.amount), unit: f.unit, area: f.area }) : t('exp.answer_noprice', { name: f.name, area: f.area }))
  return meta({ locale, path: `/experiences/${slug}`, title, description: description.slice(0, 300), image: img(e.image, 1200, 630) })
}

export default async function Page({ params }) {
  const { locale, slug } = await params
  const [e, t, s, cats, all] = await Promise.all([getExperience(slug), getTexts(locale), getSettings(), getCategories(), getExperiences()])
  if (!e) notFound()
  const f = facts(e, t, locale)
  const cat = cats.find((c) => c.id === e.category_id)
  const catName = cat ? pick(cat.name, locale) : ''
  const options = e.ticket_options.filter((o) => o.price_periods.some((p) => p.ends_on >= today()))
  const related = all.filter((x) => x.category_id === e.category_id && x.slug !== e.slug).slice(0, 4)
  const highlights = pick(e.highlights, locale) || []
  const goodCustom = pick(e.good_to_know, locale)
  const answer = f.from ? t('exp.answer', { name: f.name, price: aed(f.from.amount), unit: f.unit, area: f.area }) : t('exp.answer_noprice', { name: f.name, area: f.area })
  const faqs = [
    ...(f.from ? [{ q: t('exp.q_price', { name: f.name }), a: t('exp.a_price', { price: aed(f.from.amount), unit: f.unit }) }] : []),
    ...(f.from && !f.from.perTrip ? [{ q: t('exp.q_child', { name: f.name }), a: f.child != null ? t('exp.a_child_yes', { price: aed(f.child) }) : t('exp.a_child_no') }] : []),
    { q: t('exp.q_where', { name: f.name }), a: t('exp.a_where', { name: f.name, area: f.area, emirate: e.emirate }) },
    { q: t('exp.q_book', { name: f.name }), a: t('faq.a1') },
    { q: t('exp.q_official', { name: f.name }), a: t('exp.a_official') },
    ...(Array.isArray(e.faqs) ? e.faqs.map((x) => ({ q: pick(x.q, locale), a: pick(x.a, locale) })).filter((x) => x.q && x.a) : []),
  ]
  const crumbs = [
    { label: t('common.home'), href: lp(locale, '/'), url: abs(locale, '/') },
    ...(cat ? [{ label: catName, href: lp(locale, `/explore/${cat.slug}`), url: abs(locale, `/explore/${cat.slug}`) }] : []),
    { label: f.name, url: abs(locale, `/experiences/${slug}`) },
  ]
  const prices = options.flatMap((o) => o.price_periods.filter((p) => p.ends_on >= today()).map((p) => Number(p.sell_adult ?? p.sell_trip))).filter((n) => !Number.isNaN(n))
  const productLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: t('exp.h1', { name: f.name }), description: pick(e.description, locale) || pick(e.blurb, locale),
    image: [img(e.image, 1200, 900)], url: abs(locale, `/experiences/${slug}`), brand: { '@type': 'Brand', name: f.name }, category: catName,
    ...(prices.length ? { offers: { '@type': 'AggregateOffer', priceCurrency: 'AED', lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: options.length, availability: 'https://schema.org/InStock', url: abs(locale, `/experiences/${slug}`), seller: { '@id': `${SITE_URL}/#org` } } } : {}),
  }
  const placeLd = { '@context': 'https://schema.org', '@type': 'TouristAttraction', name: f.name, description: pick(e.blurb, locale), image: img(e.image, 1200, 900), address: { '@type': 'PostalAddress', streetAddress: e.address || e.area, addressLocality: e.emirate, addressCountry: 'AE' } }

  return (
    <div className="wrap pt-6">
      <Crumbs items={crumbs} />
      <div className="mt-5 grid gap-x-10 gap-y-8 lg:grid-cols-[1fr_400px] lg:items-start">
        <div className="min-w-0 lg:col-start-1">
          <h1 className="text-[2rem] leading-tight font-extrabold md:text-[2.75rem]">{t('exp.h1', { name: f.name })}</h1>
          <p className="mt-2 text-ink-soft">{f.area}{e.emirate && !String(f.area).includes(e.emirate) ? `, ${e.emirate}` : ''}</p>
          <figure className="mt-6">
            <img src={img(e.image, 1200, 720)} srcSet={srcSet(e.image, [480, 800, 1200, 1600], 0.6)} sizes="(min-width:1024px) 720px, 94vw" alt={e.image_alt || f.name} width="1200" height="720" fetchPriority="high" className="aspect-[5/3] w-full rounded-2xl object-cover bg-mist" />
            {e.image_credit ? <figcaption className="mt-1.5 text-xs text-ink-soft">{t('common.photo_by')}: {e.image_credit}</figcaption> : null}
          </figure>

          <section className="mt-8 rounded-xl bg-mist p-5 md:p-6" aria-labelledby="glance">
            <h2 id="glance" className="font-bold">{t('exp.glance')}</h2>
            <p className="mt-2 text-[17px] leading-relaxed">{answer}</p>
          </section>
        </div>

        <aside className="min-w-0 scroll-mt-20 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-20 lg:self-start" id="book">
          {options.length ? <BookingPanel exp={{ id: e.id, slug: e.slug, name: f.name }} options={options} L={bookingLabels(t)} locale={locale} whatsapp={s.contact.whatsapp} compact={options.length > 4} />
            : <div className="stub p-6"><p className="font-bold text-lg">{t('card.on_request')}</p><p className="mt-2 text-ink-soft">{t('onreq.text')}</p><a className="btn btn-sun mt-4 w-full" href={lp(locale, '/groups')}>{t('quote.title')}</a></div>}
        </aside>

        <article className="min-w-0 lg:col-start-1">
          {pick(e.description, locale) ? <section><h2 className="text-2xl font-extrabold">{t('exp.about', { name: f.name })}</h2><p className="mt-3 text-[17px] leading-[1.75] max-w-[68ch]">{pick(e.description, locale)}</p></section>
            : <p className="mt-8 text-[17px] leading-[1.75] max-w-[68ch]">{pick(e.blurb, locale)}</p>}

          {highlights.length ? (
            <section className="mt-10"><h2 className="text-2xl font-extrabold">{t('exp.highlights')}</h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">{highlights.map((h, i) => <li key={i} className="flex gap-3"><span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-teal" />{h}</li>)}</ul></section>
          ) : null}

          {options.length ? (
            <section className="mt-10"><h2 className="text-2xl font-extrabold">{t('exp.prices')}</h2>
              <div className="mt-4 overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[560px] text-start text-[15px]">
                  <thead className="bg-mist text-start"><tr>{['col_ticket', 'col_adult', 'col_child', 'col_valid'].map((k) => <th key={k} scope="col" className="px-4 py-3 text-start font-semibold">{t(`exp.${k}`)}</th>)}</tr></thead>
                  <tbody>
                    {options.flatMap((o) => o.price_periods.filter((p) => p.ends_on >= today()).sort((a, b) => (a.starts_on > b.starts_on ? 1 : -1)).map((p, i) => (
                      <tr key={p.id} className="border-t border-line align-top">
                        <th scope="row" className="px-4 py-3 text-start font-medium">{i === 0 ? pick(o.name, locale) : <span className="sr-only">{pick(o.name, locale)}</span>}</th>
                        <td className="px-4 py-3 font-semibold tabular-nums whitespace-nowrap">{offPct(p.sell_adult ?? p.sell_trip, p.list_adult ?? p.list_trip) ? <s className="me-1.5 font-normal text-ink-soft">{aed(p.list_adult ?? p.list_trip)}</s> : null}{p.sell_adult != null ? aed(p.sell_adult) : `${aed(p.sell_trip)} ${t('card.per_trip')}`}</td>
                        <td className="px-4 py-3 tabular-nums whitespace-nowrap">{p.sell_adult == null ? '' : p.sell_child != null ? <>{offPct(p.sell_child, p.list_child) ? <s className="me-1.5 text-ink-soft">{aed(p.list_child)}</s> : null}{aed(p.sell_child)}</> : t('exp.same_price')}</td>
                        <td className="px-4 py-3 text-ink-soft whitespace-nowrap" dir="ltr">{p.starts_on > today() ? p.starts_on : today()} to {p.ends_on}</td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[13px] text-ink-soft">{t('common.updated')}: <time dateTime={today()}>{today()}</time></p>
            </section>
          ) : null}

          <section className="mt-10"><h2 className="text-2xl font-extrabold">{t('exp.good')}</h2>
            <ul className="mt-4 space-y-2.5 max-w-[68ch]">
              {(Array.isArray(goodCustom) && goodCustom.length ? goodCustom : [1, 2, 3, 4].map((i) => t(`good.${i}`))).map((g, i) => <li key={i} className="flex gap-3"><span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sun" />{g}</li>)}
            </ul>
          </section>

          <section className="mt-10"><h2 className="text-2xl font-extrabold mb-4">{t('faq.title')}</h2><Faq items={faqs} /></section>
          <p className="mt-8 text-[13px] text-ink-soft max-w-[68ch]">{t('footer.disclaimer')}</p>
        </article>

      </div>

      {related.length ? (
        <section className="pt-20"><h2 className="text-2xl font-extrabold">{t('exp.related', { category: catName })}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((x) => <ExperienceCard key={x.slug} e={x} locale={locale} t={t} />)}</div></section>
      ) : null}
      {options.length && f.from ? <BookBar label={`${t('card.from')} ${aed(f.from.amount)}`} sub={f.unit} cta={t('exp.choose')} /> : null}
      <JsonLd data={productLd} /><JsonLd data={placeLd} /><JsonLd data={crumbLd(crumbs)} /><JsonLd data={faqLd(faqs)} />
    </div>
  )
}
