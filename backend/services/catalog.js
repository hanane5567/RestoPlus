import { randomUUID } from 'node:crypto'
import { check, fields, string, valid, toCents } from '../validation.js'

const icons = 'utensils pizza wheat chef-hat salad cake cup-soda soup coffee wine fish beef sandwich cookie leaf'.split(' ')
const placeholder = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80'
const now = () => new Date().toISOString()
export const categories = db => db.all(
  'SELECT id,name,description,icon,createdAt FROM categories WHERE deleted=0 ORDER BY createdAt,rowid')

export function saveCategory(db, body, id, seed) {
  fields(body, ['name','description','icon'])
  const name = string(body, 'name', 2, 40)
  const description = string(body, 'description', 0, 180, '')
  const icon = string(body, 'icon', 1, 25, 'utensils')
  valid('icon', icons.includes(icon), 'Choose an icon.')
  check(!categories(db).some(c => c.id !== id && c.name.toLowerCase() === name.toLowerCase()),
    409, 'CATEGORY_NAME', 'Category already exists.', { name: 'This name is already used.' })
  if (id) {
    check(db.run('UPDATE categories SET name=?,description=?,icon=? WHERE id=? AND deleted=0',
      name, description, icon, id).changes, 404, 'CATEGORY_NOT_FOUND', 'Category not found.')
  } else {
    id = seed?.id || randomUUID()
    db.run('INSERT INTO categories(id,name,description,icon,createdAt) VALUES(?,?,?,?,?)',
      id, name, description, icon, seed?.createdAt || now())
  }
  return categories(db).find(c => c.id === id)
}

export function deleteCategory(db, id) {
  check(!db.get('SELECT 1 FROM products WHERE categoryId=? AND deleted=0', id),
    409, 'CATEGORY_IN_USE', 'Move or delete the products in this category first.')
  check(db.run('UPDATE categories SET deleted=1 WHERE id=? AND deleted=0', id).changes,
    404, 'CATEGORY_NOT_FOUND', 'Category not found.')
}

export const productColumns = `p.id,p.name,p.description,p.image,p.cents,p.available,p.featured,
  p.categoryId,p.createdAt,c.name categoryName,c.icon categoryIcon`
export const productSource = 'FROM products p JOIN categories c ON c.id=p.categoryId'
const productQuery = `SELECT ${productColumns} ${productSource}`

export function productView({ cents, available, featured, ...product }) {
  return { ...product, price: cents / 100, available: Boolean(available), featured: Boolean(featured) }
}

export const products = db => db.all(productQuery + ' WHERE p.deleted=0 ORDER BY p.createdAt,p.rowid').map(productView)

export function product(db, id) {
  const row = db.get(productQuery + ' WHERE p.deleted=0 AND p.id=?', id)
  check(row, 404, 'PRODUCT_NOT_FOUND', 'Product not found.')
  return productView(row)
}

export function saveProduct(db, body, id, seed) {
  fields(body, ['name','description','image','price','categoryId','available','featured'])
  const name = string(body, 'name', 2, 80)
  const description = string(body, 'description', 10, 400)
  const image = string(body, 'image', 0, 500, '') || placeholder
  valid('image', URL.canParse(image) && ['https:', 'http:'].includes(new URL(image).protocol),
    'Use an HTTP or HTTPS image URL.')
  const categoryId = string(body, 'categoryId', 1, 80)
  valid('categoryId', db.get('SELECT 1 FROM categories WHERE deleted=0 AND id=?', categoryId), 'Choose a category.')
  const { available = true, featured = false } = body
  valid('available', typeof available === 'boolean', 'Invalid availability.')
  valid('featured', typeof featured === 'boolean', 'Invalid selection.')
  const values = [name, description, image, toCents(body.price), categoryId, +available, +featured]
  if (id) {
    check(db.run(`UPDATE products SET name=?,description=?,image=?,cents=?,categoryId=?,available=?,featured=?
      WHERE id=? AND deleted=0`, ...values, id).changes, 404, 'PRODUCT_NOT_FOUND', 'Product not found.')
  } else {
    id = seed?.id || randomUUID()
    db.run(`INSERT INTO products(name,description,image,cents,categoryId,available,featured,id,createdAt)
      VALUES(?,?,?,?,?,?,?,?,?)`, ...values, id, seed?.createdAt || now())
  }
  return product(db, id)
}

export function availability(db, id, body) {
  fields(body, ['available'])
  valid('available', typeof body.available === 'boolean', 'Invalid availability.')
  db.run('UPDATE products SET available=? WHERE id=? AND deleted=0', +body.available, id)
  return product(db, id)
}

export function deleteProduct(db, id) {
  check(db.run('UPDATE products SET deleted=1,available=0 WHERE id=? AND deleted=0', id).changes,
    404, 'PRODUCT_NOT_FOUND', 'Product not found.')
  db.run('UPDATE carts SET updatedAt=? WHERE id IN (SELECT cartId FROM cart_items WHERE productId=?)', now(), id)
  db.run('DELETE FROM cart_items WHERE productId=?', id)
}
