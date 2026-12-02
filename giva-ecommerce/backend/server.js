import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import Razorpay from 'razorpay'
import { pool } from './config/db.js'
import { authRequired, adminRequired } from './middleware/auth.js'

dotenv.config()
const app = express()
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || true }))
app.use(express.json({ limit: '1mb' }))
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true }))

const accessSecret = process.env.JWT_ACCESS_SECRET || 'development-access-secret-change-me'
const refreshSecret = process.env.JWT_REFRESH_SECRET || 'development-refresh-secret-change-me'

function accessToken(user) { return jwt.sign({ sub: user.id, phone: user.phone, role: user.role }, accessSecret, { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }) }
function refreshToken(user) { return jwt.sign({ sub: user.id }, refreshSecret, { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' }) }

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

app.post('/api/auth/register', async (req, res) => {
  const { name, phone, email, password, confirmPassword } = req.body
  if (!name || !/^\d{10}$/.test(phone || '') || !email || password?.length < 8 || password !== confirmPassword) return res.status(400).json({ error: 'Valid name, 10-digit phone, email and matching 8-character password required' })
  try {
    const password_hash = await bcrypt.hash(password, 12)
    const result = await pool.query(`INSERT INTO users(name,phone,email,password_hash,phone_verified,role) VALUES($1,$2,$3,$4,false,'user') ON CONFLICT(phone) DO NOTHING RETURNING id,name,phone,email,role,phone_verified`, [name, phone, email, password_hash])
    if (!result.rows[0]) return res.status(409).json({ error: 'Phone or email already registered' })
    res.status(201).json({ message: 'Registration created. Verify phone OTP before login.', userId: result.rows[0].id })
  } catch (error) { res.status(500).json({ error: 'Registration failed', detail: error.message }) }
})

app.post('/api/auth/request-otp', async (req, res) => {
  const phone = String(req.body.phone || '')
  if (!/^\d{10}$/.test(phone)) return res.status(400).json({ error: 'Valid 10-digit phone required' })
  const otp = String(Math.floor(100000 + Math.random() * 900000))
  const otp_hash = await bcrypt.hash(otp, 10)
  await pool.query('INSERT INTO otp_verifications(phone,otp_hash,expires_at,verified,attempts) VALUES($1,$2,now()+interval \'10 minutes\',false,0)', [phone, otp_hash])
  res.json({ message: 'OTP sent to registered phone', ...(process.env.NODE_ENV !== 'production' ? { demoOtp: otp } : {}) })
})

app.post('/api/auth/verify-otp', async (req, res) => {
  const { phone, otp } = req.body
  if (!/^\d{10}$/.test(phone || '') || !/^\d{6}$/.test(otp || '')) return res.status(400).json({ error: 'Valid phone and 6-digit OTP required' })
  const result = await pool.query('SELECT * FROM otp_verifications WHERE phone=$1 AND expires_at>now() AND verified=false ORDER BY created_at DESC LIMIT 1', [phone])
  const record = result.rows[0]
  if (!record || !(await bcrypt.compare(otp, record.otp_hash))) return res.status(400).json({ error: 'Invalid or expired OTP' })
  await pool.query('UPDATE otp_verifications SET verified=true,attempts=attempts+1 WHERE id=$1', [record.id])
  await pool.query('UPDATE users SET phone_verified=true WHERE phone=$1', [phone])
  const user = (await pool.query('SELECT id,name,phone,email,role,phone_verified FROM users WHERE phone=$1', [phone])).rows[0]
  if (!user) return res.status(404).json({ error: 'No account registered for this phone' })
  res.json({ accessToken: accessToken(user), refreshToken: refreshToken(user), user })
})

app.post('/api/auth/login', async (req, res) => {
  const { phone, password } = req.body
  const result = await pool.query('SELECT * FROM users WHERE phone=$1', [phone])
  const user = result.rows[0]
  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) return res.status(401).json({ error: 'Invalid phone or password' })
  if (!user.phone_verified) return res.status(403).json({ error: 'Phone verification required' })
  const safe = { id: user.id, name: user.name, phone: user.phone, email: user.email, role: user.role, phone_verified: user.phone_verified }
  res.json({ accessToken: accessToken(safe), refreshToken: refreshToken(safe), user: safe })
})

app.post('/api/auth/refresh', (req, res) => {
  try {
    const payload = jwt.verify(req.body.refreshToken, refreshSecret)
    res.json({ accessToken: jwt.sign({ sub: payload.sub }, accessSecret, { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }) })
  } catch { res.status(401).json({ error: 'Invalid refresh token' }) }
})

app.get('/api/products', async (req, res) => {
  const category = req.query.category
  const search = req.query.search
  let sql = 'SELECT * FROM products WHERE 1=1'; const params = []
  if (category) { params.push(category); sql += ` AND category=$${params.length}` }
  if (search) { params.push(`%${search}%`); sql += ` AND (name ILIKE $${params.length} OR description ILIKE $${params.length})` }
  sql += ' ORDER BY created_at DESC'
  const result = await pool.query(sql, params)
  res.json(result.rows)
})

app.get('/api/products/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM products WHERE id=$1', [req.params.id])
  if (!result.rows[0]) return res.status(404).json({ error: 'Product not found' })
  res.json(result.rows[0])
})

