import { useLanguage } from '@/i18n/LanguageProvider'
import { Button } from 'react-native-paper'
import { useOpenWebsite } from '@/utils/openWebsite'

export function SignInButton() {
  const { t } = useLanguage()
  const openWebsite = useOpenWebsite()
  return <Button mode="contained" onPress={()=>openWebsite('/personal/login')}>{t('pages/layouts/app.login')}</Button>
}
