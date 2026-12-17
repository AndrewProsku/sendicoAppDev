import { useLanguage } from '@/i18n/LanguageProvider'
import { useState } from 'react'
import { Searchbar } from 'react-native-paper'
import { useOpenWebsite } from '@/utils/openWebsite'

export function AppSearchBar() {
  const { t } = useLanguage()
  const openWebsite = useOpenWebsite()
  const [query, setQuery] = useState('')

  function search() {
    if (query.trim()) {
      openWebsite('/shop/catalog?search=' + encodeURIComponent(query.trim()))
    }
  }

  return <Searchbar value={query} onChangeText={setQuery} placeholder={t('pages/welcome/hero.searchPlaceholder')} onSubmitEditing={search}
        onIconPress={search} returnKeyType="search" style={{backgroundColor:'#f4f5f8',borderRadius:16}}/>
}
