// The publishable key is safe to ship: every table is protected by row level security.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://rczrpoldspuzytppicom.supabase.co'
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY || 'sb_publishable_mZg3h8Z2Vb4sysgQSmykwg_n-Jrq0XU'
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://yondo.global').replace(/\/$/, '')
export const LOCALES = ['en', 'ar', 'ru']
export const DEFAULT_LOCALE = 'en'
export const REVALIDATE = 60
