import { notFound } from 'next/navigation'
import { getPartnerPage, getTexts, getExperiences } from '@/lib/data'
import ExperienceCard from '@/components/ExperienceCard'
import { QuoteForm } from '@/components/Forms'
import { pick } from '@/lib/format'
import { meta } from '@/lib/seo'
import { quoteLabels, kindLabels } from '@/lib/labels'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale, slug } = await params; const [p, t] = await Promise.all([getPartnerPage(slug), getTexts(locale)])
  if (!p) return {}
  return { ...meta({ locale, path: `/p/${slug}`, title: `${t('ppage.offer', { name: p.name })} | Yondo Experiences`, description: pick(p.intro, locale) || t('hero.sub') }), robots: { index: false } }
}
export default async function Page({ params }) {
  const { locale, slug } = await params; const [p, t, exps] = await Promise.all([getPartnerPage(slug), getTexts(locale), getExperiences()])
  if (!p) notFound()
  const list = p.experience_slugs?.length ? exps.filter((e) => p.experience_slugs.includes(e.slug)) : exps.filter((e) => e.featured)
  return (
    <div className="wrap pt-10">
      <div className="flex flex-wrap items-center gap-5">
        {p.logo ? <img src={p.logo} alt={p.name} className="h-14 w-auto" /> : null}
        <span className="text-ink-soft">with</span>
        <span className="flex items-center gap-2 font-extrabold"><img src="/mascot/head.webp" alt="" className="h-9 w-9" />Yondo Experiences</span>
      </div>
      <h1 className="mt-6 text-[2rem] leading-tight font-extrabold md:text-[2.75rem]">{pick(p.headline, locale) || t('ppage.offer', { name: p.name })}</h1>
      {pick(p.intro, locale) ? <p className="mt-4 text-lg text-ink-soft max-w-[60ch]">{pick(p.intro, locale)}</p> : null}
      {p.coupon_code ? <p className="mt-5 inline-block rounded-lg bg-sun px-4 py-2 font-bold">{t('ppage.code')}: <span className="tracking-wider">{p.coupon_code}</span></p> : null}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((e) => <ExperienceCard key={e.slug} e={e} locale={locale} t={t} />)}</div>
      <div className="mt-14 max-w-xl"><QuoteForm L={quoteLabels(t)} kinds={kindLabels(t)} locale={locale} partnerPage={slug} /></div>
    </div>
  )
}
