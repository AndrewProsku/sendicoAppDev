import { View } from 'react-native'
import { Button } from 'react-native-paper'
import { openWebsite } from '@/utils/openWebsite'

export function AppHeaderTopBar() {
  return <View style={{flexDirection:'row', justifyContent:'space-between',backgroundColor:'#f6f7fa',marginHorizontal:-16,paddingHorizontal:12}}>
        <Button compact textColor="#424755" onPress={()=>openWebsite('/usage-guide/how-to-place-bids')}>Как покупать</Button>
        <Button compact textColor="#424755" onPress={()=>openWebsite('/calculator')}>Калькулятор доставки</Button>
      </View>
}
