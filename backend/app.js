import express from 'express'
import { origins } from './config.js'
import { check, HttpError } from './validation.js'
import { authenticate, logout, profile, session } from './services/auth.js'
import * as catalog from './services/catalog.js'
import { cart, edit } from './services/cart.js'
import * as orders from './services/orders.js'
import { popular, statistics } from './services/statistics.js'

function throttle() {
  const buckets = new Map()
  return (req, res, next) => {
    const now = Date.now()
    for (const [ip, bucket] of buckets) if (bucket.until <= now) buckets.delete(ip)
    const entry = buckets.get(req.ip) || { count: 0, until: now + 600000 }
    buckets.set(req.ip, entry)
    if (++entry.count > 15) {
      res.set('Retry-After', String(Math.ceil((entry.until - now) / 1000)))
      throw new HttpError(429, 'LIMIT', 'Too many attempts. Please try again later.')
    }
    res.on('finish', () => { if (res.statusCode < 400) entry.count-- })
    next()
  }
}

export function createApp(db) {
  const app = express()
  app.disable('x-powered-by')
  app.use((req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
    if (!['GET','HEAD'].includes(req.method)) {
      check(req.get('X-RestoPlus') === '1' && (!req.get('Origin') || origins.includes(req.get('Origin'))),
        403, 'CSRF', 'Request origin or header rejected.')
    }
    next()
  })
  app.get('/api/health', (req, res) => {
    try {
      db.get('SELECT id FROM users LIMIT 1')
      check(db.get('PRAGMA quick_check(1)').quick_check === 'ok', 503)
      res.json({ status: 'ok', database: 'ok' })
    } catch {
      res.status(503).json({ status: 'unavailable', database: 'unavailable' })
    }
  })
  app.use(express.json({ limit: '16kb', inflate: false }))
  app.use((req, res, next) => {
    session(db, req)
    next()
  })
  const route = (method, path, role, action, status = 200) => {
    app[method]('/api' + path, async (req, res) => {
      if (role) {
        check(req.user, 401, 'SESSION_REQUIRED', 'Please sign in again.')
        check(role === 'user' || req.user.role === role, 403, 'FORBIDDEN', 'Access denied.')
      }
      const value = await action(req, res)
      if (status === 204) res.status(204).end()
      else res.status(status).json(value)
    })
  }

  app.post(['/api/auth/register','/api/auth/login'], throttle())
  route('post','/auth/register', null, (req,res) => authenticate(db,req,res,true), 201)
  route('post','/auth/login', null, (req,res) => authenticate(db,req,res,false))
  route('post','/auth/logout', null, (req,res) => logout(db,req,res), 204)
  route('get','/auth/me', 'user', req => req.user)
  route('patch','/auth/me', 'client', req => profile(db,req))

  route('get','/categories', null, () => catalog.categories(db))
  route('post','/categories', 'admin', r => db.transaction(() => catalog.saveCategory(db,r.body)), 201)
  route('put','/categories/:id', 'admin', r => db.transaction(() => catalog.saveCategory(db,r.body,r.params.id)))
  route('delete','/categories/:id', 'admin', r => db.transaction(() => catalog.deleteCategory(db,r.params.id)), 204)
  route('get','/products', null, () => catalog.products(db))
  route('post','/products', 'admin', r => db.transaction(() => catalog.saveProduct(db,r.body)), 201)
  route('put','/products/:id', 'admin', r => db.transaction(() => catalog.saveProduct(db,r.body,r.params.id)))
  route('patch','/products/:id', 'admin', r => db.transaction(() => catalog.availability(db,r.params.id,r.body)))
  route('delete','/products/:id', 'admin', r => db.transaction(() => catalog.deleteProduct(db,r.params.id)), 204)

  route('get','/cart', 'client', r => cart(db,r.user.id))
  route('delete','/cart', 'client', r => edit(db,r))
  route('post','/cart/items', 'client', r => edit(db,r))
  route('put','/cart/items/:id', 'client', r => edit(db,r))
  route('delete','/cart/items/:id', 'client', r => edit(db,r))
  route('post','/orders', 'client', r => orders.checkout(db,r), 201)
  route('get','/orders/my', 'client', r => orders.list(db,r.user))
  route('get','/orders/:id', 'user', r => orders.detail(db,r.user,r.params.id))
  route('get','/admin/orders', 'admin', r => orders.list(db,r.user))
  route('patch','/admin/orders/:id/status', 'admin', r => orders.transition(db,r))
  route('get','/admin/statistics', 'admin', () => statistics(db))
  route('get','/admin/popular-products', 'admin', () => popular(db))
  route('get','/products/:id', null, r => catalog.product(db,r.params.id))

  app.use((req,res,next) => next(new HttpError(404, 'NOT_FOUND', 'Resource not found.')))
  app.use((error, req, res, next) => {
    if (error instanceof HttpError) {
      const { status, message, code, fieldErrors } = error
      return res.status(status).json({ message, code, fieldErrors })
    }
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ code: 'BAD_REQUEST', message: 'Invalid request.' })
    }
    console.error('Request failed', error.code || error.name)
    res.status(500).json({ code: 'INTERNAL', message: 'The request could not be completed.' })
  })
  return app
}
