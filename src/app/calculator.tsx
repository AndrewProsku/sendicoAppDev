import { useLanguage } from '@/i18n/LanguageProvider'
import { useRef, useState } from 'react'
import { router } from 'expo-router'
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native'
import { Button, IconButton, Text, TextInput } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getExamples, searchCountries } from '@/api/calculator'
import { useCalculator } from '@/hooks/useCalculator'
import { Picker } from '@/components/pages/calculator/Picker'
import { DeliveryCard } from '@/components/pages/calculator/DeliveryCard'

export default function CalculatorPage() {
  const { locale, t } = useLanguage()
  const [picker, setPicker] = useState<'country' | 'example'>()
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const { fields, country, update, applyExample, submit, loading, error, results } = useCalculator()
  const close = () => setPicker(undefined)

  function input(key: keyof typeof fields, label: string) {
    const numeric = key !== 'city' && key !== 'zip'
    return (
      <TextInput style={styles.input} mode="outlined" accessibilityLabel={label} label={label} value={fields[key]}
        editable={!loading} keyboardType={numeric ? 'decimal-pad' : 'default'}
        onChangeText={value => update({ [key]: value })} />
    )
  }

  return (
    <SafeAreaView style={[styles.page, { direction: locale === 'ar' ? 'rtl' : 'ltr' }]}>
      <View style={styles.crumbs}>
        <IconButton icon={locale === 'ar' ? 'arrow-right' : 'arrow-left'} accessibilityLabel={t('pages/shops/main.backButton')}
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')} />
        <Button compact onPress={() => router.dismissTo('/')}>{t('pages/app.home')}</Button>
        <Text style={styles.crumb}> /  {t('pages/shipping/estimate.calculator')}</Text>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag">
        <Text variant="headlineSmall" style={styles.title}>{t('pages/shipping/estimate.calculator')}</Text>
        <Text style={styles.note}>{t('pages/shipping/estimate.description')}</Text>
        <Text variant="titleMedium">{t('pages/shipping/estimate.country')}</Text>
        <Button mode="outlined" icon="earth" disabled={loading} onPress={() => setPicker('country')}>
          {country?.name || t('pages/shipping/estimate.choose_country')}
        </Button>
        <View style={styles.row}>
          {input('zip', t('pages/welcome/calculate.zip') + ' *')}
          {input('city', t('pages/welcome/calculate.city'))}
        </View>
        <Text variant="titleMedium">{t('pages/purchases/index.parcel')}</Text>
        <Button mode="contained-tonal" icon="package-variant-closed" disabled={loading}
          onPress={() => setPicker('example')}>{t('pages/calculator.example_title')}</Button>
        <View style={styles.row}>
          {input('weight', t('pages/welcome/calculate.weight') + ' *')}
          {input('price', t('pages/welcome/calculate.insurance_price') + ' (¥)')}
        </View>
        <Text>{t('pages/shipping/estimate.sizes') + ' (cm) *'}</Text>
        <View style={styles.row}>
          {input('length', t('pages/calculator.example_length'))}
          {input('width', t('pages/calculator.example_width'))}
          {input('height', t('pages/calculator.example_height'))}
        </View>
        <Button mode="contained" loading={loading} disabled={loading} contentStyle={{ minHeight: 48 }}
          onPress={() => { Keyboard.dismiss(); void submit() }}>{t('pages/welcome/calculate.estimate')}</Button>
        {!!error && <Text accessibilityRole="alert" style={styles.error}
          onLayout={() => scroll.current?.scrollToEnd()}>{error}</Text>}
        {results && (
          <View style={styles.results} onLayout={e => scroll.current?.scrollTo({ y: e.nativeEvent.layout.y - 16 })}>
            <Text variant="titleLarge">{results.length ? t('pages/partials/_footer.shipping') : t('pages/purchases/index.nothing_found')}</Text>
            {results.map(item => <DeliveryCard key={item.id} item={item} insured={Number(fields.price.replace(',', '.')) > 0} />)}
          </View>
        )}
      </ScrollView>
      {picker === 'country' && <Picker title={t('pages/shipping/estimate.country')} searchable load={searchCountries}
        label={item => item.name} details={item => item.code} onSelect={item => update({}, item)} close={close} />}
      {picker === 'example' && <Picker title={t('pages/calculator.example_title')} load={getExamples}
        label={item => item.name[locale] || item.name.en || Object.values(item.name)[0]}
        details={item => item.weight + ' kg  ·  ' + [item.length, item.width, item.height].join(' × ') + ' cm'}
        onSelect={applyExample} close={close} />}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: 'white' },
  crumbs: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f6f7fa', paddingRight: 12 },
  crumb: { flex: 1, color: '#424755' },
  content: { padding: 16, paddingBottom: 36, gap: 14, maxWidth: 640, width: '100%', alignSelf: 'center' },
  title: { fontWeight: '700' },
  note: { color: '#51586a', lineHeight: 21 },
  input: { flex: 1, backgroundColor: 'white', minWidth: 0, fontSize: 14 },
  row: { flexDirection: 'row', gap: 8 },
  results: { gap: 12 },
  error: { color: '#b51529' },
})
