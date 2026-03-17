// Demo/fallback responses when Anthropic API is unavailable
// These provide realistic sample data so the app works without API credits

export const DEMO_RESPONSES: Record<string, Record<string, string>> = {
  'hs-code': {
    default: `## HS Code Classification Result

### 🔍 Primary Classification
**ITC-HS Code:** 6205.20.00
**Description:** Men's or boys' shirts, of cotton (including flannel)
**Confidence Score:** 94%

### 📋 Full Details
| Parameter | Value |
|-----------|-------|
| Section | XI – Textiles & Textile Articles |
| Chapter | 62 – Articles of apparel, not knitted or crocheted |
| Heading | 6205 – Men's or boys' shirts |
| Sub-heading | 6205.20 – Of cotton |
| Export Policy | **Free** ✅ |
| RoDTEP Rate | 4.3% of FOB value |
| GST Rate | 12% (value up to ₹1000), 18% (above ₹1000) |

### 🔄 Alternative Codes
1. **6105.10.00** – Men's shirts, of cotton, knitted or crocheted (if knitted)
2. **6205.30.00** – Men's shirts, of man-made fibres (if polyester blend >50%)
3. **6205.90.00** – Men's shirts, of other textile materials

### 📖 Classification Reasoning
The product is classified under 6205.20.00 based on:
- **Material:** Cotton composition (primary material)
- **Category:** Men's/boys' shirt (woven, not knitted)
- **Construction:** Not knitted or crocheted (Chapter 62 vs 61)

### 💰 Export Benefits
- Eligible for **RoDTEP** at 4.3% of FOB value
- **Duty Drawback:** Schedule rate available
- **FTA Benefits:** Preferential access under India-ASEAN, India-Japan CEPA

⚠️ *This is AI-generated classification for reference only. Verify with a licensed CHA before filing.*`,

    'basmati rice': `## HS Code Classification Result

### 🔍 Primary Classification
**ITC-HS Code:** 1006.30.20
**Description:** Basmati Rice — Semi-milled or wholly milled, whether or not polished or glazed
**Confidence Score:** 97%

### 📋 Full Details
| Parameter | Value |
|-----------|-------|
| Section | II – Vegetable Products |
| Chapter | 10 – Cereals |
| Heading | 1006 – Rice |
| Sub-heading | 1006.30.20 – Basmati Rice |
| Export Policy | **Free** ✅ |
| MEP (Minimum Export Price) | Check latest DGFT notification |
| GST Rate | 5% |

### 🔄 Alternative Codes
1. **1006.30.10** – Rice, parboiled (if parboiled variety)
2. **1006.30.90** – Other rice, semi-milled/wholly milled
3. **1006.40.00** – Broken rice

### 📖 Classification Reasoning
Basmati rice specifically falls under 1006.30.20 as it has a dedicated sub-heading in the Indian Customs Tariff. India is the world's largest exporter of Basmati rice.

### 💰 Export Benefits
- **RoDTEP eligible**
- APEDA registration required for Basmati exports
- Fumigation certificate mandatory
- Phytosanitary certificate required

⚠️ *This is AI-generated classification for reference only. Verify with a licensed CHA before filing.*`,
  },

  'duty-calculator': {
    default: `## Customs Duty Calculation — Import into India

### 📦 Product Details
| Parameter | Value |
|-----------|-------|
| Product | Electronic equipment |
| HS Code | 8471.30.00 |
| Country of Origin | China |
| CIF Value | ₹5,00,000 |

### 💰 Duty Breakdown (Step-by-Step)

| Duty Component | Rate | Amount (₹) |
|----------------|------|-------------|
| **Assessable Value** | — | 5,00,000 |
| **Basic Customs Duty (BCD)** | 20% | 1,00,000 |
| **Social Welfare Surcharge (SWS)** | 10% of BCD | 10,000 |
| **IGST** | 18% on (AV + BCD + SWS) | 1,09,800 |
| **Anti-Dumping Duty** | NIL | 0 |
| **Safeguard Duty** | NIL | 0 |

### 📊 Summary
| | Amount (₹) |
|---|---|
| **Total Customs Duty** | **₹2,19,800** |
| **Total Landed Cost** | **₹7,19,800** |
| **Effective Duty Rate** | **43.96%** |

### 📝 Calculation Steps
1. BCD = ₹5,00,000 × 20% = ₹1,00,000
2. SWS = ₹1,00,000 × 10% = ₹10,000
3. Value for IGST = ₹5,00,000 + ₹1,00,000 + ₹10,000 = ₹6,10,000
4. IGST = ₹6,10,000 × 18% = ₹1,09,800
5. Total Duty = ₹1,00,000 + ₹10,000 + ₹1,09,800 = **₹2,19,800**

### 📌 Notes
- IGST paid on imports can be claimed as Input Tax Credit (ITC)
- Check CBIC Notification No. 50/2017 for applicable BCD rate
- No FTA benefit available for China imports currently
- Anti-dumping duty may apply — check latest CBIC notifications

⚠️ *For reference only. Rates may change. Verify with CBIC/CHA before import.*`,
  },

  'document-checker': {
    default: `## Document Compliance Check Report

### 📊 Overall Status: ⚠️ 3 Issues Found

---

### 🔴 Critical Issues (Must Fix)

**1. Weight Mismatch Across Documents**
- Invoice shows: 2,450 kg
- Packing List shows: 2,380 kg
- Bill of Lading shows: 2,450 kg
- **Impact:** Customs may reject or delay clearance
- **Fix:** Reconcile weights across all documents. Ensure invoice, packing list, and B/L show identical weights.
- **Reference:** CBIC Circular 36/2019

**2. Missing Exporter Declaration**
- The Shipping Bill does not include the mandatory exporter declaration statement
- **Fix:** Add declaration: "I/We hereby declare that the goods are of Indian origin and the information given is true and correct."
- **Reference:** DGFT Policy Circular 01/2024

---

### 🟡 Warnings

**3. Invoice Number Format**
- Current format: INV-2024-001
- Recommended: Use continuous serial numbering as per GST rules
- **Impact:** May cause query during GST audit
- **Fix:** Follow GST invoice numbering rules (Rule 46 of CGST Rules)

---

### 🟢 Passed Checks ✅
- ✅ Buyer/Seller names match across all documents
- ✅ HS Code consistent (6205.20.00 on all docs)
- ✅ Incoterms correctly stated (FOB Mumbai)
- ✅ Country of Origin mentioned
- ✅ Currency correctly denominated (USD)
- ✅ Port codes valid (INMAA / USLAX)
- ✅ Date sequence valid (Invoice → B/L → AWB)
- ✅ GSTIN format valid
- ✅ IEC number format valid

### 📋 Action Items
1. [ ] Fix weight discrepancy in Packing List
2. [ ] Add exporter declaration to Shipping Bill
3. [ ] Update invoice numbering format

⚠️ *AI-generated review. Always verify with your CHA before submission.*`,
  },

  'landed-cost': {
    default: `## Landed Cost Calculation — Import to India

### 📦 Shipment Summary
| Parameter | Value |
|-----------|-------|
| Product | Industrial Machinery Parts |
| Origin | Germany |
| Quantity | 500 units |
| Incoterms | CIF Mumbai |

### 💰 Complete Cost Breakdown

| Cost Component | Per Unit (₹) | Total (₹) |
|----------------|-------------|------------|
| **Product Cost (FOB)** | 800 | 4,00,000 |
| **Freight** | 60 | 30,000 |
| **Marine Insurance** (1.125% FOB) | 9 | 4,500 |
| **CIF Value** | **869** | **4,34,500** |
| — | — | — |
| **Basic Customs Duty** (10%) | 87 | 43,450 |
| **Social Welfare Surcharge** (10% of BCD) | 9 | 4,345 |
| **IGST** (18%) | 174 | 86,813 |
| — | — | — |
| **CHA Charges** | 12 | 6,000 |
| **Port Handling** | 8 | 4,000 |
| **Documentation** | 4 | 2,000 |
| **Transportation to Warehouse** | 20 | 10,000 |

### 📊 Final Summary
| | Amount (₹) |
|---|---|
| **Total Duties & Taxes** | ₹1,34,608 |
| **Total Logistics Cost** | ₹22,000 |
| **Total Landed Cost** | **₹5,91,108** |
| **Per Unit Landed Cost** | **₹1,182** |
| **Markup over FOB** | **47.8%** |

### 💡 Cost Optimization Tips
- Check India-EU FTA (under negotiation) for future duty benefits
- Consider importing via SEZ for duty exemption on re-exports
- Bulk shipments (FCL) can reduce per-unit freight by 20-30%
- IGST paid is claimable as Input Tax Credit

⚠️ *Estimates for planning only. Actual costs may vary based on exchange rates and current duty notifications.*`,
  },

  'buyer-finder': {
    default: `## Potential Buyers/Importers Analysis

### 🎯 Product: Indian Textile Products
### 🌍 Target Market: United States

---

### 👤 Buyer Profile 1
**Company:** Pacific Coast Imports LLC
**Type:** Wholesale Distributor | **Size:** Medium (50-200 employees)
**Location:** Los Angeles, California, USA
**Estimated Import Volume:** $500K–$1M annually
**Purchase Frequency:** Monthly orders
**Contact Approach:** LinkedIn outreach + Trade show meeting
**Best Platform:** Alibaba.com, IndiaMART

---

### 👤 Buyer Profile 2
**Company:** Eastern Textile Trading Corp
**Type:** Retail Chain Supplier | **Size:** Large (200+ employees)
**Location:** New York, NY, USA
**Estimated Import Volume:** $1M–$5M annually
**Purchase Frequency:** Bi-weekly orders
**Contact Approach:** Email introduction through Indian Embassy commercial wing
**Best Platform:** Direct B2B, Trade Shows

---

### 👤 Buyer Profile 3
**Company:** Heritage Fashion Group
**Type:** Private Label Brand | **Size:** Small (10-50 employees)
**Location:** Miami, Florida, USA
**Estimated Import Volume:** $200K–$500K annually
**Purchase Frequency:** Quarterly seasonal orders
**Contact Approach:** Cold email with product catalog + samples
**Best Platform:** TradeIndia, Sourcing at MAGIC show

---

### 📧 Draft Introduction Email
\`\`\`
Subject: Premium Indian Textiles — Direct Manufacturer Pricing

Dear Procurement Team,

I am writing from [Your Company], a verified Indian manufacturer and exporter of high-quality textile products. We are DGFT registered (IEC: XXXXX) and have been exporting to international markets for [X] years.

Our product range includes:
• [Product 1] — MOQ: [quantity], Price Range: $X–$Y/unit
• [Product 2] — MOQ: [quantity], Price Range: $X–$Y/unit

We offer competitive FOB pricing from Indian ports, with quality certifications including [ISO/OEKO-TEX/etc.].

Would you be available for a brief call to discuss potential collaboration?

Best regards,
[Your Name]
\`\`\`

### 📊 Market Insights — US Textile Import Market
- US textile imports from India: ~$8.2 billion (2024)
- Growth rate: 12% YoY
- Key demand: Cotton garments, home textiles, technical textiles
- **Top Trade Shows:** MAGIC Las Vegas, Texworld USA, NY Now

### 🏢 Recommended B2B Platforms
1. **Alibaba.com** — Largest global B2B marketplace
2. **IndiaMART** — India's largest B2B platform
3. **TradeIndia** — Focused on Indian exporters
4. **Global Sources** — Popular with US buyers

⚠️ *AI-generated suggestions. Verify all business details independently.*`,
  },

  'freight-predictor': {
    default: `## Freight Rate Prediction & Analysis

### 🚢 Route Details
| Parameter | Value |
|-----------|-------|
| Origin | JNPT (Nhava Sheva), Mumbai |
| Destination | Rotterdam, Netherlands |
| Container Type | 20' Standard (TEU) |
| Cargo Type | General Cargo |

### 💰 Current Rate Estimates

| Service Type | Rate (USD) | Transit Time |
|-------------|------------|--------------|
| **FCL 20'** | $1,200 – $1,500 | 21-25 days |
| **FCL 40'** | $2,100 – $2,600 | 21-25 days |
| **FCL 40' HC** | $2,300 – $2,800 | 21-25 days |
| **LCL (per CBM)** | $45 – $65 | 28-35 days |

### 📈 30-Day Rate Trend Prediction
**Trend: ↗️ Slightly Increasing (+5-8%)**

| Week | Predicted FCL 20' Rate |
|------|----------------------|
| Week 1 (Current) | $1,350 |
| Week 2 | $1,380 |
| Week 3 | $1,420 |
| Week 4 | $1,450 |

### 🔮 Factors Affecting Rates
- ⬆️ **Peak season** approaching (Q4 pre-holiday shipping)
- ⬆️ **Fuel surcharge** trending upward (+$50/TEU)
- ⬇️ **New vessel capacity** added on Asia-Europe route
- ↔️ **Port congestion** at Rotterdam — moderate (2-3 day delays)

### ✅ Booking Recommendation
**📌 BOOK NOW** — Rates are expected to increase by 5-8% over the next 30 days due to seasonal demand. Current rates are below the 90-day average.

### 🚢 Top Shipping Lines on This Route
1. **Maersk** — Most frequent sailings (3/week)
2. **MSC** — Competitive rates
3. **CMA CGM** — Good transit times
4. **Hapag-Lloyd** — Premium service

### 🔄 Alternative Routes
- Mumbai → Hamburg (24-28 days, similar rates)
- Mumbai → Antwerp (22-26 days, +$100-150)
- Mundra → Rotterdam (20-24 days, -$50-100)

⚠️ *Estimates based on market patterns. Actual rates from shipping lines may differ.*`,
  },

  'packaging-compliance': {
    default: `## Packaging & Labeling Compliance Report

### 📦 Product: Food Products (Spices)
### 🌍 Destination: United States

---

### 📋 Mandatory Labeling Requirements

#### 1. FDA Requirements (21 CFR Part 101)
- ✅ **Product Name** — Common/usual name in English
- ✅ **Net Quantity** — In both metric and US customary units
- ✅ **Ingredient List** — Descending order by weight
- ✅ **Nutrition Facts Panel** — Per FDA format
- ✅ **Allergen Declaration** — "Contains: [allergens]" per FALCPA
- ✅ **Manufacturer/Importer Name & Address** — US address required
- ✅ **Country of Origin** — "Product of India" prominently displayed

#### 2. Language Requirements
| Requirement | Details |
|-------------|---------|
| Primary Language | **English** (mandatory) |
| Font Size (product name) | Min. 1/16 inch for <5 sq inch panel |
| Font Size (net weight) | Min. 1/8 inch for panels 5-25 sq inches |
| Nutrition Facts font | Min. 6pt, 8pt recommended |

#### 3. Barcode Requirements
- ✅ **UPC-A** barcode (12 digits) for retail sale in US
- Register with GS1 US for barcode allocation
- Minimum size: 80% magnification
- Quiet zone: minimum 9 modules on each side

### 📦 Packaging Material Requirements
| Requirement | Status |
|-------------|--------|
| FDA-approved food-grade packaging | Required ✅ |
| BPA-free declaration (if applicable) | Recommended |
| Recyclable material labeling | Required in California |
| Wood packaging (ISPM-15 treatment) | Required for pallets |

### ⚠️ Specific Warnings Required
- **California Prop 65** — If applicable, add warning for listed chemicals
- **Allergen warnings** — Must list all 9 major allergens if present
- **Organic claims** — Only if USDA NOP certified

### ✅ Compliance Checklist
- [ ] Register with FDA (Prior Notice required)
- [ ] Obtain FSVP (Foreign Supplier Verification Program) importer
- [ ] Get food facility registration (FDA registration number)
- [ ] Arrange USDA APHIS Phytosanitary Certificate
- [ ] Lab test for pesticide residue limits (EPA tolerances)
- [ ] Prepare Nutrition Facts panel per FDA format
- [ ] Print labels with correct US address
- [ ] Obtain UPC barcode from GS1

### 📎 Useful Links
- FDA Food Labeling Guide
- FSVP Requirements
- GS1 US Barcode Registration

⚠️ *Regulations change frequently. Verify with FDA and destination country's regulatory body.*`,
  },

  'sanctions-checker': {
    default: `## Sanctions & Compliance Screening Report

### 🔍 Entity Screened
| Parameter | Value |
|-----------|-------|
| Entity Name | Al Rashid Trading LLC |
| Country | UAE |
| Screening Date | ${new Date().toLocaleDateString('en-IN')} |

### ✅ Overall Risk Level: 🟢 CLEAR

---

### 📋 Screening Results

| Sanctions List | Result | Matches |
|---------------|--------|---------|
| **OFAC SDN List** (US Treasury) | ✅ Clear | 0 matches |
| **UN Consolidated List** | ✅ Clear | 0 matches |
| **EU Sanctions List** | ✅ Clear | 0 matches |
| **India MEA Restricted List** | ✅ Clear | 0 matches |
| **OFAC Sectoral Sanctions** | ✅ Clear | 0 matches |
| **UK HMT Sanctions** | ✅ Clear | 0 matches |

### 🔄 Fuzzy Match Analysis
The following name variations were checked:
- Al Rashid Trading LLC
- Alrashid Trading L.L.C
- Al-Rashid Trading
- Al Rasheed Trading
- Ar Rashid Trading

**No matches found across any variation.**

### 📊 Risk Assessment
| Factor | Assessment |
|--------|-----------|
| Country Risk (UAE) | **Low** — UAE is not under comprehensive sanctions |
| Entity Type (Trading LLC) | **Standard** — General trading company |
| Industry Risk | **Low** — No high-risk industry indicators |
| Overall Risk Score | **12/100** (Low Risk) |

### ✅ Compliance Recommendation
**PROCEED** — No sanctions matches found. Standard due diligence recommended:
1. ✅ Verify company registration with UAE Chamber of Commerce
2. ✅ Request trade references
3. ✅ Verify beneficial ownership
4. ✅ Standard KYC documentation
5. ✅ Monitor ongoing — Re-screen quarterly

### ⚠️ Important Notes
- This screening covers major international sanctions lists
- UAE entities may require additional OFAC compliance if dealing in USD
- Re-screen before each transaction as lists update frequently
- Maintain screening records for compliance audit trail

⚠️ *CRITICAL: Always verify sanctions screening results with official databases before proceeding with any transaction. This is a demonstration system.*`,
  },

  'trade-intelligence': {
    default: `## Trade Intelligence Report

### 📊 Product: Cotton Textiles (HS Chapter 52-62)
### 🌍 Market: Global Analysis

---

### 📈 India's Export Performance

| Year | Export Value (USD Bn) | Growth |
|------|----------------------|--------|
| 2021 | $36.7 | +15.4% |
| 2022 | $42.1 | +14.7% |
| 2023 | $38.9 | -7.6% |
| 2024 | $44.2 | +13.6% |
| 2025 (Proj.) | $49.5 | +12.0% |

### 🌍 Top Export Destinations
| Rank | Country | Share | Value (USD Bn) | Growth |
|------|---------|-------|---------------|--------|
| 1 | 🇺🇸 USA | 27% | $11.9 | +8% |
| 2 | 🇪🇺 EU | 18% | $7.9 | +5% |
| 3 | 🇬🇧 UK | 8% | $3.5 | +12% |
| 4 | 🇦🇪 UAE | 6% | $2.6 | +15% |
| 5 | 🇧🇩 Bangladesh | 5% | $2.2 | +22% |

### 💰 Price Benchmarks
| Product | India FOB Price | China FOB Price | Vietnam FOB |
|---------|----------------|-----------------|-------------|
| Cotton Shirts | $4.50-6.00 | $5.00-7.00 | $4.80-6.50 |
| Cotton Trousers | $6.00-8.50 | $7.00-9.50 | $6.50-8.80 |
| Bed Linen | $3.00-5.00/kg | $3.50-5.50/kg | $3.20-5.00/kg |
| Cotton Yarn | $3.20-3.80/kg | $3.50-4.20/kg | $3.40-4.00/kg |

### 📊 Demand Forecast (Next 12 Months)
**Overall Trend: ↗️ Moderate Growth (+8-12%)**

**Growing Segments:**
- 🟢 Sustainable/Organic cotton (+25% demand)
- 🟢 Technical textiles (+18% demand)
- 🟢 Home textiles (+15% demand)

**Stable Segments:**
- 🟡 Basic cotton garments (+5-7%)
- 🟡 Cotton yarn (+3-5%)

### 🏆 Competitive Landscape
| Competitor | Strength | Weakness |
|-----------|----------|----------|
| China | Scale, infrastructure | Rising costs, tariffs |
| Bangladesh | Low cost, GSP benefits | Limited product range |
| Vietnam | FTA access, quality | Cotton import dependent |
| **India** | **Raw material, variety** | **Infrastructure, lead times** |

### 💡 Opportunities
1. **PLI Scheme** — Government incentives for man-made fibre and technical textiles
2. **India-EU FTA** — Under negotiation, could open preferential access
3. **China+1 Strategy** — Global buyers diversifying from China
4. **Sustainable Fashion** — Growing demand for organic Indian cotton

⚠️ *Analysis based on general trade patterns. Use official sources (DGCIS, UN Comtrade) for critical decisions.*`,
  },

  'trade-finance': {
    default: `## Trade Finance Guidance

### 📋 Deal Summary
| Parameter | Value |
|-----------|-------|
| Type | Export from India |
| Payment Method | Letter of Credit (LC) |
| Deal Value | $50,000 |
| Buyer Country | United Kingdom |

---

### 💳 Payment Method Comparison

| Method | Safety (Exporter) | Cost | Speed | Recommendation |
|--------|-------------------|------|-------|---------------|
| **LC (Irrevocable)** | ⭐⭐⭐⭐⭐ | High | Slow | ✅ **Recommended** |
| DP (Documents against Payment) | ⭐⭐⭐⭐ | Medium | Medium | Good alternative |
| DA (Documents against Acceptance) | ⭐⭐⭐ | Low | Medium | Moderate risk |
| Advance Payment | ⭐⭐⭐⭐⭐ | Lowest | Fast | Buyer may resist |
| Open Account | ⭐ | Lowest | Fast | ❌ Not recommended |

### ✅ Recommended: Irrevocable Letter of Credit

**Why LC for this deal:**
- First-time buyer → LC provides bank guarantee
- UK banks are reliable LC issuers
- $50,000 is a suitable amount for LC (not too small to justify costs)

### 📑 LC Document Checklist
| # | Document | Status |
|---|----------|--------|
| 1 | Commercial Invoice (3 originals) | Required |
| 2 | Packing List (3 copies) | Required |
| 3 | Bill of Lading (3/3 originals) | Required |
| 4 | Certificate of Origin | Required |
| 5 | Insurance Certificate | If CIF terms |
| 6 | Inspection Certificate | If LC requires |
| 7 | Phytosanitary Certificate | Product dependent |
| 8 | Beneficiary Certificate | If LC requires |

### 💰 Estimated Bank Charges
| Charge | Estimated Amount |
|--------|-----------------|
| LC Advising Fee | ₹2,000-5,000 |
| LC Confirmation Fee | 0.1-0.5% of LC value |
| Document Negotiation | 0.1-0.25% |
| SWIFT Charges | ₹500-1,500 per message |
| Bill Discounting | Bank rate + 1-2% |
| **Total Estimated** | **₹15,000-25,000** |

### 🛡️ Risk Mitigation
1. **ECGC Insurance** — Get Whole Turnover Policy or Specific Shipment Policy
2. **LC Confirmation** — Get Indian bank confirmation for extra security
3. **Pre-shipment Finance** — Available at concessional rate under PSL
4. **Post-shipment Finance** — Bill negotiation/discounting available

### 🏦 Recommended Banks for Export LC
1. **SBI** — Largest network, competitive rates
2. **Bank of Baroda** — Strong trade finance division
3. **ICICI Bank** — Fast processing, digital platform
4. **Axis Bank** — Good for SME exporters
5. **HDFC Bank** — Efficient documentation

### 📌 RBI FEMA Compliance Notes
- Realisation period: 9 months from date of export
- All export proceeds must be realised in freely convertible currency
- GR/SDF form required for all exports
- EDPMS (Export Data Processing & Monitoring System) reporting mandatory

⚠️ *For educational purposes only. Consult your bank and trade finance expert for actual transactions.*`,
  },

  'document-checker-upload': {
    default: `## 📄 Document Verification Report

### Document: Uploaded Trade Document
### Overall Status: ⚠️ **4 Issues Found** (2 Critical, 1 Warning, 1 Info)

---

### 🔴 Critical Issues

**1. Weight Mismatch**
- **Invoice:** Net Weight 2,450 kg
- **Packing List:** Net Weight 2,380 kg
- **Difference:** 70 kg (2.86%)
- **Fix:** Update packing list to match invoice weight, or re-weigh goods
- **Rule:** Section 50 of Customs Act — all documents must show consistent weights

**2. Missing Exporter Declaration**
- **Field:** Exporter declaration statement at bottom of invoice
- **Required Text:** "We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct"
- **Fix:** Add the mandatory declaration statement with authorized signatory
- **Rule:** Customs Rule 2018, Form SB-I requirement

---

### 🟡 Warnings

**3. Date Sequence Issue**
- **Invoice Date:** 15/02/2025
- **Bill of Lading Date:** 12/02/2025
- **Issue:** B/L date is BEFORE invoice date
- **Fix:** B/L should be dated on or after the invoice date
- **Note:** This may cause rejection at customs or LC discrepancy

---

### 🟢 Info

**4. HS Code Format**
- **Found:** 6205.20 (6-digit)
- **Required:** 6205.20.00 (8-digit ITC-HS format)
- **Fix:** Add the full 8-digit ITC-HS code for Indian customs filing

---

### ✅ Passed Checks (6/10)
- ✅ Buyer/seller names match across all documents
- ✅ Incoterms correctly stated (FOB Mumbai)
- ✅ Port codes valid (INMAA → Chennai)
- ✅ Currency consistently stated (USD)
- ✅ Description of goods matches across documents
- ✅ Country of origin correctly declared (India)

---

### 📋 Recommended Actions
1. **Immediately fix** weight mismatch — this will cause customs hold
2. **Add** exporter declaration to commercial invoice
3. **Verify** date sequence with shipping line
4. **Update** HS code to full 8-digit format

### 📊 Compliance Score: **65/100** — Needs corrections before filing

⚠️ *This is a demo verification report. AI service is currently unavailable. Upload your document when AI is active for real analysis.*`,
  },

  'trade-intelligence-pro': {
    default: `## Trade Intelligence Pro — Market Analysis (Demo)

### 📊 Trade Flow Analysis: Indian Spices (HS 0902-0910)

| Metric | Value |
|--------|-------|
| India Total Exports (12mo) | ₹28,450 crores (USD 3.42 billion) |
| YoY Growth | ▲ +14.2% |
| Top HS Code | 0902.40.10 (Black Tea) |
| Avg Unit Price | USD 4.85/kg |

### 🌍 Top 10 Importing Countries

| Rank | Country | Value (USD M) | Share % | Growth |
|------|---------|--------------|---------|--------|
| 1 | 🇺🇸 USA | 485 | 14.2% | ▲ +8% |
| 2 | 🇦🇪 UAE | 412 | 12.0% | ▲ +15% |
| 3 | 🇸🇦 Saudi Arabia | 298 | 8.7% | ▲ +12% |
| 4 | 🇬🇧 UK | 265 | 7.7% | ▼ -3% |
| 5 | 🇩🇪 Germany | 198 | 5.8% | ▲ +6% |
| 6 | 🇧🇩 Bangladesh | 185 | 5.4% | ▲ +22% |
| 7 | 🇯🇵 Japan | 156 | 4.6% | ▲ +9% |
| 8 | 🇳🇱 Netherlands | 142 | 4.1% | ▲ +11% |
| 9 | 🇸🇬 Singapore | 128 | 3.7% | ▲ +7% |
| 10 | 🇨🇦 Canada | 115 | 3.4% | ▲ +5% |

### 📈 Monthly Trend (Last 12 Months)

| Month | Exports (USD M) | % Change |
|-------|----------------|----------|
| Mar 2025 | 285 | — |
| Apr 2025 | 272 | ▼ -4.6% |
| May 2025 | 290 | ▲ +6.6% |
| Jun 2025 | 265 | ▼ -8.6% |
| Jul 2025 | 278 | ▲ +4.9% |
| Aug 2025 | 310 | ▲ +11.5% |
| Sep 2025 | 325 | ▲ +4.8% |
| Oct 2025 | 342 | ▲ +5.2% |
| Nov 2025 | 298 | ▼ -12.9% |
| Dec 2025 | 255 | ▼ -14.4% |
| Jan 2026 | 312 | ▲ +22.4% |
| Feb 2026 | 335 | ▲ +7.4% |

### 🔑 Key Insights
- **Peak months**: Aug-Oct (festival season demand)
- **Emerging opportunity**: Bangladesh (+22% growth) — consider FTA benefits under SAFTA
- **Price trending up**: +8.5% vs last year due to lower supply from Kenya/Sri Lanka
- **Policy update**: RoDTEP rate for spices maintained at 2.1-4.3%

⚠️ *Demo data — AI service unavailable. Real analysis uses live trade databases.*`,
  },

  'smart-doc-processor': {
    default: `## Smart Document Processing — Extraction & Validation (Demo)

### 📄 Document Classified: **Commercial Invoice**
**Confidence:** 96%

### 📋 Extracted Fields

| Field | Value | Confidence |
|-------|-------|------------|
| Invoice Number | INV-2025-001 | 98% |
| Invoice Date | 15-Feb-2025 | 99% |
| Exporter | Kumar Exports Pvt Ltd | 97% |
| Exporter IEC | 0300012345 | 99% |
| Buyer | Al Rashid Trading LLC, Dubai | 95% |
| HS Code | 09024010 | 98% |
| Product | Darjeeling Tea, First Flush FTGFOP | 94% |
| Quantity | 500 KG (25 cartons x 20 KG) | 97% |
| Unit Price | USD 25.00/kg | 99% |
| Total Value | USD 12,500.00 | 99% |
| Currency | USD | 99% |
| Incoterms | FOB Kolkata | 96% |
| Country of Origin | India | 99% |

### ✅ Validation Results

**Shipment Readiness Score: 78/100** ⚠️

| # | Severity | Issue | Fix Suggestion |
|---|----------|-------|----------------|
| 1 | 🔴 Critical | IEC format incomplete — should be 10 digits | Verify IEC with DGFT portal |
| 2 | 🟡 Warning | Incoterms FOB but no port specified clearly | Change to "FOB Kolkata Port (INCCU)" |
| 3 | 🟡 Warning | Missing pre-shipment inspection ref for tea | Add Tea Board of India certificate number |
| 4 | 🟢 Info | No FSSAI license number on food product | Add FSSAI License No. for food exports |

### 📊 Score Breakdown
- Documentation Completeness: **85%** ✅
- Data Consistency: **82%** ⚠️
- Regulatory Compliance: **68%** ⚠️

⚠️ *Demo analysis — upload actual documents when AI service is active.*`,
  },

  'icegate-dgft': {
    default: `## ICEGATE & DGFT Hub — Status Report (Demo)

### 📦 Shipping Bill Status: SB 9876543

**Current Status: Under Assessment** 🟡

| Stage | Date | Status |
|-------|------|--------|
| ✅ Filed | 10-Mar-2026 | Completed |
| ✅ Registered | 10-Mar-2026 | Completed |
| 🟡 Under Assessment | 11-Mar-2026 | **In Progress** |
| ⬜ Examination | — | Pending |
| ⬜ LEO Granted | — | Pending |
| ⬜ Shipped | — | Pending |

**Port:** JNPT (INJNP)
**Est. Time to LEO:** 2-3 business days
**Avg. JNPT processing:** 4.5 days

### 📊 IEC Dashboard: 0300012345

| Dimension | Status |
|-----------|--------|
| IEC Status | ✅ ACTIVE |
| RCMC Validity | ✅ Valid till Dec 2026 |
| AD Code | ✅ Registered |
| Annual Update | ⚠️ Due in Sep 2026 |
| Export Obligations | ✅ No pending |
| RoDTEP Claims | 12 filed, 10 approved, 2 pending |

**IEC Health: HEALTHY** ✅

### 💰 Drawback Claims Summary

| SB Number | Amount (₹) | Status | Filed | Credited |
|-----------|-----------|--------|-------|----------|
| SB 9876540 | ₹18,500 | ✅ Credited | 01-Jan | 15-Feb |
| SB 9876541 | ₹22,300 | ✅ Credited | 15-Jan | 28-Feb |
| SB 9876542 | ₹15,800 | 🟡 Assessed | 01-Feb | — |
| SB 9876543 | ₹19,200 | 🟡 Filed | 10-Mar | — |

**Total Claimed:** ₹75,800 | **Received:** ₹40,800 | **Pending:** ₹35,000

### 📢 Recent Notifications

1. **CBIC 12/2026** (11-Mar-2026) — BCD on tea increased to 15% for import. *Does not affect your exports.*
2. **DGFT PN 45/2026** (08-Mar-2026) — 🎯 **Affects You** — New FSSAI requirement for spice exports effective April 2026.
3. **RBI/2026-27/15** (05-Mar-2026) — Updated FEMA remittance timeline guidance.

⚠️ *Demo data — verify on official ICEGATE/DGFT portals.*`,
  },

  'compliance-dashboard': {
    default: `## Compliance Dashboard — Health Score (Demo)

### 🛡️ Overall Compliance Score: **82/100** 🟢

### 📊 Dimension Breakdown

| # | Dimension | Score | Status | Action |
|---|-----------|-------|--------|--------|
| 1 | IEC Status | 100 | ✅ Active | None |
| 2 | RCMC Validity | 100 | ✅ Valid till Dec 2026 | None |
| 3 | AD Code Registration | 100 | ✅ Registered | None |
| 4 | GST Filing (GSTR-1/3B) | 90 | ✅ Up to date | File GSTR-1 by 11-Apr |
| 5 | Export Obligation | 60 | ⚠️ 60% fulfilled | ₹20L obligation remaining on AA-031001 |
| 6 | RoDTEP/Drawback Claims | 85 | ✅ Mostly filed | 2 claims pending filing |
| 7 | Foreign Remittance | 70 | ⚠️ 2 pending >6 months | Chase buyers for ₹8.5L remittance |
| 8 | SB Amendments | 100 | ✅ None pending | None |
| 9 | Customs Queries | 50 | 🔴 2 queries pending | Respond to JNPT query by 15-Mar |
| 10 | Sanctions Screening | 100 | ✅ All clear | None |
| 11 | FEMA Compliance | 80 | ⚠️ 1 declaration pending | File FEMA declaration for SB 9876541 |
| 12 | Annual IEC Update | 75 | ⚠️ Due Sep 2026 | Schedule update reminder |

### 📅 Upcoming Deadlines (Next 30 Days)

| Deadline | Date | Days Left | Amount | Consequence |
|----------|------|-----------|--------|-------------|
| 🔴 Customs Query Response | 15-Mar-2026 | **2 days** | — | Shipment hold |
| 🟡 GSTR-1 Filing | 11-Apr-2026 | 29 days | — | Late fee ₹200/day |
| 🟡 Drawback Claim (SB 9876538) | 20-Apr-2026 | 38 days | ₹24,500 | Claim forfeited |
| 🟢 FEMA Remittance (SB 9876535) | 15-Jun-2026 | 94 days | ₹4.2L | RBI penalty |
| 🟢 RCMC Renewal | 31-Dec-2026 | 293 days | ₹5,000 | Cannot export |

### ⚡ Priority Actions
1. **URGENT:** Respond to JNPT customs query on SB 9876543 — due in 2 days
2. **Important:** Accelerate exports to fulfill AA-031001 obligation (₹20L remaining, 3 months left)
3. **Follow up:** Chase foreign remittance for 2 shipments (>6 months old)

⚠️ *Demo compliance data — engage a qualified CA/CHA for official assessment.*`,
  },

  'document-generator': {
    default: `## 📄 Commercial Invoice — Generated Document

📌 **Complete commercial invoice generated for your export shipment, formatted per CBIC rules.**

---

### COMMERCIAL INVOICE

| Field | Details |
|-------|---------|
| **Invoice No.** | TRD/EXP/2026/001 |
| **Date** | ${new Date().toLocaleDateString('en-IN')} |
| **Exporter** | Kumar Exports Pvt Ltd |
| **Address** | 42 Industrial Area, Phase II, Mumbai 400001 |
| **IEC** | 0300012345 |
| **GSTIN** | 27AABCK1234M1Z5 |
| **PAN** | AABCK1234M |

---

**BUYER / CONSIGNEE:**
| Field | Details |
|-------|---------|
| **Company** | Al Rashid Trading LLC |
| **Address** | Deira, Dubai, UAE |
| **Country** | United Arab Emirates |

---

**SHIPMENT DETAILS:**
| Field | Details |
|-------|---------|
| **Port of Loading** | JNPT, Nhava Sheva (INJNP) |
| **Port of Discharge** | Jebel Ali, Dubai (AEJEA) |
| **Incoterms** | FOB Mumbai |
| **Payment Terms** | Irrevocable LC at Sight |
| **Currency** | USD |
| **Country of Origin** | India |

---

### 📦 PRODUCT TABLE

| S.No | Description of Goods | HS Code | Qty | Unit | Unit Price (USD) | Total (USD) |
|------|---------------------|---------|-----|------|-----------------|-------------|
| 1 | Basmati Rice 1121 — Sella, 25kg bags | 1006.30.20 | 500 | Bags (25kg) | 28.00 | 14,000.00 |
| 2 | Packing material (HDPE bags) | — | 500 | Pcs | Incl. | — |

---

| | |
|---|---|
| **Total FOB Value** | **USD 14,000.00** |
| **Total Quantity** | **500 bags (12,500 kg net)** |
| **Total Packages** | **500 bags on 25 pallets** |

---

### DECLARATION
*We hereby declare that this invoice shows the actual price of the goods described and that all particulars are true and correct. The goods are of Indian origin.*

---

**Bank Details for Remittance:**
| Field | Details |
|-------|---------|
| Bank | State Bank of India, Fort Branch, Mumbai |
| A/C No | 3847291065 |
| IFSC | SBIN0000300 |
| SWIFT | SBININBB |
| AD Code | 0300001 |

---

**Authorized Signatory:** ________________________
**Name:** [FILL IN]
**Designation:** [FILL IN]

---

### 📋 Validation Notes
- ✅ Invoice format complies with CBIC Commercial Invoice requirements
- ✅ IEC format valid (10 digits)
- ✅ GSTIN format valid (15 characters)
- ✅ HS code 1006.30.20 is correct for Basmati Rice
- ⚠️ **Add APEDA Registration Number** — mandatory for rice exports
- ⚠️ **Add Fumigation Certificate reference** — required for grain exports
- ⚠️ **Verify current MEP (Minimum Export Price)** — check latest DGFT notification for Basmati

💡 **Quick Insight:** This invoice is 85% complete. Add the APEDA registration number and fumigation certificate reference before submitting to customs.

⚠️ *AI-generated document template. Review thoroughly and verify with CHA/legal before official use.*`,
  },

  'customs-assistant': {
    default: `## 🏛️ Customs Declaration Assistant — Full Analysis

📌 **Complete customs readiness assessment for your import/export shipment with HS classification, duty estimation, FTA check, and compliance validation.**

---

### STEP 1 — HS CLASSIFICATION 🔍

| Rank | HS Code | Description | BCD | IGST | Confidence |
|------|---------|-------------|-----|------|------------|
| ⭐ 1 | **8471.30.00** | Portable digital automatic data processing machines (laptops) | 0% | 18% | **95%** |
| 2 | 8471.41.00 | Other digital data processing machines (desktop) | 0% | 18% | 12% |
| 3 | 8471.49.00 | Other data processing machines | 0% | 18% | 8% |

**PGA Requirements:**
- 🔴 **BIS Certification** — Mandatory for laptops under CRS scheme (IS 13252 Part 1)
- 🟡 **WPC Approval** — Required if laptop has wireless/Bluetooth capability
- 🟢 **No FSSAI** — Not a food product

**Export Policy:** ✅ **Free** — No restrictions on laptop import

---

### STEP 2 — VALUE ASSESSMENT 💰

| Parameter | Value |
|-----------|-------|
| Declared CIF Value | USD 25,000 (₹20,87,500 at 1 USD = ₹83.50) |
| Quantity | 500 units |
| Per Unit Value | USD 50.00 |

**Value Assessment:**
- ✅ Per-unit value of USD 50 is **reasonable** for basic laptops
- ✅ No related party transaction indicators
- ✅ No assists or royalties declared
- 🟢 Value within normal range for HS 8471.30 imports from China

---

### STEP 3 — COUNTRY & FTA CHECK 🌍

**Country of Origin: China**

| Check | Result |
|-------|--------|
| FTA Available | ❌ **No FTA** — India-China have no bilateral FTA |
| APTA (Asia-Pacific Trade Agreement) | ⚠️ Limited — Check if HS 8471.30 is in APTA concession list |
| Anti-Dumping Duty | ✅ **NIL** for laptops from China (as of current notifications) |
| Safeguard Duty | ✅ **NIL** |
| Country Sanctions | ✅ **Clear** — No trade sanctions on China |

**Duty Calculation (No FTA):**
| Component | Rate | Amount (₹) |
|-----------|------|-------------|
| Assessable Value (CIF) | — | 20,87,500 |
| Basic Customs Duty (BCD) | **0%** (IT Agreement) | 0 |
| Social Welfare Surcharge | 10% of BCD | 0 |
| IGST | **18%** | 3,75,750 |
| **Total Duty** | | **₹3,75,750 (USD 4,500)** |

💡 **Good news!** Laptops have **0% BCD** under the WTO Information Technology Agreement. You only pay 18% IGST, which is fully claimable as Input Tax Credit (ITC).

---

### STEP 4 — COMPLIANCE & READINESS ✅

**Required Documents:**
| # | Document | Status | Action |
|---|----------|--------|--------|
| 1 | Bill of Entry (self-assessed) | ⬜ To prepare | File on ICEGATE |
| 2 | Commercial Invoice | ⬜ Obtain from seller | Verify all fields |
| 3 | Packing List | ⬜ Obtain from seller | Match weights with invoice |
| 4 | Bill of Lading / AWB | ⬜ From shipping line | Ensure clean B/L |
| 5 | BIS Certificate / CRS | 🔴 **MANDATORY** | Apply at bis.gov.in — takes 4-8 weeks |
| 6 | WPC Approval | 🟡 If wireless | Apply at wpc.gov.in |
| 7 | Insurance Certificate | ⬜ If CIF terms | From insurer |
| 8 | AD Code Registration | ⬜ Verify | Must be registered with customs |

---

### 📊 READINESS SCORE: **62/100** 🟡

| Dimension | Score | Status |
|-----------|-------|--------|
| Documentation Completeness | 55% | 🟡 BIS certificate missing |
| Value Assessment | 85% | 🟢 Value reasonable |
| Classification Confidence | 95% | 🟢 High confidence |
| Compliance Status | 45% | 🔴 BIS mandatory, not obtained |

**Verdict: ⚠️ NOT READY TO FILE** — BIS certification is mandatory and takes 4-8 weeks. Start the BIS process immediately.

### ⚡ Next Steps (Priority Order):
1. 🔴 **Apply for BIS CRS certification** for laptop model — this is the blocker
2. 🟡 **Register on ICEGATE** if not already done
3. 🟢 Collect all documents from seller
4. 🟢 File Bill of Entry once BIS obtained

⚠️ *AI-generated customs guidance. Verify with licensed CHA before filing declarations.*`,
  },

  'fta-finder': {
    default: `## 🌐 FTA / PTA Benefit Analysis

📌 **Analysis of duty savings available under India's Free Trade Agreements for your product and partner country.**

---

### 🔍 Product & Route

| Parameter | Value |
|-----------|-------|
| **Product** | Auto Parts — Brake pads |
| **HS Code** | 8708.30.00 |
| **Partner Country** | Thailand |
| **Trade Direction** | Importing into India |
| **Shipment Value** | USD 50,000 (₹41,75,000) |

---

### 📊 FTA Comparison — Who Is Buying From India?

| FTA / Agreement | MFN Rate | Preferential Rate | Margin Saved | Savings on USD 50,000 |
|-----------------|----------|-------------------|--------------|----------------------|
| ⭐ **India-ASEAN FTA (AIFTA)** | 15% BCD | **5% BCD** | **10%** | **USD 5,000 (₹4,17,500)** |
| India-Thailand EHS | 15% BCD | 7.5% BCD | 7.5% | USD 3,750 (₹3,13,125) |
| APTA (via Thailand) | 15% BCD | 12% BCD | 3% | USD 1,500 (₹1,25,250) |
| **No FTA (MFN)** | **15% BCD** | — | — | **₹0 saved** |

### 🔍 What This Means For You:
- ✅ **Best option: India-ASEAN FTA** saves you ₹4,17,500 per shipment
- ✅ On 12 annual shipments, that's **₹50,10,000 saved per year** (USD 60,000)
- ⚠️ You MUST obtain a Certificate of Origin (Form AI) from Thailand to claim this

---

### 📋 Rules of Origin — India-ASEAN FTA

| Requirement | Details |
|-------------|---------|
| **Origin Criteria** | CTH (Change in Tariff Heading at 4-digit level) OR RVC ≥ 35% |
| **RVC Method** | Build-up or Build-down method accepted |
| **De Minimis** | 10% of FOB value for non-originating materials |
| **Cumulation** | Diagonal cumulation among ASEAN + India |
| **Direct Consignment** | Must ship directly OR via ASEAN transit with customs supervision |
| **Certificate of Origin** | **Form AI** — issued by Thailand's Ministry of Commerce |
| **Validity** | 12 months from date of issue |
| **Retroactive Claim** | Yes — can claim within 12 months of import if CoO obtained later |

---

### 💰 Complete Cost Comparison

| Cost Component | Without FTA (MFN) | With AIFTA | You Save |
|----------------|-------------------|------------|----------|
| CIF Value | ₹41,75,000 | ₹41,75,000 | — |
| BCD (15% vs 5%) | ₹6,26,250 | ₹2,08,750 | **₹4,17,500** |
| SWS (10% of BCD) | ₹62,625 | ₹20,875 | ₹41,750 |
| IGST (18%) | ₹8,75,476 | ₹7,92,831 | ₹82,645 |
| **Total Duty** | **₹15,64,351** | **₹10,22,456** | **₹5,41,895** |
| **Total Landed Cost** | **₹57,39,351** | **₹51,97,456** | **₹5,41,895** |

---

### ✅ How to Claim FTA Benefit — Step by Step

1. **Before Import:** Request Form AI Certificate of Origin from your Thai supplier
2. **Supplier Action:** Thai supplier applies at Thailand Ministry of Commerce
3. **Verify CoO:** Check: correct HS code, India mentioned as destination, within validity
4. **Filing:** On ICEGATE Bill of Entry, select "Preferential Rate" and enter CoO details
5. **Attach:** Upload CoO scan with Bill of Entry documents
6. **Customs:** Officer verifies CoO — may request original for physical verification

### ⚠️ Common Rejection Reasons (Avoid These!)
- ❌ CoO expired (>12 months old)
- ❌ HS code on CoO doesn't match Bill of Entry
- ❌ Third-country invoicing without declaration
- ❌ Goods shipped via non-member country without customs transit proof
- ❌ Incorrect origin criteria declared on CoO

💡 **Quick Insight:** The India-ASEAN FTA saves you ₹5.4 lakh per shipment on auto parts from Thailand. Over a year of regular imports, this adds up to over ₹50 lakh — definitely worth the effort of getting the Certificate of Origin from your supplier.

⚠️ *FTA rates change — verify with latest CBIC notifications before filing.*`,
  },

  'supply-chain': {
    default: `## Supply Chain Optimizer — Analysis (Demo)

### 🏗️ Port Performance Comparison

| Port | Avg Clearance | Congestion | THC (₹) | CFS (₹) | Container | Reliability |
|------|--------------|------------|---------|---------|-----------|-------------|
| Mundra (INMUN) | 2.5 days | 🟢 Low | ₹8,500 | ₹4,200 | 🟢 Good | ★★★★★ |
| JNPT (INJNP) | 4.5 days | 🟡 Medium | ₹12,000 | ₹6,500 | 🟡 Moderate | ★★★☆☆ |
| Chennai (INMAA) | 3.0 days | 🟢 Low | ₹9,200 | ₹4,800 | 🟢 Good | ★★★★☆ |
| Kochi (INCOK) | 3.5 days | 🟢 Low | ₹7,800 | ₹3,900 | 🟡 Moderate | ★★★★☆ |
| Vizag (INVTZ) | 2.8 days | 🟢 Low | ₹7,500 | ₹3,600 | 🟡 Moderate | ★★★☆☆ |

**Recommendation:** For your spice exports to UAE, **Mundra saves 2 days and ₹5,800** vs JNPT.

### 🚢 Shipping Line Comparison (Mundra → Jebel Ali, 40ft)

| Line | Rate (USD) | Transit | Reliability | Free Days | Next Sailing |
|------|-----------|---------|-------------|-----------|--------------|
| **MSC** | **$1,650** | 5 days | ★★★★☆ | 14 | 16-Mar |
| Maersk | $1,850 | 4 days | ★★★★★ | 14 | 15-Mar |
| CMA CGM | $1,720 | 6 days | ★★★★☆ | 10 | 17-Mar |
| Hapag-Lloyd | $1,780 | 5 days | ★★★★☆ | 14 | 18-Mar |
| ONE | $1,690 | 6 days | ★★★☆☆ | 7 | 19-Mar |

**Best Value:** MSC at $1,650 (save $200/container vs Maersk with only 1 day extra)

### 💰 Cost Optimization Recommendations

**Total Potential Annual Savings: ₹7,85,000**

| # | Recommendation | Savings/yr | Difficulty |
|---|---------------|-----------|------------|
| 1 | Switch JNPT → Mundra for UAE route | ₹2,78,000 | 🟢 Easy |
| 2 | Switch Maersk → MSC for UAE (comparable reliability) | ₹1,15,200 | 🟢 Easy |
| 3 | Consolidate 3 monthly LCL → 1 FCL for Singapore | ₹2,16,000 | 🟡 Medium |
| 4 | Ship in Feb instead of Mar (pre-peak rates) | ₹75,800 | 🟡 Medium |

**Quick Win:** Items 1 & 2 save ₹3.93L/year with minimal effort — just change your booking.

⚠️ *Demo analysis — get actual quotes from freight forwarders.*`,
  },
};

