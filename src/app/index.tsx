import { FeaturedCategories } from '@/components/pages/index/FeaturedCategories'
import { ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppHeader } from '@/components/layouts/AppHeader'
import { MainBanners } from '@/components/pages/index/MainBanners'

export default function HomePage() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}>
        <AppHeader />
        <MainBanners />
        <FeaturedCategories />
      </ScrollView>
    </SafeAreaView>
  )
}
