import { getTexts } from '@/lib/data'
import { QuoteForm } from '@/components/Forms'
import { meta } from '@/lib/seo'
import { quoteLabels, kindLabels } from '@/lib/labels'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale } = await params; const t = await getTexts(locale)
  return meta({ locale, path: '/groups', title: `${t('groups.h1')} | Yondo Experiences`, description: t('groups.intro') })
}
export default async function Page({ params }) {
  const { locale } = await params; const t = await getTexts(locale)
  return (
    <div className="wrap grid gap-10 pt-10 lg:grid-cols-[1fr_460px] lg:items-start">
      <div>
        <h1 className="text-[2rem] leading-tight font-extrabold md:text-[2.75rem]">{t('groups.h1')}</h1>
        <p className="mt-4 text-lg text-ink-soft leading-relaxed max-w-[58ch]">{t('groups.intro')}</p>
        <dl className="mt-9 grid gap-7">
          {[1, 2, 3].map((i) => <div key={i} className="border-s-[3px] border-sun ps-4"><dt className="text-lg font-bold">{t(`groups.b${i}t`)}</dt><dd className="mt-1 text-ink-soft leading-relaxed max-w-[58ch]">{t(`groups.b${i}d`)}</dd></div>)}
        </dl>
        <img src="/mascot/thumbs-walk.webp" alt="" width="160" height="220" loading="lazy" className="mt-8 h-48 w-auto" />
      </div>
      <QuoteForm L={quoteLabels(t)} kinds={kindLabels(t)} locale={locale} />
    </div>
  )
}
