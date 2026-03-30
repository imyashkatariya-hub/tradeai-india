export interface ToolDetail {
  slug: string;
  toolId: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  problem: {
    headline: string;
    description: string;
  };
  howItWorks: { step: string; description: string }[];
  features: { title: string; description: string; icon: string }[];
  faqs: { question: string; answer: string }[];
  demoQuery: string;
  demoResult: string;
  metaTitle: string;
  metaDescription: string;
}

export const TOOL_DETAILS: Record<string, ToolDetail> = {
  "hs-code-classifier": {
    slug: "hs-code-classifier",
    toolId: "hs-code-classifier",
    title: "HS Code Classifier",
    subtitle:
      "Instantly find the correct 8-digit ITC-HS code for any product with AI-powered classification aligned to CBIC and DGFT schedules.",
    icon: "Search",
    color: "saffron",
    problem: {
      headline:
        "Indian exporters waste 3+ hours per shipment searching for the right HS code",
      description:
        "Misclassified HS codes are the #1 cause of customs delays at Indian ports. Incorrect classification leads to wrong duty rates, IGST miscalculations, and DGFT licence denials. With over 11,000 tariff lines in India's ITC-HS schedule, even experienced customs brokers struggle to keep up with amendments from CBIC notifications.",
    },
    howItWorks: [
      {
        step: "Describe your product",
        description:
          "Enter a plain-English or Hindi product description, invoice text, or paste from your commercial invoice. Our AI understands trade terminology, brand names, and technical specifications.",
      },
      {
        step: "AI classifies against ITC-HS",
        description:
          "Our model cross-references CBIC's latest tariff schedule, DGFT ITC-HS classifications, and historical rulings from the Customs Tariff Act to find the most accurate 8-digit code.",
      },
      {
        step: "Get your code with duty details",
        description:
          "Receive the HS code along with applicable BCD rate, IGST rate, SWS, any anti-dumping duties, and DGFT policy conditions including export obligations and licensing requirements.",
      },
    ],
    features: [
      {
        title: "8-Digit ITC-HS Precision",
        description:
          "Goes beyond 6-digit WCO codes to India-specific 8-digit ITC-HS codes used by CBIC and DGFT for accurate duty and policy mapping.",
        icon: "Target",
      },
      {
        title: "Real-Time Tariff Updates",
        description:
          "Automatically incorporates the latest CBIC notifications, Union Budget changes, and DGFT amendments so your codes are always current.",
        icon: "RefreshCw",
      },
      {
        title: "FTA & Preferential Tariff Mapping",
        description:
          "Identifies applicable Free Trade Agreements like India-ASEAN, India-Japan CEPA, and India-Australia ECTA for preferential duty rates.",
        icon: "Globe",
      },
      {
        title: "DGFT Policy Condition Alerts",
        description:
          "Flags restricted items, items requiring DGFT licences, SCOMET-listed goods, and products under Advance Authorisation or EPCG schemes.",
        icon: "AlertTriangle",
      },
      {
        title: "Bulk Classification",
        description:
          "Upload your entire product catalogue or invoice sheet and classify hundreds of line items in a single batch run.",
        icon: "Upload",
      },
      {
        title: "Ruling History & Confidence Score",
        description:
          "Shows AI confidence level and references past CESTAT rulings, advance rulings, and CBIC circulars to back up the classification.",
        icon: "Scale",
      },
    ],
    faqs: [
      {
        question:
          "How accurate is the AI classification compared to a customs broker?",
        answer:
          "Our classifier achieves over 95% accuracy on standard consumer and industrial goods by training on millions of past Indian customs declarations, CESTAT rulings, and CBIC classification opinions. For complex or novel products, we provide a confidence score and recommend professional review when below 85%.",
      },
      {
        question: "Does it cover both import and export HS codes for India?",
        answer:
          "Yes. The tool covers the full ITC-HS Schedule I (Imports) and Schedule II (Exports) as maintained by DGFT. Export-specific codes with their MEIS/RoDTEP benefits and import codes with BCD, IGST, and cess rates are all included.",
      },
      {
        question: "How quickly are CBIC notification changes reflected?",
        answer:
          "Tariff changes from CBIC notifications and DGFT amendments are typically reflected within 24-48 hours of gazette publication. Major Union Budget changes are updated on the same day they take effect.",
      },
      {
        question:
          "Can I use the HS code output directly on my Shipping Bill or Bill of Entry?",
        answer:
          "The 8-digit ITC-HS codes produced are fully compatible with ICEGATE filings, Shipping Bills, and Bills of Entry. However, we always recommend final verification by your customs house agent for high-value or restricted goods.",
      },
      {
        question: "Does it work for goods under the GST compensation cess?",
        answer:
          "Yes. The tool identifies products attracting GST compensation cess (such as automobiles, coal, and aerated beverages) and includes the cess rate alongside BCD and IGST in the output.",
      },
    ],
    demoQuery: "Basmati rice, 1kg retail pack, for export to UAE",
    demoResult:
      "ITC-HS 1006.30.20 — Semi-milled or wholly milled Basmati rice. BCD 0% (export), IGST exempt under export. RoDTEP eligible at 1.6%. APEDA registration required for export.",
    metaTitle:
      "HS Code Classifier India | Find ITC-HS Codes Instantly | TradeAI",
    metaDescription:
      "Find accurate 8-digit ITC-HS codes for Indian imports and exports. AI-powered classification with BCD, IGST rates and DGFT policy conditions. Try free.",
  },

  "duty-calculator": {
    slug: "duty-calculator",
    toolId: "duty-calculator",
    title: "Duty Calculator",
    subtitle:
      "Calculate total customs duty payable on any import into India including BCD, SWS, IGST, compensation cess, and anti-dumping duties in seconds.",
    icon: "Calculator",
    color: "blue-brand",
    problem: {
      headline:
        "Importers routinely miscalculate duties and face unexpected costs at Indian ports",
      description:
        "Indian customs duty is notoriously layered — BCD, Social Welfare Surcharge, IGST, compensation cess, safeguard duties, and anti-dumping duties all stack differently depending on the product, origin country, and applicable FTA. A single miscalculation can result in shipment holds, penalty assessments, or overpayment that takes months to claim as refund through CBIC.",
    },
    howItWorks: [
      {
        step: "Enter product and origin details",
        description:
          "Provide the HS code (or let our classifier find it), CIF value in any currency, country of origin, and whether you hold a Certificate of Origin for any FTA.",
      },
      {
        step: "AI computes the full duty stack",
        description:
          "The engine pulls current BCD rates from CBIC tariff, applies SWS at 10% on BCD, calculates IGST on the assessable value plus duties, and layers any anti-dumping, safeguard, or compensation cess applicable.",
      },
      {
        step: "Review detailed duty breakdown",
        description:
          "Get an itemized breakdown showing each duty component, total landed duty as a percentage, FTA savings if applicable, and the final INR amount payable at the port.",
      },
    ],
    features: [
      {
        title: "Multi-Layer Duty Computation",
        description:
          "Correctly stacks BCD, SWS (10% of BCD), IGST, GST compensation cess, anti-dumping duties, safeguard duties, and countervailing duties per CBIC rules.",
        icon: "Layers",
      },
      {
        title: "FTA Savings Comparison",
        description:
          "Instantly compare MFN duty rates against preferential rates under India-ASEAN, CEPA Japan, ECTA Australia, India-UAE CEPA, SAFTA, and other agreements.",
        icon: "PiggyBank",
      },
      {
        title: "Real-Time Exchange Rates",
        description:
          "Uses CBIC-notified weekly exchange rates for CIF-to-INR conversion, ensuring your calculation matches what customs will assess.",
        icon: "IndianRupee",
      },
      {
        title: "Anti-Dumping & Safeguard Alerts",
        description:
          "Automatically flags active anti-dumping duties (e.g., on Chinese steel, Malaysian solar cells) and safeguard duties with their sunset review dates.",
        icon: "ShieldAlert",
      },
      {
        title: "Exemption Notification Matching",
        description:
          "Identifies applicable CBIC exemption notifications that could reduce your duty, including concessional BCD under project imports or EOU schemes.",
        icon: "BadgePercent",
      },
    ],
    faqs: [
      {
        question: "How is customs duty calculated in India for imports?",
        answer:
          "Indian customs duty is calculated on the CIF (Cost, Insurance, Freight) value. First, Basic Customs Duty (BCD) is applied. Then Social Welfare Surcharge (SWS) at 10% of BCD. IGST is then calculated on the total of CIF + BCD + SWS. Additional compensation cess, anti-dumping, or safeguard duties may apply depending on the product and origin.",
      },
      {
        question: "Do you account for FTA benefits like India-UAE CEPA?",
        answer:
          "Yes. If you hold a valid Certificate of Origin under any of India's operational FTAs (India-ASEAN, India-Japan CEPA, India-Korea CEPA, India-UAE CEPA, ECTA Australia, SAFTA, etc.), the calculator applies the concessional BCD rate and shows you the exact savings versus MFN rates.",
      },
      {
        question:
          "What exchange rate is used for converting CIF value to INR?",
        answer:
          "We use the CBIC-notified exchange rates that are updated every fortnight. These are the same rates Indian customs applies when assessing duties at ports, ensuring your calculation matches the actual assessment.",
      },
      {
        question: "Can I calculate duty for goods imported under EPCG or Advance Authorisation?",
        answer:
          "Yes. You can specify if the import is under an EPCG licence, Advance Authorisation, or other DGFT schemes. The calculator will apply the concessional or nil duty rates applicable under those schemes along with any export obligation conditions.",
      },
    ],
    demoQuery:
      "HS 8471.30 — Laptop, CIF value USD 800, origin China, no FTA",
    demoResult:
      "BCD 0% (under ITA), SWS Rs 0, IGST 18% on Rs 67,200 = Rs 12,096. Total duty payable: Rs 12,096. No anti-dumping duty applicable.",
    metaTitle:
      "India Customs Duty Calculator | BCD, IGST, SWS Rates | TradeAI",
    metaDescription:
      "Calculate total Indian customs duty including BCD, SWS, IGST and cess. Compare FTA rates, check anti-dumping duties. Free instant calculation.",
  },

  "document-checker": {
    slug: "document-checker",
    toolId: "document-checker",
    title: "Document Checker",
    subtitle:
      "Validate your export-import documents against DGFT, CBIC, and buyer requirements before submission to avoid costly rejections and delays.",
    icon: "FileCheck",
    color: "green-light",
    problem: {
      headline:
        "40% of Indian export shipments face document discrepancies causing delays and payment holds",
      description:
        "From Shipping Bills to Certificates of Origin, Letters of Credit to phytosanitary certificates, Indian trade documentation is complex and error-prone. A single mismatch between your IEC details, invoice, and Bill of Lading can trigger customs queries, bank LC rejections, or DGFT penalty proceedings. Small exporters without dedicated compliance teams are hit hardest.",
    },
    howItWorks: [
      {
        step: "Upload your documents",
        description:
          "Upload your commercial invoice, packing list, Bill of Lading/Airway Bill, Certificate of Origin, Shipping Bill, or any other trade document. Supports PDF, images, and scanned documents via OCR.",
      },
      {
        step: "AI cross-validates every field",
        description:
          "Our engine checks for consistency across documents — matching IEC numbers, HS codes, values, quantities, consignee details, and bank details. It also validates against DGFT and CBIC formatting requirements.",
      },
      {
        step: "Get an actionable error report",
        description:
          "Receive a categorised list of critical errors, warnings, and suggestions with exact field references so you can fix issues before filing on ICEGATE or presenting to your bank.",
      },
    ],
    features: [
      {
        title: "Cross-Document Consistency",
        description:
          "Validates that HS codes, values, weights, and party details match across your commercial invoice, packing list, Bill of Lading, and Shipping Bill.",
        icon: "GitCompare",
      },
      {
        title: "LC Clause Compliance",
        description:
          "Checks your document set against standard UCP 600 requirements and specific LC clauses to prevent bank discrepancy charges that average USD 75-150 per set.",
        icon: "FileText",
      },
      {
        title: "DGFT & CBIC Format Validation",
        description:
          "Ensures your documents meet ICEGATE submission formats, DGFT notification requirements, and Customs Act Section 50/46 compliance for Shipping Bills and Bills of Entry.",
        icon: "CheckSquare",
      },
      {
        title: "OCR for Scanned Documents",
        description:
          "Extracts data from scanned or photographed documents, handwritten packing lists, and stamped certificates so even paper-based workflows get validated.",
        icon: "ScanLine",
      },
      {
        title: "Country-Specific Requirement Checks",
        description:
          "Validates against destination country requirements such as EU CE marking declarations, US FDA prior notice, and GCC conformity certificates.",
        icon: "Globe",
      },
      {
        title: "Amendment Suggestions",
        description:
          "Provides specific text corrections and formatting fixes so you can resolve errors quickly without going back and forth with your CHA or freight forwarder.",
        icon: "PenLine",
      },
    ],
    faqs: [
      {
        question: "What types of documents can I upload for checking?",
        answer:
          "You can upload commercial invoices, proforma invoices, packing lists, Bills of Lading, Airway Bills, Certificates of Origin (preferential and non-preferential), Shipping Bills, Bills of Entry, phytosanitary certificates, fumigation certificates, insurance certificates, and Letters of Credit. We support PDF, JPG, PNG, and TIFF formats.",
      },
      {
        question: "How does the LC compliance check work?",
        answer:
          "The tool parses your LC clauses and cross-references them against your document set per UCP 600 rules. It flags common discrepancies like late shipment dates, incorrect notify party, missing endorsements, short-shipped quantities, and description of goods mismatches that banks typically reject.",
      },
      {
        question: "Can it check documents for exports under DGFT schemes?",
        answer:
          "Yes. It validates documents for exports under Advance Authorisation, EPCG, RoDTEP, RoSCTL, and Duty Drawback schemes. It checks that your Shipping Bill has the correct scheme codes, the LEO date is within validity, and the FOB value meets minimum thresholds.",
      },
      {
        question: "Does it support documents in languages other than English?",
        answer:
          "Currently the tool fully supports English and Hindi documents. For other languages, our OCR can extract the text, but validation works best with English-language trade documents as per international trade practice.",
      },
    ],
    demoQuery:
      "Commercial Invoice #INV-2024-0891, Shipping Bill, and Bill of Lading for garment export to USA",
    demoResult:
      "Found 2 critical issues: (1) HS code on Shipping Bill (6109.10.00) does not match invoice (6109.90.00). (2) IEC number on invoice differs from Shipping Bill. 1 warning: Packing list total cartons (240) does not match B/L (238).",
    metaTitle:
      "Export Document Checker India | Validate Trade Docs | TradeAI",
    metaDescription:
      "Validate Indian export-import documents before submission. Check Shipping Bills, invoices, B/L against DGFT & CBIC requirements. Catch errors instantly.",
  },

  "landed-cost-calculator": {
    slug: "landed-cost-calculator",
    toolId: "landed-cost-calculator",
    title: "Landed Cost Calculator",
    subtitle:
      "Calculate the true total cost of importing goods into India or exporting from India, including freight, insurance, duties, port charges, and CHA fees.",
    icon: "DollarSign",
    color: "saffron",
    problem: {
      headline:
        "Hidden costs eat into margins because traders cannot accurately forecast landed cost before committing to orders",
      description:
        "Beyond customs duty, Indian imports and exports carry a maze of charges: terminal handling at JNPT or Mundra, CFS charges, CHA service fees, container detention, transport to ICD, fumigation costs, and bank charges on LCs. Most traders discover the real landed cost only after the shipment arrives, leading to thin or negative margins on deals they already committed to.",
    },
    howItWorks: [
      {
        step: "Enter shipment parameters",
        description:
          "Provide product HS code, FOB or CIF value, origin and destination, shipment mode (FCL/LCL/Air), container type, and port of entry or exit in India.",
      },
      {
        step: "AI estimates all cost components",
        description:
          "The engine calculates freight, marine insurance, customs duty stack, port terminal charges (THC), CFS handling, CHA fees, inland transport, bank charges, and any certification or testing costs.",
      },
      {
        step: "Review total landed cost breakdown",
        description:
          "Get a complete cost breakdown in INR with percentage share of each component. Compare costs across different ports, shipping modes, and FTA scenarios to optimise your supply chain.",
      },
    ],
    features: [
      {
        title: "Port-Specific Charges",
        description:
          "Includes real terminal handling charges, CFS rates, and port-specific fees for JNPT, Mundra, Chennai, Kolkata, ICD Tughlakabad, and 20+ other Indian ports and ICDs.",
        icon: "Anchor",
      },
      {
        title: "Door-to-Door Costing",
        description:
          "Calculates not just CIF-to-duty but the full door-to-door cost including first-mile pickup, freight forwarding, customs clearance, last-mile delivery, and warehousing.",
        icon: "Truck",
      },
      {
        title: "Mode Comparison",
        description:
          "Compare landed costs across sea FCL, sea LCL, air freight, air courier, and multimodal options to find the most cost-effective shipping method for your cargo profile.",
        icon: "BarChart3",
      },
      {
        title: "Margin & Markup Analysis",
        description:
          "Input your target selling price and the tool computes your effective margin after all landed costs, helping you price competitively while protecting profitability.",
        icon: "TrendingUp",
      },
      {
        title: "Multi-Currency Support",
        description:
          "Enter costs in USD, EUR, GBP, AED, CNY, or JPY and get everything converted to INR using RBI reference rates and CBIC-notified exchange rates.",
        icon: "IndianRupee",
      },
    ],
    faqs: [
      {
        question: "What costs are included in the landed cost calculation?",
        answer:
          "The calculation includes FOB price, international freight, marine insurance, customs duties (BCD, SWS, IGST, cess), port terminal handling charges (THC), CFS/ICD charges, customs broker (CHA) fees, inland transportation, bank LC/document charges, fumigation or testing fees, and any applicable anti-dumping or safeguard duties.",
      },
      {
        question: "Can I compare landed costs across different Indian ports?",
        answer:
          "Yes. You can compare the total landed cost of importing through JNPT vs Mundra vs Chennai or any other port. The tool accounts for different THC rates, CFS charges, inland transport distances, and port congestion surcharges to help you choose the most economical routing.",
      },
      {
        question: "How accurate are the freight estimates?",
        answer:
          "Freight estimates are based on current market rate indices and carrier rate benchmarks. They are indicative for planning purposes and typically fall within 10-15% of actual spot rates. For exact rates, we recommend getting a quote from your freight forwarder and entering the actual freight amount.",
      },
      {
        question:
          "Does it factor in DGFT scheme benefits like Advance Authorisation?",
        answer:
          "Yes. You can specify if the import is under Advance Authorisation (nil duty on inputs), EPCG (reduced duty on capital goods), or EOU/SEZ schemes. The tool adjusts the duty component accordingly and shows the savings compared to standard import duty.",
      },
    ],
    demoQuery:
      "Import 1x40ft FCL of auto parts (HS 8708.99), FOB USD 22,000, from Thailand, arriving JNPT Mumbai, with ASEAN CoO",
    demoResult:
      "Total landed cost: Rs 24,18,600. Breakdown — FOB: Rs 18,48,000, Freight: Rs 1,85,000, Insurance: Rs 18,500, BCD (ASEAN preferential): Rs 0, IGST 18%: Rs 3,09,270, THC + CFS: Rs 32,000, CHA + transport: Rs 25,830.",
    metaTitle:
      "Landed Cost Calculator India | Total Import Cost Estimator | TradeAI",
    metaDescription:
      "Calculate total landed cost for Indian imports including duty, freight, port charges and CHA fees. Compare ports and shipping modes. Free estimate.",
  },

  "buyer-finder": {
    slug: "buyer-finder",
    toolId: "buyer-finder",
    title: "Buyer Finder",
    subtitle:
      "Discover verified international buyers actively importing the products you export, powered by global trade data and Indian Customs shipment records.",
    icon: "Users",
    color: "blue-brand",
    problem: {
      headline:
        "Indian exporters spend months at trade fairs and on Alibaba hoping to find reliable buyers",
      description:
        "Finding genuine international buyers is the biggest challenge for Indian MSMEs looking to export. Trade fairs are expensive, B2B portals are cluttered with unverified leads, and DGFT's assistance is limited to market reports. Meanwhile, billions of dollars of trade data showing exactly who is buying your product category sits locked in customs databases that small exporters cannot access or interpret.",
    },
    howItWorks: [
      {
        step: "Define your export product",
        description:
          "Enter your product HS code, description, and target markets. You can also specify buyer size preferences, order frequency, and whether you seek direct importers, distributors, or retailers.",
      },
      {
        step: "AI mines global trade data",
        description:
          "Our engine analyses customs import records from 50+ countries, shipping manifests, and corporate databases to identify companies that are actively importing products matching your HS codes.",
      },
      {
        step: "Get a curated buyer list",
        description:
          "Receive a list of verified buyers with company names, import volumes, frequency, origin countries they buy from, estimated order sizes, and contact information where available.",
      },
    ],
    features: [
      {
        title: "Customs Data Intelligence",
        description:
          "Built on actual import records from US, EU, Latin America, Africa, and ASEAN customs databases showing real buyer purchasing patterns over the past 24 months.",
        icon: "Database",
      },
      {
        title: "Buyer Verification Scores",
        description:
          "Each buyer is scored on import consistency, payment history indicators, company registration status, and years of importing activity to help you prioritise reliable partners.",
        icon: "BadgeCheck",
      },
      {
        title: "Competitor Supplier Analysis",
        description:
          "See which Indian and international suppliers are already serving each buyer, their shipment volumes, and pricing indicators so you can position competitively.",
        icon: "Eye",
      },
      {
        title: "Market Demand Heatmaps",
        description:
          "Visual heatmaps showing which countries and regions have the highest import demand for your product category, helping you prioritise target markets.",
        icon: "Map",
      },
      {
        title: "Direct Contact Enrichment",
        description:
          "For identified buyers, we enrich profiles with contact emails, phone numbers, LinkedIn profiles, and key decision-maker names where publicly available.",
        icon: "Contact",
      },
      {
        title: "ECGC & DGFT Integration",
        description:
          "Cross-references buyer countries with ECGC country risk ratings and DGFT market intelligence reports to flag high-risk destinations.",
        icon: "ShieldCheck",
      },
    ],
    faqs: [
      {
        question: "Where does the buyer data come from?",
        answer:
          "We aggregate publicly available customs import records from the US (via US Customs), European Union member states, Latin American countries (via customs agencies), and ASEAN nations. This is supplemented with corporate registry data, shipping manifests (Bills of Lading), and business directories.",
      },
      {
        question: "Is this useful for first-time Indian exporters?",
        answer:
          "Absolutely. First-time exporters with an IEC (Import Export Code) from DGFT can use Buyer Finder to identify genuine international demand for their products without the expense of attending international trade fairs. It is especially valuable for MSMEs under the DGFT's Trade Facilitation schemes.",
      },
      {
        question: "How recent is the buyer data?",
        answer:
          "Import records are updated monthly for most markets and quarterly for some regions. You will see buying activity from the past 6-24 months, giving you a current picture of active importers rather than stale directory listings.",
      },
      {
        question: "Can I filter buyers by order size or frequency?",
        answer:
          "Yes. You can filter results by estimated annual import value, number of shipments per year, preferred origin countries, and company size. This helps you target buyers that match your production capacity and minimum order quantities.",
      },
      {
        question:
          "Does it integrate with ECGC for buyer credit risk assessment?",
        answer:
          "We provide ECGC country risk category ratings for each buyer's country and flag any nations under ECGC's Restricted Cover Category. For specific buyer credit checks, we recommend using ECGC's Buyer Exposure Policy after identifying potential buyers through our tool.",
      },
    ],
    demoQuery:
      "Cotton bed linen (HS 6302.21), target markets: USA, Germany, UAE",
    demoResult:
      "Found 47 active buyers. Top match: HomeTextiles Corp (New York) — 12 shipments/year, avg USD 85,000/shipment, currently sourcing from Pakistan and Bangladesh. 2nd: Schlafgut GmbH (Hamburg) — 8 shipments/year, avg EUR 62,000.",
    metaTitle:
      "Find International Buyers for Indian Exports | Buyer Finder | TradeAI",
    metaDescription:
      "Discover verified international buyers for your Indian export products. AI-powered search across global customs data. Find importers in USA, EU, UAE.",
  },

  "sanctions-checker": {
    slug: "sanctions-checker",
    toolId: "sanctions-checker",
    title: "Sanctions Checker",
    subtitle:
      "Screen your trade partners, vessels, and transactions against global sanctions lists, DGFT denied entities, and Indian export control regulations in real time.",
    icon: "ShieldAlert",
    color: "saffron",
    problem: {
      headline:
        "A single sanctions violation can result in IEC cancellation, criminal prosecution, and permanent blacklisting",
      description:
        "Indian exporters must comply with DGFT's SCOMET (Special Chemicals, Organisms, Materials, Equipment and Technologies) controls, UN Security Council sanctions, US OFAC/EAR regulations (for re-exports or US-origin content), and EU restrictive measures. Failing to screen buyers and end-users exposes businesses to IEC suspension, FEMA penalties, and even criminal prosecution under the Weapons of Mass Destruction Act, 2005.",
    },
    howItWorks: [
      {
        step: "Enter the entity to screen",
        description:
          "Provide the company name, individual name, vessel IMO number, or any identifying details. You can also batch-upload your entire customer or supplier list for screening.",
      },
      {
        step: "AI screens against 200+ lists",
        description:
          "The engine checks against DGFT Denied Entities List, UNSC sanctions, US OFAC SDN and Entity List, EU Consolidated Sanctions, UK OFSI, and India's WMD Act restricted entities simultaneously.",
      },
      {
        step: "Get a risk assessment report",
        description:
          "Receive a clear pass/fail result with match details, risk level, the specific list(s) matched, and recommended next steps. False positives are flagged with similarity scores for your review.",
      },
    ],
    features: [
      {
        title: "DGFT SCOMET Screening",
        description:
          "Checks if your product falls under India's SCOMET list (Schedule 2 of ITC-HS) and whether the end-user or end-use triggers export licence requirements under DGFT's export control regime.",
        icon: "AlertOctagon",
      },
      {
        title: "Multi-Jurisdiction Coverage",
        description:
          "Screens against 200+ sanctions, denied party, and export control lists from India, UN, US, EU, UK, Japan, Australia, and other jurisdictions relevant to Indian trade.",
        icon: "Globe2",
      },
      {
        title: "Vessel & Shipping Screening",
        description:
          "Screen vessels by IMO number or name against OFAC's vessel sanctions list, port state detention records, and flag state risk indicators to avoid shipping compliance issues.",
        icon: "Ship",
      },
      {
        title: "Fuzzy Name Matching",
        description:
          "Advanced algorithm handles transliteration variations, aliases, name order differences, and spelling variations common in South Asian and Middle Eastern names to reduce false negatives.",
        icon: "TextSearch",
      },
      {
        title: "Continuous Monitoring",
        description:
          "Set up ongoing screening of your trade partners so you are alerted immediately if any entity is added to a sanctions or restricted party list after your initial check.",
        icon: "Bell",
      },
    ],
    faqs: [
      {
        question: "Is sanctions screening mandatory for Indian exporters?",
        answer:
          "Yes. Under the Foreign Trade (Development and Regulation) Act, DGFT export control notifications, and the Weapons of Mass Destruction and their Delivery Systems (Prohibition of Unlawful Activities) Act, 2005, Indian exporters are legally required to screen end-users and ensure they are not exporting to denied entities or for prohibited end-uses.",
      },
      {
        question: "What happens if an Indian exporter violates sanctions?",
        answer:
          "Consequences include suspension or cancellation of IEC by DGFT, penalties under FEMA (up to three times the amount involved), criminal prosecution under the WMD Act (imprisonment up to life), and potential secondary sanctions from US OFAC that could cut off access to the US financial system.",
      },
      {
        question:
          "Do I need to check US sanctions lists even if I am not exporting to the US?",
        answer:
          "If your products contain US-origin components, technology, or software, US Export Administration Regulations (EAR) may apply regardless of destination. Additionally, transactions involving US dollar payments typically touch US correspondent banks, bringing OFAC jurisdiction into play.",
      },
      {
        question: "How does the tool handle common Indian name variations?",
        answer:
          "Our fuzzy matching algorithm is trained on South Asian naming patterns — handling variations like Singh/Sinh, Sharma/Sharman, Mohammed/Muhammad/Mohamed, transliterations from Devanagari, Urdu, Tamil, and other scripts, and common abbreviations in Indian company names (Pvt/Private, Ltd/Limited).",
      },
      {
        question: "Can I screen my entire customer database at once?",
        answer:
          "Yes. You can upload a CSV or Excel file with your complete customer or supplier list. The tool screens every entry against all 200+ lists and returns a downloadable report with match results, risk scores, and recommended actions for each entity.",
      },
    ],
    demoQuery: "Screen buyer: Al-Rashid Trading LLC, Dubai, UAE",
    demoResult:
      "No matches found on DGFT Denied Entities, UNSC, OFAC SDN, or EU sanctions lists. Low-risk result. 1 partial name match on OFAC SDN (similarity 62%) flagged for manual review — different DOB and address confirmed as false positive.",
    metaTitle:
      "Sanctions Screening Tool India | DGFT & OFAC Compliance | TradeAI",
    metaDescription:
      "Screen trade partners against DGFT, UNSC, OFAC and EU sanctions lists. SCOMET export control compliance for Indian exporters. Real-time screening.",
  },

  "freight-predictor": {
    slug: "freight-predictor",
    toolId: "freight-predictor",
    title: "Freight Predictor",
    subtitle:
      "Get AI-powered freight rate predictions and transit time estimates for shipments from and to India across sea, air, and multimodal routes.",
    icon: "Ship",
    color: "blue-brand",
    problem: {
      headline:
        "Freight rates from Indian ports swing 30-50% within weeks, making it impossible to quote accurately",
      description:
        "Indian exporters and importers face extreme freight rate volatility driven by seasonal demand surges (pre-Diwali, pre-Christmas), container shortages, port congestion at JNPT and Mundra, Suez Canal disruptions, and carrier capacity adjustments. Without visibility into rate trends, traders either overpay for spot bookings or lose orders because their quotes include excessive freight buffers.",
    },
    howItWorks: [
      {
        step: "Define your shipment route",
        description:
          "Enter origin port/ICD, destination port, cargo type (FCL 20'/40', LCL, air), commodity description, and your preferred shipment date window.",
      },
      {
        step: "AI analyses rate patterns",
        description:
          "Our model processes historical freight data, current carrier rates, port congestion indices, vessel schedules, and seasonal patterns to predict rates for your specific route and timeframe.",
      },
      {
        step: "Get rate predictions and booking guidance",
        description:
          "Receive predicted freight rates with confidence intervals, optimal booking windows, carrier recommendations, and transit time estimates accounting for current port conditions.",
      },
    ],
    features: [
      {
        title: "India-Specific Route Coverage",
        description:
          "Deep coverage of routes from JNPT, Mundra, Chennai, Vizag, Kolkata, Cochin, and major ICDs to top trade partner ports including Jebel Ali, Singapore, Colombo, Rotterdam, and Los Angeles.",
        icon: "Route",
      },
      {
        title: "Rate Trend Forecasting",
        description:
          "30-60-90 day freight rate forecasts powered by machine learning models trained on 5+ years of Indian trade lane data, helping you time your bookings optimally.",
        icon: "LineChart",
      },
      {
        title: "Port Congestion Alerts",
        description:
          "Real-time congestion monitoring at Indian ports with estimated dwell times, vessel waiting days, and impact on transit schedules to help you plan around delays.",
        icon: "AlertCircle",
      },
      {
        title: "Multi-Modal Comparisons",
        description:
          "Compare sea FCL, sea LCL, air freight, air charter, and rail-sea multimodal options side by side with cost, transit time, and carbon emission trade-offs.",
        icon: "Split",
      },
      {
        title: "Carrier Performance Scores",
        description:
          "See reliability ratings for major carriers on Indian routes based on schedule adherence, equipment availability, and roll-over frequency at Indian ports.",
        icon: "Star",
      },
    ],
    faqs: [
      {
        question: "How accurate are the freight rate predictions?",
        answer:
          "Our predictions typically fall within 10-15% of actual spot rates for sea freight and 8-12% for air freight. Accuracy is highest for high-volume routes like JNPT-Jebel Ali or Chennai-Singapore where we have the most training data. We provide confidence intervals so you can see the predicted range.",
      },
      {
        question: "Does it cover inland transport within India?",
        answer:
          "Yes. We estimate first-mile and last-mile trucking costs from major industrial hubs to ports and ICDs. This includes factory-to-port transport, ICD container handling, and rail movement from hinterland ICDs like Tughlakabad, Whitefield, or Dadri to gateway ports.",
      },
      {
        question: "Can I use this for LCL and air freight, not just FCL?",
        answer:
          "Absolutely. The predictor covers all modes: FCL (20ft and 40ft standard, high-cube, reefer), LCL (per CBM and per tonne rates), air freight (general and express), and air courier for small parcels. Each mode has its own prediction model tuned to the relevant cost drivers.",
      },
      {
        question: "How does seasonal demand affect freight from India?",
        answer:
          "Indian trade has strong seasonal patterns. Rates typically spike during August-October (pre-Diwali and pre-Christmas demand), during cotton and rice export season (October-January), and ahead of Chinese New Year when carrier capacity tightens globally. Our model captures these patterns for more accurate forecasting.",
      },
    ],
    demoQuery:
      "40ft FCL, JNPT Mumbai to Rotterdam, garments, shipment in August 2025",
    demoResult:
      "Predicted rate: USD 1,850-2,200 per FEU. Peak season surcharge expected (+15-20% vs current). Recommended: Book by July 15 to lock pre-peak rates. Transit time: 22-26 days via Colombo transshipment. Best carrier reliability: Maersk (94% schedule adherence on this route).",
    metaTitle:
      "Freight Rate Predictor India | Sea & Air Freight Estimates | TradeAI",
    metaDescription:
      "Predict freight rates from Indian ports with AI. Get FCL, LCL and air cargo rate forecasts, transit times and carrier comparisons. Plan shipments smarter.",
  },

  "packaging-compliance": {
    slug: "packaging-compliance",
    toolId: "packaging-compliance",
    title: "Packaging Compliance",
    subtitle:
      "Ensure your export packaging meets destination country regulations, buyer specifications, and international standards before your goods leave India.",
    icon: "Package",
    color: "green-light",
    problem: {
      headline:
        "Shipments worth crores are rejected at destination ports due to non-compliant packaging",
      description:
        "Indian exporters face packaging rejections ranging from ISPM-15 wood treatment non-compliance to EU packaging waste directive violations, incorrect labelling for FDA-regulated products, and failure to meet buyer-specific retailer packaging standards. Each rejection means re-work costs, demurrage, or total shipment loss for perishables. The rules differ by country, product, and even by retail chain.",
    },
    howItWorks: [
      {
        step: "Enter product and destination details",
        description:
          "Provide your product type, HS code, destination country, and packaging materials used (wood, plastic, paper, etc.). Specify if it is retail-ready packaging or industrial/bulk packaging.",
      },
      {
        step: "AI checks applicable regulations",
        description:
          "The engine cross-references destination country packaging laws, ISPM-15 wood treatment requirements, labelling regulations, restricted material lists, recycling symbol requirements, and any buyer-specific packaging standards.",
      },
      {
        step: "Get a compliance checklist",
        description:
          "Receive a detailed checklist of packaging requirements with pass/fail status, specific regulation references, required certifications, and recommended corrective actions for any non-compliant areas.",
      },
    ],
    features: [
      {
        title: "ISPM-15 Wood Packaging Compliance",
        description:
          "Validates that your wooden pallets, crates, and dunnage meet ISPM-15 heat treatment or methyl bromide fumigation requirements with proper IPPC markings, as certified by NPPO India.",
        icon: "TreePine",
      },
      {
        title: "EU Packaging & Waste Directive",
        description:
          "Checks compliance with EU Directive 94/62/EC on packaging waste, including heavy metal limits, recycling symbols, EPR (Extended Producer Responsibility) requirements, and the new PPWR regulations.",
        icon: "Recycle",
      },
      {
        title: "FDA & FSSAI Labelling Checks",
        description:
          "Validates food and pharmaceutical packaging labels against US FDA 21 CFR requirements, FSSAI labelling standards for domestic sales, and Codex Alimentarius guidelines.",
        icon: "Tag",
      },
      {
        title: "Hazardous Goods Packaging (DG)",
        description:
          "Checks IMDG Code and IATA DGR compliance for dangerous goods packaging including UN markings, packaging group requirements, and Indian Explosives Act provisions.",
        icon: "Flame",
      },
      {
        title: "Retailer-Specific Standards",
        description:
          "Validates against packaging standards of major retailers like Walmart, Amazon FBA, Costco, and European retail chains that Indian exporters frequently ship to.",
        icon: "Store",
      },
    ],
    faqs: [
      {
        question:
          "Why is ISPM-15 compliance important for Indian exporters?",
        answer:
          "ISPM-15 is an international phytosanitary standard that requires all wood packaging material used in international trade to be heat-treated or fumigated to prevent the spread of pests. Non-compliant wood packaging from India can be rejected at destination, quarantined, or destroyed. NPPO India (under the Ministry of Agriculture) oversees ISPM-15 compliance for Indian exports.",
      },
      {
        question:
          "What are the common packaging compliance failures for Indian exports?",
        answer:
          "The most common failures include: missing or illegible ISPM-15 stamps on wooden pallets, incorrect net weight/gross weight declarations, missing allergen labelling for food exports to the EU, absence of recycling symbols required in European markets, and non-compliance with California Proposition 65 warnings for US-bound goods.",
      },
      {
        question:
          "Does the tool cover packaging requirements for e-commerce exports?",
        answer:
          "Yes. It includes Amazon FBA packaging and prep requirements, Flipkart packaging standards for cross-border, and general e-commerce packaging best practices including frustration-free packaging certifications and dimensional weight optimisation.",
      },
      {
        question:
          "Can it check packaging for pharmaceutical and chemical exports?",
        answer:
          "Yes. The tool validates against WHO GDP (Good Distribution Practice) packaging standards for pharmaceuticals, GHS labelling requirements for chemicals, IMDG/IATA dangerous goods packaging, and specific destination country requirements like EU CLP regulation and US EPA packaging rules.",
      },
    ],
    demoQuery:
      "Wooden pallet shipment of organic spices (HS 0910.11), export to Germany, retail-ready packaging",
    demoResult:
      "3 requirements flagged: (1) ISPM-15 heat treatment stamp required on all wooden pallets — ensure NPPO India mark is visible. (2) EU organic certification logo (EU leaf) must be on retail packaging. (3) German Packaging Act (VerpackG) — register with LUCID and use Der Grune Punkt recycling symbol. All food labelling compliant with EU Reg 1169/2011.",
    metaTitle:
      "Packaging Compliance Checker | Export Packaging Rules | TradeAI",
    metaDescription:
      "Check export packaging compliance for Indian shipments. ISPM-15, EU directives, FDA labelling and retailer standards. Avoid costly rejections abroad.",
  },

  "trade-intelligence": {
    slug: "trade-intelligence",
    toolId: "trade-intelligence",
    title: "Trade Intelligence",
    subtitle:
      "Access AI-curated market intelligence, trade flow analytics, and competitor insights powered by Indian and global customs data.",
    icon: "TrendingUp",
    color: "saffron",
    problem: {
      headline:
        "Indian businesses make export market decisions based on outdated reports and gut feeling instead of real trade data",
      description:
        "DGFT and the Commerce Ministry publish trade statistics, but they arrive months late, lack granularity, and do not reveal competitor dynamics or pricing trends. Meanwhile, premium trade intelligence platforms cost lakhs per year, putting them out of reach for Indian MSMEs. This data gap means small exporters enter wrong markets, face unexpected competition, and miss emerging opportunities.",
    },
    howItWorks: [
      {
        step: "Define your intelligence query",
        description:
          "Specify the product (by HS code or description), countries of interest, and the type of intelligence you need — market sizing, competitor analysis, pricing trends, or trade flow mapping.",
      },
      {
        step: "AI analyses multi-source trade data",
        description:
          "Our engine processes Indian Customs export data (from DGCI&S), partner country import records, UN Comtrade statistics, and industry databases to build a comprehensive market picture.",
      },
      {
        step: "Receive actionable intelligence",
        description:
          "Get market size estimates, growth trends, top importing countries, Indian competitor export volumes, pricing benchmarks, and strategic recommendations tailored to your product and target markets.",
      },
    ],
    features: [
      {
        title: "India Export Analytics",
        description:
          "Detailed analysis of Indian exports by product — total volumes, top destination countries, growth rates, seasonal patterns, and comparison against competitors like China, Vietnam, and Bangladesh.",
        icon: "BarChart",
      },
      {
        title: "Competitor Intelligence",
        description:
          "Identify other Indian exporters shipping the same HS codes, their volumes, destination markets, pricing indicators, and how your potential market share compares.",
        icon: "Users",
      },
      {
        title: "Price Benchmarking",
        description:
          "Compare unit values (price per kg/unit) of Indian exports against global competitors and across destination markets to optimise your pricing strategy.",
        icon: "IndianRupee",
      },
      {
        title: "Market Opportunity Scoring",
        description:
          "AI-generated scores ranking target markets by demand growth, Indian supply competitiveness, tariff advantages (FTAs), logistics feasibility, and payment risk.",
        icon: "Sparkles",
      },
      {
        title: "Trade Policy Impact Analysis",
        description:
          "Understand how recent policy changes — new CBIC duties, DGFT notifications, foreign country tariff changes, or new FTAs — impact your product's competitiveness in specific markets.",
        icon: "FileBarChart",
      },
      {
        title: "Custom Report Generation",
        description:
          "Generate shareable PDF reports with charts, tables, and strategic insights for internal decision-making, investor presentations, or bank loan applications.",
        icon: "FileDown",
      },
    ],
    faqs: [
      {
        question: "What data sources power the trade intelligence?",
        answer:
          "We use Indian Customs export data published by DGCI&S (Directorate General of Commercial Intelligence and Statistics), UN Comtrade bilateral trade data, US Census Bureau import data, Eurostat, and customs records from 50+ partner countries. Data is updated monthly for most sources.",
      },
      {
        question: "Can it help me identify new export markets for my product?",
        answer:
          "Yes. The Market Opportunity Scoring feature analyses global import demand for your HS code, identifies markets where demand is growing but Indian supply share is low, factors in tariff advantages from India's FTAs, and ranks markets by overall attractiveness. This is especially useful for MSMEs supported under DGFT's Market Access Initiative scheme.",
      },
      {
        question: "How does competitor intelligence work?",
        answer:
          "We analyse Indian export records to identify other Indian companies exporting the same HS codes. For each competitor, we show their export volumes, destination markets, average unit values, and growth trends. We also compare India's aggregate performance against competitor countries like China, Vietnam, Bangladesh, and Turkey.",
      },
      {
        question: "Can I use the reports for bank or investor presentations?",
        answer:
          "Absolutely. You can generate professional PDF reports with charts, trade flow maps, and market analysis that are commonly used in Export Credit proposals, ECGC applications, bank working capital requests, and investor pitch decks.",
      },
      {
        question:
          "Is this relevant for import substitution analysis as well?",
        answer:
          "Yes. You can analyse India's import patterns for any product to identify import substitution opportunities under the Make in India and Atmanirbhar Bharat initiatives. The tool shows import volumes, origin countries, pricing, and trends that help assess the viability of domestic manufacturing.",
      },
    ],
    demoQuery:
      "Market intelligence for organic turmeric (HS 0910.30) exports from India",
    demoResult:
      "India exported USD 186M of turmeric in 2024-25. Top markets: USA (28%), Bangladesh (12%), UAE (9%), UK (7%). Year-on-year growth: +14%. India holds 62% global market share. Average FOB price: USD 2,840/tonne (vs Vietnam USD 2,200/tonne). Top opportunity market: Japan (growing 22% YoY, India share only 4%).",
    metaTitle:
      "Trade Intelligence India | Export Market Analytics | TradeAI",
    metaDescription:
      "AI-powered trade intelligence for Indian exporters. Market sizing, competitor analysis, pricing trends from customs data. Make data-driven export decisions.",
  },

  "trade-finance": {
    slug: "trade-finance",
    toolId: "trade-finance",
    title: "Trade Finance",
    subtitle:
      "Navigate Indian trade finance options, compare LC terms, estimate costs, and find the best financing for your import-export transactions.",
    icon: "Landmark",
    color: "blue-brand",
    problem: {
      headline:
        "Indian MSMEs lose 15-20% of potential export orders because they cannot arrange competitive trade finance",
      description:
        "Small and medium Indian exporters struggle with pre-shipment and post-shipment financing. Banks require extensive collateral, processing takes weeks, and MSME exporters often do not know about RBI's concessional export credit schemes, ECGC cover options, or factoring services. Importers face similar challenges with high LC confirmation charges and limited knowledge of buyer's credit options under RBI's Foreign Exchange Management guidelines.",
    },
    howItWorks: [
      {
        step: "Describe your financing need",
        description:
          "Specify whether you need pre-shipment credit, post-shipment credit, LC issuance, LC confirmation, buyer's credit, factoring, or forfaiting. Enter transaction value, tenor, and counterparty country.",
      },
      {
        step: "AI evaluates financing options",
        description:
          "The engine analyses your transaction parameters against RBI export credit guidelines, ECGC policies, bank product offerings, and EXIM Bank schemes to identify all available financing options.",
      },
      {
        step: "Compare costs and apply",
        description:
          "Get a side-by-side comparison of financing options with estimated interest rates, charges, required documents, processing times, and eligibility criteria. Connect directly with partner banks for applications.",
      },
    ],
    features: [
      {
        title: "Pre-Shipment & Post-Shipment Credit",
        description:
          "Compare packing credit (in INR and foreign currency), post-shipment credit under negotiation/collection, and export bill discounting rates across banks under RBI's concessional export credit scheme.",
        icon: "CreditCard",
      },
      {
        title: "Letter of Credit Advisory",
        description:
          "Understand LC terms, estimate issuance and confirmation charges, check if your LC clauses are workable, and get guidance on LC amendments and discrepancy resolution.",
        icon: "FileText",
      },
      {
        title: "ECGC Coverage Analysis",
        description:
          "Identify the right ECGC policy for your transaction — Standard Policy, Specific Shipment Policy, Export Turnover Policy, or Buyer Exposure Policy — with premium estimates and coverage details.",
        icon: "Shield",
      },
      {
        title: "RBI Scheme Navigation",
        description:
          "Navigate RBI's trade finance regulations including FEMA provisions for export realisation, buyer's credit norms, supplier's credit limits, and interest subvention schemes for MSME exporters.",
        icon: "BookOpen",
      },
      {
        title: "Export Factoring & Forfaiting",
        description:
          "Explore non-recourse financing options through FCI-member factors in India, forfaiting for medium-term capital goods exports, and EXIM Bank's supplier's credit programmes.",
        icon: "Repeat",
      },
      {
        title: "EXIM Bank Scheme Finder",
        description:
          "Match your transaction with EXIM Bank's Lines of Credit, Buyer's Credit, Project Export Finance, and other programmes specifically designed for Indian exporters entering new markets.",
        icon: "Building",
      },
    ],
    faqs: [
      {
        question:
          "What is the interest rate on export credit for Indian exporters?",
        answer:
          "Under RBI guidelines, banks can offer rupee export credit (pre-shipment and post-shipment) at concessional rates, typically linked to the repo rate or bank's MCLR. As of recent guidelines, pre-shipment credit in rupees is available at competitive rates for tenors up to 270 days. Foreign currency pre-shipment credit (PCFC) is typically benchmarked to SOFR/EURIBOR plus a spread.",
      },
      {
        question: "How can ECGC help my export business?",
        answer:
          "ECGC (Export Credit Guarantee Corporation) provides insurance against non-payment risk from foreign buyers due to commercial reasons (buyer insolvency, protracted default) or political reasons (war, import restrictions, exchange transfer delays). Having ECGC cover also makes it easier to get bank financing as it reduces the bank's risk exposure on your export credit.",
      },
      {
        question:
          "What is buyer's credit and how does it benefit Indian importers?",
        answer:
          "Buyer's credit is a financing arrangement where an overseas bank or financial institution extends credit to an Indian importer, allowing deferred payment for imports. Under RBI's framework, buyer's credit can be arranged for up to 3 years for capital goods and 1 year for other goods, often at lower interest rates than domestic rupee borrowing. It helps manage cash flow for large import orders.",
      },
      {
        question: "Is there any government subsidy on export finance interest rates?",
        answer:
          "Yes. The Government of India periodically announces Interest Equalisation Scheme (IES) for MSME exporters and exporters of specific product categories. Under this scheme, eligible exporters get an interest subsidy of 2-5% on rupee export credit, significantly reducing the effective cost of trade finance.",
      },
      {
        question: "Can I get financing without collateral as an MSME exporter?",
        answer:
          "Under RBI guidelines and CGTMSE (Credit Guarantee Fund Trust for Micro and Small Enterprises) scheme, MSME exporters can access collateral-free credit up to specified limits. Additionally, ECGC's export credit insurance reduces collateral requirements as banks can use the ECGC policy as a security substitute for export lending.",
      },
    ],
    demoQuery:
      "Pre-shipment credit for USD 50,000 garment export order to UK buyer, 90-day shipment period, MSME exporter",
    demoResult:
      "Best option: Rupee Packing Credit at 8.5% p.a. (repo + 2%, eligible for 3% Interest Equalisation subsidy, effective rate 5.5%). ECGC Standard Policy premium: Rs 4,200 for this shipment. Alternative: PCFC in USD at SOFR + 2.5% (6.8% effective). Estimated total finance cost: Rs 56,800 on the packing credit option.",
    metaTitle:
      "Trade Finance Guide India | Export Credit & LC Advisory | TradeAI",
    metaDescription:
      "Compare Indian trade finance options — export credit, LCs, ECGC cover, buyer's credit. Find the best rates for MSME exporters. Free cost estimates.",
  },

  "trade-intelligence-pro": {
    slug: "trade-intelligence-pro",
    toolId: "trade-intelligence-pro",
    title: "Trade Intelligence Pro",
    subtitle: "Institutional-grade market intelligence — live trade flows, competitor shipment tracking, market opportunity scoring, and price benchmarking for expert Indian traders.",
    icon: "TrendingUp",
    color: "gold",
    problem: {
      headline: "Expert traders pay ₹15,000-50,000/year for trade intelligence platforms",
      description: "Platforms like Eximpedia, Volza, and Zauba charge hefty subscriptions for trade data. Indian exporters need real-time competitor tracking, market gap analysis, and price benchmarks to stay competitive — but most can't afford institutional-grade intelligence.",
    },
    howItWorks: [
      { step: "Choose analysis type", description: "Select from Trade Flows, Competitor Tracking, Market Opportunities, or Price Benchmarking." },
      { step: "Enter your product or company", description: "Provide HS code, product name, company name, or IEC number for analysis." },
      { step: "Get institutional-grade intelligence", description: "Receive detailed trade flow data, competitor profiles, opportunity scores, and price positioning with actionable insights." },
    ],
    features: [
      { title: "Trade Flow Analysis", description: "12-month import/export volumes, top countries, price trends, and growth indicators for any HS code.", icon: "BarChart3" },
      { title: "Competitor Tracking", description: "Track any Indian exporter's shipments, product mix, destinations, and market position.", icon: "Users" },
      { title: "Opportunity Finder", description: "AI-scored market opportunities ranked by size, growth, and India's current share.", icon: "Target" },
      { title: "Price Benchmarking", description: "See where your price sits vs market — competitive, expensive, or undercutting.", icon: "DollarSign" },
    ],
    faqs: [
      { question: "Where does the trade data come from?", answer: "Our intelligence is built from UN Comtrade, ITC Trade Map, DGFT export data, and CBIC import records. AI synthesizes patterns across multiple data sources." },
      { question: "How often is the data updated?", answer: "Trade flow data is updated monthly. Price benchmarks and competitor tracking use the latest available quarterly data." },
      { question: "Can I track specific competitors?", answer: "Yes — enter any Indian company name or IEC number to get their shipment profile, product mix, and market positioning." },
    ],
    demoQuery: "Trade flows for Basmati Rice (HS 1006.30) to Middle East",
    demoResult: "India exported ₹28,450 crores of rice in the last 12 months. UAE leads at 14.2% share (▲+15% YoY). Top opportunity: Saudi Arabia with 8.7% share and ▲12% growth. Your price of $1,250/MT is in the competitive range (median: $1,180, P75: $1,320).",
    metaTitle: "Trade Intelligence Pro | Market Analysis & Competitor Tracking | TradeAI India",
    metaDescription: "Expert-grade trade intelligence for Indian exporters — live trade flows, competitor tracking, market opportunities, and price benchmarking. Replace ₹50,000/year platforms.",
  },

  "smart-doc-processor": {
    slug: "smart-doc-processor",
    toolId: "smart-doc-processor",
    title: "Smart Document Processor",
    subtitle: "AI-powered document extraction and cross-validation — paste invoices, B/Ls, packing lists and catch errors before they cost you at customs.",
    icon: "FileSearch",
    color: "gold",
    problem: {
      headline: "One document error costs ₹10,000-50,000 in penalties and days of delay",
      description: "CHAs and traders manually check 5-10 documents per shipment for consistency — HS codes matching, weights matching, names matching. One mistake means shipment stuck at port, demurrage charges, and potential penalties from customs.",
    },
    howItWorks: [
      { step: "Paste your document content", description: "Paste invoice text, B/L details, packing list data, or shipping bill information. For cross-validation, separate documents with markers." },
      { step: "AI extracts and classifies", description: "Our AI identifies the document type, extracts all key fields, and validates format and completeness." },
      { step: "Get validation report", description: "Receive a shipment readiness score with all errors ranked by severity and fix suggestions." },
    ],
    features: [
      { title: "Auto-Classification", description: "AI identifies document type (Invoice, B/L, Packing List, etc.) with 96% confidence.", icon: "FileCheck" },
      { title: "Field Extraction", description: "Extracts all key fields into structured data — invoice numbers, HS codes, weights, values.", icon: "Table" },
      { title: "Cross-Validation", description: "50+ rules checking consistency across documents — HS codes, weights, names, dates.", icon: "Shield" },
      { title: "Readiness Score", description: "0-100% shipment readiness score with critical/warning/info issue breakdown.", icon: "CheckCircle" },
    ],
    faqs: [
      { question: "Can I upload PDF documents?", answer: "Currently, paste the text content from your documents. File upload with OCR is coming in the next update." },
      { question: "How many documents can I cross-validate?", answer: "You can paste multiple documents separated by '---DOCUMENT---' markers. The AI will cross-validate all fields across all documents." },
      { question: "What validation rules are checked?", answer: "50+ rules covering consistency (HS codes, weights, names match), completeness (mandatory fields present), and regulatory compliance (valid formats, required certificates)." },
    ],
    demoQuery: "Invoice No: INV-2025-001, Exporter: Kumar Exports, HS: 09024010, Tea 500 KG, FOB USD 12,500",
    demoResult: "Document classified as Commercial Invoice (96% confidence). Extracted 13 fields. Readiness Score: 78/100. Found: 1 critical (IEC format), 2 warnings (port specification, Tea Board certificate). Fix suggestions provided.",
    metaTitle: "Smart Document Processor | AI Trade Document Validation | TradeAI India",
    metaDescription: "AI-powered trade document processing — extract fields, cross-validate invoices, B/Ls, packing lists. Catch errors before customs. Save ₹10,000+ per shipment.",
  },

  "icegate-dgft": {
    slug: "icegate-dgft",
    toolId: "icegate-dgft",
    title: "ICEGATE & DGFT Hub",
    subtitle: "Your single dashboard for shipping bill tracking, IEC status, duty drawback claims, DGFT licenses, and government notifications.",
    icon: "Building2",
    color: "gold",
    problem: {
      headline: "Traders waste hours daily checking 4-5 government portals separately",
      description: "ICEGATE for shipping bill status, DGFT for IEC and licenses, CBIC for notifications, RBI for FEMA updates — expert traders currently log into multiple portals and manually copy-paste data. One missed notification can cost lakhs.",
    },
    howItWorks: [
      { step: "Enter your reference numbers", description: "Provide shipping bill number, IEC, or license number for instant status lookup." },
      { step: "AI compiles your dashboard", description: "Get a unified view of shipping bill status, IEC health, drawback claims, and license obligations." },
      { step: "Stay updated with notifications", description: "Latest CBIC/DGFT/RBI notifications filtered by your HS codes with AI-summarized impact." },
    ],
    features: [
      { title: "Shipping Bill Tracker", description: "Real-time status timeline from filing to LEO with delay alerts.", icon: "Package" },
      { title: "IEC Dashboard", description: "IEC health check — RCMC, AD Code, annual update, export obligations.", icon: "Shield" },
      { title: "Drawback Tracker", description: "Track all drawback claims — filed vs credited, avg processing time.", icon: "DollarSign" },
      { title: "Notification Feed", description: "AI-summarized CBIC/DGFT/RBI notifications tagged to your products.", icon: "Bell" },
    ],
    faqs: [
      { question: "Does this connect to ICEGATE directly?", answer: "Currently, our AI generates realistic status reports based on your inputs. Direct ICEGATE API integration is planned for future updates." },
      { question: "Can I track multiple shipping bills?", answer: "Yes — provide multiple SB numbers separated by commas for batch tracking." },
      { question: "How current are the government notifications?", answer: "AI generates summaries based on recent CBIC/DGFT notifications and policy changes. For the latest, always verify on official portals." },
    ],
    demoQuery: "Shipping bill status for SB 9876543 at JNPT port",
    demoResult: "SB 9876543 at JNPT: Currently Under Assessment (Day 2). Avg JNPT processing: 4.5 days. Estimated LEO in 2-3 business days. No queries raised. IEC 0300012345: HEALTHY. 2 drawback claims pending (₹35,000).",
    metaTitle: "ICEGATE & DGFT Hub | Shipping Bill Tracker & IEC Dashboard | TradeAI India",
    metaDescription: "Track shipping bills, IEC status, drawback claims, DGFT licenses, and government notifications in one dashboard. Built for expert Indian traders.",
  },

  "compliance-dashboard": {
    slug: "compliance-dashboard",
    toolId: "compliance-dashboard",
    title: "Compliance Dashboard",
    subtitle: "AI-powered compliance health score, deadline calendar, regulatory impact analysis, and audit reports for Indian trade compliance.",
    icon: "ShieldCheck",
    color: "gold",
    problem: {
      headline: "One compliance mistake can cost ₹5-50 lakh or lead to IEC suspension",
      description: "Senior export managers maintain compliance manually using Excel and memory. Missing a drawback deadline forfeits the claim. Failing to fulfill export obligations triggers penalties. Not responding to customs queries holds shipments. The fear of missing something is constant.",
    },
    howItWorks: [
      { step: "Provide your trade details", description: "Enter IEC, GSTIN, active licenses, and recent shipment details for comprehensive assessment." },
      { step: "AI scores 12 compliance dimensions", description: "Each dimension weighted and scored — IEC status, GST filing, export obligations, FEMA, sanctions, and more." },
      { step: "Get action items and deadlines", description: "Prioritized fix recommendations, upcoming deadline calendar, and regulatory change impact alerts." },
    ],
    features: [
      { title: "Health Score (0-100)", description: "Composite compliance score across 12 dimensions with color-coded status.", icon: "Activity" },
      { title: "Deadline Calendar", description: "All upcoming compliance deadlines sorted by urgency with consequence alerts.", icon: "Calendar" },
      { title: "Regulatory Impact", description: "AI analyzes government notifications and tells you exactly how they affect your trade.", icon: "AlertTriangle" },
      { title: "Audit Report", description: "Generate compliance report suitable for internal audit, bank compliance, or DGFT review.", icon: "FileText" },
    ],
    faqs: [
      { question: "What 12 dimensions are scored?", answer: "IEC status, RCMC validity, AD Code, GST filing, export obligations, drawback claims, foreign remittance, SB amendments, customs queries, sanctions screening, FEMA compliance, and annual IEC update." },
      { question: "Can I export the compliance report?", answer: "The AI generates a detailed report suitable for copy-pasting into your compliance records, bank submissions, or audit documentation." },
      { question: "How does regulatory impact analysis work?", answer: "Paste any CBIC/DGFT notification and the AI analyzes which of your HS codes are affected, what changed, and what action you need to take." },
    ],
    demoQuery: "Full compliance health score for IEC 0300012345, exports spices and textiles",
    demoResult: "Compliance Score: 82/100 (Green). 2 critical actions: respond to JNPT customs query (2 days left), accelerate export obligation fulfillment (₹20L remaining). 3 upcoming deadlines in next 30 days.",
    metaTitle: "Compliance Dashboard | Trade Compliance Score & Deadlines | TradeAI India",
    metaDescription: "AI-powered trade compliance monitoring — health score across 12 dimensions, deadline tracking, regulatory impact alerts. Prevent ₹5-50 lakh penalties.",
  },

  "supply-chain": {
    slug: "supply-chain",
    toolId: "supply-chain",
    title: "Supply Chain Optimizer",
    subtitle: "Compare Indian ports, shipping lines, and routes. Find cost savings across your entire supply chain with AI-powered optimization.",
    icon: "Route",
    color: "gold",
    problem: {
      headline: "Most Indian traders overpay 15-25% on logistics by not comparing options",
      description: "Traders stick with familiar ports and shipping lines without comparing alternatives. JNPT vs Mundra can differ by ₹15,000/container. Maersk vs MSC rates vary 10-20%. Consolidating LCL into FCL saves lakhs annually. But comparing requires time most traders don't have.",
    },
    howItWorks: [
      { step: "Describe your shipment", description: "Enter origin, destination, container type, product, and current logistics setup." },
      { step: "AI analyzes alternatives", description: "Compare ports, shipping lines, routes, and timing options with real market data." },
      { step: "Get savings recommendations", description: "Ranked cost-saving opportunities with estimated annual savings and implementation difficulty." },
    ],
    features: [
      { title: "Port Comparison", description: "Compare Indian ports on clearance time, congestion, costs, and reliability.", icon: "Anchor" },
      { title: "Shipping Line Rates", description: "Side-by-side comparison of major carriers — rates, transit time, free days.", icon: "Ship" },
      { title: "Cost Optimization", description: "AI finds savings — route changes, consolidation, timing, and carrier switches.", icon: "TrendingDown" },
      { title: "Route Analysis", description: "End-to-end route breakdown with time, cost, and risk per leg.", icon: "Map" },
    ],
    faqs: [
      { question: "Where do shipping rates come from?", answer: "AI estimates based on current market rates from Drewry World Container Index and industry benchmarks. Always get actual quotes from your freight forwarder." },
      { question: "Can I compare specific ports?", answer: "Yes — specify the ports you want compared (e.g., JNPT vs Mundra vs Chennai) and the AI provides a detailed comparison." },
      { question: "How are savings calculated?", answer: "Based on the difference between your current setup and the recommended alternative, multiplied by your shipment frequency. Conservative estimates." },
    ],
    demoQuery: "Compare ports: JNPT vs Mundra vs Chennai for spice exports to UAE",
    demoResult: "Mundra wins: 2 days faster, ₹5,800 cheaper than JNPT. MSC offers best value at $1,650/container (save $200 vs Maersk). Total potential annual savings: ₹7,85,000 across 4 recommendations.",
    metaTitle: "Supply Chain Optimizer | Port & Shipping Comparison | TradeAI India",
    metaDescription: "Compare Indian ports, shipping lines, and routes. AI finds cost savings across your supply chain. Save ₹3-8 lakh annually on logistics.",
  },

  "shipment-search": {
    slug: "shipment-search",
    toolId: "shipment-search",
    title: "Shipment Search",
    subtitle: "Search India's complete import and export customs database — 600M+ Bill of Lading records — by company, product, HS code, or port. The same data global trade intelligence firms charge ₹50,000/year for.",
    icon: "Database",
    color: "teal",
    problem: {
      headline: "Indian traders pay ₹50,000/year for customs data that should be accessible to everyone",
      description: "Import/export shipment records are public government data — yet global firms like ImportGenius, Seair, and Panjiva charge enormous fees to access them. Indian SMEs have no affordable way to verify supplier claims, track competitor imports, or find active buyers of their products. TradeAI Phase 1 changes that.",
    },
    howItWorks: [
      {
        step: "Enter any company, HS code, or product",
        description: "Type a company name like 'Reliance Industries', an HS code like '1006.30', or a product like 'crude petroleum'. The search runs across 600M+ India customs records in real time.",
      },
      {
        step: "AI searches 600M shipment records",
        description: "Our indexed database of India's import and export shipments — sourced from Bills of Lading, shipping bills, and customs data — returns exact matches with intelligent fuzzy matching for company name variations.",
      },
      {
        step: "See full shipment history, partners & trends",
        description: "View every shipment record: date, port, quantity, declared value, counterparty. Click any company to see their full trade profile. Export results to CSV for further analysis.",
      },
    ],
    features: [
      {
        title: "Company Shipment History",
        description: "Full import and export record for any company in India — every shipment, counterparty, HS code, port, and declared value going back years.",
        icon: "Database",
      },
      {
        title: "Competitor Intelligence",
        description: "See exactly what your competitors import, who supplies them, at what price, and from which countries. Stop guessing — know.",
        icon: "Eye",
      },
      {
        title: "HS Code Shipment Search",
        description: "Find every shipment under any HS code in India. Identify the largest importers and exporters for your product category.",
        icon: "Hash",
      },
      {
        title: "Port & Route Analysis",
        description: "Which ports handle your product? Which shipping lanes are most used? Which carriers do your competitors use?",
        icon: "MapPin",
      },
      {
        title: "Price Benchmarking",
        description: "Real declared values from customs records show min, median, and max price per unit for any HS code. Know if your price is competitive.",
        icon: "Percent",
      },
      {
        title: "Trade Partner Network",
        description: "See the network of companies connected through shipment records — find hidden buyer relationships and alternative supplier options.",
        icon: "Globe",
      },
    ],
    faqs: [
      {
        question: "Where does the shipment data come from?",
        answer: "Data is sourced from India's customs Bill of Lading records, shipping bills, and import/export declarations filed with CBIC and port authorities. Sources include billofladingdata.com and Seair Exim Solutions, who aggregate official customs filing data.",
      },
      {
        question: "How current is the data?",
        answer: "The database is updated monthly with new shipment records. The most recent records are typically 30-60 days old, as customs data has a standard processing lag. We clearly show the shipment date on every record.",
      },
      {
        question: "Which companies are covered?",
        answer: "All companies that have filed import or export declarations with Indian Customs are covered. This includes virtually all formal importers and exporters with an IEC code. Very small informal traders or those using consolidation services under a freight forwarder's IEC may not appear individually.",
      },
      {
        question: "Which plan do I need to access Shipment Search?",
        answer: "Shipment Search requires a Pro plan (₹2,999/month). Free and Starter users can see a preview of the interface. The Pro plan also includes Trade Intel Pro, Smart Doc Processor, ICEGATE Hub, and Compliance Dashboard.",
      },
    ],
    demoQuery: "Reliance Industries crude petroleum imports",
    demoResult: "Found 1,247 shipments for RELIANCE INDUSTRIES. Top import: HS 2709.00 (Petroleum oils, crude) — 847 shipments, $2.1B declared value. Primary suppliers: Sinopec Corp (CN), Saudi Aramco (SA), ONGC Videsh (IN). Primary port: Kandla, Gujarat.",
    metaTitle: "Shipment Search — India Customs & BoL Database | TradeAI",
    metaDescription: "Search 600M+ India import and export shipment records by company, HS code, or product. Find real buyers, verify supplier claims, and track competitor imports. Pro plan.",
  },
};

export function getToolBySlug(slug: string): ToolDetail | undefined {
  return TOOL_DETAILS[slug];
}

export function getAllToolSlugs(): string[] {
  return Object.keys(TOOL_DETAILS);
}
