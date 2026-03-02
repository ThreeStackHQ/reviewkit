import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null

export function getDb(): ReturnType<typeof drizzle<typeof schema>> {
  if (!_db) {
    const client = postgres(process.env.DATABASE_URL!)
    _db = drizzle(client, { schema })
  }
  return _db
}

// Lazy proxy — access like `db.select()...` but only connects on first use
export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_target, prop: string | symbol) {
    return getDb()[prop as keyof ReturnType<typeof drizzle<typeof schema>>]
  },
})
