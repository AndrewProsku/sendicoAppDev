import { View } from 'react-native'
import { AppLogo } from '../AppLogo'
import { AppSearchBar } from '../AppSearchBar'
import { SignInButton } from '../ui/buttons/SignInButton'
import { AppHeaderTopBar } from './AppHeaderTopBar'

export function AppHeader() {
  return (
    <View style={{ gap: 16 }}>
      <AppHeaderTopBar />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppLogo />
        <SignInButton />
      </View>
      <AppSearchBar />
    </View>
  )
}
