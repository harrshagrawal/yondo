import { notFound } from 'next/navigation'
import { getTexts, getExperiences } from '@/lib/data'
import ExperienceCard from '@/components/ExperienceCard'
import { JsonLd } from '@/components/Shell'
import { pick } from '@/lib/format'
import { meta, abs } from '@/lib/seo'
import { LOCALES } from '@/lib/config'

export const revalidate = 60
const slugOf = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-')
export async function generateStaticParams() {
  const exps = await getExperiences(); const ems = [...new Set(exps.map((e) => slugOf(e.emirate)))]
  return LOCALES.flatMap((locale) => ems.map((emirate) => ({ locale, emirate })))
}
async function load(emirate) { const exps = await getExperiences(); const list = exps.filter((e) => slugOf(e.emirate) === emirate); return { list, place: list[0]?.emirate } }
export async function generateMetadata({ params }) {
  const { locale, emirate } = await params; const [{ list, place }, t] = await Promise.all([load(emirate), getTexts(locale)])
  if (!list.length) return {}
  return meta({ locale, path: `/things-to-do/${emirate}`, title: `${t('home.all_in', { place })} | Yondo Experiences`, description: `${t('home.all_in', { place })}. ${t('explore.all_sub')}` })
}
export default async function Page({ params }) {
  const { locale, emirate } = await params; const [{ list, place }, t] = await Promise.all([load(emirate), getTexts(locale)])
  if (!list.length) notFound()
  return (
    <div className="wrap pt-10">
      <h1 className="text-[2rem] font-extrabold md:text-[2.75rem]">{t('home.all_in', { place })}</h1>
      <p className="mt-3 text-lg text-ink-soft max-w-[60ch]">{t('explore.all_sub')}</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((e, i) => <ExperienceCard key={e.slug} e={e} locale={locale} t={t} priority={i < 4} />)}</div>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', name: t('home.all_in', { place }), itemListElement: list.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: pick(e.name, locale), url: abs(locale, `/experiences/${e.slug}`) })) }} />
    </div>
  )
}
