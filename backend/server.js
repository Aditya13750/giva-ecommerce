import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import pkg from 'pg';

dotenv.config();
const { Pool } = pkg;
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined })
  : null;
const accessSecret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const referencePhone = process.env.REFERENCE_PHONE_NUMBER || '9560489607';
const recipientPhone = process.env.REFERENCE_ORDER_PHONE || '8700073364';
let trackingDescriptionColumn = 'description';
let trackingStatusColumn = 'status';

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*' }));
app.use(express.json({ limit: '1mb' }));

const exactProduct = {
  id: 'demo-ring', name: 'GIVA 925 Sterling Silver Charm Finger Ring',
  description: '925 Sterling Silver Charm fingerRing, Adjustable Rings For Women.',
  image_url: '/assets/silver-charm-ring.jpeg', original_price: 5499, selling_price: 1819,
  category: 'Rings', colour: 'Silver', size: 'Adjustable', plating: 'Rhodium',
  rating: 4.2, rating_count: 123,
};

const exactOrder = {
  orderNumber: 'OD339068515100710100', orderDate: '2026-11-05', status: 'Return Cancelled',
  courier: 'Ekart Logistics', trackingId: 'FMPP4444789931',
  subtotal: 1819, discount: 1819, deliveryCharge: 0, finalAmount: 0,
  paymentStatus: 'No payment required', paymentMethod: 'Not Applicable', transactionId: null,
  promotionLabel: 'Simulated 100% Diwali discount',
};

const trackingEvents = [
  { eventName: 'Order Confirmed', eventDate: 'Thursday, 5 November 2026', eventTime: '3:34 AM', eventDescription: 'Your Order has been placed.', details: ['Seller has processed your order. - 4:21 PM', 'Your item has been picked up by delivery partner. - 4:21 PM'], eventStatus: 'completed' },
  { eventName: 'Shipped', eventDate: 'Thursday, 5 November 2026', eventTime: '4:38 PM', eventDescription: 'Your item has been shipped.', details: ['Courier: Ekart Logistics', 'Tracking ID: FMPP4444789931', 'Your item has been received in the hub nearest to you.'], eventStatus: 'completed' },
  { eventName: 'Delivery Attempted', eventDate: 'Friday, 6 November 2026', eventTime: '7:13 PM', eventDescription: 'Delivery agent was unable to deliver your order. Please check again after some time for further updates.', details: [], eventStatus: 'attempted' },
  { eventName: 'Out For Delivery', eventDate: 'Saturday, 7 November 2026', eventTime: '10:13 AM', eventDescription: 'Your item is out for delivery.', details: [], eventStatus: 'completed' },
  { eventName: 'Delivered', eventDate: 'Saturday, 7 November 2026', eventTime: '5:40 PM', eventDescription: 'Your item has been delivered.', details: [], eventStatus: 'completed' },
  { eventName: 'Return Cancelled', eventDate: 'Monday, 9 November 2026', eventTime: '12:58 PM', eventDescription: 'Cancelled on Nov 09.', details: ['Refund Request: Cancelled', 'Return window ended on November 14'], eventStatus: 'cancelled' },
];

