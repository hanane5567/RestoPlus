import { createApp } from './app.js'
import { port } from './config.js'
import { openDatabase } from './db.js'

const db = openDatabase()
const server = createApp(db).listen(port, '127.0.0.1', error => {
  if (error) {
    db.close()
    console.error('API startup failed', error.code)
    process.exitCode = 1
    return
  }
  console.log(`RestoPlus API http://127.0.0.1:${server.address().port}/api`)
})
for (const signal of ['SIGINT','SIGTERM']) {
  process.once(signal, () => server.close(() => db.close()))
}
