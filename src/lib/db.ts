import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// ── Field-Level Encryption for Sensitive Data (DPDP Act 2023 compliance) ──
// DPDP Act 2023: encryption key MUST come from env — no hardcoded fallback in production
const ENCRYPTION_KEY = process.env.FIELD_ENCRYPTION_KEY || (process.env.NODE_ENV === 'production' ? '' : 'tradeai-dev-encryption-key-32chars!!');
const ENCRYPTION_ALGORITHM = 'aes-256-gcm';

function getEncryptionKey(): Buffer {
  if (!ENCRYPTION_KEY) {
    throw new Error('FIELD_ENCRYPTION_KEY is not set — refusing to process sensitive data with an empty key.');
  }
  return crypto.createHash('sha256').update(ENCRYPTION_KEY).digest();
}

// Deterministic keyed hash used as a blind index so encrypted fields (which use a
// random IV and are therefore non-deterministic) can still be looked up by value.
export function hashField(value: string): string {
  if (!value) return '';
  if (!ENCRYPTION_KEY) {
    throw new Error('FIELD_ENCRYPTION_KEY is not set — cannot compute blind index.');
  }
  return crypto.createHmac('sha256', ENCRYPTION_KEY).update(value.trim().toUpperCase()).digest('hex');
}

export function encryptField(plaintext: string): string {
  if (!plaintext) return '';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, getEncryptionKey(), iv);
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

export function decryptField(ciphertext: string): string {
  if (!ciphertext) return '';
  const parts = ciphertext.split(':');
  // Encrypted values have the exact shape iv:authTag:cipher (all hex). Anything
  // else is legacy plaintext and is returned unchanged.
  if (parts.length !== 3 || !/^[0-9a-f]+$/i.test(parts[0]) || !/^[0-9a-f]+$/i.test(parts[1])) {
    return ciphertext;
  }
  try {
    const [ivHex, authTagHex, encrypted] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, getEncryptionKey(), iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    // A value in the encrypted format that fails to decrypt indicates key rotation
    // or data corruption — surface it instead of silently returning ciphertext.
    console.error('[db] decryptField failed on an encrypted-format value:', err instanceof Error ? err.message : err);
    return ciphertext;
  }
}

// DATABASE_PATH lets the SQLite file live on a mounted persistent disk (e.g. a
// Render disk at /var/data) instead of the ephemeral project dir, which is wiped
// on every deploy. Set DATABASE_PATH=/var/data/tradeai.db in production.
const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'tradeai.db');

let db: Database.Database;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initDb();
  }
  return db;
}

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      role TEXT DEFAULT 'EXPORTER',
      user_type TEXT DEFAULT 'indian_exporter',
      country TEXT DEFAULT 'India',
      company_website TEXT,
      trust_score INTEGER DEFAULT 0,
      is_verified INTEGER DEFAULT 0,
      languages TEXT DEFAULT '["English"]',
      profile_image TEXT,
      city TEXT,
      state TEXT,
      export_categories TEXT DEFAULT '[]',
      target_markets TEXT DEFAULT '[]',
      years_in_business INTEGER DEFAULT 0,
      total_trades INTEGER DEFAULT 0,
      response_rate INTEGER DEFAULT 100,
      avg_response_time TEXT DEFAULT '< 24 hours',
      bio TEXT,
      gstin TEXT,
      iec_code TEXT,
      pan_number TEXT,
      msme_registered INTEGER DEFAULT 0,
      kyc_status TEXT DEFAULT 'NONE',
      subscription_tier TEXT DEFAULT 'FREE',
      queries_used INTEGER DEFAULT 0,
      query_limit INTEGER DEFAULT 10,
      bot_queries_used INTEGER DEFAULT 0,
      query_cycle_start TEXT DEFAULT (datetime('now')),
      gst_verified INTEGER DEFAULT 0,
      iec_verified INTEGER DEFAULT 0,
      verification_status TEXT DEFAULT 'unverified',
      admin_flags TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS query_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      tool_name TEXT NOT NULL,
      input_data TEXT,
      output_data TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS ai_query_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      query TEXT NOT NULL,
      category TEXT,
      model_used TEXT,
      confidence_score INTEGER,
      verified INTEGER DEFAULT 0,
      response_time_ms INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS marketplace_listings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      product TEXT NOT NULL,
      hs_code TEXT,
      quantity TEXT,
      price TEXT,
      currency TEXT DEFAULT 'USD',
      country TEXT,
      description TEXT,
      status TEXT DEFAULT 'ACTIVE',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- ── B2B Marketplace: Product Listings (detailed) ──
    CREATE TABLE IF NOT EXISTS product_listings (
      id TEXT PRIMARY KEY,
      seller_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      hs_code TEXT,
      category TEXT,
      min_order_qty INTEGER DEFAULT 1,
      unit TEXT DEFAULT 'pieces',
      price_min REAL,
      price_max REAL,
      currency TEXT DEFAULT 'USD',
      specifications TEXT DEFAULT '{}',
      images TEXT DEFAULT '[]',
      description TEXT,
      origin_state TEXT,
      certifications TEXT DEFAULT '[]',
      is_active INTEGER DEFAULT 1,
      views INTEGER DEFAULT 0,
      inquiries_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (seller_id) REFERENCES users(id)
    );

    -- ── B2B Marketplace: Buying Requirements ──
    CREATE TABLE IF NOT EXISTS buying_requirements (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      category TEXT,
      quantity INTEGER,
      unit TEXT DEFAULT 'pieces',
      target_price REAL,
      currency TEXT DEFAULT 'USD',
      delivery_port TEXT,
      deadline TEXT,
      description TEXT,
      specifications TEXT,
      status TEXT DEFAULT 'ACTIVE',
      matched_sellers TEXT DEFAULT '[]',
      responses_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (buyer_id) REFERENCES users(id)
    );

    -- ── B2B Marketplace: Seller Leads (when exporters respond to requirements) ──
    CREATE TABLE IF NOT EXISTS seller_leads (
      id TEXT PRIMARY KEY,
      requirement_id TEXT NOT NULL,
      seller_id TEXT NOT NULL,
      message TEXT,
      price_offered REAL,
      currency TEXT DEFAULT 'USD',
      delivery_time TEXT,
      status TEXT DEFAULT 'PENDING',
      paid_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (requirement_id) REFERENCES buying_requirements(id),
      FOREIGN KEY (seller_id) REFERENCES users(id)
    );

    -- ── B2B Marketplace: Inquiries (buyer→seller on specific products) ──
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      seller_id TEXT NOT NULL,
      product_id TEXT,
      subject TEXT,
      message TEXT NOT NULL,
      quantity_needed INTEGER,
      target_price REAL,
      status TEXT DEFAULT 'PENDING',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (buyer_id) REFERENCES users(id),
      FOREIGN KEY (seller_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES product_listings(id)
    );

    -- ── B2B Marketplace: Inquiry Messages (thread per inquiry) ──
    CREATE TABLE IF NOT EXISTS inquiry_messages (
      id TEXT PRIMARY KEY,
      inquiry_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (inquiry_id) REFERENCES inquiries(id),
      FOREIGN KEY (sender_id) REFERENCES users(id)
    );

    -- ── B2B Marketplace: Trade Reviews ──
    CREATE TABLE IF NOT EXISTS trade_reviews (
      id TEXT PRIMARY KEY,
      reviewer_id TEXT NOT NULL,
      reviewee_id TEXT NOT NULL,
      inquiry_id TEXT,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      trade_value REAL,
      currency TEXT DEFAULT 'USD',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (reviewer_id) REFERENCES users(id),
      FOREIGN KEY (reviewee_id) REFERENCES users(id)
    );

    -- ── B2B Marketplace: Saved Suppliers (buyer bookmarks) ──
    CREATE TABLE IF NOT EXISTS saved_suppliers (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      seller_id TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (buyer_id) REFERENCES users(id),
      FOREIGN KEY (seller_id) REFERENCES users(id),
      UNIQUE(buyer_id, seller_id)
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      sender_id TEXT NOT NULL,
      receiver_id TEXT NOT NULL,
      listing_id TEXT,
      subject TEXT,
      content TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (sender_id) REFERENCES users(id),
      FOREIGN KEY (receiver_id) REFERENCES users(id),
      FOREIGN KEY (listing_id) REFERENCES marketplace_listings(id)
    );

    CREATE TABLE IF NOT EXISTS email_verification_tokens (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      token TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_email_verify_email ON email_verification_tokens(email);

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      token TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_reset_tokens_email ON password_reset_tokens(email);

    -- Performance indexes
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_user_type ON users(user_type);
    CREATE INDEX IF NOT EXISTS idx_users_trust_score ON users(trust_score);
    CREATE INDEX IF NOT EXISTS idx_users_is_verified ON users(is_verified);
    CREATE INDEX IF NOT EXISTS idx_query_logs_user_id ON query_logs(user_id);
    CREATE INDEX IF NOT EXISTS idx_query_logs_created_at ON query_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_ai_query_logs_user_id ON ai_query_logs(user_id);
    CREATE INDEX IF NOT EXISTS idx_ai_query_logs_created_at ON ai_query_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_listings(status);
    CREATE INDEX IF NOT EXISTS idx_marketplace_type_status ON marketplace_listings(type, status);
    CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);
    CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
    CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id);
    CREATE INDEX IF NOT EXISTS idx_messages_unread ON messages(receiver_id, is_read);
    -- B2B Marketplace indexes
    CREATE INDEX IF NOT EXISTS idx_product_listings_seller ON product_listings(seller_id);
    CREATE INDEX IF NOT EXISTS idx_product_listings_category ON product_listings(category);
    CREATE INDEX IF NOT EXISTS idx_product_listings_active ON product_listings(is_active);
    CREATE INDEX IF NOT EXISTS idx_product_listings_hs ON product_listings(hs_code);
    CREATE INDEX IF NOT EXISTS idx_buying_reqs_buyer ON buying_requirements(buyer_id);
    CREATE INDEX IF NOT EXISTS idx_buying_reqs_status ON buying_requirements(status);
    CREATE INDEX IF NOT EXISTS idx_buying_reqs_category ON buying_requirements(category);
    CREATE INDEX IF NOT EXISTS idx_seller_leads_req ON seller_leads(requirement_id);
    CREATE INDEX IF NOT EXISTS idx_seller_leads_seller ON seller_leads(seller_id);
    CREATE INDEX IF NOT EXISTS idx_inquiries_buyer ON inquiries(buyer_id);
    CREATE INDEX IF NOT EXISTS idx_inquiries_seller ON inquiries(seller_id);
    CREATE INDEX IF NOT EXISTS idx_inquiries_product ON inquiries(product_id);
    CREATE INDEX IF NOT EXISTS idx_inquiry_msgs_inquiry ON inquiry_messages(inquiry_id);
    CREATE INDEX IF NOT EXISTS idx_trade_reviews_reviewee ON trade_reviews(reviewee_id);
    CREATE INDEX IF NOT EXISTS idx_saved_suppliers_buyer ON saved_suppliers(buyer_id);

    -- ── Phase 1: Bill of Lading / Shipment Database ──
    CREATE TABLE IF NOT EXISTS bol_companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      canonical_name TEXT NOT NULL,
      name_variants TEXT DEFAULT '[]',
      gstin TEXT,
      iec_code TEXT,
      pan TEXT,
      company_type TEXT DEFAULT 'importer',
      city TEXT,
      state TEXT,
      country TEXT DEFAULT 'India',
      first_seen_date TEXT,
      last_seen_date TEXT,
      total_shipments INTEGER DEFAULT 0,
      total_import_value_usd REAL DEFAULT 0,
      total_export_value_usd REAL DEFAULT 0,
      top_hs_codes TEXT DEFAULT '[]',
      top_trade_partners TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS shipments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shipment_date TEXT NOT NULL,
      direction TEXT NOT NULL CHECK (direction IN ('import', 'export')),
      hs_code TEXT NOT NULL,
      hs_description TEXT,
      importer_name TEXT,
      importer_id INTEGER REFERENCES bol_companies(id),
      exporter_name TEXT,
      exporter_id INTEGER REFERENCES bol_companies(id),
      origin_country TEXT,
      destination_country TEXT,
      port_of_loading TEXT,
      port_of_discharge TEXT,
      quantity REAL,
      quantity_unit TEXT,
      gross_weight_kg REAL,
      declared_value_usd REAL,
      declared_value_inr REAL,
      currency TEXT,
      vessel_name TEXT,
      container_count INTEGER,
      bol_number TEXT,
      data_source TEXT,
      raw_data TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS shipment_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      alert_type TEXT NOT NULL CHECK (alert_type IN ('company', 'hs_code', 'trade_route')),
      alert_value TEXT NOT NULL,
      alert_label TEXT,
      last_checked_at TEXT,
      last_new_shipment_at TEXT,
      email_notify INTEGER DEFAULT 1,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Shipment indexes
    CREATE INDEX IF NOT EXISTS idx_shipments_hs_code ON shipments(hs_code);
    CREATE INDEX IF NOT EXISTS idx_shipments_importer_id ON shipments(importer_id);
    CREATE INDEX IF NOT EXISTS idx_shipments_exporter_id ON shipments(exporter_id);
    CREATE INDEX IF NOT EXISTS idx_shipments_date ON shipments(shipment_date);
    CREATE INDEX IF NOT EXISTS idx_shipments_direction ON shipments(direction);
    CREATE INDEX IF NOT EXISTS idx_shipments_origin ON shipments(origin_country);
    CREATE INDEX IF NOT EXISTS idx_shipments_destination ON shipments(destination_country);
    CREATE INDEX IF NOT EXISTS idx_shipments_hs_date ON shipments(hs_code, shipment_date);
    CREATE INDEX IF NOT EXISTS idx_shipments_bol ON shipments(bol_number);
    CREATE INDEX IF NOT EXISTS idx_bol_companies_canonical ON bol_companies(canonical_name);
    CREATE INDEX IF NOT EXISTS idx_bol_companies_iec ON bol_companies(iec_code);
    CREATE INDEX IF NOT EXISTS idx_bol_companies_gstin ON bol_companies(gstin);
    CREATE INDEX IF NOT EXISTS idx_shipment_alerts_user ON shipment_alerts(user_id);
    CREATE INDEX IF NOT EXISTS idx_shipment_alerts_active ON shipment_alerts(is_active);

    -- FTS5 full-text search for shipments
    CREATE VIRTUAL TABLE IF NOT EXISTS shipments_fts USING fts5(
      importer_name,
      exporter_name,
      hs_description,
      hs_code UNINDEXED,
      content='shipments',
      content_rowid='id'
    );

    -- ── Payments: Razorpay orders + subscriptions ──
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      razorpay_order_id TEXT UNIQUE NOT NULL,
      razorpay_payment_id TEXT,
      razorpay_signature TEXT,
      plan TEXT NOT NULL,
      amount_paise INTEGER NOT NULL,
      currency TEXT DEFAULT 'INR',
      status TEXT DEFAULT 'CREATED',
      billing_cycle TEXT DEFAULT 'monthly',
      period_start TEXT,
      period_end TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      paid_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
    CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(razorpay_order_id);
    CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

    -- ── Official ITC-HS grounding reference (GST + BCD + policy per HS code) ──
    -- Populated from official CBIC/DGFT datasets via scripts/ingest-hs-reference.ts.
    -- Every rate carries a source + effective_date so it can be shown as verified,
    -- not an AI estimate.
    CREATE TABLE IF NOT EXISTS hs_reference (
      hs_code TEXT PRIMARY KEY,
      description TEXT NOT NULL,
      gst_rate REAL,
      bcd_rate REAL,
      policy TEXT,
      source TEXT NOT NULL,
      effective_date TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_hs_reference_code ON hs_reference(hs_code);

    -- ── AI Trade Agent: multi-step workflows ──
    CREATE TABLE IF NOT EXISTS trade_workflows (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      intent TEXT NOT NULL,
      product TEXT NOT NULL,
      quantity TEXT,
      destination TEXT,
      origin TEXT,
      steps TEXT DEFAULT '[]',
      status TEXT DEFAULT 'IN_PROGRESS',
      created_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_workflows_user ON trade_workflows(user_id);
    CREATE INDEX IF NOT EXISTS idx_workflows_status ON trade_workflows(status);
  `);

  // ── Migrate existing users table (add new columns if missing) ──
  migrateUsersTable();

  // Auto-seed demo accounts if database is empty (for fresh deployments)
  autoSeed();

  // Ensure admin password matches ADMIN_PASSWORD env var on every startup
  syncAdminPassword();

  // Populate the marketplace from real customs exporter records when available
  // (no-op until bol_companies is ingested on a persistent DB).
  try {
    const n = seedMarketplaceFromBolCompanies();
    if (n > 0) console.log(`[TradeAI] Seeded ${n} unclaimed supplier profiles from customs records.`);
  } catch { /* non-fatal */ }
}

// The admin logs in via an env fast-path (auth.ts) that assigns this fixed id
// without a DB lookup. The admin's users row MUST use the same id, or every
// FK-referencing write by the admin (workflows, listings, messages) fails.
export const ADMIN_USER_ID = 'admin-master';

// ── Sync admin password from env on every startup ──
function syncAdminPassword() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) return;

  const user = db.prepare('SELECT id, password FROM users WHERE email = ?').get(adminEmail) as { id: string; password: string } | undefined;

  if (!user) {
    // Admin doesn't exist (DB was wiped on redeploy) — create them
    const masterId = ADMIN_USER_ID;
    db.prepare(`INSERT INTO users (id, name, email, password, company, role, user_type, subscription_tier, query_limit, queries_used, kyc_status, trust_score, is_verified, gst_verified, iec_verified, city, state, years_in_business, total_trades, bio, export_categories) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(masterId, process.env.ADMIN_NAME || 'Admin', adminEmail, bcrypt.hashSync(adminPassword, 12), process.env.ADMIN_COMPANY || 'TradeAI India', 'EXPORTER', 'indian_exporter', 'ENTERPRISE', 999999, 0, 'ELITE', 95, 1, 1, 1, 'Mumbai', 'Maharashtra', 10, 250, 'Platform admin and verified exporter.', '["Technology","Software"]');
    console.log('[TradeAI] Admin account auto-created from env vars.');
    return;
  }

  // Force-update admin to ENTERPRISE with unlimited access. We intentionally do
  // NOT change the row id here — an existing admin may have FK-dependent rows,
  // and changing the PK would orphan them. Fresh boots hit the create branch
  // above, which already assigns ADMIN_USER_ID.
  const hashed = bcrypt.hashSync(adminPassword, 12);
  db.prepare('UPDATE users SET password = ?, subscription_tier = ?, query_limit = ?, kyc_status = ?, is_verified = ?, trust_score = ? WHERE email = ?')
    .run(hashed, 'ENTERPRISE', 999999, 'ELITE', 1, 95, adminEmail);
  console.log('[TradeAI] Admin account synced (ENTERPRISE, unlimited access).');
}