app.get('/api/cart', authRequired, async (req, res) => {
  const result = await pool.query('SELECT c.quantity,p.* FROM cart_items c JOIN products p ON p.id=c.product_id WHERE c.user_id=$1', [req.user.sub])
  res.json(result.rows)
})

app.post('/api/cart', authRequired, async (req, res) => {
  await pool.query('INSERT INTO cart_items(user_id,product_id,quantity) VALUES($1,$2,$3) ON CONFLICT(user_id,product_id) DO UPDATE SET quantity=cart_items.quantity+$3', [req.user.sub, req.body.productId, req.body.quantity || 1])
  res.status(201).json({ message: 'Added to cart' })
})

app.get('/api/wishlist', authRequired, async (req, res) => {
  const result = await pool.query('SELECT p.* FROM wishlists w JOIN products p ON p.id=w.product_id WHERE w.user_id=$1', [req.user.sub])
  res.json(result.rows)
})

app.post('/api/wishlist/:productId', authRequired, async (req, res) => {
  await pool.query('INSERT INTO wishlists(user_id,product_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [req.user.sub, req.params.productId])
  res.status(201).json({ message: 'Added to wishlist' })
})

app.delete('/api/wishlist/:productId', authRequired, async (req, res) => {
  await pool.query('DELETE FROM wishlists WHERE user_id=$1 AND product_id=$2', [req.user.sub, req.params.productId])
  res.json({ message: 'Removed from wishlist' })
})

app.post('/api/orders', authRequired, async (req, res) => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    let orderItems
    if (Array.isArray(req.body.items)) {
      const requestedItems = req.body.items
      const validItems = requestedItems.length > 0 && requestedItems.every(item =>
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.productId || '') &&
        Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0 && Number(item.quantity) <= 99
      )
      if (!validItems) {
        await client.query('ROLLBACK')
        return res.status(400).json({ error: 'Cart contains an invalid product or quantity' })
      }
      const productIds = [...new Set(requestedItems.map(item => item.productId))]
      const products = await client.query('SELECT * FROM products WHERE id=ANY($1::uuid[])', [productIds])
      if (products.rows.length !== productIds.length) {
        await client.query('ROLLBACK')
        return res.status(400).json({ error: 'One or more products are no longer available' })
      }
      const byId = new Map(products.rows.map(product => [product.id, product]))
      orderItems = requestedItems.map(item => ({ ...byId.get(item.productId), quantity: Number(item.quantity) }))
    } else {
      const cart = await client.query('SELECT c.quantity,p.* FROM cart_items c JOIN products p ON p.id=c.product_id WHERE c.user_id=$1', [req.user.sub])
      orderItems = cart.rows
    }
    if (!orderItems.length) { await client.query('ROLLBACK'); return res.status(400).json({ error: 'Cart is empty' }) }
    const recipientName = String(req.body.recipientName || '').trim()
    const recipientPhone = String(req.body.recipientPhone || '')
    if (!recipientName || !/^\d{10}$/.test(recipientPhone)) {
      await client.query('ROLLBACK')
      return res.status(400).json({ error: 'Recipient name and a valid 10-digit contact number are required' })
    }
    const subtotal = orderItems.reduce((sum, item) => sum + Number(item.selling_price) * item.quantity, 0)
    const coupon = req.body.couponCode ? await client.query('SELECT * FROM coupons WHERE code=$1 AND active=true AND (expiry_date IS NULL OR expiry_date>=CURRENT_DATE)', [req.body.couponCode]) : null
    const discount = coupon?.rows[0] ? Math.round(subtotal * Number(coupon.rows[0].discount_percentage) / 100) : 0
    const deliveryCharge = subtotal >= 999 ? 0 : 49
    const finalAmount = subtotal - discount + deliveryCharge
    const orderNumber = `GIVA${Date.now()}${crypto.randomInt(100,999)}`
    const shipping = req.body.shippingAddress || {}
    const order = await client.query(`
      INSERT INTO orders (
        user_id,order_number,status,subtotal,discount,delivery_charge,final_amount,
        payment_status,payment_method,record_type,recipient_name,recipient_phone,
        shipping_address,shipping_city,shipping_state,shipping_pincode
      ) VALUES ($1,$2,'Confirmed',$3,$4,$5,$6,'Pending',$7,'customer',$8,$9,$10,$11,$12,$13)
      RETURNING *
    `, [
      req.user.sub, orderNumber, subtotal, discount, deliveryCharge, finalAmount,
      req.body.paymentMethod || 'Razorpay Test', recipientName, recipientPhone,
      shipping.address || null, shipping.city || null, shipping.state || null, shipping.pincode || null
    ])
    for (const item of orderItems) await client.query('INSERT INTO order_items(order_id,product_id,quantity,unit_price) VALUES($1,$2,$3,$4)', [order.rows[0].id, item.id, item.quantity, item.selling_price])
    await client.query("INSERT INTO order_tracking_events(order_id,event_name,description,event_date,status) VALUES($1,'Confirmed','Your order has been confirmed.',to_char(now(),'FMDD Month YYYY'),'confirmed')", [order.rows[0].id])
    if (!Array.isArray(req.body.items)) await client.query('DELETE FROM cart_items WHERE user_id=$1', [req.user.sub])
    await client.query('COMMIT')
    res.status(201).json({ order: order.rows[0], razorpayRequired: req.body.paymentMethod === 'Razorpay' })
  } catch (error) { await client.query('ROLLBACK'); res.status(500).json({ error: 'Could not place order', detail: error.message } ) } finally { client.release() }
})

