import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { request } from './src/services/http.ts'
import { getBanners } from './src/api/banners.ts'
import { webUrl } from './src/utils/webUrl.ts'

process.env.EXPO_PUBLIC_API_URL = 'https://example.org/api/'
process.env.EXPO_PUBLIC_SITE_URL = 'https://example.org'
delete process.env.EXPO_PUBLIC_SENDICO_SECURE_KEY
test('no request before setup', async () => {
  global.fetch = () => assert.fail()
  await assert.rejects(request('private'), /Missing/)
})
test('public banners accept a bare domain without a key', async () => {
  process.env.EXPO_PUBLIC_API_URL = 'https://example.org'
  global.fetch = async (url, {headers}) => {
    assert.equal(url, 'https://example.org/api/banners?banners_location=main')
    assert.equal(headers['x-secure-key'], undefined)
    assert.equal(headers['x-sendico-signature'], undefined)
    return Response.json({data:[{id:1,mobile_banner:'/banner.jpg'},{id:2}]})
  }
  assert.deepEqual((await getBanners()).map(row=>row.id),[1])
  process.env.EXPO_PUBLIC_API_URL = 'https://example.org/api/'
})
test('signed client', async () => {
  process.env.EXPO_PUBLIC_SENDICO_SECURE_KEY = 'test'
  const seen = new Set()
  global.fetch = async (url,{headers:h,method}) => {
    assert.equal(method,'GET')
    assert.equal(url,'https://example.org/api/banners?banners_location=main')
    const nonce=h['x-sendico-nonce']
    seen.add(nonce)
    assert.equal(h['x-secure-key'],'test')
    const message=JSON.stringify({url:'/api/banners',body:{banners_location:'main'},nonce,timestamp:Number(h['x-sendico-timestamp'])})
    assert.equal(h['x-sendico-signature'],createHmac('sha256','test').update(message).digest('hex'))
    return Response.json({data:[{id:1,mobile_banner:'/banner.jpg'},{id:2}]})
  }
  for (let i=0;i<2;i++) {
    await request('banners', {params:{banners_location:'main'}})
  }
  assert.equal(seen.size,2)
  assert.equal(webUrl('javascript:void(0)'),undefined)
})
test('access denied',async()=>{
  process.env.EXPO_PUBLIC_SENDICO_SECURE_KEY = 'test'
  global.fetch = async () => new Response(null,{status:403})
  await assert.rejects(getBanners(),/403/)
})

test('shared client handles JSON and rejects external URLs', async () => {
  process.env.EXPO_PUBLIC_SENDICO_SECURE_KEY = 'test'
  let calls = 0
  global.fetch = async (url, options) => {
    calls++
    assert.equal(url, 'https://example.org/api/test/item')
    assert.equal(options.method, 'POST')
    assert.deepEqual(JSON.parse(options.body), {count: 3})
    return Response.json({data: {ok: true}})
  }
  await assert.rejects(request('https://other.example'), /relative/)
  assert.deepEqual(await request('test/item', {method:'POST', params:{count:3}}), {ok:true})
  assert.equal(calls, 1)
})

test('popular categories keep nested paths and missing images', async () => {
  const {getPopularCategories} = await import('./src/api/categories.ts')
  const item = {slug:'cars', breadcrumbs:['toys','cars'], title:{en:'Cars'}, image:null}
  global.fetch = async (url, {headers}) => {
    assert.equal(url, 'https://example.org/api/sendico-categories/popular')
    assert.equal(headers['x-secure-key'], undefined)
    return Response.json({data:[item, null, {}]})
  }
  assert.deepEqual(await getPopularCategories(), [item])
})

test('calculator loads examples and searches countries without the secure key', async () => {
  const { getExamples, searchCountries } = await import('./src/api/calculator.ts')
  const urls = []
  global.fetch = async (url, { headers }) => {
    assert.equal(headers['x-secure-key'], undefined)
    urls.push(url)
    return Response.json({ data: [] })
  }
  await getExamples()
  await searchCountries('United States')
  assert.deepEqual(urls, ['https://example.org/api/calculator/examples', 'https://example.org/api/countries?search=United+States'])
})

test('calculator posts parcel data and formats rates, insurance and unavailable services', async () => {
  const { calculate } = await import('./src/api/calculator.ts')
  const { deliverySummary } = await import('./src/utils/delivery.ts')
  const parcel = { country_id: 220, zip: '01001', city: '', length: 33, width: 45, height: 16, weight: 3.6, price: 5000 }
  global.fetch = async (url, options) => {
    assert.equal(url, 'https://example.org/api/calculate')
    assert.equal(options.method, 'POST')
    assert.equal(options.headers['x-secure-key'], undefined)
    assert.deepEqual(JSON.parse(options.body), parcel)
    return Response.json({ data: [{ title: 'EMS', available: true, price: 4200, delivery: '5-7',
      insurance_available: true, insurance_cost: 200 }] })
  }
  const [rate] = await calculate(parcel)
  const t = key => ({ 'pages/shipment/carrier.days': 'дн.', 'pages/shipment/carrier.unavailable': 'Недоступно' })[key]
  assert.deepEqual(deliverySummary(rate, t), { title: 'EMS', cost: '4200 ¥', duration: '5-7 дн.', insurance: '200 ¥' })
  assert.equal(deliverySummary({ ...rate, available: false }, t).cost, 'Недоступно')
  global.fetch = async () => new Response(null, { status: 500 })
  await assert.rejects(calculate(parcel), /HTTP 500/)
})

test('language packs support Nuxt wrapped and plain responses without credentials', async () => {
  const { getTranslations } = await import('./src/api/translations.ts')
  const pack = { 'pages/app.home': 'ホーム' }
  for (const body of [{data: pack}, pack]) {
    global.fetch = async (url, { headers }) => {
      assert.equal(url, 'https://example.org/api/translations/ja?mode=front')
      assert.equal(headers['SENDICO-LANGUAGE'], 'ja')
      assert.equal(headers['x-secure-key'], undefined)
      return Response.json(body)
    }
    assert.deepEqual(await getTranslations('ja'), pack)
  }
  global.fetch = async () => Response.json({ data: {} })
  await assert.rejects(getTranslations('ru'), /Invalid language pack/)
})

test('the active locale is sent with content requests', async () => {
  const { setApiLanguage } = await import('./src/services/http.ts')
  try {
    for (const locale of ['ru', 'ja', 'fil']) {
      setApiLanguage(locale)
      global.fetch = async (url, {headers}) => {
        assert.equal(headers['SENDICO-LANGUAGE'], locale)
        return Response.json({data: []})
      }
      await getBanners()
    }
  } finally {
    setApiLanguage('en')
  }
})

test('Nuxt locale links keep search terms and skip external destinations', async () => {
  const { codes, localePath } = await import('./src/i18n/locales.ts')
  assert.equal(codes.length, 20)
  assert.equal(localePath('/shop/catalog?search=abc', 'ru'), '/ru/shop/catalog?search=abc')
  assert.equal(localePath('/ru/personal/login', 'en'), '/personal/login')
  assert.equal(localePath('/ru/personal/login', 'ja'), '/ja/personal/login')
  assert.equal(localePath('https://example.com/path', 'fr'), 'https://example.com/path')
})
