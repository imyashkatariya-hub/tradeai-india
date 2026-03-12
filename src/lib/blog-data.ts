export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  authorRole: string;
  readTime: string;
  category: string;
  categoryColor: string;
  content?: string;
  relatedSlugs: string[];
}

export const BLOG_POSTS: BlogPost[] = [
  // ─────────────────────────────────────────────
  // DETAILED POST 1: HS Code Guide
  // ─────────────────────────────────────────────
  {
    slug: 'hs-code-guide',
    title: 'Complete Guide to HS Code Classification for Indian Exporters',
    excerpt:
      'Learn how the Harmonized System (HS) code classification works under India\'s ITC-HS schedule. This guide walks you through the 2-digit to 8-digit structure, common classification pitfalls, and how AI-powered tools can streamline the process.',
    date: '2025-01-15',
    author: 'Priya Sharma',
    authorRole: 'Trade Compliance Expert',
    readTime: '10 min read',
    category: 'Guide',
    categoryColor: 'blue-brand',
    relatedSlugs: ['customs-duty-explained', 'export-documents-checklist', 'top-export-products-india'],
    content: `## What Are HS Codes and Why Do They Matter?

Every product that crosses an international border is assigned a numerical code known as a **Harmonized System (HS) code**. Developed and maintained by the World Customs Organisation (WCO), the HS is a standardised nomenclature used by more than 200 countries. For Indian traders, these codes appear in every Shipping Bill, Bill of Entry, and Certificate of Origin you will ever handle.

Getting the classification right is not a mere formality. The HS code you declare directly determines:

- **The customs duty rate** applied to your goods
- **Whether you qualify** for preferential tariff treatment under Free Trade Agreements (FTAs)
- **Which regulatory clearances** (BIS, FSSAI, Drug Controller, Wildlife Board) apply
- **Export incentives** such as RoDTEP, MEIS, and Duty Drawback rates
- **Trade data** that feeds into DGFT's import-export statistics

A wrong code can lead to shipment holds at the port, penalty proceedings under Section 111 / 112 of the Customs Act, and even investigation by the Directorate of Revenue Intelligence (DRI).

## Structure of ITC-HS Codes

India follows the **ITC-HS (Indian Trade Classification based on Harmonized System)**, which builds on the international HS framework. Understanding the hierarchy is the first step to accurate classification.

### 2-Digit Chapter

The broadest grouping. There are 99 chapters in total. For example:

- **Chapter 09** -- Coffee, tea, mate, and spices
- **Chapter 52** -- Cotton
- **Chapter 84** -- Nuclear reactors, boilers, machinery, and mechanical appliances

### 4-Digit Heading

Each chapter is divided into headings that narrow down the product type. Under Chapter 09:

- **0904** -- Pepper of the genus Piper; dried or crushed fruits of the genus Capsicum or Pimenta
- **0910** -- Ginger, saffron, turmeric, thyme, bay leaves, curry, and other spices

### 6-Digit Sub-heading (International Standard)

This is the level at which all WCO member countries agree. A 6-digit code for turmeric, whether declared in Mumbai or Rotterdam, refers to the same product:

- **091030** -- Turmeric (Curcuma)

### 8-Digit ITC-HS Code (India-Specific)

India adds two more digits for domestic classification, allowing finer distinctions for duty and policy purposes:

- **09103010** -- Turmeric, whole
- **09103020** -- Turmeric, ground or powdered

When filing a Shipping Bill on ICEGATE, you must declare the full **8-digit ITC-HS code**.

## How to Classify Products Correctly

Classification is governed by the **General Rules for the Interpretation of the Harmonized System (GRI)**. There are six rules, but the first four handle the vast majority of cases.

### GRI 1 -- Titles of Sections and Chapters

Start by reading the Section and Chapter notes. These notes often include explicit inclusions and exclusions. For instance, Chapter 62 covers articles of apparel that are **not** knitted or crocheted; knitted garments fall under Chapter 61.

### GRI 2(a) -- Incomplete or Unfinished Articles

An incomplete article that has the essential character of the finished product is classified as the finished product. A shirt that only needs buttons can still be classified under the heading for shirts.

### GRI 2(b) -- Mixtures and Combinations

Goods consisting of a mixture of materials are classified according to the material or component that gives them their essential character (see GRI 3).

### GRI 3 -- Sets, Essential Character, and Last Heading

When two or more headings seem equally applicable, GRI 3 provides a three-step tiebreaker: the most specific description wins; if that fails, essential character determines the heading; and if that also fails, the heading which occurs last in numerical order is chosen.

### Practical Step-by-Step Approach

1. **Identify the product** precisely -- material, function, end use.
2. **Find the relevant Section** (there are 21 Sections grouping the 99 chapters).
3. **Read Section and Chapter notes** before jumping to a heading.
4. **Match at the 4-digit heading level** using GRI 1.
5. **Narrow to the 6-digit sub-heading**, then the 8-digit ITC-HS code.
6. **Cross-check** with the First Schedule to the Customs Tariff Act, 1975, and any recent CBIC notifications.

## Common Mistakes Indian Exporters Make

### 1. Classifying by End Use Alone

A plastic container used in the pharmaceutical industry is still classified under **Chapter 39** (Plastics), not Chapter 30 (Pharmaceutical products). The material composition usually takes precedence over the end use unless a specific heading says otherwise.

### 2. Ignoring Chapter Notes

Chapter notes can redefine common terms. "Stainless steel" under Chapter 72 has a specific chromium-content threshold. If your alloy does not meet that threshold, it may fall under a different heading with a very different duty rate.

### 3. Relying on Historical Classification

Tariff schedules are amended frequently. The HS itself undergoes a major revision every five years (the most recent being HS 2022). A code you used three years ago may have been split, merged, or renumbered.

### 4. Misclassifying Multi-Component Goods

Products like a gift set containing chocolates, a candle, and a greeting card must be classified as a **set put up for retail sale** under GRI 3(b), with the essential character determining the single code for the whole set.

### 5. Not Checking Anti-Dumping and Safeguard Notifications

Even if your HS code is correct, additional duties can apply if there is an active anti-dumping or safeguard duty notification on that specific code from a specific country.

## Practical Examples for Indian Exporters

### Textiles -- Cotton Bed Sheets

A woven cotton bed sheet (not knitted) falls under **Chapter 63** (Other made-up textile articles). The 8-digit code depends on the fabric weight and whether it is printed or dyed. Misclassifying it under Chapter 52 (cotton fabrics) would be incorrect because Chapter 63 specifically covers made-up articles.

### Spices -- Black Pepper

Whole black pepper is classified under **09041100**. If the pepper is crushed or ground, it shifts to **09041200**. Exporters sometimes declare ground pepper under the whole-pepper code to claim a higher Duty Drawback rate, which is a compliance risk that can attract scrutiny.

### Machinery -- CNC Lathe Machines

A CNC lathe falls under **Chapter 84**, specifically heading **8458** (Lathes for removing metal). The sub-heading depends on whether it is horizontal, numerically controlled, and its specific functionality. Many exporters default to a generic machinery code, losing out on specific incentive rates.

## How AI-Powered Classification Helps

Manual classification demands expertise in GRI rules, familiarity with thousands of chapter notes, and awareness of constantly changing tariff notifications. This is precisely the kind of rule-heavy, data-intensive task where artificial intelligence excels.

**AI-powered HS code classification** tools can:

- Parse a plain-language product description and suggest the most likely 8-digit ITC-HS code
- Cross-reference against the latest CBIC notifications and FTA preferential schedules
- Flag high-risk classifications that are commonly disputed at assessment
- Provide the applicable BCD, IGST, SWS, and any anti-dumping duty in real time
- Learn from past classification rulings and advance ruling orders

### TradeAI's HS Code Classifier

TradeAI's **HS Code Classifier** is purpose-built for Indian trade. Simply describe your product in natural language -- for example, *"organic turmeric powder in 25 kg jute bags for export to Germany"* -- and the tool returns the recommended 8-digit ITC-HS code along with the applicable duty rates, RoDTEP benefit, and any FTA preferential rate under the India-EU negotiations.

The classifier is trained on:

- The complete ITC-HS schedule (Import and Export)
- All active CBIC customs notifications
- DGFT's ITC-HS policy conditions
- Historical classification rulings by the Commissioner of Customs (Appeals) and CESTAT

## Key Takeaways

- **Always start with GRI 1** and read the Section and Chapter notes before anything else.
- **Use the full 8-digit ITC-HS code** when filing on ICEGATE.
- **Stay updated** with the latest tariff amendments and HS revision changes.
- **Leverage AI tools** like TradeAI's HS Code Classifier to reduce errors and save time.
- **Document your classification rationale** -- if Customs ever questions your code, a well-reasoned basis (referencing GRI rules and chapter notes) is your strongest defence.

Accurate HS code classification is the foundation of compliant, cost-efficient international trade. Invest the time to get it right, or let intelligent tools do the heavy lifting for you.`,
  },

  // ─────────────────────────────────────────────
  // DETAILED POST 2: Customs Duty Explained
  // ─────────────────────────────────────────────
  {
    slug: 'customs-duty-explained',
    title: 'Understanding Customs Duty in India: BCD, IGST, SWS Explained',
    excerpt:
      'A comprehensive breakdown of India\'s customs duty structure including Basic Customs Duty, Integrated GST, Social Welfare Surcharge, and other levies. Learn how to calculate the total landed cost of your imports with a worked example.',
    date: '2025-02-10',
    author: 'Rajesh Kumar',
    authorRole: 'Customs & Trade Analyst',
    readTime: '12 min read',
    category: 'Education',
    categoryColor: 'saffron',
    relatedSlugs: ['hs-code-guide', 'dgft-policy-updates-2025', 'ai-in-trade-compliance'],
    content: `## Overview of India's Customs Duty Structure

When goods arrive at an Indian port -- whether by sea at JNPT, by air at Delhi IGI, or by land at Petrapole -- they are subject to a set of duties and taxes collectively known as **customs duty**. These levies serve multiple purposes: raising revenue for the government, protecting domestic industry, and implementing trade policy objectives.

India's customs duty framework is governed primarily by:

- **The Customs Act, 1962** -- the procedural law covering assessment, clearance, warehousing, and enforcement
- **The Customs Tariff Act, 1975** -- the substantive law that lists all HS codes, duty rates, and special provisions
- **The Central Goods and Services Tax Act, 2017** -- for the IGST component on imports
- **Annual Union Budget notifications** and mid-year CBIC circulars that amend rates

Understanding each component is essential for anyone involved in importing goods into India, whether you are a manufacturer sourcing raw materials, a trader dealing in finished goods, or a logistics provider advising clients.

## Basic Customs Duty (BCD)

**Basic Customs Duty** is the primary levy on imported goods. The rate is specified in the **First Schedule to the Customs Tariff Act, 1975**, against each 8-digit tariff heading.

### How BCD Rates Are Determined

BCD rates range from **0% to over 100%**, depending on the product category and the government's trade policy:

- **Raw materials and capital goods** that India does not produce domestically often attract lower rates (0%--5%) to keep manufacturing costs competitive.
- **Consumer goods and finished products** that compete with domestic manufacturers typically attract higher rates (10%--40% or more).
- **Luxury and sin goods** (such as certain alcoholic beverages and tobacco) may face rates above 60%.
- **Agricultural products** can attract very high rates to protect Indian farmers, sometimes exceeding 100% (e.g., certain dairy products).

The Finance Minister announces BCD rate changes in the **Union Budget** each February, effective from the date specified in the corresponding CBIC notification.

### Assessable Value

BCD is calculated on the **assessable value** of the goods, which under the Indian Customs Valuation (Determination of Value of Imported Goods) Rules, 2007, is generally the **CIF value** (Cost + Insurance + Freight) converted to Indian Rupees at the exchange rate notified by CBIC for that week.

**BCD = Assessable Value x BCD Rate**

For example, if you import electronic components worth CIF USD 10,000 and the BCD rate is 10%, and the CBIC exchange rate is INR 83 per USD:

- Assessable Value = 10,000 x 83 = INR 8,30,000
- BCD = 8,30,000 x 10% = **INR 83,000**

## Social Welfare Surcharge (SWS)

The **Social Welfare Surcharge** was introduced in the Union Budget 2018-19 as a replacement for the erstwhile Education Cess and Secondary & Higher Education Cess. It is levied at **10% of the aggregate customs duties** (essentially 10% of BCD for most goods).

**SWS = BCD x 10%**

Continuing our example:

- SWS = 83,000 x 10% = **INR 8,300**

### Exemptions

SWS is **not levied** when the BCD itself is exempt or nil. Certain goods under specific notifications (e.g., imports under the IT Agreement / ITA-1 attracting 0% BCD) will also have zero SWS.

## Integrated Goods and Services Tax (IGST) on Imports

Since the introduction of GST in July 2017, imports into India are treated as **inter-state supplies** and attract **Integrated GST (IGST)** instead of the erstwhile Countervailing Duty (CVD) and Special Additional Duty (SAD).

### How IGST Differs from Domestic GST

- **Domestic GST** is split into CGST (Central) and SGST (State) for intra-state supplies, or IGST for inter-state supplies.
- **IGST on imports** is levied at the same rate as the IGST rate applicable to the domestic supply of that product (commonly 5%, 12%, 18%, or 28%).
- The key advantage: IGST paid on imports is available as **Input Tax Credit (ITC)** for registered taxpayers, effectively making it cost-neutral for businesses that resell or use the goods in manufacturing.

### Calculation Basis

IGST is calculated on a value that includes the assessable value, BCD, and SWS:

**IGST = (Assessable Value + BCD + SWS) x IGST Rate**

Continuing our example (assuming 18% IGST):

- IGST base = 8,30,000 + 83,000 + 8,300 = INR 9,21,300
- IGST = 9,21,300 x 18% = **INR 1,65,834**

## Other Duties and Levies

Beyond BCD, SWS, and IGST, importers may encounter additional duties depending on the product and country of origin.

### Anti-Dumping Duty (ADD)

Imposed when the DGTR (Directorate General of Trade Remedies) determines that goods are being exported to India at prices below their normal value, causing material injury to domestic industry. ADD is product-specific and country-specific, and is expressed either as a fixed amount per unit or as the difference between a reference price and the landed value.

### Countervailing Duty (CVD) on Subsidised Imports

Not to be confused with the pre-GST CVD, this is a duty imposed to offset subsidies granted by exporting countries that cause injury to Indian industry. Also investigated and recommended by DGTR.

### Safeguard Duty

A temporary duty imposed under Section 8B of the Customs Tariff Act when a surge in imports threatens serious injury to domestic producers. These are typically time-limited and subject to progressive liberalisation.

### Agriculture Infrastructure and Development Cess (AIDC)

Introduced in Budget 2021-22 on select items (gold, silver, crude palm oil, apples, alcoholic beverages, etc.) to fund agricultural infrastructure. AIDC rates vary by product.

### Compensation Cess

Applicable on certain luxury and sin goods (motor vehicles, tobacco, aerated beverages) under the GST Compensation Cess Act, levied over and above IGST.

## Free Trade Agreement Benefits and Preferential Rates

India is party to several **Free Trade Agreements (FTAs)** and **Preferential Trade Agreements (PTAs)** that offer reduced or zero BCD rates on eligible goods:

- **ASEAN-India FTA** -- preferential rates on thousands of tariff lines for imports from ASEAN member states
- **India-South Korea CEPA** -- Comprehensive Economic Partnership Agreement with duty concessions
- **India-Japan CEPA** -- covers goods, services, and investment
- **SAFTA** -- South Asian Free Trade Area covering SAARC nations
- **India-UAE CEPA** -- signed in 2022, offers significant tariff reductions
- **India-Australia ECTA** -- Economic Cooperation and Trade Agreement effective December 2022

### How to Claim Preferential Rates

To avail of FTA rates, the importer must:

1. Ensure the product qualifies under the **Rules of Origin** criteria specified in the agreement (value addition, change in tariff classification, or specific process rules).
2. Obtain a valid **Certificate of Origin (COO)** issued by the authorised agency in the exporting country.
3. Declare the FTA notification number in the **Bill of Entry** filed on ICEGATE.
4. Be prepared for the assessing officer to verify origin claims; incomplete or inconsistent COOs can result in denial of the preferential rate and assessment at the MFN (Most Favoured Nation) rate.

## How to Calculate Total Duty: A Worked Example

Let us walk through a complete calculation for importing a consignment of **stainless steel kitchen utensils (HS 7323 93 90)** from China.

### Given Data

| Parameter | Value |
|---|---|
| CIF Value | USD 25,000 |
| CBIC Exchange Rate | INR 83/USD |
| BCD Rate | 15% |
| SWS | 10% of BCD |
| IGST Rate | 18% |
| Anti-Dumping Duty | Nil (no active ADD on this code from China) |

### Step-by-Step Calculation

**Step 1: Assessable Value in INR**

Assessable Value = 25,000 x 83 = **INR 20,75,000**

**Step 2: Basic Customs Duty**

BCD = 20,75,000 x 15% = **INR 3,11,250**

**Step 3: Social Welfare Surcharge**

SWS = 3,11,250 x 10% = **INR 31,125**

**Step 4: IGST**

IGST Base = 20,75,000 + 3,11,250 + 31,125 = INR 24,17,375

IGST = 24,17,375 x 18% = **INR 4,35,128**

**Step 5: Total Duty Payable**

Total = BCD + SWS + IGST = 3,11,250 + 31,125 + 4,35,128 = **INR 7,77,503**

**Step 6: Total Landed Cost**

Landed Cost = Assessable Value + Total Duty = 20,75,000 + 7,77,503 = **INR 28,52,503**

The **effective duty rate** on the CIF value is approximately **37.5%**. Note that the IGST portion (INR 4,35,128) is recoverable as Input Tax Credit if you are a registered GST taxpayer, bringing the effective cash outflow down considerably.

## How TradeAI's Duty Calculator Helps

Manually computing duties across thousands of tariff lines, dozens of FTA schedules, and frequently changing notifications is error-prone and time-consuming. **TradeAI's Duty Calculator** automates the entire process:

- Enter the **HS code** (or let the HS Code Classifier find it for you) and the **country of origin**
- The tool fetches the latest BCD rate, SWS applicability, IGST rate, and any active ADD/CVD/Safeguard duty
- It checks all applicable FTA notifications and shows both the **MFN rate** and the **preferential rate** side by side
- A detailed **duty breakdown** is generated instantly, matching the step-by-step format shown above
- The calculator updates in real time as CBIC issues new notifications, so you are always working with current data

Whether you are filing a Bill of Entry on ICEGATE or preparing a cost sheet for a prospective import, TradeAI's Duty Calculator removes the guesswork and ensures you are paying exactly what you owe -- no more, no less.

## Key Takeaways

- India's customs duty has multiple components: **BCD, SWS, and IGST** form the core, with additional levies like ADD, Safeguard Duty, and AIDC applying in specific cases.
- **IGST on imports is recoverable** as Input Tax Credit for registered taxpayers.
- **FTA preferential rates** can significantly reduce your BCD, but you must comply with Rules of Origin and obtain a valid Certificate of Origin.
- **Always calculate total landed cost** before finalising an import deal -- the effective duty rate can vary dramatically by product and origin country.
- Use tools like **TradeAI's Duty Calculator** to automate calculations and stay current with the latest tariff notifications.`,
  },

  // ─────────────────────────────────────────────
  // DETAILED POST 3: Export Documents Checklist
  // ─────────────────────────────────────────────
  {
    slug: 'export-documents-checklist',
    title: 'Export Documentation Checklist: 15 Documents Every Indian Exporter Needs',
    excerpt:
      'Shipping delays, customs penalties, and payment holdups often trace back to incorrect or missing documents. This checklist covers the 15 essential export documents Indian exporters need, grouped by category, with tips to avoid common errors.',
    date: '2025-03-05',
    author: 'Anita Desai',
    authorRole: 'Export Documentation Specialist',
    readTime: '11 min read',
    category: 'Checklist',
    categoryColor: 'green-light',
    relatedSlugs: ['hs-code-guide', 'customs-duty-explained', 'top-export-products-india'],
    content: `## Why Proper Documentation Is Critical

International trade runs on paper -- or, increasingly, on its digital equivalent filed through ICEGATE and other electronic platforms. Yet the underlying principle has not changed: **every export consignment must be backed by a complete, accurate, and consistent set of documents**.

The consequences of documentation errors are real and costly:

- **Customs holds at the port of export**: Incomplete Shipping Bills or mismatched values between the invoice and the Bill of Lading can trigger a query from the assessing officer, holding your container at the CFS or ICD for days.
- **Delays at the destination port**: Missing or incorrect Certificates of Origin can result in the importer losing preferential duty benefits, damaging your business relationship.
- **Financial penalties**: Non-compliance with DGFT or RBI documentation requirements can attract penalties under the Foreign Trade (Development & Regulation) Act and FEMA.
- **Payment failures**: Banks will not negotiate a Letter of Credit if the documents show even minor discrepancies. A misspelt consignee name or a wrong port code can cause your LC to be returned unpaid.
- **Loss of export incentives**: Claims under RoDTEP, Duty Drawback, or MEIS require precise documentation. A mismatch between the Shipping Bill and the incentive claim can result in rejection or recovery proceedings.

In short, your documentation is only as strong as its weakest link. Below is a comprehensive checklist of the **15 essential documents** every Indian exporter should prepare, grouped by category.

## Commercial Documents

### 1. Commercial Invoice

The **commercial invoice** is the primary document in any export transaction. It serves as the bill for the goods from the seller (exporter) to the buyer (importer) and contains:

- Exporter and importer details (name, address, GSTIN, IEC)
- Invoice number and date
- Description of goods, quantity, unit price, and total value
- Currency, Incoterms (FOB, CIF, etc.), and payment terms
- HS code for each line item
- Country of origin

**Common error**: Inconsistency between the invoice value and the FOB value declared in the Shipping Bill. Always ensure these match.

### 2. Packing List

The **packing list** accompanies the commercial invoice and provides detailed information about how the goods are packed:

- Number of packages, cartons, or pallets
- Gross weight and net weight of each package
- Dimensions of each package
- Marks and numbers on the packages
- Contents of each package

**Common error**: Not updating the packing list when last-minute changes are made to the consignment. The packing list must mirror the physical shipment exactly.

### 3. Purchase Order (PO) or Proforma Invoice

The **purchase order** from the buyer (or the proforma invoice issued by you) is the contractual basis for the transaction. While not always required at customs, banks handling LC transactions will insist on it, and it serves as evidence of the agreed terms.

**Common error**: Proceeding to ship without a written PO, relying instead on email or verbal confirmations. Always secure a formal PO before committing to production and logistics.

## Shipping Documents

### 4. Bill of Lading (B/L) or Airway Bill (AWB)

The **Bill of Lading** (for sea freight) or **Airway Bill** (for air freight) is issued by the carrier and serves three functions:

- **Receipt** for the goods handed to the carrier
- **Contract of carriage** between the shipper and the carrier
- **Document of title** (in the case of a negotiable B/L) that the consignee needs to take delivery

Key details include: shipper, consignee, notify party, port of loading, port of discharge, description of goods, container number, seal number, and freight terms.

**Common error**: Mismatch between the consignee on the B/L and the consignee on the LC. Banks will reject documents if these do not match exactly.

### 5. Shipping Bill

The **Shipping Bill** is the principal customs document for exports in India. It is filed electronically on **ICEGATE** and contains:

- Exporter's IEC, GSTIN, and AD code
- Product description, quantity, and FOB value
- HS code (8-digit ITC-HS)
- Port of loading and destination
- Drawback or RoDTEP claim details (if applicable)
- Let Export Order (LEO) number once customs grants clearance

There are different types of Shipping Bills: Free Shipping Bill (for general exports), Drawback Shipping Bill, EPCG Shipping Bill, and Ex-Bond Shipping Bill.

**Common error**: Selecting the wrong Shipping Bill type. If you are claiming Duty Drawback but file a Free Shipping Bill, your claim will be rejected.

### 6. Mate's Receipt

The **Mate's Receipt** is issued by the commanding officer of the vessel acknowledging receipt of cargo on board. It is the basis for the shipping line to issue the Bill of Lading. While largely an intermediary document, it is important because any damage or shortage noted on the Mate's Receipt will be reflected as a clause on the B/L (making it a "claused" or "unclean" B/L, which banks will not accept under an LC).

**Common error**: Not inspecting the Mate's Receipt for adverse remarks before the B/L is issued.

## Regulatory and Compliance Documents

### 7. Certificate of Origin (COO)

The **Certificate of Origin** certifies the country where the goods were manufactured or substantially transformed. There are two types:

- **Non-Preferential COO**: Issued by chambers of commerce or export promotion councils; used for general customs clearance at the destination.
- **Preferential COO**: Issued under a specific FTA or PTA (e.g., ASEAN COO, India-UAE CEPA COO); entitles the importer to reduced or zero duty.

**Common error**: Applying for the wrong type of COO. If your buyer expects preferential duty treatment, a non-preferential COO will not suffice.

### 8. Phytosanitary Certificate

Required for exports of **plant and plant products** (spices, rice, fruits, vegetables, wood products). Issued by the **Plant Quarantine authorities** under the Directorate of Plant Protection, Quarantine & Storage.

The certificate confirms that the consignment has been inspected and is free from quarantine pests and meets the phytosanitary requirements of the importing country.

**Common error**: Applying too late. Phytosanitary inspection must happen before the goods are packed into the container. Last-minute applications can delay your shipment by days.

### 9. Registration-cum-Membership Certificate (RCMC)

The **RCMC** is issued by the relevant **Export Promotion Council (EPC)** or **Commodity Board** (e.g., Spices Board, Tea Board, APEDA, FIEO). It is mandatory for:

- Availing export incentives under the Foreign Trade Policy
- Claiming benefits under schemes like RoDTEP and MEIS
- Participating in government-sponsored trade fairs and buyer-seller meets

**Common error**: Letting the RCMC expire. It is valid for five years and must be renewed before expiry to continue claiming incentives.

## Financial Documents

### 10. Letter of Credit (LC)

A **Letter of Credit** is a payment guarantee issued by the buyer's bank, promising to pay the exporter upon presentation of compliant documents. It is the most secure payment mechanism in international trade.

Key elements: issuing bank, advising bank, beneficiary (exporter), amount, expiry date, latest shipment date, document requirements, and Incoterms.

**Common error**: Not reading the LC terms carefully. Banks operate on the **doctrine of strict compliance** -- even a minor discrepancy (a typo in the company name, a missing document, an expired presentation period) can result in non-payment.

### 11. Bank Realisation Certificate (BRC)

The **BRC** (also called the e-BRC in its electronic form) is issued by the exporter's bank confirming that export proceeds have been realised (received in foreign exchange). It is mandatory for:

- Closing Shipping Bills in the DGFT system
- Claiming export incentives (RoDTEP, Drawback)
- Meeting RBI's Foreign Exchange Management Act (FEMA) requirements

**Common error**: Not following up with the bank to issue the e-BRC promptly after payment is received. Delays in obtaining the BRC can hold up incentive claims.

### 12. Foreign Inward Remittance Certificate (FIRC)

The **FIRC** is a certificate from the bank confirming receipt of foreign exchange from abroad. While the e-BRC has largely subsumed its role for trade transactions, the FIRC is still required in certain cases, especially for service exports and advance payments.

**Common error**: Confusing the FIRC with the e-BRC. For goods exports, the e-BRC is the primary document; the FIRC is supplementary.

## Customs-Specific Documents

### 13. ARE-1 (Application for Removal of Excisable Goods for Export)

While the GST regime has replaced most excise procedures, the **ARE-1** form is still relevant for exports from **bonded warehouses** and for goods procured under specific duty exemption schemes. It tracks the movement of goods from the factory or warehouse to the port of export.

**Common error**: Not closing the ARE-1 after export. An open ARE-1 creates a liability on the manufacturer's records.

### 14. CT-1 Certificate

The **CT-1** certificate allows a merchant exporter to procure goods from a manufacturer **without payment of GST** (under a Letter of Undertaking). The manufacturer issues goods at a concessional rate of 0.1% GST (or nil, depending on the notification), and the CT-1 serves as proof that the goods are meant for export.

**Common error**: Using a CT-1 for goods that are ultimately sold domestically. This attracts GST recovery with interest and penalty.

### 15. Duty Drawback Claim Form

**Duty Drawback** allows exporters to claim a refund of customs duties paid on imported inputs used in the manufacture of exported goods. The claim is filed through ICEGATE along with the Shipping Bill.

There are two types:

- **All Industry Rate (AIR)**: Fixed rates notified by the government for standard product categories.
- **Brand Rate**: A higher rate determined case-by-case when the exporter can prove that the AIR does not cover the full duty incidence.

**Common error**: Not correlating the import Bill of Entry with the export Shipping Bill when claiming Brand Rate Drawback. Customs requires a clear trail linking the imported inputs to the exported finished goods.

## Common Errors That Cause Shipment Delays

Beyond the document-specific errors listed above, certain systemic mistakes plague Indian exporters:

- **Inconsistent data across documents**: The product description, value, quantity, and HS code must be identical on the commercial invoice, packing list, Shipping Bill, and B/L. Even small variations (e.g., "cotton shirts" vs. "woven cotton shirts") can trigger queries.
- **Missing signatures or stamps**: Many countries still require wet signatures and chamber stamps on Certificates of Origin. Digital-only submissions may be rejected.
- **Incorrect Incoterms**: Declaring FOB on the invoice but CIF on the B/L creates confusion about who bears freight and insurance costs, leading to disputes and LC discrepancies.
- **Late filing**: Shipping Bills must be filed before the goods are brought to the customs area. Late filing attracts penalties under Section 40 of the Customs Act.
- **Not maintaining copies**: Always keep a complete set of export documents for at least seven years, as required by customs and income tax regulations.

## How AI Document Verification Helps

Given the volume and complexity of export documentation, **AI-powered document verification** is becoming indispensable:

- **Cross-document consistency checks**: AI can instantly compare the commercial invoice, packing list, Shipping Bill, and B/L to flag mismatches in product descriptions, values, weights, and HS codes.
- **Regulatory compliance scanning**: The tool can verify that all required certifications (Phytosanitary, COO, RCMC) are present and valid for the specific product and destination.
- **LC compliance review**: AI can parse the LC terms and check every document against those terms, catching discrepancies before you present to the bank.
- **Auto-fill and template generation**: Reduce manual data entry errors by auto-populating documents from a single master data source.

### TradeAI's Document Checker

**TradeAI's Document Checker** is designed specifically for Indian export workflows. Upload your document set -- invoice, packing list, Shipping Bill, B/L, COO -- and the tool will:

- Run a comprehensive **consistency audit** across all documents
- Highlight any **missing fields or documents** based on the destination country's requirements
- Flag potential **LC discrepancies** if you upload the LC terms
- Provide **corrective suggestions** with references to the relevant regulation or DGFT notification
- Generate a **compliance report** you can share with your customs broker and freight forwarder

## Key Takeaways

- Export documentation is not a formality -- it is the backbone of a smooth, compliant, and profitable export transaction.
- Always ensure **consistency across all documents** -- description, value, quantity, HS code, and Incoterms must match.
- Keep your **RCMC current** and your **e-BRC updated** to avoid losing export incentives.
- Read every **LC clause carefully** before shipping; the doctrine of strict compliance leaves no room for error.
- Use tools like **TradeAI's Document Checker** to automate verification and catch errors before they cause delays, penalties, or payment failures.`,
  },

  // ─────────────────────────────────────────────
  // SUMMARY-ONLY POST 4: Top Export Products
  // ─────────────────────────────────────────────
  {
    slug: 'top-export-products-india',
    title: 'Top 10 Export Products from India in 2025: Markets & Opportunities',
    excerpt:
      'India\'s export basket continues to diversify in 2025, with petroleum products, IT services, and pharmaceuticals leading the way. Discover the top 10 export categories, their key destination markets, and emerging opportunities for Indian exporters.',
    date: '2025-04-18',
    author: 'Vikram Patel',
    authorRole: 'Market Research Analyst',
    readTime: '7 min read',
    category: 'Market Analysis',
    categoryColor: 'saffron',
    relatedSlugs: ['hs-code-guide', 'export-documents-checklist', 'dgft-policy-updates-2025'],
  },

  // ─────────────────────────────────────────────
  // SUMMARY-ONLY POST 5: DGFT Policy Updates
  // ─────────────────────────────────────────────
  {
    slug: 'dgft-policy-updates-2025',
    title: 'DGFT Foreign Trade Policy 2023-28: Key Updates Indian Traders Must Know',
    excerpt:
      'The DGFT\'s Foreign Trade Policy 2023-28 introduces significant changes to export incentive schemes, advance authorisation norms, and e-commerce export rules. Here are the updates that directly impact your trade operations in 2025.',
    date: '2025-05-22',
    author: 'Priya Sharma',
    authorRole: 'Trade Compliance Expert',
    readTime: '6 min read',
    category: 'Policy',
    categoryColor: 'saffron',
    relatedSlugs: ['customs-duty-explained', 'ai-in-trade-compliance', 'export-documents-checklist'],
  },

  // ─────────────────────────────────────────────
  // SUMMARY-ONLY POST 6: AI in Trade Compliance
  // ─────────────────────────────────────────────
  {
    slug: 'ai-in-trade-compliance',
    title: 'How AI is Transforming Trade Compliance in India',
    excerpt:
      'From HS code classification to document verification and duty calculation, artificial intelligence is reshaping how Indian businesses approach trade compliance. Learn how AI-driven tools reduce errors, cut costs, and accelerate customs clearance.',
    date: '2025-06-10',
    author: 'Rajesh Kumar',
    authorRole: 'Customs & Trade Analyst',
    readTime: '8 min read',
    category: 'Technology',
    categoryColor: 'blue-brand',
    relatedSlugs: ['hs-code-guide', 'customs-duty-explained', 'dgft-policy-updates-2025'],
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getAllPostSlugs(): string[] {
  return BLOG_POSTS.map((p) => p.slug);
}
