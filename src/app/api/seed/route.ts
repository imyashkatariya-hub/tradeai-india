import { NextResponse } from 'next/server';
import { createUser, getUserByEmail, createListing } from '@/lib/db';
import getDb from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    const results: string[] = [];

    // Master Admin Account — unlimited access (FIXED ID for persistent sessions)
    if (!getUserByEmail('admin@tradeai.in')) {
      const db = getDb();
      const id = 'master-admin-tradeai-permanent-id';
      const hashedPassword = bcrypt.hashSync('admin@tradeai', 10);
      db.prepare(`INSERT INTO users (id, name, email, password, company, role, subscription_tier, query_limit, kyc_status, gstin, iec_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(id, 'Yash Katariya', 'admin@tradeai.in', hashedPassword, 'TradeAI India', 'EXPORTER', 'ENTERPRISE', 999999, 'ELITE', '27AABCT1234A1ZV', '0300000000');
      results.push('Created: admin@tradeai.in (Master — ENTERPRISE, Unlimited)');
    } else {
      results.push('Already exists: admin@tradeai.in');
    }

    // Demo Exporter Account
    if (!getUserByEmail('demo@tradeai.in')) {
      createUser('Rajesh Kumar', 'demo@tradeai.in', 'demo123', 'Kumar Exports Pvt Ltd', 'EXPORTER');
      results.push('Created: demo@tradeai.in / demo123 (Exporter)');
    } else {
      results.push('Already exists: demo@tradeai.in');
    }

    // Demo Importer Account
    if (!getUserByEmail('importer@tradeai.in')) {
      createUser('Priya Sharma', 'importer@tradeai.in', 'demo123', 'Sharma Imports Ltd', 'IMPORTER');
      results.push('Created: importer@tradeai.in / demo123 (Importer)');
    } else {
      results.push('Already exists: importer@tradeai.in');
    }

    // Demo CHA Account
    if (!getUserByEmail('cha@tradeai.in')) {
      createUser('Vikram Singh', 'cha@tradeai.in', 'demo123', 'VS Customs Services', 'CHA');
      results.push('Created: cha@tradeai.in / demo123 (CHA)');
    } else {
      results.push('Already exists: cha@tradeai.in');
    }

    // Sample marketplace listings
    const demoUser = getUserByEmail('demo@tradeai.in');
    const importerUser = getUserByEmail('importer@tradeai.in');

    if (demoUser) {
      const userId = demoUser.id as string;
      try {
        createListing(userId, {
          type: 'SELL', product: 'Basmati Rice 1121 Sella', hsCode: '1006.30.90',
          quantity: '50 MT', price: '1250', currency: 'USD', country: 'India',
          description: 'Premium quality 1121 Sella Basmati Rice. Length: 8.35mm+. Moisture: 12% max. Sortex clean. Available for immediate shipment from Karnal, Haryana.',
        });
        createListing(userId, {
          type: 'SELL', product: 'Cotton Bed Sheets (King Size)', hsCode: '6302.21.00',
          quantity: '10,000 pieces', price: '8.50', currency: 'USD', country: 'India',
          description: '100% cotton bed sheets, 300 TC, King size. Available in 15 designs. MOQ 1000 pieces. OEKO-TEX certified.',
        });
        createListing(userId, {
          type: 'SELL', product: 'Hand-knotted Wool Carpets', hsCode: '5701.10.00',
          quantity: '500 pieces', price: '120', currency: 'USD', country: 'India',
          description: 'Traditional Kashmiri hand-knotted wool carpets. Size 6x9 ft. 200 knots per sq inch. Certificate of origin available.',
        });
        createListing(userId, {
          type: 'SELL', product: 'Organic Turmeric Powder', hsCode: '0910.30.10',
          quantity: '20 MT', price: '2800', currency: 'USD', country: 'India',
          description: 'USDA Organic certified turmeric powder. Curcumin content 3%+. Packed in 25kg bags. From Erode, Tamil Nadu.',
        });
        results.push('Created 4 sample SELL listings');
      } catch {
        results.push('Listings may already exist');
      }
    }

    if (importerUser) {
      const userId = importerUser.id as string;
      try {
        createListing(userId, {
          type: 'BUY', product: 'Solar Panels (Mono PERC)', hsCode: '8541.40.00',
          quantity: '5000 units', price: '0.22', currency: 'USD', country: 'China',
          description: 'Looking for 550W mono PERC solar panels. Tier 1 brands preferred. Need BIS certification for Indian market.',
        });
        createListing(userId, {
          type: 'BUY', product: 'CNC Machine Parts', hsCode: '8466.93.00',
          quantity: '200 sets', price: '450', currency: 'USD', country: 'Germany',
          description: 'Precision CNC machine spare parts. Spindle bearings, ball screws, linear guides. ISO 9001 certified suppliers only.',
        });
        createListing(userId, {
          type: 'BUY', product: 'Crude Palm Oil (CPO)', hsCode: '1511.10.00',
          quantity: '1000 MT', price: '850', currency: 'USD', country: 'Malaysia',
          description: 'Looking for crude palm oil in flexi-bags. FFA max 5%. Monthly requirement. CFR Kandla port.',
        });
        results.push('Created 3 sample BUY listings');
      } catch {
        results.push('Buy listings may already exist');
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Demo data seeded successfully!',
      results,
      accounts: [
        { email: 'admin@tradeai.in', password: 'admin@tradeai', role: 'Master Admin', company: 'TradeAI India', tier: 'ENTERPRISE', queries: 'Unlimited', kyc: 'ELITE' },
        { email: 'demo@tradeai.in', password: 'demo123', role: 'Exporter', company: 'Kumar Exports Pvt Ltd' },
        { email: 'importer@tradeai.in', password: 'demo123', role: 'Importer', company: 'Sharma Imports Ltd' },
        { email: 'cha@tradeai.in', password: 'demo123', role: 'CHA', company: 'VS Customs Services' },
      ],
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Seeding failed', details: String(error) }, { status: 500 });
  }
}