// ── Force create/reset admin from env vars (callable from API) ──
export function forceCreateAdmin(): { success: boolean; message: string; email?: string } {
  const d = getDb();
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return { success: false, message: 'ADMIN_EMAIL or ADMIN_PASSWORD env vars not set on server.' };
  }

  // Delete existing admin and recreate fresh
  d.prepare('DELETE FROM users WHERE email = ?').run(adminEmail);

  const masterId = ADMIN_USER_ID;
  d.prepare(`INSERT INTO users (id, name, email, password, company, role, user_type, subscription_tier, query_limit, queries_used, kyc_status, trust_score, is_verified, gst_verified, iec_verified, city, state, years_in_business, total_trades, bio, export_categories) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(masterId, process.env.ADMIN_NAME || 'Admin', adminEmail, bcrypt.hashSync(adminPassword, 12), process.env.ADMIN_COMPANY || 'TradeAI India', 'EXPORTER', 'indian_exporter', 'ENTERPRISE', 999999, 0, 'ELITE', 95, 1, 1, 1, 'Mumbai', 'Maharashtra', 10, 250, 'Platform admin.', '["Technology","Software"]');

  console.log('[TradeAI] Admin account force-created via API.');
  return { success: true, message: 'Admin account created with ENTERPRISE access and unlimited queries.', email: adminEmail };
}

// ── Safe migration: add new columns to existing users table ──
function migrateUsersTable() {
  const cols = db.prepare("PRAGMA table_info(users)").all() as { name: string }[];
  const existing = new Set(cols.map(c => c.name));
  const newCols: [string, string][] = [
    ['user_type', "TEXT DEFAULT 'indian_exporter'"],
    ['country', "TEXT DEFAULT 'India'"],
    ['company_website', 'TEXT'],
    ['trust_score', 'INTEGER DEFAULT 0'],
    ['is_verified', 'INTEGER DEFAULT 0'],
    ['languages', "TEXT DEFAULT '[\"English\"]'"],
    ['profile_image', 'TEXT'],
    ['city', 'TEXT'],
    ['state', 'TEXT'],
    ['export_categories', "TEXT DEFAULT '[]'"],
    ['target_markets', "TEXT DEFAULT '[]'"],
    ['years_in_business', 'INTEGER DEFAULT 0'],
    ['total_trades', 'INTEGER DEFAULT 0'],
    ['response_rate', 'INTEGER DEFAULT 100'],
    ['avg_response_time', "TEXT DEFAULT '< 24 hours'"],
    ['bio', 'TEXT'],
    ['msme_registered', 'INTEGER DEFAULT 0'],
    ['gstin_hash', 'TEXT'],
    ['iec_hash', 'TEXT'],
  ];
  for (const [name, def] of newCols) {
    if (!existing.has(name)) {
      db.exec(`ALTER TABLE users ADD COLUMN ${name} ${def}`);
    }
  }
}

// Turn real India-customs exporter records (bol_companies) into unclaimed
// marketplace supplier profiles, so the marketplace is populated with genuine
// firms buyers can find and claim. No-ops until bol_companies is ingested
// (scripts/ingest-bol-data.ts) on a persistent DB. Idempotent.
export function seedMarketplaceFromBolCompanies(limit = 200): number {
  const d = getDb();
  let companies: Array<{
    id: number; canonical_name: string; gstin: string | null; iec_code: string | null;
    city: string | null; state: string | null; country: string | null;
    top_hs_codes: string; total_export_value_usd: number; total_shipments: number;
  }> = [];
  try {
    companies = d.prepare(`
      SELECT id, canonical_name, gstin, iec_code, city, state, country, top_hs_codes,
             total_export_value_usd, total_shipments
      FROM bol_companies
      WHERE company_type = 'exporter' OR total_export_value_usd > 0
      ORDER BY total_export_value_usd DESC
      LIMIT ?
    `).all(limit) as typeof companies;
  } catch { return 0; } // table missing / empty
  if (companies.length === 0) return 0;

  const hashed = bcrypt.hashSync('unclaimed-' + crypto.randomUUID(), 10);
  const insertUser = d.prepare(`INSERT INTO users (id, name, email, password, company, role, user_type, city, state, country, trust_score, is_verified, gst_verified, iec_verified, export_categories, bio, subscription_tier, query_limit) VALUES (?, ?, ?, ?, ?, 'EXPORTER', 'indian_exporter', ?, ?, ?, ?, 0, ?, ?, '[]', ?, 'FREE', 10)`);
  const insertProduct = d.prepare(`INSERT INTO product_listings (id, seller_id, product_name, hs_code, category, currency, description, origin_state, is_active) VALUES (?, ?, ?, ?, 'General', 'USD', ?, ?, 1)`);

  let created = 0;
  const txn = d.transaction(() => {
    for (const c of companies) {
      const email = `bol-${c.id}@unclaimed.tradeai.in`;
      if (d.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) continue; // already seeded
      const userId = crypto.randomUUID();
      insertUser.run(
        userId, c.canonical_name, email, hashed, c.canonical_name, c.city, c.state, c.country || 'India',
        Math.min(60 + Math.floor((c.total_shipments || 0) / 10), 90),
        c.gstin ? 1 : 0, c.iec_code ? 1 : 0,
        'Unclaimed exporter profile derived from India customs shipment records. Claim this profile to manage it.',
      );
      created++;
      let hsList: string[] = [];
      try { hsList = JSON.parse(c.top_hs_codes || '[]'); } catch { /* ignore */ }
      for (const hs of hsList.slice(0, 3)) {
        insertProduct.run(crypto.randomUUID(), userId, `Export product (HS ${hs})`, hs,
          `Exporter of HS ${hs}, per India customs shipment history. Contact to request catalogue and pricing.`, c.state);
      }
    }
  });
  txn();
  return created;
}

function autoSeed() {
  // Only seed if explicitly enabled via environment variable
  if (process.env.ENABLE_DEMO_SEED !== 'true') return;

  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count > 0) return; // Already seeded

  console.log('[TradeAI] Empty database detected — seeding B2B marketplace data...');

  const demoPassword = process.env.DEMO_PASSWORD;
  if (!demoPassword) {
    console.warn('[TradeAI] DEMO_PASSWORD env var not set — skipping seed.');
    return;
  }
  const hashedPwd = bcrypt.hashSync(demoPassword, 12);

  // ── Admin account ──
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const masterId = ADMIN_USER_ID;
    db.prepare(`INSERT INTO users (id, name, email, password, company, role, user_type, subscription_tier, query_limit, kyc_status, trust_score, is_verified, gst_verified, iec_verified, city, state, years_in_business, total_trades, bio, export_categories) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(masterId, process.env.ADMIN_NAME || 'Admin', adminEmail, bcrypt.hashSync(adminPassword, 12), process.env.ADMIN_COMPANY || 'TradeAI India', 'EXPORTER', 'indian_exporter', 'ENTERPRISE', 999999, 'ELITE', 95, 1, 1, 1, 'Mumbai', 'Maharashtra', 10, 250, 'Platform admin and verified exporter.', '["Technology","Software"]');
    console.log('[TradeAI] Admin account created.');
  }

  // ── 10 Sample Indian Exporters ──
  const exporters = [
    { name: 'Rajesh Kumar', email: 'rajesh@kumarexports.in', company: 'Kumar Exports Pvt Ltd', city: 'Mumbai', state: 'Maharashtra', years: 12, trades: 340, trust: 92, categories: ['Textiles', 'Garments'], bio: 'Leading textile exporter with 12+ years experience. Specialized in cotton and silk fabrics for global markets.', gst: 1, iec: 1, msme: 1 },
    { name: 'Priya Mehta', email: 'priya@saffronspices.in', company: 'Saffron Spice Co.', city: 'Kochi', state: 'Kerala', years: 8, trades: 180, trust: 85, categories: ['Spices', 'Agriculture'], bio: 'Premium Indian spice exporter. FSSAI certified. Direct sourcing from farms across Kerala and Karnataka.', gst: 1, iec: 1, msme: 0 },
    { name: 'Vikram Patel', email: 'vikram@patelchem.in', company: 'Patel Chemicals Ltd', city: 'Ahmedabad', state: 'Gujarat', years: 15, trades: 520, trust: 88, categories: ['Chemicals', 'Pharmaceuticals'], bio: 'ISO 9001:2015 certified chemical manufacturer and exporter. Supply to 40+ countries.', gst: 1, iec: 1, msme: 1 },
    { name: 'Anita Reddy', email: 'anita@reddygems.in', company: 'Reddy Gems & Jewelry', city: 'Jaipur', state: 'Rajasthan', years: 20, trades: 750, trust: 95, categories: ['Gems & Jewelry'], bio: 'Third-generation gem exporter. GIA certified. Specializing in emeralds, rubies and diamond jewelry.', gst: 1, iec: 1, msme: 0 },
    { name: 'Suresh Agarwal', email: 'suresh@agriking.in', company: 'AgriKing Exports', city: 'Indore', state: 'Madhya Pradesh', years: 6, trades: 95, trust: 72, categories: ['Agriculture', 'Spices'], bio: 'Organic farm produce exporter. APEDA registered. Specializing in soybean, wheat and pulses.', gst: 1, iec: 1, msme: 1 },
    { name: 'Deepa Iyer', email: 'deepa@silkhouse.in', company: 'Silk House India', city: 'Bengaluru', state: 'Karnataka', years: 10, trades: 210, trust: 82, categories: ['Textiles', 'Handicrafts'], bio: 'Handloom silk sarees and fabrics. Working with 500+ weavers across South India.', gst: 1, iec: 0, msme: 1 },
    { name: 'Rohit Sharma', email: 'rohit@techparts.in', company: 'TechParts India', city: 'Chennai', state: 'Tamil Nadu', years: 5, trades: 60, trust: 65, categories: ['Electronics', 'Machinery'], bio: 'Auto parts and electronic components manufacturer-exporter. IATF 16949 certified.', gst: 1, iec: 1, msme: 1 },
    { name: 'Meena Nair', email: 'meena@ayurvedicworld.in', company: 'Ayurvedic World Exports', city: 'Thrissur', state: 'Kerala', years: 7, trades: 130, trust: 78, categories: ['Pharmaceuticals', 'Agriculture'], bio: 'GMP certified Ayurvedic and herbal product exporter. WHO-GMP certified manufacturing unit.', gst: 1, iec: 1, msme: 0 },
    { name: 'Arjun Singh', email: 'arjun@singhsteel.in', company: 'Singh Steel Works', city: 'Ludhiana', state: 'Punjab', years: 18, trades: 400, trust: 90, categories: ['Machinery', 'Electronics'], bio: 'Steel and iron products manufacturer-exporter. BIS certified. Supply to construction and auto sectors globally.', gst: 1, iec: 1, msme: 1 },
    { name: 'Kavita Joshi', email: 'kavita@leathercraft.in', company: 'LeatherCraft India', city: 'Kanpur', state: 'Uttar Pradesh', years: 9, trades: 155, trust: 76, categories: ['Textiles', 'Handicrafts'], bio: 'Premium leather goods exporter. Eco-friendly tanning. CLE member.', gst: 1, iec: 1, msme: 1 },
    { name: 'Bhaskar Das', email: 'bhaskar@assamteahouse.in', company: 'Assam Tea House', city: 'Dibrugarh', state: 'Assam', years: 22, trades: 610, trust: 93, categories: ['Agriculture', 'Spices'], bio: 'Orthodox and CTC Assam tea exporter. Tea Board registered. Direct from own estates and auction centres.', gst: 1, iec: 1, msme: 0 },
    { name: 'Lakshmi Rao', email: 'lakshmi@coorgcoffee.in', company: 'Coorg Coffee Exports', city: 'Madikeri', state: 'Karnataka', years: 14, trades: 260, trust: 87, categories: ['Agriculture'], bio: 'Arabica and Robusta green coffee beans from Coorg. Rainforest Alliance & Fairtrade certified.', gst: 1, iec: 1, msme: 1 },
    { name: 'Naveen Prasad', email: 'naveen@bluewaveseafood.in', company: 'Blue Wave Seafood', city: 'Visakhapatnam', state: 'Andhra Pradesh', years: 11, trades: 320, trust: 84, categories: ['Agriculture'], bio: 'Frozen shrimp and marine products exporter. HACCP, BAP & EU-approved processing facility.', gst: 1, iec: 1, msme: 0 },
    { name: 'Farhan Khan', email: 'farhan@agrafootwear.in', company: 'Agra Footwear Co.', city: 'Agra', state: 'Uttar Pradesh', years: 16, trades: 430, trust: 81, categories: ['Textiles', 'Handicrafts'], bio: 'Leather and PU footwear manufacturer-exporter. CFC certified. OEM for European brands.', gst: 1, iec: 1, msme: 1 },
    { name: 'Harish Bhatt', email: 'harish@rajkotengg.in', company: 'Rajkot Engineering Works', city: 'Rajkot', state: 'Gujarat', years: 19, trades: 540, trust: 89, categories: ['Machinery', 'Electronics'], bio: 'CNC-machined auto & pump components exporter. IATF 16949 certified. Casting and forging capabilities.', gst: 1, iec: 1, msme: 1 },
  ];

  const exporterIds: string[] = [];
  for (const e of exporters) {
    const id = crypto.randomUUID();
    exporterIds.push(id);
    db.prepare(`INSERT INTO users (id, name, email, password, company, role, user_type, city, state, years_in_business, total_trades, trust_score, is_verified, gst_verified, iec_verified, msme_registered, export_categories, bio, response_rate, avg_response_time, subscription_tier, query_limit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(id, e.name, e.email, hashedPwd, e.company, 'EXPORTER', 'indian_exporter', e.city, e.state, e.years, e.trades, e.trust, 1, e.gst, e.iec, e.msme, JSON.stringify(e.categories), e.bio, 85 + Math.floor(Math.random() * 15), '< 24 hours', 'FREE', 10);
  }

  // ── 5 Sample Global Buyers ──
  const buyers = [
    { name: 'Ahmed Al-Rashid', email: 'ahmed@dubaitrading.ae', company: 'Dubai Trading Corp', country: 'UAE', languages: ['English', 'Arabic'] },
    { name: 'Sarah Chen', email: 'sarah@chinamart.cn', company: 'ChinaMart International', country: 'China', languages: ['English', 'Mandarin'] },
    { name: 'James Wilson', email: 'james@ukimports.co.uk', company: 'UK Imports Ltd', country: 'United Kingdom', languages: ['English'] },
    { name: 'Maria Santos', email: 'maria@braziltrade.br', company: 'Brazil Trade Solutions', country: 'Brazil', languages: ['English', 'Portuguese'] },
    { name: 'Klaus Mueller', email: 'klaus@germangoods.de', company: 'German Goods GmbH', country: 'Germany', languages: ['English', 'German'] },
  ];

  const buyerIds: string[] = [];
  for (const b of buyers) {
    const id = crypto.randomUUID();
    buyerIds.push(id);
    db.prepare(`INSERT INTO users (id, name, email, password, company, role, user_type, country, languages, subscription_tier, query_limit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(id, b.name, b.email, hashedPwd, b.company, 'IMPORTER', 'global_buyer', b.country, JSON.stringify(b.languages), 'FREE', 0);
  }

  // ── 20 Sample Product Listings ──
  const products = [
    { seller: 0, name: 'Premium Basmati Rice 1121 Sella', hs: '1006.30', cat: 'Agriculture', moq: 25, unit: 'MT', pMin: 1100, pMax: 1350, desc: 'Premium quality 1121 Sella Basmati Rice. Length 8.35mm+, Moisture 12% max. Sortex clean. APEDA certified.', state: 'Maharashtra', certs: ['APEDA', 'FSSAI', 'ISO 22000'] },
    { seller: 0, name: '100% Cotton Bed Sheets 300TC', hs: '6302.21', cat: 'Textiles', moq: 5000, unit: 'pieces', pMin: 7, pMax: 12, desc: '100% combed cotton, 300 thread count. King/Queen sizes. OEKO-TEX Standard 100 certified.', state: 'Maharashtra', certs: ['OEKO-TEX', 'ISO 9001'] },
    { seller: 1, name: 'Organic Turmeric Powder (Alleppey)', hs: '0910.30', cat: 'Spices', moq: 5, unit: 'MT', pMin: 2500, pMax: 3200, desc: 'USDA & EU Organic certified turmeric. Curcumin content 3%+. From Alleppey, Kerala. Steam sterilized.', state: 'Kerala', certs: ['USDA Organic', 'EU Organic', 'FSSAI'] },
    { seller: 1, name: 'Black Pepper (Malabar Grade)', hs: '0904.11', cat: 'Spices', moq: 2, unit: 'MT', pMin: 5800, pMax: 6500, desc: 'Premium Malabar black pepper. 550 g/l bulk density. Moisture 12% max. ASTA grade.', state: 'Kerala', certs: ['Spices Board', 'FSSAI'] },
    { seller: 2, name: 'Caustic Soda Flakes 98%', hs: '2815.11', cat: 'Chemicals', moq: 50, unit: 'MT', pMin: 380, pMax: 420, desc: 'Industrial grade caustic soda flakes. NaOH 98% min. Packed in 25kg PP bags with PE liner.', state: 'Gujarat', certs: ['ISO 9001', 'REACH'] },
    { seller: 2, name: 'Paracetamol IP/BP 500mg', hs: '2924.29', cat: 'Pharmaceuticals', moq: 10000, unit: 'kg', pMin: 3, pMax: 5, desc: 'Pharmaceutical grade Paracetamol. IP/BP/USP compliant. WHO-GMP certified facility.', state: 'Gujarat', certs: ['WHO-GMP', 'ISO 14001'] },
    { seller: 3, name: 'Natural Emerald Gemstones (Certified)', hs: '7103.91', cat: 'Gems & Jewelry', moq: 10, unit: 'carats', pMin: 200, pMax: 800, desc: 'Natural Zambian and Colombian origin emeralds. GIA certified. Available in various cuts.', state: 'Rajasthan', certs: ['GIA', 'IGI'] },
    { seller: 3, name: '22K Gold Temple Jewelry Set', hs: '7113.19', cat: 'Gems & Jewelry', moq: 5, unit: 'sets', pMin: 2000, pMax: 8000, desc: 'Traditional South Indian temple jewelry. 22K hallmarked gold. Custom designs available.', state: 'Rajasthan', certs: ['BIS Hallmark'] },
    { seller: 4, name: 'Organic Soybean Meal (Non-GMO)', hs: '2304.00', cat: 'Agriculture', moq: 100, unit: 'MT', pMin: 450, pMax: 520, desc: 'Non-GMO organic soybean meal for animal feed. Protein 46% min. APEDA certified.', state: 'Madhya Pradesh', certs: ['APEDA', 'Organic India'] },
    { seller: 4, name: 'Fresh Alphonso Mangoes (Ratnagiri)', hs: '0804.50', cat: 'Agriculture', moq: 2, unit: 'MT', pMin: 3000, pMax: 4500, desc: 'GI tagged Ratnagiri Alphonso mangoes. Export quality. Air freight available.', state: 'Madhya Pradesh', certs: ['GI Tag', 'APEDA'] },
    { seller: 5, name: 'Handloom Silk Sarees (Kanchipuram)', hs: '5007.20', cat: 'Textiles', moq: 50, unit: 'pieces', pMin: 80, pMax: 300, desc: 'Pure mulberry silk Kanchipuram sarees with zari work. GI tagged. Handwoven by traditional artisans.', state: 'Karnataka', certs: ['GI Tag', 'Silk Mark'] },
    { seller: 5, name: 'Handcrafted Wooden Decor Items', hs: '4420.10', cat: 'Handicrafts', moq: 100, unit: 'pieces', pMin: 15, pMax: 45, desc: 'Sandalwood and rosewood carved decorative items. FSC certified wood. Traditional Mysore craft.', state: 'Karnataka', certs: ['FSC', 'EPCH'] },
    { seller: 6, name: 'Auto Brake Pads (OEM Quality)', hs: '6813.81', cat: 'Machinery', moq: 1000, unit: 'sets', pMin: 4, pMax: 12, desc: 'OEM quality ceramic and semi-metallic brake pads. For passenger cars and light trucks. ECE R90 approved.', state: 'Tamil Nadu', certs: ['IATF 16949', 'ECE R90'] },
    { seller: 6, name: 'LED PCB Assembly Modules', hs: '8534.00', cat: 'Electronics', moq: 500, unit: 'pieces', pMin: 2, pMax: 8, desc: 'Custom LED PCB assembly. SMD and through-hole. RoHS compliant. Quick turn prototyping available.', state: 'Tamil Nadu', certs: ['RoHS', 'UL'] },
    { seller: 7, name: 'Ashwagandha Root Extract 5%', hs: '1302.19', cat: 'Pharmaceuticals', moq: 500, unit: 'kg', pMin: 25, pMax: 40, desc: 'Standardized Ashwagandha extract. 5% Withanolides by HPLC. Organic certified.', state: 'Kerala', certs: ['USDA Organic', 'GMP', 'Kosher'] },
    { seller: 7, name: 'Moringa Leaf Powder (Organic)', hs: '1211.90', cat: 'Agriculture', moq: 1, unit: 'MT', pMin: 1800, pMax: 2500, desc: 'Organic Moringa oleifera leaf powder. Air dried. Rich in nutrients. Private labeling available.', state: 'Kerala', certs: ['USDA Organic', 'EU Organic'] },
    { seller: 8, name: 'Stainless Steel Pipes SS304', hs: '7306.40', cat: 'Machinery', moq: 5, unit: 'MT', pMin: 2200, pMax: 2800, desc: 'SS304 seamless pipes. OD 6mm-610mm. ASTM A312 compliant. Mill test certificates provided.', state: 'Punjab', certs: ['ISO 9001', 'PED'] },
    { seller: 8, name: 'MS Angle Iron (Structural)', hs: '7216.21', cat: 'Machinery', moq: 20, unit: 'MT', pMin: 550, pMax: 650, desc: 'Mild steel angle iron. IS 2062 grade. Available in all standard sizes. BIS certified.', state: 'Punjab', certs: ['BIS', 'ISO 9001'] },
    { seller: 9, name: 'Genuine Leather Messenger Bags', hs: '4202.21', cat: 'Textiles', moq: 200, unit: 'pieces', pMin: 25, pMax: 55, desc: 'Full grain leather messenger bags. Vegetable tanned. Custom embossing available. CLE member.', state: 'Uttar Pradesh', certs: ['CLE', 'LWG'] },
    { seller: 9, name: 'Leather Safety Gloves (Industrial)', hs: '4203.29', cat: 'Textiles', moq: 5000, unit: 'pairs', pMin: 2, pMax: 5, desc: 'Split leather safety gloves. CE marked. EN 388 certified. Reinforced palm for heavy duty use.', state: 'Uttar Pradesh', certs: ['CE', 'EN 388'] },
    { seller: 10, name: 'Assam CTC Black Tea (BOP Grade)', hs: '0902.40', cat: 'Agriculture', moq: 5, unit: 'MT', pMin: 2200, pMax: 3000, desc: 'Strong, bright Assam CTC BOP tea. Tea Board registered. Available loose or in bulk paper sacks.', state: 'Assam', certs: ['Tea Board', 'FSSAI', 'ISO 22000'] },
    { seller: 10, name: 'Orthodox Whole Leaf Tea (TGFOP)', hs: '0902.30', cat: 'Agriculture', moq: 2, unit: 'MT', pMin: 4500, pMax: 7000, desc: 'Premium orthodox TGFOP whole-leaf Assam tea. Single-estate. Ideal for specialty and gift markets.', state: 'Assam', certs: ['Tea Board', 'Rainforest Alliance'] },
    { seller: 11, name: 'Arabica Green Coffee Beans (Plantation A)', hs: '0901.11', cat: 'Agriculture', moq: 18, unit: 'MT', pMin: 3800, pMax: 4800, desc: 'Washed Arabica Plantation A green beans from Coorg. Screen 17/18. Fairtrade & Rainforest Alliance certified.', state: 'Karnataka', certs: ['Fairtrade', 'Rainforest Alliance', 'Coffee Board'] },
    { seller: 11, name: 'Robusta Cherry AB Green Beans', hs: '0901.11', cat: 'Agriculture', moq: 18, unit: 'MT', pMin: 2600, pMax: 3200, desc: 'Robusta Cherry AB, natural process. Full body, low acidity. Suited for espresso blends.', state: 'Karnataka', certs: ['Coffee Board', 'ISO 9001'] },
    { seller: 12, name: 'Frozen Vannamei Shrimp (HLSO)', hs: '0306.17', cat: 'Agriculture', moq: 10, unit: 'MT', pMin: 5500, pMax: 8500, desc: 'Head-less shell-on Vannamei shrimp. Various counts (16/20–71/90). IQF. HACCP & BAP certified.', state: 'Andhra Pradesh', certs: ['HACCP', 'BAP', 'EU-Approved'] },
    { seller: 12, name: 'Frozen Cuttlefish Whole Cleaned', hs: '0307.43', cat: 'Agriculture', moq: 5, unit: 'MT', pMin: 3200, pMax: 4200, desc: 'Whole cleaned cuttlefish, IQF. Sizes U/3 to U/10. Export-grade marine product with health certificate.', state: 'Andhra Pradesh', certs: ['HACCP', 'MPEDA'] },
    { seller: 13, name: 'Leather Formal Shoes (Goodyear Welt)', hs: '6403.99', cat: 'Handicrafts', moq: 300, unit: 'pairs', pMin: 18, pMax: 42, desc: 'Full-grain leather formal shoes. Goodyear welted construction. OEM for European brands. Custom sizing.', state: 'Uttar Pradesh', certs: ['CFC', 'LWG'] },
    { seller: 13, name: 'PU Safety Boots (Steel Toe)', hs: '6402.91', cat: 'Handicrafts', moq: 1000, unit: 'pairs', pMin: 8, pMax: 16, desc: 'PU injected safety boots with steel toe cap. EN ISO 20345 S3 rated. Oil and slip resistant sole.', state: 'Uttar Pradesh', certs: ['CE', 'EN ISO 20345'] },
    { seller: 14, name: 'CNC Machined Pump Components', hs: '8413.91', cat: 'Machinery', moq: 500, unit: 'pieces', pMin: 3, pMax: 15, desc: 'Precision CNC-machined pump parts in SS/CI/brass. Drawing-based manufacturing. IATF 16949 certified.', state: 'Gujarat', certs: ['IATF 16949', 'ISO 9001'] },
    { seller: 14, name: 'Ductile Iron Castings (Machined)', hs: '7325.99', cat: 'Machinery', moq: 5, unit: 'MT', pMin: 1200, pMax: 1900, desc: 'Ductile iron castings, machined and painted. 0.5–150 kg. In-house foundry, forging and machining.', state: 'Gujarat', certs: ['ISO 9001', 'PPAP'] },
  ];

  for (const p of products) {
    db.prepare(`INSERT INTO product_listings (id, seller_id, product_name, hs_code, category, min_order_qty, unit, price_min, price_max, currency, description, origin_state, certifications, specifications, images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(crypto.randomUUID(), exporterIds[p.seller], p.name, p.hs, p.cat, p.moq, p.unit, p.pMin, p.pMax, 'USD', p.desc, p.state, JSON.stringify(p.certs), '{}', '[]');
  }

  // ── 5 Sample Buying Requirements ──
  const requirements = [
    { buyer: 0, name: 'Basmati Rice (1121 variety)', cat: 'Agriculture', qty: 100, unit: 'MT', price: 1200, port: 'Jebel Ali, UAE', deadline: '2026-06-01', desc: 'Looking for premium quality 1121 Basmati rice for UAE market. Must be APEDA certified. Regular supply needed.' },
    { buyer: 1, name: 'Raw Cotton Bales', cat: 'Textiles', qty: 500, unit: 'MT', price: 1800, port: 'Shanghai, China', deadline: '2026-05-15', desc: 'Need Shankar-6 or MCU-5 cotton bales. Staple length 28mm+. For textile mills in Jiangsu province.' },
    { buyer: 2, name: 'Organic Spice Gift Sets', cat: 'Spices', qty: 10000, unit: 'pieces', price: 15, port: 'Felixstowe, UK', deadline: '2026-08-01', desc: 'Retail-ready organic spice gift boxes for UK supermarkets. Need BRCGS certification. Private label.' },
    { buyer: 3, name: 'Granite Slabs (Black Galaxy)', cat: 'Machinery', qty: 200, unit: 'containers', price: 18000, port: 'Santos, Brazil', deadline: '2026-07-01', desc: 'Black Galaxy granite slabs 280x160cm. Polished finish. Regular monthly supply of 20 containers.' },
    { buyer: 4, name: 'Pharmaceutical APIs (Metformin)', cat: 'Pharmaceuticals', qty: 50, unit: 'MT', price: 12, port: 'Hamburg, Germany', deadline: '2026-04-30', desc: 'Metformin HCl API for EU market. Must be EDQM CEP certified. WHO prequalified manufacturer preferred.' },
  ];

  for (const r of requirements) {
    db.prepare(`INSERT INTO buying_requirements (id, buyer_id, product_name, category, quantity, unit, target_price, currency, delivery_port, deadline, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(crypto.randomUUID(), buyerIds[r.buyer], r.name, r.cat, r.qty, r.unit, r.price, 'USD', r.port, r.deadline, r.desc);
  }

  // ── Sample Reviews ──
  const reviewData = [
    { reviewer: 0, reviewee: 0, rating: 5, comment: 'Excellent quality basmati rice. Timely delivery and great communication.', value: 125000 },
    { reviewer: 1, reviewee: 1, rating: 4, comment: 'Good quality spices. Packaging could be improved for long sea freight.', value: 45000 },
    { reviewer: 2, reviewee: 0, rating: 5, comment: 'Very professional. Documents were perfect. Will order again.', value: 80000 },
    { reviewer: 4, reviewee: 2, rating: 4, comment: 'Chemicals met all specifications. Fast response to inquiries.', value: 200000 },
    { reviewer: 0, reviewee: 3, rating: 5, comment: 'Beautiful gemstones. GIA certification gave us confidence. Premium quality.', value: 50000 },
    { reviewer: 2, reviewee: 5, rating: 5, comment: 'The silk sarees are stunning. Our customers love them. Repeat order placed.', value: 35000 },
    { reviewer: 3, reviewee: 8, rating: 4, comment: 'Steel quality is consistent. Good pricing for bulk orders.', value: 150000 },
    { reviewer: 1, reviewee: 9, rating: 5, comment: 'Leather quality exceeds expectations. Custom embossing was perfect.', value: 22000 },
  ];

  for (const rv of reviewData) {
    db.prepare(`INSERT INTO trade_reviews (id, reviewer_id, reviewee_id, rating, comment, trade_value, currency) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(crypto.randomUUID(), buyerIds[rv.reviewer], exporterIds[rv.reviewee], rv.rating, rv.comment, rv.value, 'USD');
  }

  // ── Also seed old marketplace_listings for backward compat ──
  const oldListings = [
    { seller: exporterIds[0], product: 'Basmati Rice 1121 Sella', hsCode: '1006.30.90', quantity: '50 MT', price: '1250', country: 'India', description: 'Premium quality 1121 Sella Basmati Rice.' },
    { seller: exporterIds[1], product: 'Organic Turmeric Powder', hsCode: '0910.30.10', quantity: '20 MT', price: '2800', country: 'India', description: 'USDA Organic certified turmeric powder.' },
  ];
  for (const l of oldListings) {
    db.prepare(`INSERT INTO marketplace_listings (id, user_id, type, product, hs_code, quantity, price, currency, country, description) VALUES (?, ?, 'SELL', ?, ?, ?, ?, 'USD', ?, ?)`)
      .run(crypto.randomUUID(), l.seller, l.product, l.hsCode, l.quantity, l.price, l.country, l.description);
  }

  console.log('[TradeAI] B2B marketplace data seeded: 10 exporters, 5 buyers, 20 products, 5 requirements, 8 reviews.');
}

export function createUser(
  name: string,
  email: string,
  password: string,
  company?: string,
  role?: string,
  opts?: {
    userType?: 'indian_exporter' | 'global_buyer';
    country?: string;
    companyWebsite?: string;
    city?: string;
    state?: string;
    exportCategories?: string[];
    targetMarkets?: string[];
    languages?: string[];
  }
) {
  const d = getDb();
  const id = crypto.randomUUID();
  const hashedPassword = bcrypt.hashSync(password, 12);
  const userType = opts?.userType || 'indian_exporter';
  const tier = 'FREE';
  const queryLimit = userType === 'global_buyer' ? 0 : 10; // Buyers don't get AI tool queries

  d.prepare(`
    INSERT INTO users (id, name, email, password, company, role, user_type, country, company_website,
      city, state, export_categories, target_markets, languages, subscription_tier, query_limit)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, name, email, hashedPassword, company || '', role || 'EXPORTER',
    userType, opts?.country || 'India', opts?.companyWebsite || '',
    opts?.city || '', opts?.state || '',
    JSON.stringify(opts?.exportCategories || []),
    JSON.stringify(opts?.targetMarkets || []),
    JSON.stringify(opts?.languages || ['English']),
    tier, queryLimit
  );

  return { id, name, email, company, role: role || 'EXPORTER', userType, kycStatus: 'NONE', subscriptionTier: tier };
}

export function getUserByEmail(email: string) {
  const d = getDb();
  return d.prepare('SELECT * FROM users WHERE email = ?').get(email) as Record<string, unknown> | undefined;
}

export function getUserById(id: string) {
  const d = getDb();
  return d.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, unknown> | undefined;
}

export function resetUserPassword(email: string, newPassword: string): boolean {
  const d = getDb();
  const user = d.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined;
  if (!user) return false;
  const hashedPassword = bcrypt.hashSync(newPassword, 12); // Match signup rounds (12)
  d.prepare('UPDATE users SET password = ? WHERE email = ?').run(hashedPassword, email);
  return true;
}

export function verifyPassword(password: string, hash: string) {
  if (!password || !hash) return false; // Guard against null/undefined
  return bcrypt.compareSync(password, hash);
}

// ── Password Reset Token Functions ──

export function createPasswordResetToken(email: string): string {
  const d = getDb();
  const id = crypto.randomUUID();
  // 6-digit numeric OTP
  const token = String(crypto.randomInt(100000, 1000000));
  // Expires in 15 minutes
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  // Invalidate any existing unused tokens for this email
  d.prepare('UPDATE password_reset_tokens SET used = 1 WHERE email = ? AND used = 0').run(email);

  d.prepare('INSERT INTO password_reset_tokens (id, email, token, expires_at) VALUES (?, ?, ?, ?)')
    .run(id, email, token, expiresAt);

  return token;
}

export function verifyPasswordResetToken(email: string, token: string): boolean {
  const d = getDb();
  const row = d.prepare(
    'SELECT id, expires_at FROM password_reset_tokens WHERE email = ? AND token = ? AND used = 0 ORDER BY created_at DESC LIMIT 1'
  ).get(email, token) as { id: string; expires_at: string } | undefined;

  if (!row) return false;

  // Check expiry
  if (new Date(row.expires_at) < new Date()) {
    // Mark expired token as used
    d.prepare('UPDATE password_reset_tokens SET used = 1 WHERE id = ?').run(row.id);
    return false;
  }

  // Mark token as used
  d.prepare('UPDATE password_reset_tokens SET used = 1 WHERE id = ?').run(row.id);
  return true;
}

export function countRecentResetAttempts(email: string): number {
  const d = getDb();
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const row = d.prepare(
    'SELECT COUNT(*) as count FROM password_reset_tokens WHERE email = ? AND created_at > ?'
  ).get(email, oneHourAgo) as { count: number };
  return row.count;
}

// ── Downgrade lapsed paid subscriptions ──
// A paid plan grants query_limit = 999999. Without this, that unlimited access
// would persist forever after the billing period ends. Runs before every quota check.
function enforceSubscriptionExpiry(userId: string) {
  const d = getDb();
  const user = d.prepare('SELECT subscription_tier FROM users WHERE id = ?').get(userId) as { subscription_tier: string } | undefined;
  if (!user) return;
  // Only the purchasable plans expire — admin ENTERPRISE and FREE are exempt.
  if (user.subscription_tier !== 'STARTER' && user.subscription_tier !== 'PRO') return;

  const active = d.prepare(
    `SELECT 1 FROM payments WHERE user_id = ? AND status = 'PAID' AND period_end > datetime('now') LIMIT 1`
  ).get(userId);

  if (!active) {
    d.prepare(
      `UPDATE users SET subscription_tier = 'FREE', query_limit = 10, queries_used = 0, bot_queries_used = 0, query_cycle_start = datetime('now') WHERE id = ?`
    ).run(userId);
  }
}

// ── 15-day cycle reset logic ──
function checkAndResetCycle(userId: string) {
  const d = getDb();
  enforceSubscriptionExpiry(userId);
  const user = d.prepare('SELECT query_cycle_start, subscription_tier FROM users WHERE id = ?').get(userId) as { query_cycle_start: string; subscription_tier: string } | undefined;
  if (!user) return;
  if (user.subscription_tier !== 'FREE') return; // Only free tier has cycles

  const cycleStart = new Date(user.query_cycle_start);
  const now = new Date();
  const diffDays = (now.getTime() - cycleStart.getTime()) / (1000 * 60 * 60 * 24);

  if (diffDays >= 15) {
    d.prepare('UPDATE users SET queries_used = 0, bot_queries_used = 0, query_cycle_start = datetime(?) WHERE id = ?')
      .run(now.toISOString(), userId);
  }
}

export function incrementQueryCount(userId: string, type: 'tool' | 'bot' = 'tool') {
  const d = getDb();
  // Wrap in transaction to prevent race conditions with concurrent requests
  const txn = d.transaction(() => {
    checkAndResetCycle(userId);
    if (type === 'bot') {
      d.prepare('UPDATE users SET bot_queries_used = bot_queries_used + 1 WHERE id = ?').run(userId);
    } else {
      d.prepare('UPDATE users SET queries_used = queries_used + 1 WHERE id = ?').run(userId);
    }
  });
  txn();
}

// Check query limit BEFORE executing (returns false if limit reached)
export function checkAndIncrementQuery(userId: string, type: 'tool' | 'bot' = 'tool'): { allowed: boolean; used: number; limit: number } {
  const d = getDb();
  let allowed = false;
  let used = 0;
  let limit = 10;

  const txn = d.transaction(() => {
    checkAndResetCycle(userId);
    const user = d.prepare('SELECT queries_used, bot_queries_used, query_limit, subscription_tier FROM users WHERE id = ?').get(userId) as {
      queries_used: number; bot_queries_used: number; query_limit: number; subscription_tier: string;
    } | undefined;

    if (!user) return;

    const isUnlimited = user.query_limit >= 999999;
    used = type === 'bot' ? user.bot_queries_used : user.queries_used;
    limit = user.query_limit;

    if (isUnlimited || used < limit) {
      allowed = true;
      if (type === 'bot') {
        d.prepare('UPDATE users SET bot_queries_used = bot_queries_used + 1 WHERE id = ?').run(userId);
      } else {
        d.prepare('UPDATE users SET queries_used = queries_used + 1 WHERE id = ?').run(userId);
      }
      used += 1;
    }
  });
  txn();

  return { allowed, used, limit };
}

export function getUserQueryCount(userId: string): { used: number; limit: number; botUsed: number; botLimit: number; cycleResetDate: string } {
  const d = getDb();
  checkAndResetCycle(userId);
  const user = d.prepare('SELECT queries_used, query_limit, bot_queries_used, query_cycle_start, subscription_tier FROM users WHERE id = ?').get(userId) as {
    queries_used: number; query_limit: number; bot_queries_used: number; query_cycle_start: string; subscription_tier: string;
  } | undefined;

  const isUnlimited = (user?.query_limit || 10) >= 999999;
  const cycleStart = new Date(user?.query_cycle_start || new Date().toISOString());
  const resetDate = new Date(cycleStart);
  resetDate.setDate(resetDate.getDate() + 15);

  return {
    used: user?.queries_used || 0,
    limit: user?.query_limit || 10,
    botUsed: user?.bot_queries_used || 0,
    botLimit: isUnlimited ? 999999 : 10,
    cycleResetDate: resetDate.toISOString(),
  };
}

export function logQuery(userId: string, toolName: string, inputData: string, outputData: string) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO query_logs (id, user_id, tool_name, input_data, output_data)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, userId, toolName, inputData, outputData);
}

export function getRecentQueries(userId: string, limit = 10) {
  const d = getDb();
  return d.prepare('SELECT * FROM query_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?').all(userId, limit);
}

export function logAiQuery(
  userId: string,
  query: string,
  category: string,
  modelUsed: string,
  confidenceScore: number | null,
  verified: boolean,
  responseTimeMs: number
) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO ai_query_logs (id, user_id, query, category, model_used, confidence_score, verified, response_time_ms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, userId, query, category, modelUsed, confidenceScore, verified ? 1 : 0, responseTimeMs);
}

export function getAiQueryCount(userId: string): number {
  const d = getDb();
  const today = new Date().toISOString().split('T')[0];
  const row = d.prepare(
    "SELECT COUNT(*) as count FROM ai_query_logs WHERE user_id = ? AND created_at >= datetime(?)"
  ).get(userId, today) as { count: number } | undefined;
  return row?.count || 0;
}

export function updateUserKyc(userId: string, gstin?: string, iecCode?: string) {
  const d = getDb();
  let kycStatus = 'BASIC';
  if (gstin && iecCode) kycStatus = 'BUSINESS';

  // Encrypt sensitive fields before storage (DPDP Act 2023 compliance).
  // Also store a deterministic blind-index hash so duplicates can be detected —
  // the encrypted value itself uses a random IV and cannot be queried directly.
  const encGstin = gstin ? encryptField(gstin) : '';
  const encIec = iecCode ? encryptField(iecCode) : '';
  const gstinHash = gstin ? hashField(gstin) : '';
  const iecHash = iecCode ? hashField(iecCode) : '';

  d.prepare(`
    UPDATE users SET gstin = ?, iec_code = ?, gstin_hash = ?, iec_hash = ?, kyc_status = ? WHERE id = ?
  `).run(encGstin, encIec, gstinHash, iecHash, kycStatus, userId);
}

export function createListing(userId: string, data: {
  type: string; product: string; hsCode?: string; quantity: string;
  price: string; currency: string; country: string; description: string;
}) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO marketplace_listings (id, user_id, type, product, hs_code, quantity, price, currency, country, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, userId, data.type, data.product, data.hsCode || '', data.quantity, data.price, data.currency, data.country, data.description);
  return id;
}

