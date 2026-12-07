import Link from 'next/link'
import { getPages, getTexts } from '@/lib/data'
import { pick, localePath as lp } from '@/lib/format'
import { meta } from '@/lib/seo'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale } = await params; const t = await getTexts(locale)
  return meta({ locale, path: '/guides', title: `${t('guides.title')} | Yondo Experiences`, description: t('guides.sub') })
}
export default async function Page({ params }) {
  const { locale } = await params; const [t, pages] = await Promise.all([getTexts(locale), getPages('guide')])
  return (
    <div className="wrap pt-10 max-w-4xl">
      <h1 className="text-[2rem] font-extrabold md:text-[2.75rem]">{t('guides.title')}</h1>
      <p className="mt-3 text-lg text-ink-soft">{t('guides.sub')}</p>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {pages.map((p) => <li key={p.slug}><Link href={lp(locale, `/guides/${p.slug}`)} className="block py-5 hover:bg-mist px-2 -mx-2 rounded-lg"><h2 className="text-xl font-bold">{pick(p.title, locale)}</h2><p className="mt-1 text-ink-soft">{pick(p.summary, locale)}</p></Link></li>)}
      </ul>
      {!pages.length ? <p className="mt-6 text-ink-soft">{t('explore.empty')}</p> : null}
    </div>
  )
}
