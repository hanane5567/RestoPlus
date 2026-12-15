import { api } from './api'

export async function getStatistics() {
  const [stats, topProducts] = await Promise.all([
    api('/admin/statistics'),
    api('/admin/popular-products'),
  ])
  return { ...stats, topProducts }
}
