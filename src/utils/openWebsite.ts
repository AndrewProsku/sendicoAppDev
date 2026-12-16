import { Alert, Linking } from 'react-native'
import { webUrl } from './webUrl'

export function openWebsite(path: string) {
  const url = webUrl(path)
  if (url) Linking.openURL(url).catch(() => Alert.alert('Не удалось открыть ссылку'))
}
