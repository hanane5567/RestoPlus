import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { openDatabase } from '../db.js'
import { createApp } from '../app.js'
import { seedCatalog, seedDemo } from '../seed.js'
import { origins } from '../config.js'

const db = openDatabase(':memory:')
seedCatalog(db)
await seedDemo(db)
const api = createApp(db).listen(0, '127.0.0.1')
await once(api, 'listening')
const failures = []
let browser, vite
try {
  process.env.PORT = String(api.address().port)
  vite = await createServer({ server: { host: '127.0.0.1', port: 5188, strictPort: true } })
  await vite.listen()
  const base = 'http://127.0.0.1:5188'
  origins.push(base)
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  async function pageForRole() {
    const page = await browser.newPage({ baseURL: base, viewport: {width:1366,height:860} })
    page.setDefaultTimeout(20000)
    page.on('pageerror', error => failures.push(error.message))
    page.on('response', response => {
      if (response.status() >= 400 && !response.url().endsWith('/auth/me')) {
        failures.push(response.status() + ' ' + response.url())
      }
    })
    await page.route('https://**/*', route => route.abort())
    return page
  }
  const client = await pageForRole()
  const admin = await pageForRole()
  const submit = page => page.locator('button[type="submit"]').click()
  const logout = async () => {
    await client.locator('.user-menu__trigger').click()
    await client.getByRole('menuitem', { name: 'Sign out' }).click()
    await client.locator('a[href="/login"]:visible, .auth-form').first().waitFor()
  }
  const signIn = async (page, email, password) => {
    await page.goto('/login')
    await page.locator('input[type=email]').fill(email)
    await page.locator('input[type=password]').fill(password)
    await submit(page)
  }
  await client.goto('/menu', { timeout: 90000 })
  await client.locator('.plate-tile').filter({hasText:'Pizza'}).click()
  await client.waitForURL('**/menu?category=pizza')
  await client.getByRole('link',{ name:'Margherita', exact:true }).click()
  await client.getByRole('button',{name:/Add to order.*16.00/i}).waitFor()
  await client.locator('a[href="/login"]:visible').first().click()
  await client.locator('a[href="/register"]').click()
  await client.getByPlaceholder('Alex Morgan').fill('Browser Test')
  await client.locator('input[type=email]').fill('browser@example.org')
  for (const field of await client.locator('input[type=password]').all()) await field.fill('browser-example')
  await submit(client)
  await logout()
  console.log('Visitor and registration OK')
  await signIn(client,'browser@example.org','browser-example')
  await client.locator('.user-menu__trigger').waitFor()
  await client.goto('/profile')
  await client.locator('input[type=tel]').fill('+212 523456789')
  await submit(client)
  await client.getByText('Your profile has been updated.').waitFor()
  await client.reload()
  await client.locator('input[type=tel]').waitFor()
  assert.equal(await client.locator('input[type=tel]').inputValue(), '+212 523456789')
  await client.goto('/menu/margherita')
  await client.getByRole('button',{name:/Add to order/i}).click()
  await client.getByRole('link',{name:/Shopping cart, 1 item/}).click()
  await client.getByRole('button',{name:'Increase quantity'}).click()
  await client.locator('.summary-card').getByText('$32.00',{exact:true}).first().waitFor()
  await client.reload()
  await client.locator('.summary-card').getByText('$32.00',{exact:true}).first().waitFor()
  await client.locator('a[href="/checkout"]').click()
  await client.getByRole('button',{name:/Confirm order.*32.00/}).click()
  await client.getByText('Track this order').click()
  await client.waitForURL('**/orders/*')
  const path = new URL(client.url()).pathname
  await client.locator('.status-badge').filter({hasText:'Pending'}).first().waitFor()
  console.log('Cart, reload, checkout and tracking OK')
  await signIn(admin, 'admin@restoplus.com', 'admin123')
  await admin.waitForURL('**/admin')
  await admin.goto('/admin/categories')
  await admin.getByRole('button',{name:'Add category'}).first().click()
  await admin.getByPlaceholder('e.g. Desserts').fill('Browser snacks')
  await submit(admin)
  await admin.getByText('Browser snacks',{exact:true}).first().waitFor()
  await admin.goto('/admin/products/new')
  await admin.getByPlaceholder('e.g. Truffle Mushroom Pizza').fill('Browser dish')
  await admin.locator('textarea').fill('Sample ingredients')
  await admin.locator('input[type=number]').fill('1.15')
  await admin.locator('select').selectOption({label:'Browser snacks'})
  await submit(admin)
  await admin.waitForURL('**/admin/products')
  await admin.getByText('Browser dish',{exact:true}).first().waitFor()
  await admin.goto('/admin/orders')
  await admin.locator('a[href="/admin'+path+'"]:visible').first().click()
  await admin.getByRole('button',{name:'Confirm order'}).click()
  await admin.getByRole('button',{name:'Start preparing'}).waitFor()
  await client.bringToFront()
  await client.locator('.status-badge').filter({hasText:'Confirmed'}).first().waitFor()
  await client.goto('/orders')
  await client.locator('.status-badge').filter({hasText:'Confirmed'}).first().waitFor()
  await admin.goto('/admin')
  await admin.getByText('$32.00',{exact:true}).first().waitFor()
  await admin.getByText('Margherita',{exact:true}).first().waitFor()
  await logout()
  await client.goto('/orders')
  await client.waitForURL('**/login?redirect=*')
  assert.deepEqual(await client.evaluate(() => Object.keys(localStorage)), [])
  await admin.locator('.admin-user__logout:visible').first().click()
  await admin.waitForURL(/\/login/)
  await signIn(client, 'browser@example.org', 'browser-example')
  await client.locator('.user-menu__trigger').waitFor()
  await client.goto('/orders')
  await client.locator('.status-badge').first().waitFor()
  db.run('UPDATE sessions SET expires=0')
  await client.reload()
  await client.waitForURL('**/login?redirect=*')
  assert.deepEqual(failures, [])
  console.log('Admin forms, status propagation, history, profile, dashboard, logout and session expiry OK')
} catch (error) {
  console.error(failures)
  for (const context of browser?.contexts() || []) {
    for (const page of context.pages()) console.error(page.url(),(await page.locator('body').innerText()).slice(0,700))
  }
  throw error
} finally {
  await browser?.close()
  await vite?.close()
  api.close()
  db.close()
}
