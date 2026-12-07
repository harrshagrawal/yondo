import Link from 'next/link'
import LocaleSwitch from './LocaleSwitch'
import { localePath as lp, waLink } from '@/lib/format'

export function WhatsAppIcon({ size = 18 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300.100-.200 0-.300 0-.500l-.800-1.800c-.200-.500-.400-.400-.600-.400h-.500c-.200 0-.500.100-.700.300-.900.900-1 2.100-.400 3.300a11 11 0 0 0 4.600 4.200c1.700.700 2.300.800 3.200.600.500-.100 1.500-.600 1.700-1.200.200-.600.200-1.100.100-1.200l-.400-.200Z"/></svg>)
}

const PATHS = {
  shield: 'M12 3l7 3v5.5c0 4.4-2.9 8.3-7 9.5-4.1-1.2-7-5.1-7-9.500V6l7-3zm-1.200 12.200l5-5-1.400-1.400-3.600 3.600-1.600-1.600-1.400 1.400 3 3z',
  tag: 'M3 12.600V4a1 1 0 0 1 1-1h8.600a1 1 0 0 1 .700.300l7.400 7.400a1 1 0 0 1 0 1.400l-8.600 8.600a1 1 0 0 1-1.400 0L3.300 13.300a1 1 0 0 1-.300-.700zM7.500 9a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z',
  chat: 'M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7.600L7 21v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm3 5v2h10V9H7zm0 3.500v2h6v-2H7z',
  ticket: 'M3 6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3.500a2.500 2.500 0 0 0 0 5V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3.500a2.500 2.500 0 0 0 0-5V6zm11 1.500v2h1.500v-2H14zm0 3.500v2h1.500v-2H14zm0 3.500v2h1.500v-2H14z',
  check: 'M9.500 16.200l-4-4-1.400 1.400 5.400 5.400 10.400-10.400-1.400-1.400z',
}
export function Icon({ name, size = 20, className }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}><path fillRule="evenodd" d={PATHS[name]} /></svg>
}
export function TrustStrip({ t, settings }) {
  const c = settings.contact
  return (
    <div className="bg-ink text-white text-[13px]">
      <ul className="wrap flex items-center justify-center gap-x-7 gap-y-1 py-2 sm:justify-between flex-wrap">
        <li className="flex items-center gap-1.5"><Icon name="shield" size={16} className="text-sun" />{t('strip.licensed')}{c.trade_licence ? <span className="text-white/70" dir="ltr"> {c.trade_licence}</span> : null}</li>
        <li className="hidden items-center gap-1.5 sm:flex"><Icon name="ticket" size={16} className="text-sun" />{t('trust.p1t')}</li>
        <li className="hidden items-center gap-1.5 md:flex"><Icon name="tag" size={16} className="text-sun" />{t('assure.1t')}</li>
        <li className="hidden items-center gap-1.5 lg:flex"><Icon name="chat" size={16} className="text-sun" />{t('assure.3t')}</li>
      </ul>
    </div>
  )
}

export function Header({ locale, t, settings }) {
  const nav = [
    [lp(locale, '/experiences'), t('nav.experiences')],
    [lp(locale, '/groups'), t('nav.groups')],
    [lp(locale, '/partners'), t('nav.partners')],
    [lp(locale, '/track'), t('nav.track')],
  ]
  return (
    <header className="border-b border-line bg-paper sticky top-0 z-40">
      <div className="wrap flex items-center justify-between gap-4 h-16">
        <Link href={lp(locale, '/')} className="flex items-center gap-2.5 shrink-0" aria-label={settings.brand.name}>
          <img src="/mascot/head.webp" alt="" width="36" height="36" className="h-9 w-9 object-contain" />
          <span className="font-extrabold text-[17px] leading-none tracking-tight">Yondo<span className="font-medium text-ink-soft"> Experiences</span></span>
        </Link>
        <nav className="hidden lg:flex items-center gap-6 text-[15px] font-medium" aria-label="Main">
          {nav.map(([href, label]) => <Link key={href} href={href} className="hover:text-teal-deep">{label}</Link>)}
        </nav>
        <div className="hidden lg:flex items-center gap-3">
          <LocaleSwitch locale={locale} />
          <a href={waLink(settings.contact.whatsapp)} className="btn btn-primary !py-2.5 !px-4 text-sm" rel="noopener"><WhatsAppIcon />{t('nav.whatsapp')}</a>
        </div>
        <details className="lg:hidden relative">
          <summary className="list-none btn btn-line !py-2 !px-3 text-sm cursor-pointer">{t('nav.menu')}</summary>
          <div className="absolute end-0 mt-2 w-64 rounded-xl border border-line bg-paper p-3 shadow-lg flex flex-col gap-1">
            {nav.map(([href, label]) => <Link key={href} href={href} className="px-3 py-2.5 rounded-lg hover:bg-mist font-medium">{label}</Link>)}
            <a href={waLink(settings.contact.whatsapp)} className="btn btn-primary mt-2 text-sm" rel="noopener"><WhatsAppIcon />{t('nav.whatsapp')}</a>
            <div className="mt-2 pt-2 border-t border-line"><LocaleSwitch locale={locale} /></div>
          </div>
        </details>
      </div>
    </header>
  )
}

