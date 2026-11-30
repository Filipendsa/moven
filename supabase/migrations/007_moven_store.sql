-- Migration 007: MOVEN Store (Products with Carousel Images, Likes, Reviews & Pix-only Orders)

CREATE TABLE IF NOT EXISTS store_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  images TEXT[] NOT NULL DEFAULT '{}',
  has_sizes BOOLEAN NOT NULL DEFAULT true,
  likes_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS store_product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES store_products(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS store_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES store_products(id) ON DELETE CASCADE,
  product_title TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  shirt_size TEXT CHECK (shirt_size IS NULL OR shirt_size IN ('PP', 'P', 'M', 'G', 'GG', 'XG')),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  payment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'PAID', 'CANCELED')),
  pix_copy_paste TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_store_reviews_product_id ON store_product_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_store_orders_product_id ON store_orders(product_id);
CREATE INDEX IF NOT EXISTS idx_store_orders_status ON store_orders(payment_status);

ALTER TABLE store_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active store products" ON store_products
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Public read store reviews" ON store_product_reviews
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Admin manage store products" ON store_products
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admin manage store reviews" ON store_product_reviews
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admin manage store orders" ON store_orders
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

-- Seed initial product: Camisa Oficial MOVEN
INSERT INTO store_products (
  id,
  slug,
  title,
  description,
  price_cents,
  images,
  has_sizes,
  likes_count,
  is_active
)
VALUES (
  '00000000-0000-4000-b000-000000000001',
  'camisa-oficial-moven',
  'Camisa Oficial MOVEN',
  'Camisa oficial do MOVEN · Núcleo de Missões UNASP-HT. Tecido confortável, estampa exclusiva da primeira turma e acabamento premium para você vestir a missão no dia a dia.',
  7000,
  ARRAY['/images/moven-logo.jpg'],
  true,
  0,
  true
)
ON CONFLICT (slug) DO NOTHING;