// Match demo response based on user query keywords
export function getDemoResponse(toolName: string, query: string): string {
  const toolResponses = DEMO_RESPONSES[toolName];
  if (!toolResponses) return getGenericDemoResponse(toolName);

  const queryLower = query.toLowerCase();

  // Check for specific keyword matches
  for (const [key, response] of Object.entries(toolResponses)) {
    if (key !== 'default' && queryLower.includes(key.toLowerCase())) {
      return response;
    }
  }

  // Return default response for the tool
  return toolResponses['default'] || getGenericDemoResponse(toolName);
}

function getGenericDemoResponse(toolName: string): string {
  return `## Analysis Complete (Demo Mode)

This is a demo response for the **${toolName}** tool. The AI service is currently unavailable, so we're showing sample data.

When the AI service is active, you'll receive:
- Real-time, customized analysis based on your specific query
- Up-to-date regulatory information
- Detailed step-by-step breakdowns

**To activate full AI features:**
- Ensure API credits are available
- Contact the platform administrator

⚠️ *This is demo data for reference only.*`;
}

// Demo chat responses for TradeGuide — SHORT & CLEAR
export function getDemoChatResponse(message: string): string {
  const msgLower = message.toLowerCase();

  if (msgLower.includes('hello') || msgLower.includes('hi') || msgLower.includes('hey') || msgLower.includes('namaste')) {
    return `Namaste! I'm **TradeGuide** — your export/import assistant.

Two quick questions to get started:
1. What product do you want to **export or import**?
2. Do you have an **IEC code**? (yes/no)

*AI guidance — verify with a licensed CHA.*`;
  }

  if (msgLower.includes('export') && (msgLower.includes('cotton') || msgLower.includes('textile') || msgLower.includes('garment'))) {
    return `Cotton garments — great choice! India's top export product.

**First, you'll need:**
- **IEC Code** — apply at dgft.gov.in (₹500, 1-3 days)
- **RCMC** — from AEPC (Apparel Export Promotion Council)
- **AD Code** — from your bank (free)

**Top markets:** USA, EU, UK, UAE

**HS Code:** Chapter 61 (knitted) or 62 (woven) — use our HS Code tool in sidebar for exact code.

Do you have IEC registration done?

*AI guidance — verify with a licensed CHA.*`;
  }

  if (msgLower.includes('import') && (msgLower.includes('electronic') || msgLower.includes('china') || msgLower.includes('laptop'))) {
    return `Importing electronics from China — here's what to know:

**Duty:** ~35-45% total (BCD 10-20% + SWS + IGST 18%)

**Key steps:**
- Get **IEC Code** if you don't have one
- Check **BIS certification** (mandatory for many electronics)
- Use our **Duty Calculator** for exact costs
- Register on **ICEGATE** for customs

Use the Duty Calculator tool in the sidebar to get exact numbers for your product.

What specific product are you importing?

*AI guidance — verify with a licensed CHA.*`;
  }

  if (msgLower.includes('hindi') || msgLower.includes('हिन्दी') || msgLower.includes('हिंदी')) {
    return `बिल्कुल! हिंदी में बात करते हैं।

बताइए:
1. कौन सा **प्रोडक्ट** export/import करना है?
2. क्या **IEC रजिस्ट्रेशन** है? (हाँ/नहीं)

मैं आपको पूरा process step-by-step बताऊंगा।

*AI मार्गदर्शन — CHA से verify करें।*`;
  }

  if (msgLower.includes('first') || msgLower.includes('beginner') || msgLower.includes('new') || msgLower.includes('start')) {
    return `Welcome! Let's get you started step by step.

**Step 1 — Get registered:**

| What | Where | Cost | Time |
|------|-------|------|------|
| GST | gst.gov.in | Free | 3-7 days |
| IEC Code | dgft.gov.in | ₹500 | 1-3 days |
| AD Code | Your bank | Free | 1-2 days |

**Step 2** — Pick your product and target country.

Once registered, I'll guide you through pricing, documentation, customs, and payment.

What product do you want to trade?

*AI guidance — verify with a licensed CHA.*`;
  }

  if (msgLower.includes('basmati') || msgLower.includes('rice')) {
    return `Basmati rice export — very profitable!

**Requirements:**
- **IEC Code** + **APEDA registration** (mandatory for rice)
- **Fumigation certificate** + **Phytosanitary certificate**
- **HS Code:** 1006.30.20

**Top markets:** Saudi Arabia, Iran, Iraq, UAE, USA

**Key steps:**
1. Register with APEDA (apeda.gov.in)
2. Get quality tested (purity, grain length)
3. Arrange fumigation at approved facility
4. Book shipping (usually FCL 20')

Do you have APEDA registration?

*AI guidance — verify with a licensed CHA.*`;
  }

  // Default response
  return `I can help with export/import from India!

**Quick options:**
- Tell me what you want to **export or import**
- Ask about **customs duty**, **documents**, or **HS codes**
- Use tools in the sidebar for instant calculations

What would you like help with?

*AI guidance — verify with a licensed CHA.*`;
}