export function getListings(filters?: { type?: string; country?: string; limit?: number; offset?: number }) {
  const d = getDb();
  let query = `
    SELECT ml.*, u.name as user_name, u.company, u.kyc_status
    FROM marketplace_listings ml
    JOIN users u ON ml.user_id = u.id
    WHERE ml.status = 'ACTIVE'
  `;
  const params: (string | number)[] = [];
  if (filters?.type) { query += ' AND ml.type = ?'; params.push(filters.type); }
  if (filters?.country) { query += ' AND ml.country LIKE ?'; params.push(`%${filters.country}%`); }
  // Always bound the result set — previously unbounded (BUG-H07).
  const limit = Math.min(Math.max(filters?.limit ?? 50, 1), 100);
  const offset = Math.max(filters?.offset ?? 0, 0);
  query += ' ORDER BY ml.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  return d.prepare(query).all(...params);
}

export function saveChatMessage(userId: string, role: string, content: string) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare('INSERT INTO chat_messages (id, user_id, role, content) VALUES (?, ?, ?, ?)').run(id, userId, role, content);
  return id;
}

export function getChatHistory(userId: string, limit = 50) {
  const d = getDb();
  return d.prepare('SELECT * FROM chat_messages WHERE user_id = ? ORDER BY created_at ASC LIMIT ?').all(userId, limit);
}

