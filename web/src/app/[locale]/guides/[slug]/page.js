import { notFound } from 'next/navigation'
import { getPage, getTexts } from '@/lib/data'
import Rich from '@/components/Rich'
import { JsonLd, Crumbs } from '@/components/Shell'
import { pick, localePath as lp } from '@/lib/format'
import { img } from '@/lib/img'
import { meta, abs, crumbLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/config'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale, slug } = await params; const p = await getPage(slug)
  if (!p) return {}
  return meta({ locale, path: `/guides/${slug}`, title: `${pick(p.title, locale)} | Yondo Experiences`, description: pick(p.summary, locale), image: img(p.image, 1200, 630) })
}
export default async function Page({ params }) {
  const { locale, slug } = await params; const [p, t] = await Promise.all([getPage(slug), getTexts(locale)])
  if (!p || p.kind === 'legal') notFound()
  const crumbs = [{ label: t('common.home'), href: lp(locale, '/'), url: abs(locale, '/') }, { label: t('guides.title'), href: lp(locale, '/guides'), url: abs(locale, '/guides') }, { label: pick(p.title, locale), url: abs(locale, `/guides/${slug}`) }]
  return (
    <article className="wrap pt-6 max-w-3xl">
      <Crumbs items={crumbs} />
      <h1 className="mt-5 text-[2rem] leading-tight font-extrabold md:text-[2.75rem]">{pick(p.title, locale)}</h1>
      {pick(p.summary, locale) ? <p className="mt-4 rounded-xl bg-mist p-5 text-[17px] leading-relaxed">{pick(p.summary, locale)}</p> : null}
      {p.image ? <img src={img(p.image, 1200, 680)} alt="" width="1200" height="680" className="mt-6 aspect-[30/17] w-full rounded-2xl object-cover" /> : null}
      <div className="mt-8 text-[17px]"><Rich text={pick(p.body, locale)} /></div>
      <JsonLd data={crumbLd(crumbs)} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: pick(p.title, locale), description: pick(p.summary, locale), dateModified: p.updated_at, datePublished: p.created_at, inLanguage: locale, author: { '@id': `${SITE_URL}/#org` }, publisher: { '@id': `${SITE_URL}/#org` }, mainEntityOfPage: abs(locale, `/guides/${slug}`) }} />
    </article>
  )
}
