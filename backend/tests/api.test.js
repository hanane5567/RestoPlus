import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { createApp } from '../app.js'
import { openDatabase } from '../db.js'
import { seedCatalog, seedDemo } from '../seed.js'

const folder = mkdtempSync(join(tmpdir(), 'restoplus-test-'))
const file = join(folder, 'test.sqlite')
let db, server, url
async function start() {
  db = openDatabase(file)
  server = createApp(db).listen(0, '127.0.0.1')
  await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port + '/api'
}
async function stop() {
  server.close()
  await once(server, 'close')
  db.close()
}
function agent() {
  const client = async (method, path, status = 200, body, extra = {}) => {
    const response = await fetch(url + path, {
      method, headers: { 'Content-Type': 'application/json', 'X-RestoPlus': '1', Cookie: client.cookie || '', ...extra },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const cookie = response.headers.get('set-cookie')
    if (cookie) {
      assert.match(cookie, /HttpOnly.*SameSite=Lax/i)
      client.cookie = cookie.split(';')[0]
    }
    const data = status === 204 && response.ok ? null : await response.json()
    assert.equal(response.status, status, method + ' ' + path + ' ' + JSON.stringify(data))
    assert.ok(!JSON.stringify(data).includes('passwordHash'))
    return data
  }
  return client
}
const admin = agent(), client = agent(), other = agent(), guest = agent()
const credentials = { email: 'test@example.org', password: 'example-pass' }
const dish = { name: 'Test dish', description: 'Test description', price: 1.15, categoryId: 'pizza' }
let category, item, order
let initialRanking
before(async () => {
  await start()
  seedCatalog(db)
  await seedDemo(db)
  await admin('POST','/auth/login',200,{ email: 'admin@restoplus.com', password: 'admin123' })
  initialRanking = await admin('GET','/admin/popular-products')
  await other('POST','/auth/login',200,{ email: 'sofia@restoplus.com', password: 'sofia123' })
})
after(async () => {
  await stop()
  rmSync(folder, { recursive: true, force: true, maxRetries: 3 })
})

test('TEST01 inscription et hachage', async () => {
  const user = await client('POST','/auth/register',201,{ ...credentials, name: 'Test', email: ' Test@Example.org ' })
  assert.equal(user.email, credentials.email)
  assert.equal(user.role, 'client')
  assert.match(db.get('SELECT passwordHash FROM users WHERE id=?',user.id).passwordHash, /^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/)
  assert.equal((await client('GET','/auth/me')).id, user.id)
})
test('TEST02 doublon', () => guest('POST','/auth/register',409,{ ...credentials, name: 'Other' }))
test('TEST03 connexion et rotation', async () => {
  const previous = client.cookie
  assert.equal((await client('POST','/auth/login',200,credentials)).role, 'client')
  assert.notEqual(previous, client.cookie)
  await guest('GET','/auth/me',401,undefined,{Cookie: previous})
})
test('TEST04 mauvais mot de passe', () => guest('POST','/auth/login',401,{ ...credentials, password: 'invalid' }))
test('TEST05 déconnexion et rejeu', async () => {
  const previous = client.cookie
  await client('POST','/auth/logout',204)
  await guest('GET','/auth/me',401,undefined,{Cookie: previous})
  await client('POST','/auth/login',200,credentials)
})
test('TEST06 menu public', async () => {
  assert.equal((await guest('GET','/categories')).length, 6)
  const products = await guest('GET','/products')
  assert.equal(products.length, 23)
  assert.equal(products[0].price, 9.5)
  assert.equal(products[0].categoryName, 'Starters')
})
test('TEST07 catégorie', async () => {
  category = await admin('POST','/categories',201,{ name: 'Test' })
  const changed = await admin('PUT','/categories/'+category.id,200,{ name: 'Snacks' })
  assert.equal(changed.name, 'Snacks')
  await admin('POST','/categories',409,{ name: 'SNACKS' })
})
test('TEST08 catégorie interdite', () => client('DELETE','/categories/pizza',403))
test('TEST09 produit', async () => {
  item = await admin('POST','/products',201,dish)
  item = await admin('PUT','/products/'+item.id,200,{ ...dish, categoryId: category.id })
  assert.equal(item.categoryName, 'Snacks')
  assert.equal(item.price, 1.15)
})
test('TEST10 produit interdit', async () => {
  await guest('POST','/products',401,dish)
  await client('PUT','/products/margherita',403,dish)
})

const add = (productId, quantity = 1, status = 200) => client('POST','/cart/items',status,{ productId, quantity })
const line = id => '/cart/items/' + id
test('TEST11 ajout cumulé', async () => {
  await add('margherita')
  const cart = await add('margherita', 2)
  assert.equal(cart.count, 3)
  assert.equal(cart.items.length, 1)
})
test('TEST12 produit indisponible', async () => {
  await admin('PATCH','/products/diavola',200,{ available: false })
  await add('diavola',1,409)
})
test('TEST13 quantité', async () => {
  assert.equal((await client('PUT',line('margherita'),200,{ quantity: 2 })).subtotal, 32)
  for (const quantity of [0,-1,100,1.5,'2',null]) await client('PUT',line('margherita'),400,{quantity})
})
test('TEST14 retrait', async () => {
  assert.deepEqual((await client('DELETE',line('margherita'))).items, [])
})
test('TEST15 calcul en cents', async () => {
  await add(item.id, 3)
  await add('tiramisu')
  assert.equal((await client('GET','/cart')).subtotal, 11.95)
})
test('TEST16 recalcul', async () => {
  assert.equal((await client('PUT',line('tiramisu'),200,{quantity:2})).subtotal, 20.45)
})
test('TEST17 confirmation', async () => {
  const {version} = await client('GET','/cart')
  order = await client('POST','/orders',201,{version, deliveryNotes:'No salt'})
  assert.equal(order.total, 20.45)
  assert.equal(order.items.length, 2)
  assert.equal(order.status, 'pending')
  assert.equal(order.statusHistory.length, 1)
  assert.equal((await client('GET','/cart')).count, 0)
})
test('TEST18 panier vide', () => client('POST','/orders',409,{}))

test('TEST19 commandes reçues', async () => {
  const list = await admin('GET','/admin/orders')
  assert.deepEqual(list, [order])
  assert.equal((await admin('GET','/orders/'+order.id)).customerEmail, credentials.email)
})
test('TEST20 espace admin interdit', async () => {
  await client('GET','/admin/orders',403)
  await client('PATCH','/admin/orders/'+order.id+'/status',403,{ status: 'confirmed', expectedStatus: 'pending' })
})
const transition = (id, expectedStatus, status, code = 200) =>
  admin('PATCH','/admin/orders/'+id+'/status',code,{status,expectedStatus})
test('TEST21 confirmation', async () => {
  const changed = await transition(order.id,'pending','confirmed')
  assert.equal(changed.status, 'confirmed')
  assert.equal(changed.statusHistory.length, 2)
})
test('TEST22 transition incorrecte et état périmé', async () => {
  await transition(order.id,'confirmed','ready',409)
  await transition(order.id,'pending','cancelled',409)
})
test('TEST23 suivi', async () => {
  assert.equal((await client('GET','/orders/'+order.id)).status, 'confirmed')
})
test('TEST24 commande privée', () => other('GET','/orders/'+order.id,404))
test('TEST25 historique', async () => {
  const [first] = await client('GET','/orders/my')
  assert.equal(first.total, 20.45)
  assert.equal(first.createdAt, order.createdAt)
  assert.deepEqual(first.items, order.items)
})
test('TEST26 historique vide', async () => assert.deepEqual(await other('GET','/orders/my'), []))

test('TEST27 statistiques hors annulations', async () => {
  await add('margherita',10)
  const cancelled = await client('POST','/orders',201,{})
  await transition(cancelled.id,'pending','cancelled')
  const stats = await admin('GET','/admin/statistics')
  assert.equal(stats.totalOrders, 2)
  assert.equal(stats.totalRevenue, 20.45)
  assert.equal(stats.averageOrderValue, 20.45)
  assert.equal(stats.activeOrders, 1)
  assert.equal(stats.statusCounts.cancelled, 1)
  assert.equal(stats.revenueByDay.length, 7)
  assert.equal(stats.revenueByDay.at(-1).revenue, 20.45)
  assert.equal(stats.recentOrders[0].id, cancelled.id)
})
test('TEST28 statistiques interdites', async () => {
  await client('GET','/admin/statistics',403)
  await client('GET','/admin/popular-products',403)
})
test('TEST29 classement des quantités', async () => {
  await add('tiramisu',2)
  await client('POST','/orders',201,{})
  const top = await admin('GET','/admin/popular-products')
  assert.deepEqual(top.map(p => [p.productId,p.quantity,p.revenue]), [['tiramisu',4,34],[item.id,3,3.45]])
})
test('TEST30 classement avant toute commande', () => assert.deepEqual(initialRanking, []))
test('TEST31 fiche produit', async () => {
  const product = await guest('GET','/products/margherita')
  assert.equal(product.name, 'Margherita')
  assert.ok(product.description && product.image && product.available)
  assert.equal(product.price, 16)
})
test('TEST32 produit inconnu', () => guest('GET','/products/missing',404))

test('Contrôles des rôles, origine, entêtes, formats, profil', async () => {
  await guest('POST','/auth/register',400,{ ...credentials, name:'Test', role:'admin' })
  await guest('POST','/auth/register',400,{ ...credentials, name:'Test', password:'short' })
  await guest('POST','/auth/register',400,{ ...credentials, name:'Test', email:'bad' })
  await guest('GET','/cart',401)
  await admin('GET','/cart',403)
  await admin('POST','/orders',403,{})
  await guest('GET','/admin/orders',401)
  await guest('DELETE','/categories/pizza',401)
  await client('PATCH','/auth/me',403,{ name:'X' },{ Origin:'https://other.example' })
  await client('DELETE','/cart',403,undefined,{'X-RestoPlus':''})
  await client('PATCH','/auth/me',400,{ role:'admin' })
  const updated = await client('PATCH','/auth/me',200,{name:"O'Brien",phone:'+212 523456789',address:'Test'})
  assert.equal(updated.name,"O'Brien")
  assert.equal((await client('GET','/auth/me')).phone,updated.phone)
  await admin('POST','/products',400,{ ...dish, price:1.123 })
  await admin('POST','/products',400,{ ...dish, categoryId:'absent' })
  await admin('POST','/products',400,{ ...dish, image:'javascript:invalid' })
})
test('Isolation des paniers et refus des montants imposés', async () => {
  await add('margherita')
  await other('PUT',line('margherita'),404,{quantity:9})
  assert.equal((await other('GET','/cart')).count,0)
  await client('POST','/cart/items',400,{productId:'margherita',price:0})
  for (const body of [{total:1},{userId:'other'},{status:'completed'},{items:[]}]) {
    await client('POST','/orders',400,body)
  }
  assert.equal((await client('GET','/cart')).subtotal,16)
  await client('DELETE','/cart')
})
test('Relecture du prix, indisponibilité et conservation du panier', async () => {
  const {version} = await add(item.id)
  await admin('PATCH','/products/'+item.id,200,{available:false})
  await client('POST','/orders',409,{})
  assert.equal((await client('GET','/cart')).hasUnavailable,true)
  await admin('PUT','/products/'+item.id,200,{ ...dish, price:25, name:'New name', categoryId:category.id })
  await client('POST','/orders',409,{version})
  assert.equal((await client('GET','/cart')).subtotal,25)
})
test('Rollback après insertion des lignes et avant vidage', async () => {
  const counts = () => ['orders','order_items','status_history','cart_items'].map(table =>
    db.get('SELECT count(*) AS n FROM '+table).n)
  const before = counts()
  db.run("CREATE TRIGGER fail_checkout BEFORE DELETE ON cart_items BEGIN SELECT RAISE(ABORT,'test'); END")
  try {
    await client('POST','/orders',500,{})
    assert.deepEqual(counts(),before)
    assert.equal((await client('GET','/cart')).count,1)
  } finally {
    db.run('DROP TRIGGER fail_checkout')
  }
})
test('Deux confirmations puis deux transitions concurrentes', async () => {
  const before = (await admin('GET','/admin/orders')).length
  const race = async (method, path, bodies) => {
    const responses = await Promise.all(bodies.map(body => fetch(url+path, {
      method, headers: {'Content-Type':'application/json','X-RestoPlus':'1',
        Cookie:method === 'POST' ? client.cookie : admin.cookie}, body:JSON.stringify(body),
    })))
    assert.deepEqual(responses.map(r=>r.status).sort(), [method === 'POST' ? 201 : 200,409])
    return responses.find(r => r.ok).json()
  }
  const placed = await race('POST','/orders',[{},{}])
  assert.equal(placed.total,25)
  assert.equal((await admin('GET','/admin/orders')).length,before+1)
  const changed = await race('PATCH','/admin/orders/'+placed.id+'/status',
    ['confirmed','cancelled'].map(status => ({status,expectedStatus:'pending'})))
  assert.equal(changed.statusHistory.length,2)
  await transition(order.id,'confirmed','preparing')
  await transition(order.id,'preparing','cancelled',409)
  await transition(order.id,'preparing','ready')
  await transition(order.id,'ready','completed')
  await transition(order.id,'completed','ready',409)
})
test('Suppression logique, intégrité historique et idempotence', async () => {
  await admin('DELETE','/categories/'+category.id,409)
  await add(item.id)
  await admin('DELETE','/products/'+item.id,204)
  assert.equal((await client('GET','/cart')).count,0)
  await guest('GET','/products/'+item.id,404)
  await admin('DELETE','/categories/'+category.id,204)
  await admin('DELETE','/products/bruschetta',204)
  seedCatalog(db)
  await guest('GET','/products/bruschetta',404)
  assert.equal((await guest('GET','/products/diavola')).available,false)
  const saved = await client('GET','/orders/'+order.id)
  assert.deepEqual(saved.items,order.items)
  assert.equal(saved.total,20.45)
  assert.equal(saved.items[0].unitPrice,1.15)
})
test('UML, contraintes relationnelles, couches et santé', async () => {
  assert.equal((await guest('GET','/health')).status,'ok')
  assert.deepEqual(db.all('PRAGMA foreign_key_check'),[])
  assert.throws(() => db.run("INSERT INTO carts(userId,updatedAt) VALUES(?, 'now')",order.userId),/UNIQUE/)
  assert.throws(() => db.run("INSERT INTO carts(userId,updatedAt) SELECT id,'now' FROM users WHERE role='admin'"),/Client required/)
  assert.throws(() => db.run("INSERT INTO cart_items(cartId,productId,quantity) VALUES(-1,'unknown',1)"),/FOREIGN KEY/)
  assert.throws(() => db.run('UPDATE order_items SET quantity=0'),/CHECK/)
  assert.throws(() => db.transaction(()=>db.run('DELETE FROM order_items WHERE orderId=?',order.id)),/FOREIGN KEY/)
  assert.ok(db.get('SELECT 1 FROM order_items WHERE orderId=?',order.id))
  const {readFileSync,readdirSync} = await import('node:fs')
  const src = new URL('../../src/',import.meta.url)
  for (const name of readdirSync(src,{recursive:true}).filter(n=>/\.jsx?$/.test(n))) {
    assert.doesNotMatch(readFileSync(new URL(name.replaceAll('\\','/'),src),'utf8'),/node:sqlite|localStorage|from ['"].*backend\//)
  }
})
test('Redémarrage du serveur et réouverture du fichier SQLite', async () => {
  await add('margherita',2)
  await stop()
  await start()
  assert.equal((await client('GET','/cart')).subtotal,32)
  assert.equal((await client('GET','/orders/'+order.id)).status,'completed')
  assert.equal((await client('GET','/auth/me')).name,"O'Brien")
  await guest('GET','/products/bruschetta',404)
})
test('Expiration et limitation des tentatives', async () => {
  db.run('UPDATE sessions SET expires=0')
  await client('GET','/cart',401)
  await admin('GET','/admin/statistics',401)
  for(let i=0;i<15;i++) await guest('POST','/auth/login',400,{})
  await guest('POST','/auth/login',429,credentials)
})
test('Indisponibilité SQLite', async () => {
  db.close()
  try { await guest('GET','/health',503) }
  finally { db = openDatabase(file) }
})

test('Production isolée, cookie Secure et refus des comptes de démonstration', () => {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict'
    import { once } from 'node:events'
    import { createApp } from './backend/app.js'
    import { databaseFile } from './backend/config.js'
    import { openDatabase } from './backend/db.js'
    import { seedDemo } from './backend/seed.js'
    assert.ok(databaseFile.endsWith('production.sqlite'))
    const db = openDatabase(':memory:')
    await assert.rejects(seedDemo(db), /disabled/)
    const server = createApp(db).listen(0,'127.0.0.1')
    await once(server, 'listening')
    try {
      const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/auth/register', {
        method:'POST', headers:{'X-RestoPlus':'1','Content-Type':'application/json', Origin:process.env.APP_ORIGIN},
        body:JSON.stringify({name:'Test',email:'test@example.org',password:'production-example'})
      })
      assert.equal(res.status,201)
      assert.match(res.headers.get('set-cookie'), /^__Host-rp=.*HttpOnly.*Secure.*SameSite=Lax/i)
    } finally {
      server.close()
      db.close()
    }
  `], { encoding:'utf8', env:{...process.env, NODE_ENV:'production', APP_ORIGIN:'https://restaurant.example'} })
  assert.equal(result.status,0,result.stderr)
})