// ── Messaging Functions ──

export function sendMessage(senderId: string, receiverId: string, content: string, subject?: string, listingId?: string) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO messages (id, sender_id, receiver_id, listing_id, subject, content)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, senderId, receiverId, listingId || null, subject || null, content);
  return id;
}

export function getConversations(userId: string) {
  const d = getDb();
  // Get unique conversations — latest message per conversation partner
  return d.prepare(`
    SELECT
      m.*,
      CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END as partner_id,
      u.name as partner_name,
      u.company as partner_company,
      u.kyc_status as partner_kyc,
      ml.product as listing_product
    FROM messages m
    JOIN users u ON u.id = CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END
    LEFT JOIN marketplace_listings ml ON ml.id = m.listing_id
    WHERE m.sender_id = ? OR m.receiver_id = ?
    GROUP BY partner_id
    HAVING m.created_at = (
      SELECT MAX(m2.created_at) FROM messages m2
      WHERE (m2.sender_id = ? AND m2.receiver_id = partner_id)
         OR (m2.receiver_id = ? AND m2.sender_id = partner_id)
    )
    ORDER BY m.created_at DESC
  `).all(userId, userId, userId, userId, userId, userId);
}

export function getConversationMessages(userId: string, partnerId: string) {
  const d = getDb();
  // Mark as read
  d.prepare(`
    UPDATE messages SET is_read = 1
    WHERE receiver_id = ? AND sender_id = ?
  `).run(userId, partnerId);

  return d.prepare(`
    SELECT m.*,
      su.name as sender_name, su.company as sender_company,
      ru.name as receiver_name, ru.company as receiver_company
    FROM messages m
    JOIN users u ON u.id = m.sender_id
    JOIN users su ON su.id = m.sender_id
    JOIN users ru ON ru.id = m.receiver_id
    WHERE (m.sender_id = ? AND m.receiver_id = ?)
       OR (m.sender_id = ? AND m.receiver_id = ?)
    ORDER BY m.created_at ASC
  `).all(userId, partnerId, partnerId, userId);
}

