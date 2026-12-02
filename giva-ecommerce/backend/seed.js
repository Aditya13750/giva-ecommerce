import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { pool } from './config/db.js'

dotenv.config()

const phone = process.env.REFERENCE_PHONE_NUMBER || '9560489607'
const passwordHash = await bcrypt.hash('Reference@123', 12)

const user = await pool.query(`
  INSERT INTO users (name, phone, email, password_hash, phone_verified, role)
  VALUES ('Riya', $1, 'riya@example.com', $2, true, 'user')
  ON CONFLICT (phone) DO UPDATE SET phone_verified=true, name=EXCLUDED.name
  RETURNING id
`, [phone, passwordHash])

const product = await pool.query(`
  INSERT INTO products (name, description, image_url, original_price, selling_price, category, inventory)
  VALUES (
    'GIVA 925 Sterling Silver Charm Finger Ring',
    '925 Sterling Silver Charm fingerRing, Adjustable Rings For Women & Girls Sterling Silver Cubic Zirconia Rhodium Plated Ring.',
    '/assets/product.jpeg', 5499, 1819, 'Rings', 25
  )
  ON CONFLICT DO NOTHING
  RETURNING id
`)

let productId = product.rows[0]?.id
if (!productId) {
  productId = (await pool.query("SELECT id FROM products WHERE name=$1", ['GIVA 925 Sterling Silver Charm Finger Ring'])).rows[0].id
}

const order = await pool.query(`
  INSERT INTO orders (user_id, order_number, order_date, status, subtotal, discount, delivery_charge, final_amount, payment_status, payment_method, record_type)
  VALUES ($1, 'OD339068515100710100', '2026-11-05', 'Return Cancelled', 1819, 1819, 0, 0, 'No payment required', 'Not Applicable', 'demo-reference')
  ON CONFLICT (order_number) DO UPDATE SET user_id=EXCLUDED.user_id
  RETURNING id
`, [user.rows[0].id])

await pool.query(`INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1,$2,1,1819) ON CONFLICT DO NOTHING`, [order.rows[0].id, productId])

const events = [
  ['Order Confirmed', 'Your Order has been placed.', 'Thursday, 5 November 2026', '3:34 AM', 'confirmed'],
  ['Seller Processed', 'Seller has processed your order.', 'Thursday, 5 November 2026', '4:21 PM', 'completed'],
  ['Picked Up', 'Your item has been picked up by delivery partner.', 'Thursday, 5 November 2026', '4:21 PM', 'completed'],
  ['Shipped', 'Ekart Logistics - FMPP4444789931', 'Thursday, 5 November 2026', '4:38 PM', 'completed'],
  ['Delivery Attempted', 'Delivery agent was unable to deliver your order.', 'Friday, 6 November 2026', '7:13 PM', 'attempted'],
  ['Out For Delivery', 'Your item is out for delivery.', 'Saturday, 7 November 2026', '10:13 AM', 'completed'],
  ['Delivered', 'Your item has been delivered.', 'Saturday, 7 November 2026', '5:40 PM', 'completed'],
  ['Return Cancelled', 'Refund Request: Cancelled. Return window ended on 14 November 2026.', 'Monday, 9 November 2026', '12:58 PM', 'cancelled']
]
await pool.query('DELETE FROM order_tracking_events WHERE order_id=$1', [order.rows[0].id])
for (const event of events) await pool.query('INSERT INTO order_tracking_events (order_id,event_name,description,event_date,event_time,status) VALUES ($1,$2,$3,$4,$5,$6)', [order.rows[0].id,...event])

await pool.query("INSERT INTO coupons (code,discount_percentage,expiry_date,active) VALUES ('GIVA10',10,'2027-12-31',true) ON CONFLICT (code) DO NOTHING")

await pool.query('DELETE FROM addresses WHERE user_id=$1', [user.rows[0].id])
await pool.query(`INSERT INTO addresses (user_id,full_name,phone,address,city,state,pincode) VALUES ($1,'Riya','8700073364','R-5 Block E, Neelam Mata Road, Mayur Vihar','','','')`, [user.rows[0].id])

await pool.end()
console.log(`Reference account seeded for ${phone}`)
