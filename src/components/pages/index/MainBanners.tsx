import { View } from 'react-native'
import { ActivityIndicator, Button, Text } from 'react-native-paper'
import { useBanners } from '@/hooks/useBanners'
import { MainBannerCarousel } from './MainBannerCarousel'

export function MainBanners() {
  const { items, failed, retry } = useBanners()
  if (items?.length) return <MainBannerCarousel items={items} />

  return (
    <View style={{ minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 12,
      backgroundColor: '#f7f8fa', borderRadius: 22 }}>
      {failed ? (
        <>
          <Text>Не удалось загрузить баннеры</Text>
          <Button mode="outlined" onPress={retry}>Повторить</Button>
        </>
      ) : items ? <Text>Сейчас нет акций</Text> : <ActivityIndicator />}
    </View>
  )
}