export function getUnreadCount(userId: string): number {
  const d = getDb();
  const row = d.prepare(`
    SELECT COUNT(*) as count FROM messages
    WHERE receiver_id = ? AND is_read = 0
  `).get(userId) as { count: number } | undefined;
  return row?.count || 0;
}

export function getListingById(listingId: string) {
  const d = getDb();
  return d.prepare(`
    SELECT ml.*, u.name as user_name, u.company, u.kyc_status
    FROM marketplace_listings ml
    JOIN users u ON u.id = ml.user_id
    WHERE ml.id = ?
  `).get(listingId) as Record<string, unknown> | undefined;
}

// ── Email Verification Functions ──

export function createEmailVerificationToken(email: string): string {
  const d = getDb();
  const id = crypto.randomUUID();
  const token = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours

  d.prepare('UPDATE email_verification_tokens SET used = 1 WHERE email = ? AND used = 0').run(email);
  d.prepare('INSERT INTO email_verification_tokens (id, email, token, expires_at) VALUES (?, ?, ?, ?)')
    .run(id, email, token, expiresAt);

  return token;
}

export function verifyEmailToken(email: string, token: string): boolean {
  const d = getDb();
  const row = d.prepare(
    'SELECT id, expires_at FROM email_verification_tokens WHERE email = ? AND token = ? AND used = 0 ORDER BY created_at DESC LIMIT 1'
  ).get(email, token) as { id: string; expires_at: string } | undefined;

  if (!row) return false;
  if (new Date(row.expires_at) < new Date()) {
    d.prepare('UPDATE email_verification_tokens SET used = 1 WHERE id = ?').run(row.id);
    return false;
  }

  d.prepare('UPDATE email_verification_tokens SET used = 1 WHERE id = ?').run(row.id);
  d.prepare('UPDATE users SET verification_status = ? WHERE email = ?').run('email_verified', email);
  return true;
}

// ── GST Duplicate Check ──

export function getUserByGstin(gstin: string) {
  const d = getDb();
  // Look up by blind-index hash — the gstin column stores non-deterministic ciphertext.
  return d.prepare('SELECT id, email FROM users WHERE gstin_hash = ?').get(hashField(gstin)) as { id: string; email: string } | undefined;
}

// ── Listing Ownership ──

export function getListingOwner(listingId: string): string | null {
  const d = getDb();
  const row = d.prepare('SELECT user_id FROM marketplace_listings WHERE id = ?').get(listingId) as { user_id: string } | undefined;
  return row?.user_id || null;
}