app.get('/api/orders', authRequired, async (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1)); const limit = 10; const offset = (page - 1) * limit
  const result = await pool.query(`
    SELECT o.*,
      COALESCE(json_agg(json_build_object(
        'id', p.id, 'name', p.name, 'description', p.description,
        'image_url', p.image_url, 'quantity', oi.quantity, 'selling_price', oi.unit_price,
        'original_price', p.original_price
      )) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN products p ON p.id = oi.product_id
    WHERE o.user_id = $1
    GROUP BY o.id
    ORDER BY o.order_date DESC, o.id DESC
    LIMIT $2 OFFSET $3
  `, [req.user.sub, limit, offset])
  res.json(result.rows)
})

app.get('/api/orders/:id', authRequired, async (req, res) => {
  const order = await pool.query('SELECT * FROM orders WHERE id=$1 AND user_id=$2', [req.params.id, req.user.sub])
  if (!order.rows[0]) return res.status(404).json({ error: 'Order not found' })
  const [items, events] = await Promise.all([
    pool.query('SELECT oi.*,p.name,p.description,p.image_url,p.category,p.original_price,oi.unit_price AS selling_price FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=$1', [order.rows[0].id]),
    pool.query('SELECT * FROM order_tracking_events WHERE order_id=$1 ORDER BY id', [order.rows[0].id])
  ])
  res.json({ order: order.rows[0], items: items.rows, events: events.rows })
})

app.get('/api/admin/users', authRequired, adminRequired, async (_req, res) => {
  const result = await pool.query('SELECT id,name,phone,email,phone_verified,role,created_at FROM users ORDER BY created_at DESC')
  res.json(result.rows)
})

app.get('/api/admin/orders', authRequired, adminRequired, async (_req, res) => {
  const result = await pool.query('SELECT o.*,u.name,u.phone FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.order_date DESC')
  res.json(result.rows)
})

app.patch('/api/admin/orders/:id/status', authRequired, adminRequired, async (req, res) => {
  await pool.query('UPDATE orders SET status=$1 WHERE id=$2', [req.body.status, req.params.id])
  res.json({ message: 'Order status updated' })
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`GIVA ecommerce API listening on ${port}`))
