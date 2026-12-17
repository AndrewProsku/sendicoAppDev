import { useLanguage } from '@/i18n/LanguageProvider'
import { View } from 'react-native'
import { ActivityIndicator, Button, Text } from 'react-native-paper'
import { useBanners } from '@/hooks/useBanners'
import { MainBannerCarousel } from './MainBannerCarousel'

export function MainBanners() {
  const { t } = useLanguage()
  const { items, failed, retry } = useBanners()
  if (items?.length) {
    return <MainBannerCarousel items={items} />
  }

  return (
    <View style={{ minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 12,
      backgroundColor: '#f7f8fa', borderRadius: 22 }}>
      {failed ? (
        <>
          <Text>{t('pages/cart.error_try_again')}</Text>
          <Button mode="outlined" onPress={retry}>{t('pages/admin/general.refresh')}</Button>
        </>
      ) : items ? <Text>{t('pages/purchases/index.nothing_found')}</Text> : <ActivityIndicator />}
    </View>
  )
}