export function updateListing(listingId: string, userId: string, data: { product?: string; description?: string; price?: string; quantity?: string; status?: string }): boolean {
  const d = getDb();
  const owner = getListingOwner(listingId);
  if (!owner || owner !== userId) return false;

  const fields: string[] = [];
  const values: unknown[] = [];
  if (data.product) { fields.push('product = ?'); values.push(data.product); }
  if (data.description) { fields.push('description = ?'); values.push(data.description); }
  if (data.price) { fields.push('price = ?'); values.push(data.price); }
  if (data.quantity) { fields.push('quantity = ?'); values.push(data.quantity); }
  if (data.status) { fields.push('status = ?'); values.push(data.status); }

  if (fields.length === 0) return false;
  values.push(listingId);
  d.prepare(`UPDATE marketplace_listings SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return true;
}

export function deleteListing(listingId: string, userId: string): boolean {
  const d = getDb();
  const owner = getListingOwner(listingId);
  if (!owner || owner !== userId) return false;
  d.prepare('UPDATE marketplace_listings SET status = ? WHERE id = ?').run('DELETED', listingId);
  return true;
}

// ═══════════════════════════════════════════════════════════════════════════
//  B2B MARKETPLACE FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

// ── Trust Score Calculation ──
export function calculateTrustScore(userId: string): number {
  const d = getDb();
  const user = d.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown> | undefined;
  if (!user) return 0;

  let score = 0;
  // GST verified: +20
  if (user.gst_verified) score += 20;
  // IEC verified: +20
  if (user.iec_verified) score += 20;
  // Profile completeness: up to +15
  let profileFields = 0;
  if (user.company) profileFields++;
  if (user.phone) profileFields++;
  if (user.bio) profileFields++;
  if (user.city) profileFields++;
  if (user.company_website) profileFields++;
  if (user.profile_image) profileFields++;
  score += Math.min(15, Math.round((profileFields / 6) * 15));
  // Reviews: up to +25
  const reviews = d.prepare('SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM trade_reviews WHERE reviewee_id = ?').get(userId) as { avg_rating: number | null; count: number };
  if (reviews.count > 0 && reviews.avg_rating) {
    score += Math.min(25, Math.round((reviews.avg_rating / 5) * 25));
  }
  // Response rate: up to +10
  const rr = (user.response_rate as number) || 0;
  score += Math.min(10, Math.round((rr / 100) * 10));
  // Years in business: up to +10
  const years = (user.years_in_business as number) || 0;
  score += Math.min(10, years);

  // Update score in DB
  d.prepare('UPDATE users SET trust_score = ? WHERE id = ?').run(score, userId);
  return score;
}

export function getTrustBadge(score: number): { label: string; color: string; tier: string } {
  if (score >= 80) return { label: 'Trusted Exporter', color: 'gold', tier: 'gold' };
  if (score >= 60) return { label: 'Verified Seller', color: 'silver', tier: 'silver' };
  if (score >= 40) return { label: 'Active Seller', color: 'bronze', tier: 'bronze' };
  return { label: '', color: '', tier: 'none' };
}

// ── Product Listings ──
export function createProductListing(sellerId: string, data: {
  productName: string; hsCode?: string; category?: string;
  minOrderQty?: number; unit?: string; priceMin?: number; priceMax?: number;
  currency?: string; specifications?: Record<string, string>; images?: string[];
  description?: string; originState?: string; certifications?: string[];
}) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO product_listings (id, seller_id, product_name, hs_code, category, min_order_qty,
      unit, price_min, price_max, currency, specifications, images, description, origin_state, certifications)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, sellerId, data.productName, data.hsCode || '', data.category || '',
    data.minOrderQty || 1, data.unit || 'pieces', data.priceMin || 0, data.priceMax || 0,
    data.currency || 'USD', JSON.stringify(data.specifications || {}),
    JSON.stringify(data.images || []), data.description || '',
    data.originState || '', JSON.stringify(data.certifications || [])
  );
  return id;
}

export function getProductListings(filters?: {
  category?: string; hsCode?: string; sellerId?: string;
  search?: string; minPrice?: number; maxPrice?: number;
  minMOQ?: number; maxMOQ?: number; limit?: number; offset?: number;
}) {
  const d = getDb();
  let query = `
    SELECT pl.*, u.name as seller_name, u.company as seller_company, u.trust_score,
      u.is_verified, u.city as seller_city, u.state as seller_state, u.profile_image,
      u.gst_verified, u.iec_verified, u.response_rate, u.avg_response_time
    FROM product_listings pl
    JOIN users u ON pl.seller_id = u.id
    WHERE pl.is_active = 1
  `;
  const params: unknown[] = [];

  if (filters?.category) { query += ' AND pl.category = ?'; params.push(filters.category); }
  if (filters?.hsCode) { query += ' AND pl.hs_code LIKE ?'; params.push(`${filters.hsCode}%`); }
  if (filters?.sellerId) { query += ' AND pl.seller_id = ?'; params.push(filters.sellerId); }
  if (filters?.search) { query += ' AND (pl.product_name LIKE ? OR pl.description LIKE ?)'; params.push(`%${filters.search}%`, `%${filters.search}%`); }
  if (filters?.minPrice) { query += ' AND pl.price_max >= ?'; params.push(filters.minPrice); }
  if (filters?.maxPrice) { query += ' AND pl.price_min <= ?'; params.push(filters.maxPrice); }
  if (filters?.minMOQ) { query += ' AND pl.min_order_qty >= ?'; params.push(filters.minMOQ); }
  if (filters?.maxMOQ) { query += ' AND pl.min_order_qty <= ?'; params.push(filters.maxMOQ); }

  query += ' ORDER BY u.trust_score DESC, pl.created_at DESC';
  if (filters?.limit) { query += ' LIMIT ?'; params.push(filters.limit); }
  if (filters?.offset) { query += ' OFFSET ?'; params.push(filters.offset); }

  return d.prepare(query).all(...params);
}

export function getProductById(productId: string) {
  const d = getDb();
  const product = d.prepare(`
    SELECT pl.*, u.name as seller_name, u.company as seller_company, u.trust_score,
      u.is_verified, u.city as seller_city, u.state as seller_state, u.profile_image,
      u.gst_verified, u.iec_verified, u.bio as seller_bio, u.response_rate,
      u.avg_response_time, u.years_in_business, u.total_trades, u.email as seller_email,
      u.export_categories, u.target_markets, u.msme_registered
    FROM product_listings pl
    JOIN users u ON pl.seller_id = u.id
    WHERE pl.id = ?
  `).get(productId) as Record<string, unknown> | undefined;
  // Increment view count
  if (product) {
    d.prepare('UPDATE product_listings SET views = views + 1 WHERE id = ?').run(productId);
  }
  return product;
}

export function updateProductListing(productId: string, sellerId: string, data: Record<string, unknown>): boolean {
  const d = getDb();
  const product = d.prepare('SELECT seller_id FROM product_listings WHERE id = ?').get(productId) as { seller_id: string } | undefined;
  if (!product || product.seller_id !== sellerId) return false;

  const fields: string[] = [];
  const values: unknown[] = [];
  const allowedFields: Record<string, string> = {
    productName: 'product_name', hsCode: 'hs_code', category: 'category',
    minOrderQty: 'min_order_qty', unit: 'unit', priceMin: 'price_min',
    priceMax: 'price_max', currency: 'currency', description: 'description',
    originState: 'origin_state', isActive: 'is_active',
  };

  for (const [key, col] of Object.entries(allowedFields)) {
    if (data[key] !== undefined) { fields.push(`${col} = ?`); values.push(data[key]); }
  }
  if (data.specifications) { fields.push('specifications = ?'); values.push(JSON.stringify(data.specifications)); }
  if (data.images) { fields.push('images = ?'); values.push(JSON.stringify(data.images)); }
  if (data.certifications) { fields.push('certifications = ?'); values.push(JSON.stringify(data.certifications)); }

  if (fields.length === 0) return false;
  fields.push('updated_at = datetime(\'now\')');
  values.push(productId);
  d.prepare(`UPDATE product_listings SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return true;
}

export function deleteProductListing(productId: string, sellerId: string): boolean {
  const d = getDb();
  const product = d.prepare('SELECT seller_id FROM product_listings WHERE id = ?').get(productId) as { seller_id: string } | undefined;
  if (!product || product.seller_id !== sellerId) return false;
  d.prepare('UPDATE product_listings SET is_active = 0 WHERE id = ?').run(productId);
  return true;
}

// ── Supplier Profiles ──
export function getSupplierProfile(supplierId: string) {
  const d = getDb();
  const user = d.prepare(`
    SELECT id, name, email, company, phone, user_type, country, company_website,
      trust_score, is_verified, languages, profile_image, city, state,
      export_categories, target_markets, years_in_business, total_trades,
      response_rate, avg_response_time, bio, gst_verified, iec_verified,
      msme_registered, kyc_status, created_at
    FROM users WHERE id = ? AND user_type = 'indian_exporter'
  `).get(supplierId) as Record<string, unknown> | undefined;

  if (!user) return null;

  // Get products
  const products = d.prepare(`
    SELECT * FROM product_listings WHERE seller_id = ? AND is_active = 1 ORDER BY created_at DESC
  `).all(supplierId);

  // Get reviews
  const reviews = d.prepare(`
    SELECT tr.*, u.name as reviewer_name, u.company as reviewer_company, u.country as reviewer_country
    FROM trade_reviews tr JOIN users u ON tr.reviewer_id = u.id
    WHERE tr.reviewee_id = ? ORDER BY tr.created_at DESC LIMIT 20
  `).all(supplierId);

  // Get review stats
  const reviewStats = d.prepare(`
    SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews
    FROM trade_reviews WHERE reviewee_id = ?
  `).get(supplierId) as { avg_rating: number | null; total_reviews: number };

  return { ...user, products, reviews, reviewStats };
}

export function getSuppliers(filters?: {
  search?: string; category?: string; state?: string;
  verifiedOnly?: boolean; minTrustScore?: number;
  limit?: number; offset?: number;
}) {
  const d = getDb();
  let query = `
    SELECT u.id, u.name, u.company, u.trust_score, u.is_verified, u.city, u.state,
      u.profile_image, u.response_rate, u.avg_response_time, u.total_trades,
      u.years_in_business, u.export_categories, u.gst_verified, u.iec_verified,
      u.msme_registered, u.bio, u.created_at,
      (SELECT COUNT(*) FROM product_listings pl WHERE pl.seller_id = u.id AND pl.is_active = 1) as product_count,
      (SELECT AVG(rating) FROM trade_reviews WHERE reviewee_id = u.id) as avg_rating,
      (SELECT COUNT(*) FROM trade_reviews WHERE reviewee_id = u.id) as review_count
    FROM users u
    WHERE u.user_type = 'indian_exporter'
  `;
  const params: unknown[] = [];

  if (filters?.search) {
    query += ' AND (u.company LIKE ? OR u.name LIKE ? OR u.export_categories LIKE ?)';
    params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
  }
  if (filters?.category) { query += ' AND u.export_categories LIKE ?'; params.push(`%${filters.category}%`); }
  if (filters?.state) { query += ' AND u.state = ?'; params.push(filters.state); }
  if (filters?.verifiedOnly) { query += ' AND u.is_verified = 1'; }
  if (filters?.minTrustScore) { query += ' AND u.trust_score >= ?'; params.push(filters.minTrustScore); }

  query += ' ORDER BY u.trust_score DESC, u.total_trades DESC';
  if (filters?.limit) { query += ' LIMIT ?'; params.push(filters.limit); }
  if (filters?.offset) { query += ' OFFSET ?'; params.push(filters.offset); }

  return d.prepare(query).all(...params);
}

// ── Buying Requirements ──
export function createBuyingRequirement(buyerId: string, data: {
  productName: string; category?: string; quantity?: number; unit?: string;
  targetPrice?: number; currency?: string; deliveryPort?: string;
  deadline?: string; description?: string; specifications?: string;
}) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO buying_requirements (id, buyer_id, product_name, category, quantity, unit,
      target_price, currency, delivery_port, deadline, description, specifications)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, buyerId, data.productName, data.category || '', data.quantity || 0,
    data.unit || 'pieces', data.targetPrice || 0, data.currency || 'USD',
    data.deliveryPort || '', data.deadline || '', data.description || '',
    data.specifications || ''
  );
  return id;
}

export function getBuyingRequirements(filters?: {
  buyerId?: string; category?: string; status?: string;
  search?: string; limit?: number; offset?: number;
}) {
  const d = getDb();
  let query = `
    SELECT br.*, u.name as buyer_name, u.company as buyer_company,
      u.country as buyer_country, u.profile_image as buyer_image
    FROM buying_requirements br
    JOIN users u ON br.buyer_id = u.id
    WHERE 1=1
  `;
  const params: unknown[] = [];

  if (filters?.buyerId) { query += ' AND br.buyer_id = ?'; params.push(filters.buyerId); }
  if (filters?.category) { query += ' AND br.category = ?'; params.push(filters.category); }
  if (filters?.status) { query += ' AND br.status = ?'; params.push(filters.status); }
  else { query += " AND br.status = 'ACTIVE'"; }
  if (filters?.search) { query += ' AND (br.product_name LIKE ? OR br.description LIKE ?)'; params.push(`%${filters.search}%`, `%${filters.search}%`); }

  query += ' ORDER BY br.created_at DESC';
  if (filters?.limit) { query += ' LIMIT ?'; params.push(filters.limit); }
  if (filters?.offset) { query += ' OFFSET ?'; params.push(filters.offset); }

  return d.prepare(query).all(...params);
}

export function getBuyingRequirementById(reqId: string) {
  const d = getDb();
  return d.prepare(`
    SELECT br.*, u.name as buyer_name, u.company as buyer_company,
      u.country as buyer_country, u.profile_image as buyer_image
    FROM buying_requirements br
    JOIN users u ON br.buyer_id = u.id
    WHERE br.id = ?
  `).get(reqId) as Record<string, unknown> | undefined;
}

// ── Seller Leads (exporter responds to buying requirement) ──
export function createSellerLead(requirementId: string, sellerId: string, data: {
  message?: string; priceOffered?: number; currency?: string; deliveryTime?: string;
}) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO seller_leads (id, requirement_id, seller_id, message, price_offered, currency, delivery_time)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, requirementId, sellerId, data.message || '', data.priceOffered || 0, data.currency || 'USD', data.deliveryTime || '');
  // Increment response count
  d.prepare('UPDATE buying_requirements SET responses_count = responses_count + 1 WHERE id = ?').run(requirementId);
  return id;
}

export function getSellerLeads(filters: { requirementId?: string; sellerId?: string }) {
  const d = getDb();
  let query = `
    SELECT sl.*, u.name as seller_name, u.company as seller_company, u.trust_score,
      u.is_verified, u.city as seller_city, u.state as seller_state,
      br.product_name, br.quantity, br.unit
    FROM seller_leads sl
    JOIN users u ON sl.seller_id = u.id
    JOIN buying_requirements br ON sl.requirement_id = br.id
    WHERE 1=1
  `;
  const params: unknown[] = [];
  if (filters.requirementId) { query += ' AND sl.requirement_id = ?'; params.push(filters.requirementId); }
  if (filters.sellerId) { query += ' AND sl.seller_id = ?'; params.push(filters.sellerId); }
  query += ' ORDER BY sl.created_at DESC';
  return d.prepare(query).all(...params);
}

// ── Inquiries ──
export function createInquiry(buyerId: string, sellerId: string, data: {
  productId?: string; subject?: string; message: string;
  quantityNeeded?: number; targetPrice?: number;
}) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO inquiries (id, buyer_id, seller_id, product_id, subject, message, quantity_needed, target_price)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, buyerId, sellerId, data.productId || null, data.subject || '', data.message, data.quantityNeeded || 0, data.targetPrice || 0);
  // Increment inquiry count on product
  if (data.productId) {
    d.prepare('UPDATE product_listings SET inquiries_count = inquiries_count + 1 WHERE id = ?').run(data.productId);
  }
  return id;
}

export function getInquiries(filters: { buyerId?: string; sellerId?: string; status?: string }) {
  const d = getDb();
  let query = `
    SELECT i.*,
      bu.name as buyer_name, bu.company as buyer_company, bu.country as buyer_country, bu.profile_image as buyer_image,
      su.name as seller_name, su.company as seller_company, su.trust_score,
      pl.product_name, pl.images as product_images
    FROM inquiries i
    JOIN users bu ON i.buyer_id = bu.id
    JOIN users su ON i.seller_id = su.id
    LEFT JOIN product_listings pl ON i.product_id = pl.id
    WHERE 1=1
  `;
  const params: unknown[] = [];
  if (filters.buyerId) { query += ' AND i.buyer_id = ?'; params.push(filters.buyerId); }
  if (filters.sellerId) { query += ' AND i.seller_id = ?'; params.push(filters.sellerId); }
  if (filters.status) { query += ' AND i.status = ?'; params.push(filters.status); }
  query += ' ORDER BY i.created_at DESC';
  return d.prepare(query).all(...params);
}

export function getInquiryById(inquiryId: string) {
  const d = getDb();
  return d.prepare(`
    SELECT i.*,
      bu.name as buyer_name, bu.company as buyer_company, bu.country as buyer_country,
      su.name as seller_name, su.company as seller_company,
      pl.product_name, pl.images as product_images
    FROM inquiries i
    JOIN users bu ON i.buyer_id = bu.id
    JOIN users su ON i.seller_id = su.id
    LEFT JOIN product_listings pl ON i.product_id = pl.id
    WHERE i.id = ?
  `).get(inquiryId) as Record<string, unknown> | undefined;
}

export function updateInquiryStatus(inquiryId: string, userId: string, status: string): boolean {
  const d = getDb();
  const inquiry = d.prepare('SELECT seller_id FROM inquiries WHERE id = ?').get(inquiryId) as { seller_id: string } | undefined;
  if (!inquiry || inquiry.seller_id !== userId) return false;
  d.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, inquiryId);
  return true;
}

// ── Inquiry Messages (thread) ──
export function addInquiryMessage(inquiryId: string, senderId: string, content: string) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare('INSERT INTO inquiry_messages (id, inquiry_id, sender_id, content) VALUES (?, ?, ?, ?)').run(id, inquiryId, senderId, content);
  return id;
}

export function getInquiryMessages(inquiryId: string) {
  const d = getDb();
  return d.prepare(`
    SELECT im.*, u.name as sender_name, u.company as sender_company
    FROM inquiry_messages im JOIN users u ON im.sender_id = u.id
    WHERE im.inquiry_id = ? ORDER BY im.created_at ASC
  `).all(inquiryId);
}

// ── Trade Reviews ──
export function createTradeReview(reviewerId: string, revieweeId: string, data: {
  rating: number; comment?: string; tradeValue?: number; currency?: string; inquiryId?: string;
}) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO trade_reviews (id, reviewer_id, reviewee_id, inquiry_id, rating, comment, trade_value, currency)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, reviewerId, revieweeId, data.inquiryId || null, data.rating, data.comment || '', data.tradeValue || 0, data.currency || 'USD');
  // Recalculate trust score
  calculateTrustScore(revieweeId);
  return id;
}