async function initializeDemoAccount() {
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN NOT NULL DEFAULT true');
  await pool.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS recipient_name TEXT');
  await pool.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS recipient_phone TEXT');
  await pool.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address TEXT');
  await pool.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_city TEXT');
  await pool.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_state TEXT');
  await pool.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_pincode TEXT');

  const passwordHash = await bcrypt.hash('Reference@123', 12);
  const user = await pool.query(`
    INSERT INTO users (name, phone, password_hash, phone_verified)
    VALUES ('Riya', $1, $2, true)
    ON CONFLICT (phone) DO UPDATE SET
      name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, phone_verified = true
    RETURNING id, name, phone, email, phone_verified
  `, [referencePhone, passwordHash]);

  let product = await pool.query("SELECT id FROM products WHERE name = 'GIVA 925 Sterling Silver Charm Finger Ring' LIMIT 1");
  if (!product.rows[0]) {
    product = await pool.query(`
      INSERT INTO products (name, description, image_url, original_price, selling_price, category)
      VALUES ($1, $2, $3, 5499, 1819, 'Rings') RETURNING id
    `, [exactProduct.name, exactProduct.description, exactProduct.image_url]);
  }
  const order = await pool.query(`
    INSERT INTO orders (
      user_id, order_number, order_date, status, subtotal, discount, delivery_charge,
      final_amount, payment_status, payment_method, record_type, recipient_name,
      recipient_phone, shipping_address
    ) VALUES ($1, $2, '2026-11-05', 'Return Cancelled', 1819, 1819, 0, 0,
      'No payment required', 'Not Applicable', 'demo-reference', 'Riya', $3,
      'R-5 Block E, Neelam Mata Road, Mayur Vihar')
    ON CONFLICT (order_number) DO UPDATE SET
      user_id = EXCLUDED.user_id, status = EXCLUDED.status, subtotal = EXCLUDED.subtotal,
      discount = EXCLUDED.discount, delivery_charge = EXCLUDED.delivery_charge,
      final_amount = EXCLUDED.final_amount, payment_status = EXCLUDED.payment_status,
      payment_method = EXCLUDED.payment_method, recipient_name = EXCLUDED.recipient_name,
      recipient_phone = EXCLUDED.recipient_phone, shipping_address = EXCLUDED.shipping_address
    RETURNING id
  `, [user.rows[0].id, exactOrder.orderNumber, recipientPhone]);

  const orderId = order.rows[0].id;
  await pool.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);
  await pool.query('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, 1, 1819)', [orderId, product.rows[0].id]);

  const eventColumns = await pool.query(`
    SELECT column_name FROM information_schema.columns
    WHERE table_name = 'order_tracking_events'
  `);
  const columns = new Set(eventColumns.rows.map(row => row.column_name));
  trackingDescriptionColumn = columns.has('description') ? 'description' : 'event_description';
  trackingStatusColumn = columns.has('status') ? 'status' : 'event_status';
  await pool.query('DELETE FROM order_tracking_events WHERE order_id = $1', [orderId]);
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
  ];
  for (const [name, description, date, time, status] of events) {
    await pool.query(
      `INSERT INTO order_tracking_events (order_id, event_name, ${trackingDescriptionColumn}, event_date, event_time, ${trackingStatusColumn}) VALUES ($1, $2, $3, $4, $5, $6)`,
      [orderId, name, description, date, time, status]
    );
  }
  console.log(`Reference account and order are ready for ${referencePhone}`);
}

const databaseReady = pool ? initializeDemoAccount() : Promise.resolve();
app.use('/api', async (_req, res, next) => {
  try { await databaseReady; next(); }
  catch (error) { res.status(503).json({ error: 'Database initialization failed' }); }
});

function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Authentication required' });
  try { req.user = jwt.verify(header.slice(7), accessSecret); next(); }
  catch { res.status(401).json({ error: 'Invalid or expired access token' }); }
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: Boolean(pool) }));
app.get('/api/products', async (_req, res) => {
  if (!pool) return res.json([exactProduct]);
  try { const result = await pool.query('SELECT * FROM products ORDER BY name'); res.json(result.rows); }
  catch (error) { res.status(500).json({ error: 'Database unavailable', detail: error.message }); }
});
app.get('/api/products/demo-ring', (_req, res) => res.json(exactProduct));
app.post('/api/auth/login', async (req, res) => {
  const phone = String(req.body.phone || '');
  const result = await pool.query('SELECT id, name, phone, email, password_hash, phone_verified FROM users WHERE phone = $1', [phone]);
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password_hash))) {
    return res.status(401).json({ error: 'Invalid phone number or password' });
  }
  const safeUser = { id: user.id, name: user.name, phone: user.phone, email: user.email, role: 'user', phone_verified: user.phone_verified };
  const accessToken = jwt.sign({ sub: user.id, phone: user.phone, role: 'user' }, accessSecret, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ sub: user.id }, accessSecret, { expiresIn: '7d' });
  res.json({ accessToken, refreshToken, user: safeUser });
});

