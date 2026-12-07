import { notFound } from 'next/navigation'
import { getTexts, getCategories, getExperiences } from '@/lib/data'
import ExperienceCard from '@/components/ExperienceCard'
import { QuoteForm } from '@/components/Forms'
import { JsonLd, Crumbs } from '@/components/Shell'
import { pick, aed, localePath as lp } from '@/lib/format'
import { meta, abs, crumbLd } from '@/lib/seo'
import { LOCALES } from '@/lib/config'
import { quoteLabels } from '@/lib/labels'

export const revalidate = 60
export async function generateStaticParams() {
  const cats = await getCategories()
  return LOCALES.flatMap((locale) => cats.map((c) => ({ locale, category: c.slug })))
}
export async function generateMetadata({ params }) {
  const { locale, category } = await params
  const [t, cats] = await Promise.all([getTexts(locale), getCategories()])
  const c = cats.find((x) => x.slug === category)
  if (!c) return {}
  return meta({ locale, path: `/explore/${category}`, title: `${t('explore.title', { category: pick(c.name, locale) })} | Yondo Experiences`, description: pick(c.blurb, locale) })
}
export default async function Page({ params }) {
  const { locale, category } = await params
  const [t, cats, exps] = await Promise.all([getTexts(locale), getCategories(), getExperiences()])
  const c = cats.find((x) => x.slug === category)
  if (!c) notFound()
  const list = exps.filter((e) => e.category_id === c.id)
  const name = pick(c.name, locale)
  const crumbs = [{ label: t('common.home'), href: lp(locale, '/'), url: abs(locale, '/') }, { label: name, url: abs(locale, `/explore/${category}`) }]
  const priced = list.filter((e) => e.from).sort((a, b) => a.from.amount - b.from.amount)
  return (
    <div className="wrap pt-6">
      <Crumbs items={crumbs} />
      <h1 className="mt-5 text-[2rem] font-extrabold md:text-[2.75rem]">{t('explore.title', { category: name })}</h1>
      <p className="mt-3 text-lg text-ink-soft max-w-[60ch]">{pick(c.intro, locale) || pick(c.blurb, locale)}</p>
      {c.on_request ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_440px]">
          <p className="text-[17px] leading-relaxed max-w-[60ch]">{t('onreq.text')}</p>
          <QuoteForm L={quoteLabels(t)} kinds={{ [category.startsWith('desert') ? 'desert' : 'yacht']: name, custom: t('kind.custom') }} locale={locale} defaultKind={category.startsWith('desert') ? 'desert' : 'yacht'} />
        </div>
      ) : null}
      {list.length ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((e, i) => <ExperienceCard key={e.slug} e={e} locale={locale} t={t} priority={i < 4} />)}</div> : null}
      {priced.length > 1 ? (
        <section className="mt-14 max-w-3xl"><h2 className="text-2xl font-extrabold">{t('exp.prices')}</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-line"><table className="w-full text-[15px]"><tbody>
            {priced.map((e) => <tr key={e.slug} className="border-t border-line first:border-t-0"><th scope="row" className="px-4 py-3 text-start font-medium"><a className="hover:underline" href={lp(locale, `/experiences/${e.slug}`)}>{pick(e.name, locale)}</a></th>
              <td className="px-4 py-3 text-end font-semibold tabular-nums whitespace-nowrap">{t('card.from')} {aed(e.from.amount)}</td></tr>)}
          </tbody></table></div></section>
      ) : null}
      <JsonLd data={crumbLd(crumbs)} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', name: t('explore.title', { category: name }), itemListElement: list.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: pick(e.name, locale), url: abs(locale, `/experiences/${e.slug}`) })) }} />
    </div>
  )
}
