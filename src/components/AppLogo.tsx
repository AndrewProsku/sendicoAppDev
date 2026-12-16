import { Image } from 'react-native'

export function AppLogo() {
  return <Image source={require('@/assets/logo.png')} accessibilityLabel="Sendico" resizeMode="contain" style={{width:160,height:36}}/>
}
