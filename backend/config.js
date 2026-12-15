import { fileURLToPath } from 'node:url'

export const production = process.env.NODE_ENV === 'production'
export const port = Number(process.env.PORT || 3001)
export const lifetime = Number(process.env.SESSION_HOURS || 12) * 3600
export const origins = process.env.APP_ORIGIN ? [process.env.APP_ORIGIN] :
  ['localhost', '127.0.0.1'].flatMap(host => [5173, 4173, port].map(p => `http://${host}:${p}`))
if (production && (!process.env.APP_ORIGIN || !process.env.APP_ORIGIN.startsWith('https://'))) {
  throw new Error('Production requires an HTTPS APP_ORIGIN')
}
if (!Number.isInteger(lifetime) || lifetime < 60 || lifetime > 604800) {
  throw new Error('Invalid SESSION_HOURS')
}
export const databaseFile = fileURLToPath(new URL(
  production ? './data/production.sqlite' : './data/restoplus.sqlite', import.meta.url,
))
