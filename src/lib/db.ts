import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// ── Field-Level Encryption for Sensitive Data (DPDP Act 2023 compliance) ──
const ENCRYPTION_KEY = process.env.FIELD_ENCRYPTION_KEY || 'tradeai-dev-encryption-key-change-in-prod!!'; // 32+ chars
const ENCRYPTION_ALGORITHM = 'aes-256-gcm';

function getEncryptionKey(): Buffer {
  return crypto.createHash('sha256').update(ENCRYPTION_KEY).digest();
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
  if (!ciphertext || !ciphertext.includes(':')) return ciphertext; // Not encrypted (legacy data)
  try {
    const [ivHex, authTagHex, encrypted] = ciphertext.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, getEncryptionKey(), iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch {
    return ciphertext; // Return as-is if decryption fails (legacy unencrypted data)
  }
}

const DB_PATH = path.join(process.cwd(), 'tradeai.db');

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
      gstin TEXT,
      iec_code TEXT,
      pan_number TEXT,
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

    -- Performance indexes (database-migrations skill)
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_query_logs_user_id ON query_logs(user_id);
    CREATE INDEX IF NOT EXISTS idx_query_logs_created_at ON query_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_listings(status);
    CREATE INDEX IF NOT EXISTS idx_marketplace_type_status ON marketplace_listings(type, status);
    CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);
    CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
    CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id);
    CREATE INDEX IF NOT EXISTS idx_messages_unread ON messages(receiver_id, is_read);
  `);

  // Auto-seed demo accounts if database is empty (for fresh deployments)
  autoSeed();
}

function autoSeed() {
  // Only seed if explicitly enabled via environment variable
  if (process.env.ENABLE_DEMO_SEED !== 'true') return;

  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count > 0) return; // Already seeded

  console.log('[TradeAI] Empty database detected — seeding demo data...');

  // Admin account — requires ADMIN_EMAIL and ADMIN_PASSWORD env vars
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const masterId = crypto.randomUUID();
    const hashedPassword = bcrypt.hashSync(adminPassword, 12);
    db.prepare(`INSERT INTO users (id, name, email, password, company, role, subscription_tier, query_limit, kyc_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(masterId, process.env.ADMIN_NAME || 'Admin', adminEmail, hashedPassword, process.env.ADMIN_COMPANY || 'TradeAI India', 'EXPORTER', 'ENTERPRISE', 999999, 'ELITE');
    console.log('[TradeAI] Admin account created from env vars.');
  } else {
    console.warn('[TradeAI] ADMIN_EMAIL and ADMIN_PASSWORD env vars not set — skipping admin seed.');
  }

  // Demo accounts — require DEMO_PASSWORD env var (no hardcoded passwords)
  const demoPassword = process.env.DEMO_PASSWORD;
  if (demoPassword) {
    const demoAccounts = [
      { name: 'Rajesh Kumar', email: 'demo@tradeai.in', company: 'Kumar Exports Pvt Ltd', role: 'EXPORTER' },
      { name: 'Priya Sharma', email: 'importer@tradeai.in', company: 'Sharma Imports Ltd', role: 'IMPORTER' },
      { name: 'Vikram Singh', email: 'cha@tradeai.in', company: 'VS Customs Services', role: 'CHA' },
    ];

    for (const acc of demoAccounts) {
      const id = crypto.randomUUID();
      const hashedPassword = bcrypt.hashSync(demoPassword, 12);
      db.prepare(`INSERT INTO users (id, name, email, password, company, role, subscription_tier, query_limit) VALUES (?, ?, ?, ?, ?, ?, 'FREE', 10)`)
        .run(id, acc.name, acc.email, hashedPassword, acc.company, acc.role);
    }
    console.log('[TradeAI] Demo accounts created from env vars.');
  } else {
    console.warn('[TradeAI] DEMO_PASSWORD env var not set — skipping demo account seed.');
  }

  // Sample marketplace listings (only if demo accounts were created)
  const exporter = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@tradeai.in') as { id: string } | undefined;
  const importer = db.prepare('SELECT id FROM users WHERE email = ?').get('importer@tradeai.in') as { id: string } | undefined;

  if (exporter) {
    const sellListings = [
      { product: 'Basmati Rice 1121 Sella', hsCode: '1006.30.90', quantity: '50 MT', price: '1250', currency: 'USD', country: 'India', description: 'Premium quality 1121 Sella Basmati Rice. Length: 8.35mm+. Moisture: 12% max. Sortex clean.' },
      { product: 'Cotton Bed Sheets (King Size)', hsCode: '6302.21.00', quantity: '10,000 pieces', price: '8.50', currency: 'USD', country: 'India', description: '100% cotton bed sheets, 300 TC, King size. OEKO-TEX certified.' },
      { product: 'Hand-knotted Wool Carpets', hsCode: '5701.10.00', quantity: '500 pieces', price: '120', currency: 'USD', country: 'India', description: 'Traditional Kashmiri hand-knotted wool carpets. 6x9 ft. 200 knots per sq inch.' },
      { product: 'Organic Turmeric Powder', hsCode: '0910.30.10', quantity: '20 MT', price: '2800', currency: 'USD', country: 'India', description: 'USDA Organic certified turmeric powder. Curcumin 3%+. From Erode, Tamil Nadu.' },
    ];
    for (const l of sellListings) {
      db.prepare(`INSERT INTO marketplace_listings (id, user_id, type, product, hs_code, quantity, price, currency, country, description) VALUES (?, ?, 'SELL', ?, ?, ?, ?, ?, ?, ?)`)
        .run(crypto.randomUUID(), exporter.id, l.product, l.hsCode, l.quantity, l.price, l.currency, l.country, l.description);
    }
  }

  if (importer) {
    const buyListings = [
      { product: 'Solar Panels (Mono PERC)', hsCode: '8541.40.00', quantity: '5000 units', price: '0.22', currency: 'USD', country: 'China', description: '550W mono PERC solar panels. Tier 1 brands preferred. BIS certification needed.' },
      { product: 'CNC Machine Parts', hsCode: '8466.93.00', quantity: '200 sets', price: '450', currency: 'USD', country: 'Germany', description: 'Precision CNC machine spare parts. ISO 9001 certified suppliers only.' },
      { product: 'Crude Palm Oil (CPO)', hsCode: '1511.10.00', quantity: '1000 MT', price: '850', currency: 'USD', country: 'Malaysia', description: 'Crude palm oil in flexi-bags. FFA max 5%. CFR Kandla port.' },
    ];
    for (const l of buyListings) {
      db.prepare(`INSERT INTO marketplace_listings (id, user_id, type, product, hs_code, quantity, price, currency, country, description) VALUES (?, ?, 'BUY', ?, ?, ?, ?, ?, ?, ?)`)
        .run(crypto.randomUUID(), importer.id, l.product, l.hsCode, l.quantity, l.price, l.currency, l.country, l.description);
    }
  }

  console.log('[TradeAI] Demo data seeded successfully.');
}

