import { KEYS, readStore, writeStore } from './database'
import { ServiceError } from './errors'

export function sanitizeUser(user) {
  if (!user) return null
  const { password, ...safeUser } = user
  return safeUser
}

export function getAllUsers() {
  return readStore(KEYS.users, []).map(sanitizeUser)
}

export function findUserById(id) {
  return readStore(KEYS.users, []).find((user) => user.id === id) || null
}

export function findUserByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase()
  return readStore(KEYS.users, []).find((user) => user.email.toLowerCase() === normalized) || null
}

export function updateProfile(userId, patch) {
  const users = readStore(KEYS.users, [])
  const index = users.findIndex((user) => user.id === userId)
  if (index === -1) {
    throw new ServiceError('Your account could not be found.', 'USER_NOT_FOUND')
  }

  const name = String(patch.name ?? users[index].name).trim()
  if (name.length < 2) {
    throw new ServiceError('Please enter your full name.', 'VALIDATION_ERROR', {
      name: 'Please enter at least 2 characters.',
    })
  }
  if (name.length > 80) {
    throw new ServiceError('Your name is too long.', 'VALIDATION_ERROR', {
      name: 'Please use 80 characters or fewer.',
    })
  }

  const phone = String(patch.phone ?? users[index].phone ?? '').trim()
  const address = String(patch.address ?? users[index].address ?? '').trim()

  users[index] = { ...users[index], name, phone, address }
  writeStore(KEYS.users, users)
  return sanitizeUser(users[index])
}
