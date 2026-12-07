import { getTexts } from '@/lib/data'
import { TrackForm } from '@/components/Forms'
import { meta } from '@/lib/seo'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale } = await params; const t = await getTexts(locale)
  return { ...meta({ locale, path: '/track', title: `${t('track.title')} | Yondo Experiences`, description: t('track.sub') }), robots: { index: false } }
}
export default async function Page({ params }) {
  const { locale } = await params; const t = await getTexts(locale)
  const statuses = Object.fromEntries(['new', 'confirmed', 'paid', 'ticketed', 'completed', 'cancelled', 'refunded'].map((k) => [k, t(`status.${k}`)]))
  return (
    <div className="wrap pt-10 max-w-3xl">
      <h1 className="text-[2rem] font-extrabold md:text-[2.5rem]">{t('track.title')}</h1>
      <p className="mt-3 text-lg text-ink-soft max-w-[58ch]">{t('track.sub')}</p>
      <div className="mt-8"><TrackForm statuses={statuses} L={{ ref: t('track.ref'), phone4: t('track.phone4'), btn: t('track.btn'), notfound: t('track.notfound'), pay: t('track.pay'), total: t('exp.total') }} /></div>
    </div>
  )
}
