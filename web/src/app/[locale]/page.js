import Link from 'next/link'
import { getSettings, getTexts, getCategories, getExperiences, getReviews, getFaqs } from '@/lib/data'
import ExperienceCard from '@/components/ExperienceCard'
import { Faq, JsonLd } from '@/components/Shell'
import { img, srcSet } from '@/lib/img'
import { aed, pick, localePath as lp, waLink } from '@/lib/format'
import { meta, faqLd } from '@/lib/seo'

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
      <section className="bg-mist border-b border-line" style={{ '--stub-bg': 'var(--color-mist)' }}>
        <div className="wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <h1 className="text-[2.35rem] leading-[1.08] font-extrabold md:text-[3.4rem]">{t('hero.title')}</h1>
            <p className="mt-5 text-lg text-ink-soft leading-relaxed max-w-[56ch]">{t('hero.sub')}</p>
            <form action={lp(locale, '/experiences')} className="mt-7 flex max-w-xl gap-2" role="search">
              <input name="q" type="search" className="field !py-3.5" placeholder={t('hero.search')} aria-label={t('hero.search')} />
              <button className="btn btn-primary shrink-0">{t('hero.search_btn')}</button>
            </form>
            <dl className="mt-9 grid gap-5 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border-s-[3px] border-sun ps-3.5">
                  <dt className="font-bold">{t(`assure.${i}t`)}</dt><dd className="mt-1 text-sm text-ink-soft leading-relaxed">{t(`assure.${i}d`)}</dd>
                </div>
              ))}
            </dl>
          </div>
          {lead ? (
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <Link href={lp(locale, `/experiences/${lead.slug}`)} className="stub block overflow-hidden bg-paper">
                <img src={img(lead.image, 900, 620)} srcSet={srcSet(lead.image, [480, 720, 900, 1200], 0.69)} sizes="(min-width:1024px) 480px, 92vw" alt={lead.image_alt || pick(lead.name, locale)}
                  width="900" height="620" fetchPriority="high" className="aspect-[900/620] w-full object-cover rounded-t-[12px]" />
                <div className="p-5 pe-28">
                  <p className="text-[13px] text-ink-soft">{lead.area}</p>
                  <p className="mt-1 text-xl font-extrabold leading-snug">{pick(lead.name, locale)}</p>
                </div>
                <div className="stub-tear" />
                <div className="flex items-center justify-between p-5 pe-28">
                  <p><span className="text-sm text-ink-soft">{t('card.from')} </span><span className="text-2xl font-extrabold">{aed(lead.from.amount)}</span><span className="block text-[13px] text-ink-soft">{t('card.per_person')}</span></p>
                  <span className="font-semibold text-teal-deep">{t('card.view')}</span>
                </div>
              </Link>
              <img src="/mascot/wave-phone.webp" alt="" width="150" height="210" className="pointer-events-none absolute -bottom-6 -end-3 h-44 w-auto drop-shadow-xl md:h-52" />
            </div>
          ) : null}
        </div>
      </section>

      <section className="wrap pt-16">
        <h2 className="text-2xl font-extrabold md:text-3xl">{t('home.categories')}</h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
          {cats.map((c) => (
            <li key={c.slug}>
              <Link href={lp(locale, `/explore/${c.slug}`)} className="group block">
                <div className="aspect-square overflow-hidden rounded-xl bg-mist"><img src={img(c.image, 320, 320)} alt="" loading="lazy" width="320" height="320" className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform" /></div>
                <p className="mt-2.5 font-bold leading-snug group-hover:text-teal-deep">{pick(c.name, locale)}</p>
                <p className="text-[13px] text-ink-soft">{c.on_request ? t('card.on_request') : counts[c.id]}</p>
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
