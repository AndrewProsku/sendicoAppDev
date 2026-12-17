import { Alert, Linking } from 'react-native'
import { useLanguage } from '@/i18n/LanguageProvider'
import { localePath } from '@/i18n/locales'
import { webUrl } from './webUrl'

export function useOpenWebsite() {
  const { locale, t } = useLanguage()
  return (path: string) => {
    if (!path) {
      return
    }
    const url = webUrl(localePath(path, locale))
    if (url) {
      Linking.openURL(url).catch(() => Alert.alert(t('pages/cart.error_try_again')))
    }
  }
}
