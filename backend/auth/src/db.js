import pg from 'pg'

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL }) 
export const one = async (sql, params) => {
    const result = await pool.query(sql, params)
    return result.rows[0]
}
const schema = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT,
  google_id TEXT UNIQUE,
  first_name TEXT,
  last_name TEXT,
  username TEXT UNIQUE,
  twofa_enabled BOOLEAN NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`


export async function initDb() {
  let lastErr
  for (let i = 0; i < 30; i++) {
    try {
      await pool.query(schema) 
      return
    } catch (err) {
      lastErr = err
      console.log('waiting for db...', err.code, err.message)
      await new Promise(r => setTimeout(r, 1000)) // wait for 1 second before trying again
    }
  }
  throw lastErr 
}
