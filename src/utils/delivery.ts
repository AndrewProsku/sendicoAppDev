import type { Translate } from '../i18n/LanguageProvider'
import type { Delivery } from '../models/calculator.ts'

export function deliverySummary(item: Delivery, t: Translate) {
  return {
    title: item.show_service && item.service || item.title,
    cost: item.available ? item.price + ' ¥' : t('pages/shipment/carrier.unavailable'),
    duration: /^[\d –-]+$/.test(item.delivery) ? item.delivery + ' ' + t('pages/shipment/carrier.days') : item.delivery,
    insurance: !item.insurance_available ? t('pages/shipment/carrier.unavailable')
      : item.insurance_free || !item.insurance_cost ? t('pages/shipment/insurance.free') : item.insurance_cost + ' ¥',
  }
}
