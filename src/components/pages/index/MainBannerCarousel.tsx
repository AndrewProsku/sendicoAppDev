import { useLanguage } from '@/i18n/LanguageProvider'
import { useEffect, useRef, useState } from 'react'
import { Image, Pressable, ScrollView, View, useWindowDimensions } from 'react-native'
import type { Banner } from '@/models/banner'
import { webUrl } from '@/utils/webUrl'
import { theme } from '@/theme'
import { useOpenWebsite } from '@/utils/openWebsite'

export function MainBannerCarousel({items}: {items: Banner[]}) {
  const { locale } = useLanguage()
  const openWebsite = useOpenWebsite()
  const width = Math.min(useWindowDimensions().width - 32, 760)
  const slider = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const [page, setPage] = useState(0)
  useEffect(() => {
    if (items.length < 2) {
      return
    }
    const timer = setTimeout(() => {
      const next = (page + 1) % items.length
      slider.current?.scrollTo({ x: next * width, animated: true })
      setPage(next)
    }, 5000)
    return () => clearTimeout(timer)
  }, [items.length, page, width])
  return <View style={{width, alignSelf:'center'}}>
    <ScrollView horizontal pagingEnabled ref={slider} showsHorizontalScrollIndicator={false}
      onMomentumScrollEnd={e => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}>
      {items.map(item => <Pressable key={item.id} onPress={() => openWebsite(item.redirect_path)}
        accessibilityRole="link" accessibilityLabel={item.alt_text?.[locale] || item.alt_text?.en || 'Sendico'}>
        <Image source={{uri: webUrl(width > 600 ? item.desktop_banner : item.mobile_banner) || webUrl(item.desktop_banner) || webUrl(item.mobile_banner)}}
          resizeMode="contain" style={{width, height: Math.min(width * .52, 260), borderRadius: 22}} />
      </Pressable>)}
    </ScrollView>
    <View style={{flexDirection:'row', justifyContent:'center', gap:6, marginTop:12}}>
      {items.map((item,i) => <View key={item.id} style={{height:6,width:i===page?20:6,borderRadius:4,backgroundColor:i===page?theme.colors.primary:'#ddd'}} />)}
    </View>
  </View>
}
