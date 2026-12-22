CREATE TABLE IF NOT EXISTS billing_orders (
  id TEXT PRIMARY KEY,
  buyer TEXT NOT NULL,
  project TEXT NOT NULL,
  store TEXT NOT NULL,
  mode TEXT NOT NULL,
  tier TEXT NOT NULL,
  period TEXT NOT NULL,
  cents INTEGER NOT NULL,
  currency TEXT NOT NULL,
  product TEXT NOT NULL,
  provider_order TEXT,
  created INTEGER NOT NULL,
  settled INTEGER,
  refunded INTEGER,
  UNIQUE(store,mode,provider_order)
);
CREATE INDEX IF NOT EXISTS billing_buyer ON billing_orders(buyer,created);
CREATE TABLE IF NOT EXISTS billing_usage (
  order_id TEXT NOT NULL REFERENCES billing_orders(id),
  cycle INTEGER NOT NULL,
  slot INTEGER NOT NULL,
  card_id TEXT NOT NULL UNIQUE,
  PRIMARY KEY(order_id,cycle,slot)
);
