import { Button } from 'react-native-paper'
import { openWebsite } from '@/utils/openWebsite'

export function SignInButton() {
  return <Button mode="contained" onPress={()=>openWebsite('/personal/login')}>Войти</Button>
}
