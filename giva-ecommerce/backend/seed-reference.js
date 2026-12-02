import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { pool } from './config/db.js'

dotenv.config()

const referencePhone = process.env.REFERENCE_PHONE_NUMBER || '9560489607'
const recipientPhone = process.env.REFERENCE_ORDER_PHONE || '8700073364'
const passwordHash = await bcrypt.hash('Reference@123', 12)

try {
  const userResult = await pool.query(`
    INSERT INTO users (name, phone, password_hash, phone_verified, role)
    VALUES ('Riya', $1, $2, true, 'user')
    ON CONFLICT (phone) DO UPDATE SET
      name = EXCLUDED.name,
      password_hash = EXCLUDED.password_hash,
      phone_verified = true
    RETURNING id
  `, [referencePhone, passwordHash])

  let product = await pool.query("SELECT id FROM products WHERE name = 'GIVA 925 Sterling Silver Charm Finger Ring' ORDER BY created_at LIMIT 1")
  if (!product.rows[0]) {
    product = await pool.query(`
      INSERT INTO products (name, description, image_url, original_price, selling_price, category, inventory)
      VALUES ($1, $2, $3, 5499, 1819, 'Rings', 25)
      RETURNING id
    `, [
      'GIVA 925 Sterling Silver Charm Finger Ring',
      '925 Sterling Silver Charm fingerRing, Adjustable Rings For Women & Girls Sterling Silver Cubic Zirconia Rhodium Plated Ring.',
      '/assets/silver-charm-ring.jpeg'
    ])
  }
  const orderResult = await pool.query(`
    INSERT INTO orders (
      user_id, order_number, order_date, status, subtotal, discount, delivery_charge,
      final_amount, payment_status, payment_method, record_type, recipient_name,
      recipient_phone, shipping_address
    ) VALUES (
      $1, 'OD339068515100710100', '2026-11-05', 'Return Cancelled', 1819, 1819, 0,
      0, 'No payment required', 'Not Applicable', 'demo-reference', 'Riya', $2,
      'R-5 Block E, Neelam Mata Road, Mayur Vihar'
    )
    ON CONFLICT (order_number) DO UPDATE SET
      user_id = EXCLUDED.user_id,
      status = EXCLUDED.status,
      subtotal = EXCLUDED.subtotal,
      discount = EXCLUDED.discount,
      delivery_charge = EXCLUDED.delivery_charge,
      final_amount = EXCLUDED.final_amount,
      payment_status = EXCLUDED.payment_status,
      payment_method = EXCLUDED.payment_method,
      recipient_name = EXCLUDED.recipient_name,
      recipient_phone = EXCLUDED.recipient_phone,
      shipping_address = EXCLUDED.shipping_address
    RETURNING id
  `, [userResult.rows[0].id, recipientPhone])

  const orderId = orderResult.rows[0].id
  await pool.query('DELETE FROM order_items WHERE order_id = $1', [orderId])
  await pool.query(
    'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, 1, 1819)',
    [orderId, product.rows[0].id]
  )

  await pool.query('DELETE FROM order_tracking_events WHERE order_id = $1', [orderId])
  const events = [
    ['Order Confirmed', 'Your order has been placed.', 'Thursday, 5 November 2026', '3:34 AM', 'confirmed'],
    ['Seller Processed', 'Seller has processed your order.', 'Thursday, 5 November 2026', '4:21 PM', 'completed'],
    ['Picked Up', 'Your item has been picked up by delivery partner.', 'Thursday, 5 November 2026', '4:21 PM', 'completed'],
    ['Shipped', 'Ekart Logistics - FMPP4444789931', 'Thursday, 5 November 2026', '4:38 PM', 'completed'],
    ['Hub Received', 'Your item has been received in the hub nearest to you.', 'Thursday, 5 November 2026', '', 'completed'],
    ['Delivery Attempted', 'Delivery agent was unable to deliver your order.', 'Friday, 6 November 2026', '7:13 PM', 'attempted'],
    ['Out For Delivery', 'Your item is out for delivery.', 'Saturday, 7 November 2026', '10:13 AM', 'completed'],
    ['Delivered', 'Your item has been delivered.', 'Saturday, 7 November 2026', '5:40 PM', 'completed'],
    ['Return Cancelled', 'Refund request cancelled. Return window ended 14 November 2026.', 'Monday, 9 November 2026', '12:58 PM', 'cancelled']
  ]
  for (const [name, description, date, time, status] of events) {
    await pool.query(
      'INSERT INTO order_tracking_events (order_id, event_name, description, event_date, event_time, status) VALUES ($1, $2, $3, $4, $5, $6)',
      [orderId, name, description, date, time, status]
    )
  }
  console.log(`Reference account and order are ready for ${referencePhone}`)
} finally {
  await pool.end()
}