export const quoteLabels = (t) => ({ title: t('quote.title'), kind: t('quote.kind'), company: t('quote.company'), pax: t('quote.pax'), date: t('quote.date'), details: t('quote.details'), send: t('quote.send'), sent: t('quote.sent'), name: t('exp.name'), phone: t('exp.phone'), ref: t('exp.ref'), error: t('common.error'), select: t('exp.select') })
export const kindLabels = (t, keys = ['group', 'corporate', 'school', 'yacht', 'desert', 'transport', 'custom']) => Object.fromEntries(keys.map((k) => [k, t(`kind.${k}`)]))
const BOOKING_KEYS = ['choose', 'date', 'adults', 'children', 'people', 'units', 'total', 'name', 'phone', 'email', 'notes', 'pickup', 'coupon', 'apply', 'coupon_ok', 'coupon_bad', 'request', 'requesting', 'no_charge', 'sent_title', 'sent_text', 'ref', 'wa_confirm', 'track_link', 'addon', 'no_price_date']
export const bookingLabels = (t) => ({ ...Object.fromEntries(BOOKING_KEYS.map((k) => [k, t(`exp.${k}`)])), error: t('common.error'), select: t('exp.select') })