app.get('/api/orders/OD339068515100710100', authRequired, async (req, res) => {
  const order = await pool.query('SELECT * FROM orders WHERE order_number = $1 AND user_id = $2', [exactOrder.orderNumber, req.user.sub]);
  if (!order.rows[0]) return res.status(404).json({ error: 'Order not found' });
  const events = await pool.query('SELECT * FROM order_tracking_events WHERE order_id = $1 ORDER BY id', [order.rows[0].id]);
  res.json({ ...exactOrder, recipientName: order.rows[0].recipient_name, recipientPhone: order.rows[0].recipient_phone, trackingEvents: events.rows });
});

app.get('/api/orders', authRequired, async (req, res) => {
  const result = await pool.query(`
    SELECT o.*, COALESCE(json_agg(json_build_object(
      'id', p.id, 'name', p.name, 'description', p.description, 'image_url', p.image_url,
      'quantity', oi.quantity, 'selling_price', oi.unit_price, 'original_price', p.original_price
    )) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN products p ON p.id = oi.product_id
    WHERE o.user_id = $1
    GROUP BY o.id
    ORDER BY o.order_date DESC, o.id DESC
  `, [req.user.sub]);
  res.json(result.rows);
});

app.get('/api/orders/:id', authRequired, async (req, res) => {
  const order = await pool.query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [req.params.id, req.user.sub]);
  if (!order.rows[0]) return res.status(404).json({ error: 'Order not found' });
  const [items, events] = await Promise.all([
    pool.query('SELECT oi.*, p.name, p.description, p.image_url, p.category, p.original_price, oi.unit_price AS selling_price FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = $1', [order.rows[0].id]),
    pool.query(`SELECT id, event_name, ${trackingDescriptionColumn} AS description, event_date, event_time, ${trackingStatusColumn} AS status FROM order_tracking_events WHERE order_id = $1 ORDER BY id`, [order.rows[0].id])
  ]);
  res.json({ order: order.rows[0], items: items.rows, events: events.rows });
});

app.post('/api/orders', authRequired, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const requestedItems = req.body.items;
    if (!Array.isArray(requestedItems) || !requestedItems.length || !requestedItems.every(item =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.productId || '') &&
      Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0 && Number(item.quantity) <= 99
    )) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Cart contains an invalid product or quantity' });
    }
    const ids = [...new Set(requestedItems.map(item => item.productId))];
    const products = await client.query('SELECT * FROM products WHERE id = ANY($1::uuid[])', [ids]);
    if (products.rows.length !== ids.length) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'One or more products are no longer available' });
    }
    const recipientName = String(req.body.recipientName || '').trim();
    const recipientPhone = String(req.body.recipientPhone || '');
    if (!recipientName || !/^\d{10}$/.test(recipientPhone)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Recipient name and a valid 10-digit contact number are required' });
    }
    const byId = new Map(products.rows.map(product => [product.id, product]));
    const items = requestedItems.map(item => ({ ...byId.get(item.productId), quantity: Number(item.quantity) }));
    const subtotal = items.reduce((sum, item) => sum + Number(item.selling_price) * item.quantity, 0);
    const deliveryCharge = subtotal >= 999 ? 0 : 49;
    const orderNumber = `GIVA${Date.now()}${crypto.randomInt(100, 999)}`;
    const shipping = req.body.shippingAddress || {};
    const order = await client.query(`
      INSERT INTO orders (user_id, order_number, order_date, status, subtotal, discount,
        delivery_charge, final_amount, payment_status, payment_method, record_type,
        recipient_name, recipient_phone, shipping_address, shipping_city, shipping_state, shipping_pincode)
      VALUES ($1, $2, CURRENT_DATE, 'Confirmed', $3, 0, $4, $5, 'Pending', $6, 'customer', $7, $8, $9, $10, $11, $12)
      RETURNING *
    `, [req.user.sub, orderNumber, subtotal, deliveryCharge, subtotal + deliveryCharge,
      req.body.paymentMethod || 'Razorpay Test', recipientName, recipientPhone,
      shipping.address || null, shipping.city || null, shipping.state || null, shipping.pincode || null]);
    for (const item of items) {
      await client.query('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)', [order.rows[0].id, item.id, item.quantity, item.selling_price]);
    }
    await client.query('COMMIT');
    res.status(201).json({ order: order.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Could not place order' });
  } finally {
    client.release();
  }
});

const port = process.env.PORT || 4000;
if (pool) await databaseReady;
app.listen(port, () => console.log(`GIVA backend listening on http://localhost:${port}`));
