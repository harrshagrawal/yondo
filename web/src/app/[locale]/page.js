import Link from 'next/link'
import { getSettings, getTexts, getCategories, getExperiences, getReviews, getFaqs } from '@/lib/data'
import ExperienceCard from '@/components/ExperienceCard'
import { Faq, JsonLd, Icon } from '@/components/Shell'
import { img, srcSet } from '@/lib/img'
import { aed, pick, localePath as lp, waLink } from '@/lib/format'
import { meta, faqLd } from '@/lib/seo'

const HERO = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c'
export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale } = await params
  const [s, t] = await Promise.all([getSettings(), getTexts(locale)])
  return meta({ locale, path: '/', title: locale === 'en' && s.seo.default_title ? s.seo.default_title : `${s.brand.name}: ${t('hero.title')}`, description: locale === 'en' && s.seo.default_description ? s.seo.default_description : t('hero.sub') })
}

export default async function Home({ params }) {
  const { locale } = await params
  const [s, t, cats, exps, reviews, extraFaqs] = await Promise.all([getSettings(), getTexts(locale), getCategories(), getExperiences(), getReviews(), getFaqs('general')])
  const featured = exps.filter((e) => e.featured && e.from).slice(0, 8)
  const lead = featured[0]
  const faqs = [1, 2, 3, 4, 5, 6].map((i) => ({ q: t(`faq.q${i}`), a: t(`faq.a${i}`) })).concat(extraFaqs.map((f) => ({ q: pick(f.question, locale), a: pick(f.answer, locale) })))
  const steps = [1, 2, 3, 4].map((i) => ({ t: t(`how.s${i}t`), d: t(`how.s${i}d`) }))
  const counts = Object.fromEntries(cats.map((c) => [c.id, exps.filter((e) => e.category_id === c.id).length]))
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <img src={img(HERO, 1800, 900)} srcSet={srcSet(HERO, [640, 1024, 1600, 2000], 0.5)} sizes="100vw" alt="" width="1800" height="900" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/25 rtl:bg-gradient-to-l" />
        <div className="wrap grid gap-10 pt-12 pb-24 md:pt-20 md:pb-32 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <h1 className="text-[2.35rem] leading-[1.06] font-extrabold md:text-[3.6rem]">{t('hero.title')}</h1>
            <p className="mt-5 text-lg text-white/85 leading-relaxed max-w-[54ch]">{t('hero.sub')}</p>
            <form action={lp(locale, '/experiences')} className="mt-7 flex max-w-xl gap-2 rounded-2xl bg-paper p-2" role="search">
              <input name="q" type="search" className="field !border-0 !py-3 !shadow-none" placeholder={t('hero.search')} aria-label={t('hero.search')} />
              <button className="btn btn-sun shrink-0">{t('hero.search_btn')}</button>
            </form>
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-white/80"><span>{t('hero.popular')}</span>
              {featured.slice(0, 4).map((e) => <Link key={e.slug} href={lp(locale, `/experiences/${e.slug}`)} className="rounded-full border border-white/40 px-3 py-1 hover:bg-white hover:text-ink">{pick(e.name, locale)}</Link>)}</p>
          </div>
          {lead ? (
            <div className="relative mx-auto hidden w-full max-w-sm lg:block" style={{ '--stub-bg': 'transparent' }}>
              <Link href={lp(locale, `/experiences/${lead.slug}`)} className="stub block overflow-hidden bg-paper text-ink shadow-2xl">
                <img src={img(lead.image, 700, 420)} alt={lead.image_alt || pick(lead.name, locale)} width="700" height="420" className="aspect-[5/3] w-full object-cover rounded-t-[12px]" />
                <div className="p-5 pe-24"><p className="text-[13px] text-ink-soft">{lead.area}</p><p className="mt-1 text-xl font-extrabold leading-snug">{pick(lead.name, locale)}</p></div>
                <div className="stub-tear" />
                <div className="flex items-center justify-between p-5 pe-24">
                  <p><span className="text-sm text-ink-soft">{t('card.from')} </span>{lead.from.list ? <s className="text-sm text-ink-soft">{aed(lead.from.list)}</s> : null} <span className="text-2xl font-extrabold">{aed(lead.from.amount)}</span><span className="block text-[13px] text-ink-soft">{t('card.per_person')}</span></p>
                </div>
              </Link>
              <img src="/mascot/wave-phone.webp" alt="" width="150" height="210" className="pointer-events-none absolute -bottom-8 -end-6 h-52 w-auto drop-shadow-xl" />
            </div>
          ) : null}
        </div>
      </section>

      <section className="wrap relative z-10 -mt-14 md:-mt-16">
        <dl className="grid gap-px overflow-hidden rounded-2xl border-[1.5px] border-ink bg-ink shadow-xl sm:grid-cols-3">
          {[['tag', 1], ['ticket', 2], ['chat', 3]].map(([icon, i]) => (
            <div key={i} className="flex gap-3.5 bg-paper p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sun"><Icon name={icon} size={22} /></span>
              <div><dt className="font-bold">{t(`assure.${i}t`)}</dt><dd className="mt-0.5 text-sm text-ink-soft leading-relaxed">{t(`assure.${i}d`)}</dd></div>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap pt-16">
        <h2 className="text-2xl font-extrabold md:text-3xl">{t('home.categories')}</h2>
        <ul className="mt-6 -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 lg:grid-cols-7">
          {cats.map((c) => (
            <li key={c.slug} className="w-40 shrink-0 snap-start md:w-auto">
              <Link href={lp(locale, `/explore/${c.slug}`)} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-ink">
                <img src={img(c.image, 360, 480)} alt="" loading="lazy" width="360" height="480" className="h-full w-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300" />
                <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                <span className="absolute inset-x-3 bottom-3 text-white"><span className="block font-bold leading-snug">{pick(c.name, locale)}</span>
                  <span className="text-[13px] text-white/80">{c.on_request ? t('card.on_request') : `${counts[c.id]} ${t('nav.experiences').toLowerCase()}`}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pt-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold md:text-3xl">{t('home.popular')}</h2>
          <Link href={lp(locale, '/experiences')} className="font-semibold text-teal-deep hover:underline shrink-0">{t('home.see_all')}</Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{featured.map((e) => <ExperienceCard key={e.slug} e={e} locale={locale} t={t} />)}</div>
      </section>

      <section className="wrap pt-20" id="how">
        <h2 className="text-2xl font-extrabold md:text-3xl">{t('how.title')}</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-4">
          {steps.map((st, i) => (
            <li key={i} className="relative">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-sun text-lg font-extrabold">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{st.t}</h3>
              <p className="mt-1.5 text-ink-soft leading-relaxed">{st.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap pt-20">
        <div className="grid gap-10 rounded-2xl bg-ink p-7 text-white md:p-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">{t('trust.title')}</h2>
            <p className="mt-4 text-white/80 leading-relaxed">{t('trust.intro', { legal: s.brand.legal_name })}</p>
            <div className="mt-7 rounded-xl border border-sun/60 p-5">
              <h3 className="font-bold text-sun">{t('scam.title')}</h3>
              <p className="mt-2 text-sm text-white/85 leading-relaxed">{t('scam.text')}</p>
            </div>
          </div>
          <dl className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i}><dt className="font-bold text-lg">{t(`trust.p${i}t`)}</dt><dd className="mt-1.5 text-white/75 leading-relaxed" dir="auto">{t(`trust.p${i}d`, { phone: s.contact.phone, email: s.contact.email })}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      {reviews.length ? (
        <section className="wrap pt-20">
          <h2 className="text-2xl font-extrabold md:text-3xl">Reviews</h2>
          <ul className="mt-6 grid gap-5 md:grid-cols-3">
            {reviews.slice(0, 6).map((r, i) => (
              <li key={i} className="rounded-xl border border-line p-5">
                <p aria-label={`${r.rating} out of 5`} className="text-sun text-lg tracking-widest">{'★'.repeat(r.rating)}<span className="text-line">{'★'.repeat(5 - r.rating)}</span></p>
                <p className="mt-2 leading-relaxed">{r.body}</p><p className="mt-3 text-sm font-semibold">{r.author}{r.source ? <span className="font-normal text-ink-soft"> on {r.source}</span> : null}</p>
              </li>
            ))}
          </ul>
          {s.reviews.google_url ? <a href={s.reviews.google_url} rel="noopener" className="mt-5 inline-block font-semibold text-teal-deep hover:underline">Google reviews</a> : null}
        </section>
      ) : null}

      <section className="wrap grid gap-5 pt-20 md:grid-cols-2">
        <div className="rounded-2xl bg-mist p-7 md:p-9">
          <h2 className="text-2xl font-extrabold">{t('groups.title')}</h2><p className="mt-3 text-ink-soft leading-relaxed">{t('groups.text')}</p>
          <Link href={lp(locale, '/groups')} className="btn btn-primary mt-6">{t('groups.cta')}</Link>
        </div>
        <div className="rounded-2xl bg-sun p-7 md:p-9">
          <h2 className="text-2xl font-extrabold">{t('partners.title')}</h2><p className="mt-3 leading-relaxed">{t('partners.text')}</p>
          <Link href={lp(locale, '/partners')} className="btn btn-primary mt-6">{t('partners.cta')}</Link>
        </div>
      </section>

      <section className="wrap pt-20 max-w-3xl !mx-auto lg:!mx-auto">
        <h2 className="text-2xl font-extrabold md:text-3xl mb-6">{t('faq.title')}</h2>
        <Faq items={faqs} />
        <a href={waLink(s.contact.whatsapp)} rel="noopener" className="btn btn-line mt-7">{t('nav.whatsapp')}</a>
      </section>
      <JsonLd data={faqLd(faqs)} />
    </>
  )
}
