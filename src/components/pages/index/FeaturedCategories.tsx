import { useLanguage } from '@/i18n/LanguageProvider'
import { useState } from 'react'
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native'
import { ActivityIndicator, Button, Icon, Text } from 'react-native-paper'
import { usePopularCategories } from '@/hooks/usePopularCategories'
import type { Category } from '@/models/category'
import { useOpenWebsite } from '@/utils/openWebsite'
import { imageUrl } from '@/utils/imageUrl'
import { webUrl } from '@/utils/webUrl'
import { theme } from '@/theme'

function categoryIcon(label: string) {
  const name = label.toLowerCase()
  if (/женщ|women|レディース/.test(name)) {
    return 'hanger'
  }
  if (/муж|men|メンズ/.test(name)) {
    return 'tshirt-crew-outline'
  }
  if (/дет|baby|ベビー/.test(name)) {
    return 'baby-carriage'
  }
  if (/радиоуправ|remote/.test(name)) {
    return 'car-wireless'
  }
  if (/фигур|figure/.test(name)) {
    return 'robot-outline'
  }
  if (/коллек|collect/.test(name)) {
    return 'cards-outline'
  }
  if (/интерьер|interior|インテリア/.test(name)) {
    return 'sofa-outline'
  }
  if (/спорт|sport/.test(name)) {
    return 'basketball'
  }
  if (/книг|book|本/.test(name)) {
    return 'bookshelf'
  }
  if (/авто|car|自動車/.test(name)) {
    return 'car-outline'
  }
  if (/техник|электрон|camera|家電/.test(name)) {
    return 'camera-outline'
  }
  return 'puzzle-outline'
}

function CategoryTile({ item, width }: { item: Category, width: number }) {
  const openWebsite = useOpenWebsite()
  const [broken, setBroken] = useState(false)
  const { locale } = useLanguage()
  const label = item.popular_name?.[locale]?.trim() || item.title[locale]?.trim() ||
    item.popular_name?.en || item.title.en || item.slug
  const uri = item.image?.link && webUrl(imageUrl(item.image.link))
  const path = '/shop/catalog/' + item.breadcrumbs.map(encodeURIComponent).join('/')
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={label} onPress={() => openWebsite(path)}
      style={({ pressed }) => [styles.tile, { width, opacity: pressed ? 0.6 : 1 }]}>
      <View style={styles.circle}>
        {uri && !broken
          ? <Image source={{ uri }} style={styles.photo} onError={() => setBroken(true)} />
          : <Icon source={categoryIcon(item.title.en || label)} size={34} color={theme.colors.primary} />}
      </View>
      <Text variant="labelLarge" style={styles.label}>{label}</Text>
    </Pressable>
  )
}

export function FeaturedCategories() {
  const { t } = useLanguage()
  const { items, failed, retry } = usePopularCategories()
  const { width } = useWindowDimensions()
  const columns = width >= 1024 ? 6 : width >= 768 ? 4 : 3
  if (items?.length === 0) {
    return null
  }
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" variant="titleLarge" style={styles.title}>{t('pages/welcome.popular_categories')}</Text>
      {failed ? <View>
        <Text style={styles.label}>{t('pages/cart.error_try_again')}</Text>
        <Button onPress={retry}>{t('pages/admin/general.refresh')}</Button>
      </View> : items ? (
        <View style={styles.grid}>
          {items.map(item => <CategoryTile key={item.slug} item={item} width={Math.floor((width - 32) / columns)} />)}
        </View>
      ) : <ActivityIndicator />}
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 20, paddingTop: 6, paddingBottom: 24 },
  title: { fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 20 },
  tile: { alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  circle: { width: '92%', maxWidth: 104, aspectRatio: 1, borderRadius: 60,
    backgroundColor: '#fff1f2', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  photo: { width: '100%', height: '100%' },
  label: { textAlign: 'center' },
})
