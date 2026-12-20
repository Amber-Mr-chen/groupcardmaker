CREATE TABLE IF NOT EXISTS checkout_orders (
 id TEXT PRIMARY KEY, buyer TEXT NOT NULL, project TEXT NOT NULL, store TEXT NOT NULL,
 mode TEXT NOT NULL, tier TEXT NOT NULL, period TEXT NOT NULL, cents INTEGER NOT NULL,
 currency TEXT NOT NULL, product TEXT NOT NULL, created_at INTEGER NOT NULL,
 provider_order TEXT, state TEXT NOT NULL DEFAULT 'pending', paid_at INTEGER, paid_until INTEGER,
 UNIQUE(store,mode,provider_order)
);
CREATE INDEX IF NOT EXISTS checkout_buyer ON checkout_orders(buyer,state,created_at);
CREATE TABLE IF NOT EXISTS checkout_events (
 store TEXT NOT NULL, mode TEXT NOT NULL, provider_order TEXT NOT NULL,
 kind TEXT NOT NULL, refund_id TEXT NOT NULL DEFAULT '', cents INTEGER NOT NULL,
 PRIMARY KEY(store,mode,provider_order,kind,refund_id)
);
