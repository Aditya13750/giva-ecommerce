CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, email TEXT UNIQUE,
  phone TEXT UNIQUE, password_hash TEXT NOT NULL, phone_verified BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, description TEXT,
  image_url TEXT, original_price NUMERIC(12,2), selling_price NUMERIC(12,2),
  category TEXT, colour TEXT, size TEXT, plating TEXT, rating NUMERIC(3,1), rating_count INTEGER
);
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id),
  order_number TEXT UNIQUE NOT NULL, order_date DATE NOT NULL, status TEXT NOT NULL,
  subtotal NUMERIC(12,2), discount NUMERIC(12,2), delivery_charge NUMERIC(12,2),
  final_amount NUMERIC(12,2), payment_status TEXT, payment_method TEXT, record_type TEXT,
  recipient_name TEXT, recipient_phone TEXT, shipping_address TEXT,
  shipping_city TEXT, shipping_state TEXT, shipping_pincode TEXT
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS recipient_name TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS recipient_phone TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_city TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_state TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_pincode TEXT;
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), order_id UUID REFERENCES orders(id),
  product_id UUID REFERENCES products(id), quantity INTEGER DEFAULT 1, unit_price NUMERIC(12,2)
);
CREATE TABLE IF NOT EXISTS order_tracking_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), order_id UUID REFERENCES orders(id),
  event_name TEXT NOT NULL, event_description TEXT, event_date TEXT, event_time TEXT, event_status TEXT
);
CREATE TABLE IF NOT EXISTS addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id),
  full_name TEXT, phone TEXT, address TEXT, city TEXT, state TEXT, pincode TEXT
);
CREATE TABLE IF NOT EXISTS wishlist (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id), product_id UUID REFERENCES products(id));
CREATE TABLE IF NOT EXISTS cart (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id), product_id UUID REFERENCES products(id), quantity INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS promotions (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, discount_percentage INTEGER, active BOOLEAN DEFAULT true);

INSERT INTO products (name, description, image_url, original_price, selling_price, category, colour, size, plating, rating, rating_count)
VALUES ('GIVA 925 Sterling Silver Charm Finger Ring', '925 Sterling Silver Charm fingerRing, Adjustable Rings For Women.', '/assets/silver-charm-ring.jpeg', 5499, 1819, 'Rings', 'Silver', 'Adjustable', 'Rhodium', 4.2, 123)
ON CONFLICT DO NOTHING;

INSERT INTO orders (order_number, order_date, status, subtotal, discount, delivery_charge, final_amount, payment_status, payment_method, record_type)
VALUES ('OD339068515100710100', '2026-11-05', 'Return Cancelled', 1819, 1819, 0, 0, 'No payment required', 'Not Applicable', 'Imported portfolio/demo record')
ON CONFLICT (order_number) DO NOTHING;

INSERT INTO promotions (name, discount_percentage, active)
VALUES ('Simulated Diwali 100% Discount', 100, true)
ON CONFLICT DO NOTHING;
