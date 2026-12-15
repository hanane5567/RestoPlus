import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { databaseFile } from './config.js'

export function openDatabase(file = databaseFile) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const connection = new DatabaseSync(file)
  connection.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;')
  const db = {
    get: (sql, ...args) => connection.prepare(sql).get(...args),
    all: (sql, ...args) => connection.prepare(sql).all(...args),
    run: (sql, ...args) => connection.prepare(sql).run(...args),
    close: () => connection.close(),
    // Toutes les opérations SQLite sont synchrones. Ne jamais suspendre la transaction.
    transaction(work) {
      connection.exec('BEGIN IMMEDIATE')
      try {
        const value = work()
        if (value instanceof Promise) throw new Error('Async transaction')
        connection.exec('COMMIT')
        return value
      } catch (error) {
        if (connection.isTransaction) connection.exec('ROLLBACK')
        throw error
      }
    },
  }
  db.transaction(() => {
    const { user_version: version } = db.get('PRAGMA user_version')
    if (version > 1) throw new Error('Unknown database version')
    if (!version) {
      connection.exec(readFileSync(new URL('./migrations/001.sql', import.meta.url), 'utf8'))
      connection.exec('PRAGMA user_version=1')
    }
  })
  return db
}

if (import.meta.main) openDatabase().close()