export function getReviewsForUser(userId: string) {
  const d = getDb();
  return d.prepare(`
    SELECT tr.*, u.name as reviewer_name, u.company as reviewer_company, u.country as reviewer_country
    FROM trade_reviews tr JOIN users u ON tr.reviewer_id = u.id
    WHERE tr.reviewee_id = ? ORDER BY tr.created_at DESC
  `).all(userId);
}

// ── Saved Suppliers ──
export function saveSupplier(buyerId: string, sellerId: string) {
  const d = getDb();
  const id = crypto.randomUUID();
  try {
    d.prepare('INSERT INTO saved_suppliers (id, buyer_id, seller_id) VALUES (?, ?, ?)').run(id, buyerId, sellerId);
    return true;
  } catch { return false; } // UNIQUE constraint = already saved
}

export function unsaveSupplier(buyerId: string, sellerId: string) {
  const d = getDb();
  d.prepare('DELETE FROM saved_suppliers WHERE buyer_id = ? AND seller_id = ?').run(buyerId, sellerId);
  return true;
}

export function getSavedSuppliers(buyerId: string) {
  const d = getDb();
  return d.prepare(`
    SELECT u.id, u.name, u.company, u.trust_score, u.is_verified, u.city, u.state,
      u.profile_image, u.export_categories, u.gst_verified, u.iec_verified,
      ss.created_at as saved_at
    FROM saved_suppliers ss JOIN users u ON ss.seller_id = u.id
    WHERE ss.buyer_id = ? ORDER BY ss.created_at DESC
  `).all(buyerId);
}

export function isSupplierSaved(buyerId: string, sellerId: string): boolean {
  const d = getDb();
  const row = d.prepare('SELECT id FROM saved_suppliers WHERE buyer_id = ? AND seller_id = ?').get(buyerId, sellerId);
  return !!row;
}

// ── Marketplace Stats ──
export function getMarketplaceStats() {
  const d = getDb();
  const suppliers = d.prepare("SELECT COUNT(*) as count FROM users WHERE user_type = 'indian_exporter'").get() as { count: number };
  const products = d.prepare('SELECT COUNT(*) as count FROM product_listings WHERE is_active = 1').get() as { count: number };
  const buyers = d.prepare("SELECT COUNT(*) as count FROM users WHERE user_type = 'global_buyer'").get() as { count: number };
  const requirements = d.prepare("SELECT COUNT(*) as count FROM buying_requirements WHERE status = 'ACTIVE'").get() as { count: number };
  const categories = d.prepare('SELECT COUNT(DISTINCT category) as count FROM product_listings WHERE is_active = 1').get() as { count: number };
  return {
    totalSuppliers: suppliers.count,
    totalProducts: products.count,
    totalBuyers: buyers.count,
    activeRequirements: requirements.count,
    categories: categories.count,
  };
}

