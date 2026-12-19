import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from './server.mjs'
import { once } from 'node:events'

test('session isolation, revisions, origin checks and logout', async (t) => {
  const server = createApp(':memory:').listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port + '/api/'
  const origin =
    process.env.ORIGIN || 'http://127.0.0.1:' + (process.env.PORT || 8247)
  const call = (path, cookie = '', data, source = origin) =>
    fetch(url + path, {
      method: data ? (path === 'deck' ? 'PUT' : 'POST') : 'GET',
      headers: { origin: source, cookie, 'content-type': 'application/json' },
      body: JSON.stringify(data),
    })
  const credentials = { name: 'tester', password: 'only-a-test-password' }
  assert.equal((await call('session')).status, 401)
  assert.equal(
    (await call('register', '', credentials, 'https://example.org')).status,
    403,
  )
  const result = await call('register', '', credentials)
  const cookie = result.headers.get('set-cookie')
  assert.match(cookie, /HttpOnly/)
  assert.match(cookie, /SameSite=Strict/)
  const a = cookie.split(';')[0]
  const data = await result.json()
  assert.equal(data.deck.length, 8)
  assert.equal((await call('register', '', credentials)).status, 409)
  const modified = { ...data, deck: data.deck.slice(1) }
  assert.equal((await call('deck', a, modified)).status, 200)
  assert.equal((await call('deck', a, data)).status, 409)
  const second = await call('register', '', { ...credentials, name: 'other' })
  const b = second.headers.get('set-cookie').split(';')[0]
  assert.equal((await call('deck', b, modified)).status, 401)
  assert.equal((await (await call('session', b)).json()).deck.length, 8)
  assert.equal((await call('logout', a, {})).status, 200)
  assert.equal((await call('session', a)).status, 401)
  assert.equal(
    (await call('login', '', { ...credentials, password: 'wrong-password' }))
      .status,
    401,
  )
  const login = await call('login', '', credentials)
  assert.equal((await login.json()).deck.length, 7)
})
