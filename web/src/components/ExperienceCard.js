import Link from 'next/link'
import { img, srcSet } from '@/lib/img'
import { aed, pick, localePath as lp } from '@/lib/format'

export default function ExperienceCard({ e, locale, t, priority }) {
  const name = pick(e.name, locale)
  return (
    <Link href={lp(locale, `/experiences/${e.slug}`)} className="stub group flex flex-col overflow-hidden hover:-translate-y-0.5 transition-transform">
      <div className="relative aspect-[4/3] bg-mist overflow-hidden rounded-t-[12px]">
        {e.from?.off ? <span className="absolute start-3 top-3 z-10 rounded-md bg-sun px-2 py-1 text-[13px] font-extrabold">{t('card.save', { pct: e.from.off })}</span> : null}
        {e.image ? <img src={img(e.image, 640, 480)} srcSet={srcSet(e.image, [320, 480, 640, 800], 0.75)} sizes="(min-width:1024px) 280px, (min-width:640px) 45vw, 92vw"
          alt={e.image_alt || name} loading={priority ? 'eager' : 'lazy'} decoding="async" width="640" height="480" className="h-full w-full object-cover" /> : null}
      </div>
      <div className="p-4 pb-3 flex-1">
        <p className="text-[13px] text-ink-soft">{e.area || e.emirate}</p>
        <h3 className="mt-1 font-bold text-[17px] leading-snug">{name}</h3>
        <p className="mt-1.5 text-sm text-ink-soft leading-relaxed line-clamp-2">{pick(e.blurb, locale)}</p>
      </div>
      <div className="stub-tear mx-0" />
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        {e.from ? (
          <p className="leading-tight"><span className="text-[13px] text-ink-soft">{t('card.from')} </span>{e.from.list ? <s className="text-[13px] text-ink-soft tabular-nums">{aed(e.from.list)}</s> : null} <span className="font-extrabold text-lg">{aed(e.from.amount)}</span>
            <span className="block text-[12px] text-ink-soft">{e.from.perTrip ? t('card.per_trip') : t('card.per_person')}</span></p>
        ) : <p className="font-semibold text-sm">{t('card.on_request')}</p>}
        <span className="text-sm font-semibold text-teal-deep group-hover:underline">{t('card.view')}</span>
      </div>
    </Link>
  )
}
