import { KEYS, readStore, writeStore } from './database'
import { ServiceError, createId, roundMoney } from './errors'

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80'

export function listProducts() {
  const categories = readStore(KEYS.categories, [])
  const categoryMap = Object.fromEntries(categories.map((category) => [category.id, category]))
  return readStore(KEYS.products, [])
    .map((product) => ({
      ...product,
      categoryName: categoryMap[product.categoryId]?.name || 'Uncategorised',
      categoryIcon: categoryMap[product.categoryId]?.icon || 'utensils',
    }))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
}

export function getProductById(id) {
  return listProducts().find((product) => product.id === id) || null
}

function validateProduct(data) {
  const fieldErrors = {}
  const name = String(data.name || '').trim()
  const description = String(data.description || '').trim()
  const price = Number(data.price)
  const categoryId = String(data.categoryId || '')
  const image = String(data.image || '').trim()
  const categories = readStore(KEYS.categories, [])

  if (name.length < 2) {
    fieldErrors.name = 'Product name must be at least 2 characters.'
  } else if (name.length > 80) {
    fieldErrors.name = 'Use 80 characters or fewer.'
  }

  if (description.length < 10) {
    fieldErrors.description = 'Add a short description (at least 10 characters).'
  } else if (description.length > 400) {
    fieldErrors.description = 'Use 400 characters or fewer.'
  }

  if (!Number.isFinite(price) || price <= 0) {
    fieldErrors.price = 'Enter a price greater than 0.'
  } else if (price > 10000) {
    fieldErrors.price = 'Price must be $10,000 or less.'
  }

  if (!categoryId || !categories.some((category) => category.id === categoryId)) {
    fieldErrors.categoryId = 'Choose a category.'
  }

  if (image.length > 500) {
    fieldErrors.image = 'Image URL is too long.'
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ServiceError('Please check the highlighted fields.', 'VALIDATION_ERROR', fieldErrors)
  }

  return {
    name,
    description,
    price: roundMoney(price),
    categoryId,
    image: image || PLACEHOLDER_IMAGE,
    available: data.available !== false,
    featured: Boolean(data.featured),
  }
}

export async function createProduct(data) {
  const products = readStore(KEYS.products, [])
  const valid = validateProduct(data)
  const product = {
    id: createId('product'),
    ...valid,
    createdAt: new Date().toISOString(),
  }
  writeStore(KEYS.products, [...products, product])
  return product
}

export async function updateProduct(id, data) {
  const products = readStore(KEYS.products, [])
  const index = products.findIndex((product) => product.id === id)
  if (index === -1) {
    throw new ServiceError('This product no longer exists.', 'PRODUCT_NOT_FOUND')
  }
  const valid = validateProduct(data)
  const updated = { ...products[index], ...valid }
  const next = [...products]
  next[index] = updated
  writeStore(KEYS.products, next)
  return updated
}

export async function deleteProduct(id) {
  const products = readStore(KEYS.products, [])
  const product = products.find((item) => item.id === id)
  if (!product) {
    throw new ServiceError('This product no longer exists.', 'PRODUCT_NOT_FOUND')
  }
  writeStore(
    KEYS.products,
    products.filter((item) => item.id !== id),
  )
  return product
}

export async function setProductAvailability(id, available) {
  const products = readStore(KEYS.products, [])
  const index = products.findIndex((product) => product.id === id)
  if (index === -1) {
    throw new ServiceError('This product no longer exists.', 'PRODUCT_NOT_FOUND')
  }
  const next = [...products]
  next[index] = { ...products[index], available: Boolean(available) }
  writeStore(KEYS.products, next)
  return next[index]
}
