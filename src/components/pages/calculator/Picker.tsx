import { useLanguage } from '@/i18n/LanguageProvider'
import { useEffect, useState } from 'react'
import { FlatList, Modal, View } from 'react-native'
import { ActivityIndicator, Button, IconButton, List, Text, TextInput } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'

type Props<T> = {
  title: string
  load: (search: string) => Promise<T[]>
  searchable?: boolean
  label: (item: T) => string
  details: (item: T) => string
  onSelect: (item: T) => void
  close: () => void
}

export function Picker<T extends { id: number }>({
  title, load, searchable, label, details, onSelect, close,
}: Props<T>) {
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const [items, setItems] = useState<T[]>()
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      load(search.trim()).then(rows => {
        if (active) {
          setItems(rows)
        }
      }).catch(() => {
        if (active) {
          setFailed(true)
        }
      })
    }, search ? 300 : 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [search, load, retry])

  return (
    <Modal animationType="slide" onRequestClose={close}>
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text variant="titleLarge" style={{ flex: 1 }}>{title}</Text>
          <IconButton icon="close" accessibilityLabel={t('pages/items.close')} onPress={close} />
        </View>
        {searchable && <TextInput mode="outlined" label={t('pages/welcome.search')} value={search}
          autoCorrect={false} onChangeText={value => {
            setItems(undefined)
            setFailed(false)
            setSearch(value)
          }} />}
        {failed ? <Button onPress={() => { setFailed(false); setRetry(n => n + 1) }}>{t('pages/cart.error_try_again')}</Button>
          : !items ? <ActivityIndicator /> : (
            <FlatList data={items} keyboardShouldPersistTaps="handled" keyExtractor={item => String(item.id)}
              ListEmptyComponent={<Text>{t('pages/purchases/index.nothing_found')}</Text>}
              renderItem={({ item }) => (
                <List.Item title={label(item)} description={details(item)} accessibilityRole="button"
                  onPress={() => { onSelect(item); close() }} />
              )} />
          )}
      </SafeAreaView>
    </Modal>
  )
}
