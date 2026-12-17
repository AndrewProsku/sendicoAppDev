import { router } from 'expo-router'
import { Pressable, StyleSheet, View } from 'react-native'
import { Text } from 'react-native-paper'
import { useLanguage } from '@/i18n/LanguageProvider'
import { useOpenWebsite } from '@/utils/openWebsite'

export function AppHeaderTopBar() {
  const { t } = useLanguage()
  const openWebsite = useOpenWebsite()
  return (
    <View style={styles.bar}>
      <Pressable style={styles.link} accessibilityRole="link" onPress={() => openWebsite('/usage-guide/how-to-place-bids')}>
        <Text variant="labelLarge" style={styles.label}>{t('pages/layouts/app.usage')}</Text>
      </Pressable>
      <Pressable style={styles.link} accessibilityRole="button" onPress={() => router.navigate('/calculator')}>
        <Text variant="labelLarge" style={styles.label}>{t('pages/partials/_footer.shipping_calc')}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#f6f7fa', marginHorizontal: -16, paddingHorizontal: 16, gap: 12 },
  link: { flexShrink: 1, minHeight: 44, justifyContent: 'center', paddingVertical: 6 },
  label: { color: '#424755' },
})
