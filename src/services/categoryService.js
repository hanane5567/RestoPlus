import { KEYS, readStore, writeStore } from './database'
import { ServiceError, slugify } from './errors'

const sortCategories = (categories) =>
  [...categories].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )

export function listCategories() {
  return sortCategories(readStore(KEYS.categories, []))
}

export function getCategoryById(id) {
  return readStore(KEYS.categories, []).find((category) => category.id === id) || null
}

function validateCategory(data, categories, editingId = null) {
  const fieldErrors = {}
  const name = String(data.name || '').trim()
  const description = String(data.description || '').trim()

  if (name.length < 2) {
    fieldErrors.name = 'Category name must be at least 2 characters.'
  } else if (name.length > 40) {
    fieldErrors.name = 'Use 40 characters or fewer.'
  } else if (
    categories.some(
      (category) =>
        category.name.toLowerCase() === name.toLowerCase() && category.id !== editingId,
    )
  ) {
    fieldErrors.name = 'A category with this name already exists.'
  }

  if (description.length > 180) {
    fieldErrors.description = 'Use 180 characters or fewer.'
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ServiceError('Please check the highlighted fields.', 'VALIDATION_ERROR', fieldErrors)
  }

  return {
    name,
    description,
    icon: String(data.icon || 'utensils'),
  }
}

export async function createCategory(data) {
  const categories = readStore(KEYS.categories, [])
  const valid = validateCategory(data, categories)
  let id = slugify(valid.name) || 'category'
  let suffix = 2
  while (categories.some((category) => category.id === id)) {
    id = `${slugify(valid.name)}-${suffix++}`
  }
  const category = {
    id,
    ...valid,
    createdAt: new Date().toISOString(),
  }
  writeStore(KEYS.categories, [...categories, category])
  return category
}

export async function updateCategory(id, data) {
  const categories = readStore(KEYS.categories, [])
  const index = categories.findIndex((category) => category.id === id)
  if (index === -1) {
    throw new ServiceError('This category no longer exists.', 'CATEGORY_NOT_FOUND')
  }
  const valid = validateCategory(data, categories, id)
  const updated = { ...categories[index], ...valid }
  const next = [...categories]
  next[index] = updated
  writeStore(KEYS.categories, next)
  return updated
}

export async function deleteCategory(id) {
  const categories = readStore(KEYS.categories, [])
  const category = categories.find((item) => item.id === id)
  if (!category) {
    throw new ServiceError('This category no longer exists.', 'CATEGORY_NOT_FOUND')
  }
  const products = readStore(KEYS.products, [])
  const productCount = products.filter((product) => product.categoryId === id).length
  if (productCount > 0) {
    throw new ServiceError(
      `“${category.name}” still contains ${productCount} product${productCount === 1 ? '' : 's'}. Move or delete them first.`,
      'CATEGORY_IN_USE',
    )
  }
  writeStore(
    KEYS.categories,
    categories.filter((item) => item.id !== id),
  )
  return category
}

export function getCategoryProductCounts() {
  const products = readStore(KEYS.products, [])
  return products.reduce((counts, product) => {
    counts[product.categoryId] = (counts[product.categoryId] || 0) + 1
    return counts
  }, {})
}
