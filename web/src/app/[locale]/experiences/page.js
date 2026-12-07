import { getTexts, getCategories, getExperiences } from '@/lib/data'
import Catalogue from '@/components/Catalogue'
import { JsonLd } from '@/components/Shell'
import { pick, localePath as lp } from '@/lib/format'
import { meta, abs } from '@/lib/seo'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = await getTexts(locale)
  return meta({ locale, path: '/experiences', title: `${t('explore.all_title')} | Yondo Experiences`, description: t('explore.all_sub') })
}
export default async function Page({ params }) {
  const { locale } = await params
  const [t, cats, exps] = await Promise.all([getTexts(locale), getCategories(), getExperiences()])
  const catById = Object.fromEntries(cats.map((c) => [c.id, c]))
  const items = exps.map((e) => ({ slug: e.slug, name: pick(e.name, locale), area: e.area || e.emirate, emirate: e.emirate, image: e.image, alt: e.image_alt || pick(e.name, locale), from: e.from?.amount ?? null, list: e.from?.list ?? null, off: e.from?.off ?? null,
    cat: catById[e.category_id]?.slug || '', search: `${e.name.en} ${pick(e.name, locale)} ${e.area} ${e.emirate} ${pick(e.blurb, locale)}`.toLowerCase() }))
  const emirates = [...new Set(exps.map((e) => e.emirate).filter(Boolean))]
  return (
    <div className="wrap pt-10">
      <h1 className="text-[2rem] font-extrabold md:text-[2.75rem]">{t('explore.all_title')}</h1>
      <p className="mt-3 text-lg text-ink-soft max-w-[60ch]">{t('explore.all_sub')}</p>
      <div className="mt-8"><Catalogue items={items} cats={cats.filter((c) => !c.on_request).map((c) => ({ slug: c.slug, name: pick(c.name, locale) }))} emirates={emirates} base={locale === 'en' ? '' : `/${locale}`}
        L={{ search: t('hero.search'), all: t('explore.filter_all'), empty: t('explore.empty'), from: t('card.from'), on_request: t('card.on_request'), view: t('card.view'), save: t('card.save') }} /></div>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', name: t('explore.all_title'), itemListElement: exps.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: pick(e.name, locale), url: abs(locale, `/experiences/${e.slug}`) })) }} />
    </div>
  )
}
