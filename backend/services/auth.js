import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { lifetime, production } from '../config.js'
import { check, fields, phone, string, valid } from '../validation.js'

const derive = promisify(scrypt)
const hash = (password, salt) => derive(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 ** 2 })
const digest = token => createHash('sha256').update(token).digest('hex')
const cookieName = production ? '__Host-rp' : 'rp'
const safeFields = 'id,name,email,role,phone,address,createdAt'

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  return `scrypt:${salt}:${(await hash(password, salt)).toString('hex')}`
}

export function insertUser(db, { name, email, passwordHash, phone = '', address = '' }, role = 'client') {
  const user = db.get(`INSERT INTO users(id,name,email,passwordHash,role,phone,address,createdAt)
    VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(email) DO NOTHING RETURNING ${safeFields}`,
    randomUUID(), name, email, passwordHash, role, phone, address, new Date().toISOString())
  check(user, 409, 'EMAIL_TAKEN', 'Email already registered.', { email: 'This email is already registered.' })
  return user
}

export function session(db, req) {
  const token = (req.headers.cookie || '').split(';').map(s => s.trim())
    .find(s => s.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
  req.digest = digest(token || '')
  if (token) req.user = db.get(`SELECT ${safeFields} FROM users JOIN sessions ON userId=id
    WHERE digest=? AND expires>?`, req.digest, Date.now())
}

function issue(res, token, seconds) {
  res.cookie(cookieName, token, {
    maxAge: seconds * 1000, sameSite: 'lax', httpOnly: true, secure: production, path: '/',
  })
}

export function logout(db, req, res) {
  db.run('DELETE FROM sessions WHERE digest=?', req.digest)
  issue(res, '', 0)
}

export async function authenticate(db, req, res, register) {
  const body = req.body
  fields(body, register ? ['name','email','password'] : ['email','password'])
  const email = string(body, 'email', 3, 254).toLowerCase()
  valid('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Enter a valid email address.')
  const { password } = body
  valid('password', typeof password === 'string' && password.length <= 128 &&
    password.length >= (register ? 6 : 1), 'Enter a password of 6 to 128 characters.')
  let user, account
  if (register) {
    const name = string(body, 'name', 2, 80)
    account = { name, email, passwordHash: await hashPassword(password) }
  } else {
    const row = db.get(`SELECT ${safeFields},passwordHash FROM users WHERE email=?`, email)
    const [, salt, expected] = row?.passwordHash.split(':') || []
    const actual = await hash(password, salt || '0'.repeat(32))
    check(row && timingSafeEqual(actual, Buffer.from(expected, 'hex')), 401,
      'INVALID_CREDENTIALS', 'The email or password you entered is incorrect.')
    const { passwordHash, ...safe } = row
    user = safe
  }
  const token = randomBytes(32).toString('hex')
  db.transaction(() => {
    if (register) user = insertUser(db, account)
    db.run('DELETE FROM sessions WHERE digest=? OR expires<=?', req.digest, Date.now())
    db.run('INSERT INTO sessions VALUES(?,?,?)', digest(token), user.id, Date.now() + lifetime * 1000)
  })
  issue(res, token, lifetime)
  return user
}

export function profile(db, { body, user }) {
  fields(body, ['name','phone','address'])
  return db.get(`UPDATE users SET name=?,phone=?,address=? WHERE id=? RETURNING ${safeFields}`,
    string(body, 'name', 2, 80, user.name), phone(body, user.phone),
    string(body, 'address', 0, 200, user.address), user.id)
}
