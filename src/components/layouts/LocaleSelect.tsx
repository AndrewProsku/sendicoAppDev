import { useState } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { ActivityIndicator, Icon, IconButton, Text } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLanguage } from '@/i18n/LanguageProvider'
import { codes, locales, type Locale } from '@/i18n/locales'
import { theme } from '@/theme'

export function LocaleSelect() {
  const { locale, t, select } = useLanguage()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState<Locale>()
  const [failed, setFailed] = useState(false)
  const title = t('pages/profile.language')

  async function choose(code: Locale) {
    setPending(code)
    setFailed(false)
    if (await select(code)) {
      setOpen(false)
    } else {
      setFailed(true)
    }
    setPending(undefined)
  }

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={title + ', ' + locales[locale].name}
        style={styles.trigger} onPress={() => { setFailed(false); setOpen(true) }}>
        <Text style={styles.flag}>{locales[locale].flag}</Text>
        <Icon source="chevron-down" size={16} />
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={styles.sheet}>
          <View style={styles.row}>
            <Text variant="titleLarge" style={styles.label}>{title}</Text>
            <IconButton icon="close" accessibilityLabel={t('pages/items.close')} onPress={() => setOpen(false)} />
          </View>
          {failed && <Text accessibilityRole="alert" style={styles.error}>{t('pages/cart.error_try_again')}</Text>}
          <ScrollView>
            {codes.map(code => (
              <Pressable key={code} accessibilityRole="radio" accessibilityState={{ checked: locale === code }}
                disabled={!!pending} onPress={() => choose(code)}
                style={[styles.row, locale === code && styles.active]}>
                <Text style={styles.flag}>{locales[code].flag}</Text>
                <Text variant="bodyLarge" style={styles.label}>{locales[code].name}</Text>
                {pending === code ? <ActivityIndicator size="small" /> : locale === code &&
                  <Icon source="check" color={theme.colors.primary} size={22} />}
              </Pressable>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  trigger: { flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: 4 },
  flag: { fontSize: 24, lineHeight: 32 },
  sheet: { flex: 1, backgroundColor: 'white', paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52, gap: 14, paddingHorizontal: 12, borderRadius: 12 },
  label: { flex: 1 },
  active: { backgroundColor: '#fff0f2' },
  error: { color: theme.colors.primary, padding: 12 },
})
