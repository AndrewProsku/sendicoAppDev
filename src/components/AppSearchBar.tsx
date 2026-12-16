import { useState } from 'react'
import { Searchbar } from 'react-native-paper'
import { openWebsite } from '@/utils/openWebsite'

export function AppSearchBar() {
  const [query, setQuery] = useState('')

  function search() {
    if(query.trim()) openWebsite('/shop/catalog?search=' + encodeURIComponent(query.trim()))
  }

  return <Searchbar value={query} onChangeText={setQuery} placeholder="Поиск товаров" onSubmitEditing={search}
        onIconPress={search} returnKeyType="search" style={{backgroundColor:'#f4f5f8',borderRadius:16}}/>
}
