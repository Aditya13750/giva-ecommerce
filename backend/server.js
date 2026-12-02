import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pkg from 'pg';

dotenv.config();
const { Pool } = pkg;
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined })
  : null;

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*' }));
app.use(express.json({ limit: '1mb' }));

const exactProduct = {
  id: 'demo-ring', name: 'GIVA 925 Sterling Silver Charm Finger Ring',
  description: '925 Sterling Silver Charm fingerRing, Adjustable Rings For Women.',
  image_url: '/assets/product.jpeg', original_price: 5499, selling_price: 1819,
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

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: Boolean(pool) }));
app.get('/api/products', async (_req, res) => {
  if (!pool) return res.json([exactProduct]);
  try { const result = await pool.query('SELECT * FROM products ORDER BY name'); res.json(result.rows); }
  catch (error) { res.status(500).json({ error: 'Database unavailable', detail: error.message }); }
});
app.get('/api/products/demo-ring', (_req, res) => res.json(exactProduct));
app.get('/api/orders/OD339068515100710100', async (_req, res) => {
  if (pool) {
    try {
      const order = await pool.query('SELECT * FROM orders WHERE order_number = $1', [exactOrder.orderNumber]);
      if (order.rows[0]) {
        const events = await pool.query('SELECT * FROM order_tracking_events WHERE order_id = $1', [order.rows[0].id]);
        return res.json({ ...exactOrder, trackingEvents: events.rows });
      }
    } catch (error) {
      return res.status(500).json({ error: 'Database unavailable', detail: error.message });
    }
  }
  res.json({ ...exactOrder, trackingEvents });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`GIVA backend listening on http://localhost:${port}`));
