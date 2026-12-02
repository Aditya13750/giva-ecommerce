import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { pool } from './config/db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const sql = await fs.readFile(path.join(__dirname, 'migrations', '001_schema.sql'), 'utf8')
await pool.query(sql)
await pool.end()
console.log('Database schema migrated successfully')
