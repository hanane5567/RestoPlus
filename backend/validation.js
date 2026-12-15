export class HttpError extends Error {
  constructor(status, code, message, fieldErrors) {
    super(message)
    Object.assign(this, { status, code, fieldErrors })
  }
}

export function check(condition, status, code, message, fieldErrors) {
  if (!condition) throw new HttpError(status, code, message, fieldErrors)
}

export function fields(body, allowed) {
  check(body && typeof body === 'object' && !Array.isArray(body) &&
    Object.keys(body).every(key => allowed.includes(key)),
    400, 'BAD_REQUEST', 'Unexpected request fields.')
}

export function valid(key, condition, message) {
  check(condition, 400, 'VALIDATION_ERROR', message, { [key]: message })
}

export function string(body, key, min, max, fallback) {
  const raw = body[key] === undefined ? fallback : body[key]
  const value = typeof raw === 'string' ? raw.trim() : null
  valid(key, value !== null && !value.includes('\0') && value.length >= min && value.length <= max,
    `Enter between ${min} and ${max} characters for ${key}.`)
  return value
}

export function phone(body, fallback = '') {
  const value = string(body, 'phone', 0, 40, fallback)
  valid('phone', !value || (/^[+() .0-9-]+$/.test(value) && value.replace(/\D/g, '').length >= 7),
    'Enter a valid phone number.')
  return value
}

export function toCents(value) {
  valid('price', typeof value === 'number' && value > 0 && value <= 10000 &&
    /^\d+(\.\d{1,2})?$/.test(String(value)), 'Enter a price from $0.01 to $10,000 with at most two decimals.')
  const [whole, fraction = ''] = String(value).split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}
