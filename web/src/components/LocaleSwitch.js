'use client'
import { usePathname } from 'next/navigation'
const NAMES = { en: 'English', ar: 'العربية', ru: 'Русский' }
export default function LocaleSwitch({ locale }) {
  const path = usePathname() || '/'
  const bare = path.replace(/^\/(ar|ru)(?=\/|$)/, '') || '/'
  return (
    <div className="flex items-center gap-1 text-sm" aria-label="Language">
      {Object.keys(NAMES).map((l) => (
        <a key={l} href={l === 'en' ? bare : `/${l}${bare === '/' ? '' : bare}`} hrefLang={l} lang={l}
          aria-current={l === locale ? 'true' : undefined}
          className={`px-2 py-1 rounded-md ${l === locale ? 'bg-ink text-white' : 'text-ink-soft hover:bg-mist'}`}>{NAMES[l]}</a>
      ))}
    </div>
  )
}
