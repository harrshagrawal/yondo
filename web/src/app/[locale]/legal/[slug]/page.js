import { notFound } from 'next/navigation'
import { getPage } from '@/lib/data'
import Rich from '@/components/Rich'
import { pick } from '@/lib/format'
import { meta } from '@/lib/seo'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale, slug } = await params; const p = await getPage(slug)
  if (!p) return {}
  return meta({ locale, path: `/legal/${slug}`, title: `${pick(p.title, locale)} | Yondo Experiences`, description: pick(p.summary, locale) || pick(p.title, locale) })
}
export default async function Page({ params }) {
  const { locale, slug } = await params; const p = await getPage(slug)
  if (!p || p.kind !== 'legal') notFound()
  return (
    <article className="wrap pt-10 max-w-3xl">
      <h1 className="text-[2rem] font-extrabold md:text-[2.5rem]">{pick(p.title, locale)}</h1>
      <p className="mt-2 text-sm text-ink-soft">Last updated <time dateTime={p.updated_at}>{String(p.updated_at).slice(0, 10)}</time></p>
      <div className="mt-8"><Rich text={pick(p.body, locale)} /></div>
    </article>
  )
}