// ── Update User Profile ──
export function updateUserProfile(userId: string, data: Record<string, unknown>): boolean {
  const d = getDb();
  const fields: string[] = [];
  const values: unknown[] = [];
  const allowed: Record<string, string> = {
    name: 'name', company: 'company', phone: 'phone', bio: 'bio',
    city: 'city', state: 'state', companyWebsite: 'company_website',
    yearsInBusiness: 'years_in_business', profileImage: 'profile_image',
    msmeRegistered: 'msme_registered',
  };

  for (const [key, col] of Object.entries(allowed)) {
    if (data[key] !== undefined) { fields.push(`${col} = ?`); values.push(data[key]); }
  }
  if (data.exportCategories) { fields.push('export_categories = ?'); values.push(JSON.stringify(data.exportCategories)); }
  if (data.targetMarkets) { fields.push('target_markets = ?'); values.push(JSON.stringify(data.targetMarkets)); }
  if (data.languages) { fields.push('languages = ?'); values.push(JSON.stringify(data.languages)); }

  if (fields.length === 0) return false;
  values.push(userId);
  d.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  // Recalculate trust score after profile update
  calculateTrustScore(userId);
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// Phase 1: Bill of Lading / Shipment Database Helpers
// ─────────────────────────────────────────────────────────────────────────────

export interface BolCompany {
  id: number;
  canonical_name: string;
  name_variants: string[];
  gstin?: string;
  iec_code?: string;
  company_type: string;
  city?: string;
  state?: string;
  country: string;
  first_seen_date?: string;
  last_seen_date?: string;
  total_shipments: number;
  total_import_value_usd: number;
  total_export_value_usd: number;
  top_hs_codes: string[];
  top_trade_partners: string[];
  created_at: string;
}

export interface Shipment {
  id: number;
  shipment_date: string;
  direction: 'import' | 'export';
  hs_code: string;
  hs_description?: string;
  importer_name?: string;
  importer_id?: number;
  exporter_name?: string;
  exporter_id?: number;
  origin_country?: string;
  destination_country?: string;
  port_of_loading?: string;
  port_of_discharge?: string;
  quantity?: number;
  quantity_unit?: string;
  gross_weight_kg?: number;
  declared_value_usd?: number;
  declared_value_inr?: number;
  currency?: string;
  vessel_name?: string;
  container_count?: number;
  bol_number?: string;
  data_source?: string;
}

function parseCompanyRow(row: Record<string, unknown>): BolCompany {
  return {
    ...row,
    name_variants: JSON.parse((row.name_variants as string) || '[]'),
    top_hs_codes: JSON.parse((row.top_hs_codes as string) || '[]'),
    top_trade_partners: JSON.parse((row.top_trade_partners as string) || '[]'),
  } as BolCompany;
}

export function normalizeCompanyName(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/\bPVT\.?\s*LTD\.?\b/gi, '')
    .replace(/\bPRIVATE\s+LIMITED\b/gi, '')
    .replace(/\bLIMITED\b/gi, '')
    .replace(/\bLTD\.?\b/gi, '')
    .replace(/\bINC\.?\b/gi, '')
    .replace(/\bCORP\.?\b/gi, '')
    .replace(/\bGMBH\b/gi, '')
    .replace(/\bCO\.?\b/gi, '')
    .replace(/[&]/g, '')
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function companyNameToSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function slugToCompanyName(slug: string): string {
  return slug.replace(/-+/g, ' ').toUpperCase();
}

export function findOrCreateCompany(rawName: string): number {
  const d = getDb();
  const canonical = normalizeCompanyName(rawName);
  if (!canonical) return 0;

  const existing = d.prepare('SELECT id, name_variants FROM bol_companies WHERE canonical_name = ?').get(canonical) as { id: number; name_variants: string } | undefined;
  if (existing) {
    const variants: string[] = JSON.parse(existing.name_variants || '[]');
    if (!variants.includes(rawName)) {
      variants.push(rawName);
      d.prepare('UPDATE bol_companies SET name_variants = ? WHERE id = ?').run(JSON.stringify(variants), existing.id);
    }
    return existing.id;
  }

  const result = d.prepare(`
    INSERT INTO bol_companies (canonical_name, name_variants, created_at, updated_at)
    VALUES (?, ?, datetime('now'), datetime('now'))
  `).run(canonical, JSON.stringify([rawName]));
  return result.lastInsertRowid as number;
}

export function insertShipment(data: Omit<Shipment, 'id'> & { raw_data?: string }): number {
  const d = getDb();

  // Find or create companies
  const importerId = data.importer_name ? findOrCreateCompany(data.importer_name) : null;
  const exporterId = data.exporter_name ? findOrCreateCompany(data.exporter_name) : null;

  const result = d.prepare(`
    INSERT INTO shipments (
      shipment_date, direction, hs_code, hs_description,
      importer_name, importer_id, exporter_name, exporter_id,
      origin_country, destination_country, port_of_loading, port_of_discharge,
      quantity, quantity_unit, gross_weight_kg, declared_value_usd, declared_value_inr,
      currency, vessel_name, container_count, bol_number, data_source, raw_data
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    data.shipment_date, data.direction, data.hs_code, data.hs_description ?? null,
    data.importer_name ?? null, importerId, data.exporter_name ?? null, exporterId,
    data.origin_country ?? null, data.destination_country ?? null,
    data.port_of_loading ?? null, data.port_of_discharge ?? null,
    data.quantity ?? null, data.quantity_unit ?? null, data.gross_weight_kg ?? null,
    data.declared_value_usd ?? null, data.declared_value_inr ?? null,
    data.currency ?? null, data.vessel_name ?? null, data.container_count ?? null,
    data.bol_number ?? null, data.data_source ?? null, data.raw_data ?? '{}'
  );

  const shipmentId = result.lastInsertRowid as number;

  // Update FTS index
  d.prepare(`INSERT INTO shipments_fts (rowid, importer_name, exporter_name, hs_description, hs_code)
    VALUES (?, ?, ?, ?, ?)`).run(
    shipmentId,
    data.importer_name ?? '',
    data.exporter_name ?? '',
    data.hs_description ?? '',
    data.hs_code
  );

  // Update company stats
  if (importerId) updateCompanyStats(importerId);
  if (exporterId) updateCompanyStats(exporterId);

  return shipmentId;
}

function updateCompanyStats(companyId: number) {
  const d = getDb();
  const stats = d.prepare(`
    SELECT
      COUNT(*) as total_shipments,
      COALESCE(SUM(CASE WHEN direction='import' THEN declared_value_usd ELSE 0 END), 0) as total_import_value_usd,
      COALESCE(SUM(CASE WHEN direction='export' THEN declared_value_usd ELSE 0 END), 0) as total_export_value_usd,
      MAX(shipment_date) as last_seen_date,
      MIN(shipment_date) as first_seen_date
    FROM shipments
    WHERE importer_id = ? OR exporter_id = ?
  `).get(companyId, companyId) as { total_shipments: number; total_import_value_usd: number; total_export_value_usd: number; last_seen_date: string; first_seen_date: string };

  const topHsCodes = d.prepare(`
    SELECT hs_code, COUNT(*) as cnt FROM shipments
    WHERE importer_id = ? OR exporter_id = ?
    GROUP BY hs_code ORDER BY cnt DESC LIMIT 5
  `).all(companyId, companyId) as { hs_code: string }[];

  const hasImports = d.prepare('SELECT 1 FROM shipments WHERE importer_id = ? LIMIT 1').get(companyId);
  const hasExports = d.prepare('SELECT 1 FROM shipments WHERE exporter_id = ? LIMIT 1').get(companyId);
  const companyType = hasImports && hasExports ? 'both' : hasImports ? 'importer' : 'exporter';

  d.prepare(`
    UPDATE bol_companies SET
      total_shipments = ?, total_import_value_usd = ?, total_export_value_usd = ?,
      first_seen_date = ?, last_seen_date = ?, company_type = ?,
      top_hs_codes = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    stats.total_shipments, stats.total_import_value_usd, stats.total_export_value_usd,
    stats.first_seen_date, stats.last_seen_date, companyType,
    JSON.stringify(topHsCodes.map(r => r.hs_code)),
    companyId
  );
}

export interface ShipmentSearchParams {
  q?: string;
  hs_code?: string;
  direction?: 'import' | 'export' | 'all';
  country?: string;
  port?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
  sort?: 'date_desc' | 'date_asc' | 'value_desc';
}

export function searchShipments(params: ShipmentSearchParams): { shipments: Shipment[]; total: number } {
  const d = getDb();
  const {
    q, hs_code, direction, country, port,
    date_from, date_to,
    page = 1, limit = 25, sort = 'date_desc',
  } = params;

  const pageSize = Math.min(limit, 100);
  const offset = (page - 1) * pageSize;

  const conditions: string[] = [];
  const bindings: (string | number)[] = [];

  if (q) {
    // Use FTS for text search
    conditions.push(`s.id IN (SELECT rowid FROM shipments_fts WHERE shipments_fts MATCH ?)`);
    bindings.push(`"${q.replace(/"/g, '')}"`);
  }
  if (hs_code) {
    conditions.push(`s.hs_code LIKE ?`);
    bindings.push(hs_code + '%');
  }
  if (direction && direction !== 'all') {
    conditions.push(`s.direction = ?`);
    bindings.push(direction);
  }
  if (country) {
    conditions.push(`(s.origin_country = ? OR s.destination_country = ?)`);
    bindings.push(country, country);
  }
  if (port) {
    conditions.push(`(s.port_of_loading LIKE ? OR s.port_of_discharge LIKE ?)`);
    bindings.push(`%${port}%`, `%${port}%`);
  }
  if (date_from) {
    conditions.push(`s.shipment_date >= ?`);
    bindings.push(date_from);
  }
  if (date_to) {
    conditions.push(`s.shipment_date <= ?`);
    bindings.push(date_to);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy = sort === 'date_asc' ? 'ORDER BY s.shipment_date ASC'
    : sort === 'value_desc' ? 'ORDER BY s.declared_value_usd DESC NULLS LAST'
    : 'ORDER BY s.shipment_date DESC';

  const countRow = d.prepare(`SELECT COUNT(*) as total FROM shipments s ${where}`).get(...bindings) as { total: number };
  const rows = d.prepare(`SELECT s.* FROM shipments s ${where} ${orderBy} LIMIT ? OFFSET ?`).all(...bindings, pageSize, offset) as Shipment[];

  return { shipments: rows, total: countRow.total };
}

export function getCompanyBySlug(slug: string): BolCompany | null {
  const d = getDb();
  // Convert slug back to a normalized name pattern and search
  const nameLike = slug.replace(/-+/g, ' ').toUpperCase();
  const row = d.prepare(`SELECT * FROM bol_companies WHERE canonical_name = ? OR canonical_name LIKE ? LIMIT 1`)
    .get(nameLike, `%${nameLike}%`) as Record<string, unknown> | undefined;
  if (!row) return null;
  return parseCompanyRow(row);
}

export function searchCompanies(q: string, limit = 10): BolCompany[] {
  const d = getDb();
  const rows = d.prepare(`
    SELECT * FROM bol_companies
    WHERE canonical_name LIKE ?
    ORDER BY total_shipments DESC
    LIMIT ?
  `).all(`%${q.toUpperCase()}%`, limit) as Record<string, unknown>[];
  return rows.map(parseCompanyRow);
}

export function getCompanyShipments(companyId: number, limit = 20): Shipment[] {
  const d = getDb();
  return d.prepare(`
    SELECT * FROM shipments
    WHERE importer_id = ? OR exporter_id = ?
    ORDER BY shipment_date DESC
    LIMIT ?
  `).all(companyId, companyId, limit) as Shipment[];
}

export function getMonthlyShipmentVolume(companyId: number): { month: string; count: number; value_usd: number }[] {
  const d = getDb();
  return d.prepare(`
    SELECT
      strftime('%Y-%m', shipment_date) as month,
      COUNT(*) as count,
      COALESCE(SUM(declared_value_usd), 0) as value_usd
    FROM shipments
    WHERE (importer_id = ? OR exporter_id = ?)
      AND shipment_date >= date('now', '-12 months')
    GROUP BY month
    ORDER BY month ASC
  `).all(companyId, companyId) as { month: string; count: number; value_usd: number }[];
}

export function getCompanyTopHsCodes(companyId: number): { hs_code: string; description: string; count: number }[] {
  const d = getDb();
  return d.prepare(`
    SELECT hs_code, hs_description as description, COUNT(*) as count
    FROM shipments
    WHERE importer_id = ? OR exporter_id = ?
    GROUP BY hs_code
    ORDER BY count DESC
    LIMIT 5
  `).all(companyId, companyId) as { hs_code: string; description: string; count: number }[];
}

export function getCompanyTopPartners(companyId: number): { name: string; count: number; direction: string }[] {
  const d = getDb();
  // Find companies this company trades with
  const rows = d.prepare(`
    SELECT
      CASE WHEN importer_id = ? THEN exporter_name ELSE importer_name END as name,
      CASE WHEN importer_id = ? THEN 'supplier' ELSE 'buyer' END as direction,
      COUNT(*) as count
    FROM shipments
    WHERE (importer_id = ? OR exporter_id = ?)
      AND importer_name IS NOT NULL AND exporter_name IS NOT NULL
    GROUP BY name, direction
    ORDER BY count DESC
    LIMIT 5
  `).all(companyId, companyId, companyId, companyId) as { name: string; count: number; direction: string }[];
  return rows;
}

export function getCompaniesByHSCode(hsCode: string): { importers: BolCompany[]; exporters: BolCompany[] } {
  const d = getDb();
  const prefix = hsCode.replace(/\./g, '').substring(0, 6);

  const importerRows = d.prepare(`
    SELECT DISTINCT c.*, COUNT(s.id) as shipment_count
    FROM bol_companies c
    JOIN shipments s ON s.importer_id = c.id
    WHERE replace(s.hs_code, '.', '') LIKE ?
      AND s.direction = 'import'
      AND s.shipment_date >= date('now', '-12 months')
    GROUP BY c.id
    ORDER BY shipment_count DESC
    LIMIT 10
  `).all(prefix + '%') as Record<string, unknown>[];

  const exporterRows = d.prepare(`
    SELECT DISTINCT c.*, COUNT(s.id) as shipment_count
    FROM bol_companies c
    JOIN shipments s ON s.exporter_id = c.id
    WHERE replace(s.hs_code, '.', '') LIKE ?
      AND s.direction = 'export'
      AND s.shipment_date >= date('now', '-12 months')
    GROUP BY c.id
    ORDER BY shipment_count DESC
    LIMIT 10
  `).all(prefix + '%') as Record<string, unknown>[];

  return {
    importers: importerRows.map(parseCompanyRow),
    exporters: exporterRows.map(parseCompanyRow),
  };
}

export interface RealImporter {
  canonical_name: string; shipment_count: number; total_value_usd: number;
  last_shipment: string; source_countries: string;
  gstin: string | null; iec_code: string | null; city: string | null; state: string | null; country: string | null;
}

export function getRealImportersByHSCode(hsCode: string, limit = 50): RealImporter[] {
  const d = getDb();
  const prefix = hsCode.replace(/\./g, '').substring(0, 6);
  return d.prepare(`
    SELECT
      c.canonical_name,
      COUNT(s.id) as shipment_count,
      COALESCE(SUM(s.declared_value_usd), 0) as total_value_usd,
      MAX(s.shipment_date) as last_shipment,
      GROUP_CONCAT(DISTINCT s.origin_country) as source_countries,
      c.gstin, c.iec_code, c.city, c.state, c.country
    FROM shipments s
    JOIN bol_companies c ON s.importer_id = c.id
    WHERE replace(s.hs_code, '.', '') LIKE ?
      AND s.direction = 'import'
      AND s.shipment_date >= date('now', '-24 months')
    GROUP BY c.canonical_name
    ORDER BY shipment_count DESC
    LIMIT ?
  `).all(prefix + '%', limit) as RealImporter[];
}

// ── ITC-HS grounding reference (official GST/BCD per HS code) ──

export interface HsReference {
  hs_code: string; description: string; gst_rate: number | null; bcd_rate: number | null;
  policy: string | null; source: string; effective_date: string | null;
}

// Exact match, then 8→6→4-digit prefix fallback (rates are usually stable at heading level).
export function getHsReference(hsCode: string): HsReference | undefined {
  const d = getDb();
  const clean = hsCode.replace(/\D/g, '');
  for (const len of [clean.length, 8, 6, 4]) {
    const key = clean.substring(0, len);
    if (!key) continue;
    const row = d.prepare('SELECT * FROM hs_reference WHERE hs_code = ? OR replace(hs_code, \'.\', \'\') = ?').get(key, key) as HsReference | undefined;
    if (row) return row;
  }
  return undefined;
}

export function countHsReference(): number {
  const d = getDb();
  try { return (d.prepare('SELECT COUNT(*) c FROM hs_reference').get() as { c: number }).c; } catch { return 0; }
}

// Compact grounding block injected into the HS-code prompt so the model cites
// official rates for known codes instead of guessing. Capped to keep tokens sane.
export function getHsReferenceForPrompt(limit = 400): string {
  const d = getDb();
  let rows: HsReference[] = [];
  try {
    rows = d.prepare('SELECT hs_code, description, gst_rate, bcd_rate, policy, source, effective_date FROM hs_reference ORDER BY hs_code LIMIT ?').all(limit) as HsReference[];
  } catch { return ''; }
  if (rows.length === 0) return '';
  const src = rows[0].source;
  const eff = rows[0].effective_date ? ` (effective ${rows[0].effective_date})` : '';
  const lines = rows.map(r => `${r.hs_code} | ${r.description} | GST ${r.gst_rate ?? '?'}% | BCD ${r.bcd_rate ?? '?'}% | ${r.policy ?? ''}`).join('\n');
  return `\n\n📚 OFFICIAL ITC-HS REFERENCE — source: ${src}${eff}. When your classified HS code matches a row here, use these EXACT GST/BCD rates and mark them "verified (source: ${src})". For codes NOT in this table, label GST/BCD as "AI estimate — verify on CBIC/DGFT":\n${lines}`;
}

// Bulk upsert from an official dataset (used by scripts/ingest-hs-reference.ts).
export function ingestHsReference(rows: HsReference[]): number {
  const d = getDb();
  const stmt = d.prepare(`INSERT INTO hs_reference (hs_code, description, gst_rate, bcd_rate, policy, source, effective_date, updated_at)
    VALUES (@hs_code, @description, @gst_rate, @bcd_rate, @policy, @source, @effective_date, datetime('now'))
    ON CONFLICT(hs_code) DO UPDATE SET description=@description, gst_rate=@gst_rate, bcd_rate=@bcd_rate, policy=@policy, source=@source, effective_date=@effective_date, updated_at=datetime('now')`);
  const txn = d.transaction((items: HsReference[]) => { for (const r of items) stmt.run(r); });
  txn(rows);
  return rows.length;
}

export interface ShipmentAlert {
  id: number;
  user_id: string;
  alert_type: 'company' | 'hs_code' | 'trade_route';
  alert_value: string;
  alert_label?: string;
  last_checked_at?: string;
  last_new_shipment_at?: string;
  email_notify: boolean;
  is_active: boolean;
  created_at: string;
}

export function createShipmentAlert(userId: string, data: {
  alert_type: 'company' | 'hs_code' | 'trade_route';
  alert_value: string;
  alert_label?: string;
  email_notify?: boolean;
}): ShipmentAlert {
  const d = getDb();

  // Check alert limit (10 for Pro, 50 for Enterprise)
  const existingCount = (d.prepare('SELECT COUNT(*) as cnt FROM shipment_alerts WHERE user_id = ? AND is_active = 1').get(userId) as { cnt: number }).cnt;
  if (existingCount >= 10) {
    throw new Error('Alert limit reached. Maximum 10 active alerts per Pro account.');
  }

  const result = d.prepare(`
    INSERT INTO shipment_alerts (user_id, alert_type, alert_value, alert_label, email_notify)
    VALUES (?, ?, ?, ?, ?)
  `).run(userId, data.alert_type, data.alert_value, data.alert_label ?? data.alert_value, data.email_notify !== false ? 1 : 0);

  return d.prepare('SELECT * FROM shipment_alerts WHERE id = ?').get(result.lastInsertRowid) as ShipmentAlert;
}

export function getUserShipmentAlerts(userId: string): ShipmentAlert[] {
  const d = getDb();
  return d.prepare(`
    SELECT * FROM shipment_alerts WHERE user_id = ? AND is_active = 1 ORDER BY created_at DESC
  `).all(userId) as ShipmentAlert[];
}

export function deleteShipmentAlert(alertId: number, userId: string): boolean {
  const d = getDb();
  const result = d.prepare('UPDATE shipment_alerts SET is_active = 0 WHERE id = ? AND user_id = ?').run(alertId, userId);
  return result.changes > 0;
}

// ── Payments / Subscriptions ──

export interface PaymentRecord {
  id: string;
  user_id: string;
  razorpay_order_id: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  plan: string;
  amount_paise: number;
  currency: string;
  status: 'CREATED' | 'PAID' | 'FAILED' | 'REFUNDED';
  billing_cycle: 'monthly' | 'yearly';
  period_start?: string;
  period_end?: string;
  created_at: string;
  paid_at?: string;
}

export function createPaymentRecord(data: {
  userId: string;
  razorpayOrderId: string;
  plan: 'STARTER' | 'PRO';
  amountPaise: number;
  billingCycle?: 'monthly' | 'yearly';
}): string {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO payments (id, user_id, razorpay_order_id, plan, amount_paise, billing_cycle, status)
    VALUES (?, ?, ?, ?, ?, ?, 'CREATED')
  `).run(id, data.userId, data.razorpayOrderId, data.plan, data.amountPaise, data.billingCycle || 'monthly');
  return id;
}

export function getPaymentByOrderId(orderId: string): PaymentRecord | undefined {
  const d = getDb();
  return d.prepare('SELECT * FROM payments WHERE razorpay_order_id = ?').get(orderId) as PaymentRecord | undefined;
}

export function markPaymentPaid(orderId: string, paymentId: string, signature: string): boolean {
  const d = getDb();
  const payment = getPaymentByOrderId(orderId);
  if (!payment) return false;

  const cycle = payment.billing_cycle === 'yearly' ? 365 : 30;
  const periodStart = new Date();
  const periodEnd = new Date(Date.now() + cycle * 24 * 60 * 60 * 1000);

  const result = d.prepare(`
    UPDATE payments
    SET status = 'PAID',
        razorpay_payment_id = ?,
        razorpay_signature = ?,
        paid_at = datetime('now'),
        period_start = ?,
        period_end = ?
    WHERE razorpay_order_id = ? AND status = 'CREATED'
  `).run(paymentId, signature, periodStart.toISOString(), periodEnd.toISOString(), orderId);

  if (result.changes === 0) return false;

  // Upgrade user tier
  d.prepare(`
    UPDATE users
    SET subscription_tier = ?,
        query_limit = 999999,
        queries_used = 0,
        query_cycle_start = datetime('now')
    WHERE id = ?
  `).run(payment.plan, payment.user_id);

  return true;
}

export function getUserPayments(userId: string): PaymentRecord[] {
  const d = getDb();
  return d.prepare('SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC').all(userId) as PaymentRecord[];
}

export function getActiveSubscription(userId: string): PaymentRecord | undefined {
  const d = getDb();
  return d.prepare(`
    SELECT * FROM payments
    WHERE user_id = ? AND status = 'PAID' AND period_end > datetime('now')
    ORDER BY period_end DESC LIMIT 1
  `).get(userId) as PaymentRecord | undefined;
}

// ── AI Trade Agent: workflows ──

export interface WorkflowStep {
  key: string;
  label: string;
  tool: string;
  status: 'pending' | 'running' | 'done' | 'error';
  output?: string;
  error?: string;
  finished_at?: string;
}

export interface TradeWorkflow {
  id: string;
  user_id: string;
  intent: 'export' | 'import';
  product: string;
  quantity?: string;
  destination?: string;
  origin?: string;
  steps: WorkflowStep[];
  status: 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  created_at: string;
  completed_at?: string;
}

export function createTradeWorkflow(data: {
  userId: string;
  intent: 'export' | 'import';
  product: string;
  quantity?: string;
  destination?: string;
  origin?: string;
  steps: WorkflowStep[];
}): string {
  const d = getDb();
  const id = crypto.randomUUID();
  d.prepare(`
    INSERT INTO trade_workflows (id, user_id, intent, product, quantity, destination, origin, steps, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'IN_PROGRESS')
  `).run(id, data.userId, data.intent, data.product, data.quantity || null, data.destination || null, data.origin || null, JSON.stringify(data.steps));
  return id;
}

export function updateWorkflowSteps(workflowId: string, steps: WorkflowStep[], status?: 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'): void {
  const d = getDb();
  if (status === 'COMPLETED' || status === 'FAILED') {
    d.prepare(`
      UPDATE trade_workflows SET steps = ?, status = ?, completed_at = datetime('now') WHERE id = ?
    `).run(JSON.stringify(steps), status, workflowId);
  } else {
    d.prepare(`UPDATE trade_workflows SET steps = ? WHERE id = ?`).run(JSON.stringify(steps), workflowId);
  }
}

export function getTradeWorkflow(workflowId: string, userId: string): TradeWorkflow | undefined {
  const d = getDb();
  const row = d.prepare('SELECT * FROM trade_workflows WHERE id = ? AND user_id = ?').get(workflowId, userId) as (TradeWorkflow & { steps: string }) | undefined;
  if (!row) return undefined;
  return { ...row, steps: JSON.parse(row.steps as unknown as string) } as TradeWorkflow;
}

export function getUserWorkflows(userId: string, limit = 20): TradeWorkflow[] {
  const d = getDb();
  const rows = d.prepare('SELECT * FROM trade_workflows WHERE user_id = ? ORDER BY created_at DESC LIMIT ?').all(userId, limit) as (TradeWorkflow & { steps: string })[];
  return rows.map(r => ({ ...r, steps: JSON.parse(r.steps as unknown as string) }));
}

export default getDb;
