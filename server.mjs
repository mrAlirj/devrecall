import { generate, explain } from './generator.mjs'
import express from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync } from 'node:fs'
import { starter, parseDeck } from './deck.mjs'

const port = Number(process.env.PORT || 8247)
const origin = process.env.ORIGIN || 'http://127.0.0.1:' + port
const secure = origin.startsWith('https://')
const cookie = secure ? '__Host-devrecall' : 'devrecall'
const options = { path: '/', httpOnly: true, secure, sameSite: 'strict' }
const lifetime = 7 * 86400000
const hash = (password, salt) =>
  promisify(scrypt)(password, salt, 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 160 * 1024 * 1024,
  })
const digest = (value) => createHash('sha256').update(value).digest('hex')

export function createApp(filename) {
  const db = new DatabaseSync(filename)
  db.exec(`CREATE TABLE IF NOT EXISTS users(
    name TEXT PRIMARY KEY, salt TEXT, hash BLOB, deck TEXT, revision INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, name TEXT, expires INTEGER);`)
  const app = express()
  app.use(
    helmet({
      strictTransportSecurity: secure,
      contentSecurityPolicy: {
        directives: { 'upgrade-insecure-requests': secure ? [] : null },
      },
    }),
  )
  app.use(
    '/api',
    (req, res, next) => {
      res.set('Cache-Control', 'no-store')
      if (
        req.method !== 'GET' &&
        (req.headers.origin !== origin || !req.is('application/json'))
      )
        return res.sendStatus(403)
      const raw = req.headers.cookie
        ?.split(/;\s*/)
        .find((part) => part.startsWith(cookie + '='))
        ?.slice(cookie.length + 1)
      req.token = digest(raw || '')
      req.account = db
        .prepare('SELECT name FROM sessions WHERE token=? AND expires>?')
        .get(req.token, Date.now())?.name
      next()
    },
    express.json({ limit: '2mb' }),
  )

  function sendDeck(req, res) {
    if (!req.account) return res.sendStatus(401)
    const user = db
      .prepare('SELECT name,deck,revision FROM users WHERE name=?')
      .get(req.account)
    res.json({ ...user, deck: JSON.parse(user.deck) })
  }
  app.get('/api/session', sendDeck)
  app.post(
    ['/api/register', '/api/login'],
    rateLimit({ windowMs: 600000, limit: 20 }),
    async (req, res) => {
      const { name, password } = req.body
      if (
        typeof name !== 'string' ||
        !/^[\p{L}\p{N}_-]{3,32}$/u.test(name) ||
        typeof password !== 'string' ||
        password.length < 12 ||
        password.length > 128
      )
        return res.sendStatus(400)
      const username = name.toLowerCase()
      const user = db
        .prepare('SELECT salt,hash FROM users WHERE name=?')
        .get(username)
      const salt = user?.salt || randomBytes(16).toString('hex')
      const derived = await hash(password, salt)
      if (req.path === '/api/register') {
        if (
          !db
            .prepare(
              'INSERT OR IGNORE INTO users(name,salt,hash,deck) VALUES(?,?,?,?)',
            )
            .run(username, salt, derived, JSON.stringify(starter())).changes
        )
          return res.sendStatus(409)
      } else if (!user || !timingSafeEqual(user.hash, derived))
        return res.sendStatus(401)
      const token = randomBytes(32).toString('hex')
      db.prepare('DELETE FROM sessions WHERE token=? OR expires<=?').run(
        req.token,
        Date.now(),
      )
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(
        digest(token),
        username,
        Date.now() + lifetime,
      )
      res.cookie(cookie, token, { ...options, maxAge: lifetime })
      req.account = username
      sendDeck(req, res)
    },
  )
  app.post('/api/logout', (req, res) => {
    db.prepare('DELETE FROM sessions WHERE token=?').run(req.token)
    res.clearCookie(cookie, options).json({})
  })
  app.get('/api/generation', (req, res) =>
    res.json({ enabled: Boolean(req.account && process.env.OLLAMA_MODEL) }),
  )
  app.post(
    ['/api/generate', '/api/explain'],
    rateLimit({ windowMs: 60000, limit: 5 }),
    async (req, res) => {
      if (!req.account) return res.sendStatus(401)
      const model = process.env.OLLAMA_MODEL
      if (!model) return res.sendStatus(503)
      const { source, language } = req.body
      if (
        typeof source !== 'string' ||
        !source.trim() ||
        source.length > 12000 ||
        !['en', 'fa'].includes(language)
      )
        return res.sendStatus(400)
      try {
        const handler = req.path === '/api/explain' ? explain : generate
        res.json(await handler(source, language, model))
      } catch {
        res.sendStatus(502)
      }
    },
  )
  app.put('/api/deck', (req, res) => {
    if (!req.account || req.body.name !== req.account)
      return res.sendStatus(401)
    const { deck, revision } = req.body
    try {
      parseDeck(JSON.stringify(deck))
    } catch {
      return res.sendStatus(400)
    }
    if (
      !Number.isSafeInteger(revision) ||
      !db
        .prepare(
          'UPDATE users SET deck=?,revision=revision+1 WHERE name=? AND revision=?',
        )
        .run(JSON.stringify(deck), req.account, revision).changes
    )
      return res.sendStatus(409)
    res.json({ revision: revision + 1 })
  })
  app.use(express.static('dist', { index: 'index.html' }))
  app.use((err, req, res, next) => res.sendStatus(err.status || 500))
  return app
}
if (import.meta.main) {
  process.umask(0o077)
  mkdirSync('data', { recursive: true })
  createApp('data/devrecall.sqlite').listen(port, '127.0.0.1', () =>
    console.log(origin),
  )
}
