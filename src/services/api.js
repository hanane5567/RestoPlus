import { ServiceError } from './errors'

const changes = new Set()
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('restoplus') : null

export function subscribe(listener) {
  changes.add(listener)
  return () => changes.delete(listener)
}

function notify(event) {
  return Promise.all([...changes].map(listener => listener(event)))
}

if (channel) channel.onmessage = ({ data }) => notify(data)

export async function api(path, method = 'GET', body) {
  let response, data
  try {
    response = await fetch('/api' + path, {
      method,
      credentials: 'same-origin',
      headers: method === 'GET' ? {} : { 'Content-Type': 'application/json', 'X-RestoPlus': '1' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    })
    if (response.status !== 204) data = await response.json()
  } catch {
    throw new ServiceError('Unable to reach the restaurant. Please try again.', 'NETWORK')
  }
  if (!response.ok) {
    if (response.status === 401 && data.code === 'SESSION_REQUIRED' &&
      !(path === '/auth/me' && method === 'GET')) {
      await notify('expired')
    }
    if (response.status === 409 && method !== 'GET') await notify('data')
    throw new ServiceError(data.message || 'Request failed.', data.code, data.fieldErrors)
  }
  if (method !== 'GET') {
    const auth = path.startsWith('/auth/')
    channel?.postMessage(auth ? 'session' : 'data')
    if (!auth) await notify('data')
  }
  return data
}
