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
  for (let i=0;i<2;i++) await request('banners', {params:{banners_location:'main'}})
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