export function createUser(name: string, email: string, password: string, company?: string, role?: string) {
  const d = getDb();
  const id = crypto.randomUUID();
  const hashedPassword = bcrypt.hashSync(password, 12);
  const tier = 'FREE';
  const queryLimit = 10;

  d.prepare(`
    INSERT INTO users (id, name, email, password, company, role, subscription_tier, query_limit)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, email, hashedPassword, company || '', role || 'EXPORTER', tier, queryLimit);

  return { id, name, email, company, role: role || 'EXPORTER', kycStatus: 'NONE', subscriptionTier: tier };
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
  const hashedPassword = bcrypt.hashSync(newPassword, 10);
  d.prepare('UPDATE users SET password = ? WHERE email = ?').run(hashedPassword, email);
  return true;
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash);
}

// ── Password Reset Token Functions ──

export function createPasswordResetToken(email: string): string {
  const d = getDb();
  const id = crypto.randomUUID();
  // 6-digit numeric OTP
  const token = String(Math.floor(100000 + Math.random() * 900000));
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

// ── 15-day cycle reset logic ──
function checkAndResetCycle(userId: string) {
  const d = getDb();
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

export function updateUserKyc(userId: string, gstin?: string, iecCode?: string) {
  const d = getDb();
  let kycStatus = 'BASIC';
  if (gstin && iecCode) kycStatus = 'BUSINESS';

  // Encrypt sensitive fields before storage (DPDP Act 2023 compliance)
  const encGstin = gstin ? encryptField(gstin) : '';
  const encIec = iecCode ? encryptField(iecCode) : '';

  d.prepare(`
    UPDATE users SET gstin = ?, iec_code = ?, kyc_status = ? WHERE id = ?
  `).run(encGstin, encIec, kycStatus, userId);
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

export function getListings(filters?: { type?: string; country?: string }) {
  const d = getDb();
  let query = `
    SELECT ml.*, u.name as user_name, u.company, u.kyc_status
    FROM marketplace_listings ml
    JOIN users u ON ml.user_id = u.id
    WHERE ml.status = 'ACTIVE'
  `;
  const params: string[] = [];
  if (filters?.type) { query += ' AND ml.type = ?'; params.push(filters.type); }
  if (filters?.country) { query += ' AND ml.country LIKE ?'; params.push(`%${filters.country}%`); }
  query += ' ORDER BY ml.created_at DESC';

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
  const token = String(Math.floor(100000 + Math.random() * 900000));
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
  return d.prepare('SELECT id, email FROM users WHERE gstin = ?').get(gstin) as { id: string; email: string } | undefined;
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

export default getDb;
