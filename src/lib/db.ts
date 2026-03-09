import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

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
      kyc_status TEXT DEFAULT 'NONE',
      subscription_tier TEXT DEFAULT 'FREE',
      queries_used INTEGER DEFAULT 0,
      query_limit INTEGER DEFAULT 10,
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
  `);
}

export function createUser(name: string, email: string, password: string, company?: string, role?: string) {
  const d = getDb();
  const id = crypto.randomUUID();
  const hashedPassword = bcrypt.hashSync(password, 10);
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

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash);
}

export function incrementQueryCount(userId: string) {
  const d = getDb();
  d.prepare('UPDATE users SET queries_used = queries_used + 1 WHERE id = ?').run(userId);
}

export function getUserQueryCount(userId: string): { used: number; limit: number } {
  const d = getDb();
  const user = d.prepare('SELECT queries_used, query_limit FROM users WHERE id = ?').get(userId) as { queries_used: number; query_limit: number } | undefined;
  return { used: user?.queries_used || 0, limit: user?.query_limit || 10 };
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

  d.prepare(`
    UPDATE users SET gstin = ?, iec_code = ?, kyc_status = ? WHERE id = ?
  `).run(gstin || '', iecCode || '', kycStatus, userId);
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

export default getDb;
