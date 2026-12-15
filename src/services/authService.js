import { KEYS, readStore, writeStore, removeStore } from './database'
import { EMAIL_PATTERN, ServiceError, createId } from './errors'
import { delay } from './storage'
import { findUserByEmail, findUserById, sanitizeUser } from './userService'

export function getSession() {
  return readStore(KEYS.session, null)
}

export function getCurrentUser() {
  const session = getSession()
  if (!session?.userId) return null
  const user = findUserById(session.userId)
  if (!user) {
    removeStore(KEYS.session, { notify: false })
    return null
  }
  return sanitizeUser(user)
}

export async function login({ email, password }) {
  await delay(450)
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const user = findUserByEmail(normalizedEmail)
  if (!user || user.password !== password) {
    throw new ServiceError(
      'The email or password you entered is incorrect.',
      'INVALID_CREDENTIALS',
    )
  }
  writeStore(KEYS.session, {
    userId: user.id,
    issuedAt: new Date().toISOString(),
  })
  return sanitizeUser(user)
}

export async function register({ name, email, password }) {
  await delay(650)
  const trimmedName = String(name || '').trim()
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const fieldErrors = {}

  if (trimmedName.length < 2) {
    fieldErrors.name = 'Please enter your full name.'
  }
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    fieldErrors.email = 'Enter a valid email address.'
  }
  if (!password || password.length < 6) {
    fieldErrors.password = 'Use at least 6 characters.'
  }
  if (Object.keys(fieldErrors).length > 0) {
    throw new ServiceError('Please check the highlighted fields.', 'VALIDATION_ERROR', fieldErrors)
  }

  if (findUserByEmail(normalizedEmail)) {
    throw new ServiceError(
      'An account with this email already exists.',
      'EMAIL_TAKEN',
      { email: 'This email is already registered.' },
    )
  }

  const user = {
    id: createId('user'),
    name: trimmedName,
    email: normalizedEmail,
    password,
    role: 'client',
    phone: '',
    address: '',
    createdAt: new Date().toISOString(),
  }

  const users = readStore(KEYS.users, [])
  writeStore(KEYS.users, [...users, user])
  writeStore(KEYS.session, {
    userId: user.id,
    issuedAt: new Date().toISOString(),
  })
  return sanitizeUser(user)
}

export async function logout() {
  await delay(200)
  removeStore(KEYS.session)
}