export function Footer({ locale, t, settings, categories }) {
  const c = settings.contact
  return (
    <footer className="bg-ink text-white mt-24">
      <div className="wrap py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <img src="/mascot/head.webp" alt="" width="40" height="40" className="h-10 w-10 object-contain" />
            <span className="font-extrabold text-lg">{settings.brand.name}</span>
          </div>
          <p className="mt-4 text-white/75 text-sm leading-relaxed max-w-xs">{settings.brand.legal_name}<br />{c.address}{c.trade_licence ? <><br />Trade licence {c.trade_licence}</> : null}</p>
          <a href={waLink(c.whatsapp)} className="btn btn-sun mt-5 text-sm" rel="noopener"><WhatsAppIcon />{c.phone}</a>
        </div>
        <div>
          <h2 className="font-bold mb-3">{t('footer.explore')}</h2>
          <ul className="space-y-2 text-sm text-white/80">
            {categories.map((cat) => <li key={cat.slug}><Link className="hover:text-sun" href={lp(locale, `/explore/${cat.slug}`)}>{cat.name[locale] || cat.name.en}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="font-bold mb-3">{t('footer.help')}</h2>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-sun" href={lp(locale, '/how-booking-works')}>{t('nav.how')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/track')}>{t('nav.track')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/groups')}>{t('nav.groups')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/contact')}>{t('footer.contact')}</Link></li>
            <li><a className="hover:text-sun" href={`mailto:${c.email}`}>{c.email}</a></li>
          </ul>
        </div>
        <div>
          <h2 className="font-bold mb-3">{t('footer.company')}</h2>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-sun" href={lp(locale, '/about')}>{t('footer.about')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/partners')}>{t('nav.partners')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/guides')}>{t('footer.guides')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/legal/terms')}>Terms</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/legal/privacy')}>Privacy</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/legal/refunds')}>Refunds</Link></li>
            {c.instagram ? <li><a className="hover:text-sun" href={`https://instagram.com/${c.instagram}`} rel="noopener">Instagram</a></li> : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap py-6 text-xs text-white/60 leading-relaxed">
          <p className="max-w-3xl">{t('footer.disclaimer')}</p>
          <p className="mt-2">© {new Date().getFullYear()} {settings.brand.legal_name}. {t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  )
}

export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

export function Faq({ items }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f, i) => (
        <details key={i} className="group py-1">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 font-semibold text-[17px]">
            <span>{f.q}</span><span aria-hidden="true" className="mt-0.5 text-teal text-xl leading-none group-open:rotate-45 transition-transform">+</span>
          </summary>
          <p className="pb-5 text-ink-soft leading-relaxed max-w-[68ch]">{f.a}</p>
        </details>
      ))}
    </div>
  )
}

export function Crumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2">
            {it.href ? <Link href={it.href} className="hover:text-teal-deep underline-offset-2 hover:underline">{it.label}</Link> : <span aria-current="page" className="text-ink">{it.label}</span>}
            {i < items.length - 1 ? <span aria-hidden="true">/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  )
}
