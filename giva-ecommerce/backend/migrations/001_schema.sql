CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE, email TEXT UNIQUE, password_hash TEXT NOT NULL,
  phone_verified BOOLEAN NOT NULL DEFAULT false, role TEXT NOT NULL DEFAULT 'user', created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, description TEXT,
  image_url TEXT, original_price NUMERIC(12,2), selling_price NUMERIC(12,2),
  category TEXT, inventory INTEGER NOT NULL DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT, phone TEXT, address TEXT, city TEXT, state TEXT, pincode TEXT
);
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  order_number TEXT UNIQUE NOT NULL, order_date DATE NOT NULL DEFAULT CURRENT_DATE, status TEXT NOT NULL,
  subtotal NUMERIC(12,2), discount NUMERIC(12,2), delivery_charge NUMERIC(12,2), final_amount NUMERIC(12,2),
  payment_status TEXT, payment_method TEXT, record_type TEXT,
  recipient_name TEXT, recipient_phone TEXT, shipping_address TEXT,
  shipping_city TEXT, shipping_state TEXT, shipping_pincode TEXT
);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS recipient_name TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS recipient_phone TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_city TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_state TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_pincode TEXT;
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id), quantity INTEGER NOT NULL DEFAULT 1, unit_price NUMERIC(12,2)
);
CREATE TABLE IF NOT EXISTS order_tracking_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL, description TEXT, event_date TEXT, event_time TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  provider TEXT, transaction_reference TEXT, amount NUMERIC(12,2), status TEXT
);
CREATE TABLE IF NOT EXISTS wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE, UNIQUE(user_id, product_id)
);
CREATE TABLE IF NOT EXISTS cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE, quantity INTEGER NOT NULL DEFAULT 1,
  UNIQUE(user_id, product_id)
);
CREATE TABLE IF NOT EXISTS coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), code TEXT UNIQUE NOT NULL,
  discount_percentage INTEGER NOT NULL, expiry_date DATE, active BOOLEAN DEFAULT true
);
CREATE TABLE IF NOT EXISTS otp_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), phone TEXT NOT NULL, otp_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL, verified BOOLEAN DEFAULT false, attempts INTEGER DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_tracking_order ON order_tracking_events(order_id);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
