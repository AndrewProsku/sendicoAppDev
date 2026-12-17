import { useLanguage } from '@/i18n/LanguageProvider'
import { deliverySummary } from '@/utils/delivery'
import { Card, Text } from 'react-native-paper'
import type { Delivery } from '@/models/calculator'

export function DeliveryCard({ item, insured }: { item: Delivery; insured: boolean }) {
  const { t } = useLanguage()
  const { title, cost, duration, insurance } = deliverySummary(item, t)
  const limits = [
    item.max_weight && t('pages/shipment/carrier.max_weight') + ' ' + item.max_weight + ' kg',
    item.max_length && t('pages/shipment/carrier.max_size') + ' ' + item.max_length + ' m',
    item.max_size && t('pages/shipment/carrier.max_sizes') + ' ' + item.max_size + ' m',
    item.total_size && t('pages/shipment/carrier.total_size') + ' ' + item.total_size + ' m',
    item.box_quantity && '📦 × ' + item.box_quantity,
  ].filter(Boolean).join(' · ')

  return (
    <Card mode="contained" style={{ backgroundColor: '#f6f7fa' }}>
      <Card.Content style={{ gap: 5 }}>
        <Text variant="titleMedium">{title}</Text>
        <Text variant="titleLarge">{cost}</Text>
        {!!item.delivery && <Text>{t('pages/shipment/carrier.delivery')} — {duration}</Text>}
        {insured && item.available && <Text>{t('pages/shipment/carrier.insurance')} — {insurance}</Text>}
        {!!limits && <Text variant="bodySmall">{limits}</Text>}
      </Card.Content>
    </Card>
  )
}
