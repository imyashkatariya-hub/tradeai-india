export interface GlossaryTerm {
  term: string;
  hindi: string; // Hindi translation or transliteration
  definition: string; // 2-3 sentence definition
  category: 'Customs' | 'Shipping' | 'Finance' | 'Compliance' | 'Documentation';
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'AD Code',
    hindi: 'एडी कोड',
    definition:
      'Authorized Dealer Code is a 14-digit code assigned by a bank authorized by the Reserve Bank of India to deal in foreign exchange. It is mandatory for exporters and importers to register their AD Code at the customs port to facilitate foreign exchange transactions related to trade.',
    category: 'Finance',
  },
  {
    term: 'ADD (Anti-Dumping Duty)',
    hindi: 'डंपिंग रोधी शुल्क',
    definition:
      'A protective tariff imposed by the Government of India on imported goods that are priced below their normal value in the exporting country. The duty is recommended by the Directorate General of Trade Remedies (DGTR) and aims to protect domestic industries from unfair trade practices.',
    category: 'Customs',
  },
  {
    term: 'Advance Authorisation',
    hindi: 'अग्रिम प्राधिकरण',
    definition:
      'A scheme administered by DGFT that allows duty-free import of raw materials, inputs, and components required for the manufacture of export products. The authorisation holder must fulfill an export obligation within the stipulated time frame, and the scheme covers Basic Customs Duty, IGST, and compensation cess.',
    category: 'Finance',
  },
  {
    term: 'AEO (Authorized Economic Operator)',
    hindi: 'अधिकृत आर्थिक संचालक',
    definition:
      'A certification granted by CBIC to entities involved in international trade that meet prescribed security and compliance standards. AEO status offers benefits such as faster customs clearance, deferred duty payment, and reduced inspection frequency.',
    category: 'Compliance',
  },
  {
    term: 'APEDA (Agricultural and Processed Food Products Export Development Authority)',
    hindi: 'कृषि और प्रसंस्कृत खाद्य उत्पाद निर्यात विकास प्राधिकरण',
    definition:
      'A statutory body under the Ministry of Commerce and Industry established by the APEDA Act, 1985, responsible for promoting the export of agricultural and processed food products from India. APEDA provides financial assistance, quality development support, and issues the Registration-cum-Membership Certificate (RCMC) to exporters of scheduled products.',
    category: 'Compliance',
  },
  {
    term: 'BCD (Basic Customs Duty)',
    hindi: 'मूल सीमा शुल्क',
    definition:
      'The primary duty levied on goods imported into India under the Customs Act, 1962. BCD rates are specified in the First and Second Schedules of the Customs Tariff Act, 1975, and vary depending on the HS Code classification of the goods.',
    category: 'Customs',
  },
  {
    term: 'Bill of Entry',
    hindi: 'प्रवेश बिल',
    definition:
      'A legal document filed by an importer or customs broker with Indian Customs through the ICEGATE portal for clearing imported goods. It contains details such as the description of goods, quantity, value, and applicable duties, and must be filed before or upon arrival of the goods.',
    category: 'Documentation',
  },
  {
    term: 'Bill of Lading',
    hindi: 'लदान बिल',
    definition:
      'A transport document issued by a shipping carrier acknowledging receipt of cargo for shipment. It serves as a contract of carriage, a receipt for shipped goods, and a document of title that can be used for transferring ownership of goods in transit.',
    category: 'Shipping',
  },
  {
    term: 'Bonded Warehouse',
    hindi: 'बंधित गोदाम',
    definition:
      'A secured warehouse licensed under Section 57 of the Customs Act, 1962, where imported goods can be stored without payment of customs duty until they are cleared for domestic consumption or re-exported. This facility allows importers to defer duty payment and manage cash flow effectively.',
    category: 'Customs',
  },
  {
    term: 'CBIC (Central Board of Indirect Taxes and Customs)',
    hindi: 'केंद्रीय अप्रत्यक्ष कर और सीमा शुल्क बोर्ड',
    definition:
      'The apex body under the Ministry of Finance, Government of India, responsible for formulating and administering policies related to customs duties, GST, and central excise. CBIC oversees all customs operations across India and issues circulars and notifications governing trade.',
    category: 'Compliance',
  },
  {
    term: 'Certificate of Origin',
    hindi: 'उत्पत्ति प्रमाणपत्र',
    definition:
      'A document certifying the country in which goods were manufactured or produced. In India, it is issued by designated agencies such as the Export Inspection Council, FIEO, or Chambers of Commerce, and is often required to claim preferential tariff rates under Free Trade Agreements.',
    category: 'Documentation',
  },
  {
    term: 'CHA (Custom House Agent)',
    hindi: 'कस्टम हाउस एजेंट',
    definition:
      'A licensed professional authorized under the Customs Brokers Licensing Regulations (CBLR), 2018 to act on behalf of importers and exporters for customs clearance. Now officially referred to as Customs Broker, the CHA handles documentation, duty assessment, and coordination with customs authorities.',
    category: 'Customs',
  },
  {
    term: 'CIF (Cost, Insurance and Freight)',
    hindi: 'लागत, बीमा और माल भाड़ा',
    definition:
      'An Incoterms rule where the seller bears the cost of goods, marine insurance, and freight charges to deliver goods to the named port of destination. Under Indian customs valuation, CIF value is the basis for assessing import duties.',
    category: 'Shipping',
  },
  {
    term: 'CIP (Carriage and Insurance Paid To)',
    hindi: 'वहन और बीमा भुगतान',
    definition:
      'An Incoterms rule where the seller pays for carriage and insurance to deliver goods to a named destination, with risk transferring to the buyer once goods are handed to the first carrier. Unlike CIF which applies only to sea freight, CIP is applicable to all modes of transport including multimodal shipments common in Indian inland trade.',
    category: 'Shipping',
  },
  {
    term: 'Commercial Invoice',
    hindi: 'वाणिज्यिक चालान',
    definition:
      'A key trade document issued by the exporter to the importer detailing the goods sold, their value, terms of sale, and payment conditions. Indian Customs requires the commercial invoice for assessment of duties and verification of the transaction value of imported or exported goods.',
    category: 'Documentation',
  },
  {
    term: 'Countervailing Duty (CVD)',
    hindi: 'प्रतिकारी शुल्क',
    definition:
      'A duty imposed on imported goods to offset subsidies provided by the exporting country\'s government to its producers. In India, the DGTR investigates and recommends CVD, which is then levied by the Ministry of Finance to ensure a level playing field for domestic manufacturers.',
    category: 'Customs',
  },
  {
    term: 'Customs Duty',
    hindi: 'सीमा शुल्क',
    definition:
      'A tax levied by the Government of India on goods entering or leaving the country under the Customs Act, 1962. It encompasses various components including Basic Customs Duty, IGST, Social Welfare Surcharge, and any applicable anti-dumping or safeguard duties.',
    category: 'Customs',
  },
  {
    term: 'DAP (Delivered at Place)',
    hindi: 'स्थान पर सुपुर्दगी',
    definition:
      'An Incoterms rule where the seller delivers goods to a named destination, bearing all risks and costs of transport up to the point of delivery, but the buyer is responsible for import clearance and duties. DAP is commonly used in Indian import contracts where the buyer handles customs formalities through their own customs broker.',
    category: 'Shipping',
  },
  {
    term: 'DGFT (Directorate General of Foreign Trade)',
    hindi: 'विदेश व्यापार महानिदेशालय',
    definition:
      'The government body under the Ministry of Commerce and Industry responsible for formulating and implementing India\'s Foreign Trade Policy. DGFT issues IEC codes, export-import licenses, and administers trade facilitation schemes such as Advance Authorization, EPCG, and RoDTEP.',
    category: 'Compliance',
  },
  {
    term: 'Drawback',
    hindi: 'शुल्क वापसी / ड्रॉबैक',
    definition:
      'A refund of customs duties and central excise duties paid on imported materials or inputs used in the manufacture of exported goods, granted under Sections 74 and 75 of the Customs Act, 1962. Duty Drawback rates are notified annually by the Government of India and are a key incentive for Indian exporters.',
    category: 'Finance',
  },
  {
    term: 'ECGC (Export Credit Guarantee Corporation)',
    hindi: 'निर्यात ऋण गारंटी निगम',
    definition:
      'A Government of India enterprise under the Ministry of Commerce that provides export credit insurance to Indian exporters against the risk of non-payment by overseas buyers. ECGC also offers guarantees to banks and financial institutions to facilitate export financing, covering both commercial and political risks.',
    category: 'Finance',
  },
  {
    term: 'EGM (Export General Manifest)',
    hindi: 'निर्यात सामान्य घोषणापत्र',
    definition:
      'A document filed by the carrier (shipping line or airline) with Indian Customs after the departure of a vessel or aircraft, listing all export cargo loaded on board. EGM filing through ICEGATE is mandatory and serves as confirmation that goods declared in shipping bills have been physically exported.',
    category: 'Documentation',
  },
  {
    term: 'EPCG (Export Promotion Capital Goods)',
    hindi: 'निर्यात संवर्धन पूंजीगत वस्तुएं',
    definition:
      'A DGFT scheme that allows importers to bring in capital goods at zero or concessional customs duty for use in manufacturing export products. The importer must fulfill an export obligation equivalent to six times the duty saved within a period of six years from the date of authorization.',
    category: 'Finance',
  },
  {
    term: 'Ex-Works (EXW)',
    hindi: 'एक्स-वर्क्स / कारखाने से',
    definition:
      'An Incoterms rule where the seller makes goods available at their premises or another named place, and the buyer assumes all risks and costs from that point onward. Under EXW, the buyer is responsible for export clearance, loading, transportation, insurance, and import formalities.',
    category: 'Shipping',
  },
  {
    term: 'EXIM Bank (Export-Import Bank of India)',
    hindi: 'निर्यात-आयात बैंक',
    definition:
      'A specialized financial institution established by the Government of India in 1982 to provide financial assistance to exporters and importers. EXIM Bank offers a range of products including buyer\'s credit, supplier\'s credit, lines of credit to overseas governments, and project finance for export-oriented ventures.',
    category: 'Finance',
  },
  {
    term: 'FCA (Free Carrier)',
    hindi: 'निःशुल्क वाहक',
    definition:
      'An Incoterms rule where the seller delivers goods, cleared for export, to a carrier nominated by the buyer at a named place. FCA is one of the most versatile Incoterms used in Indian trade as it applies to all modes of transport and allows flexibility in choosing the point of delivery.',
    category: 'Shipping',
  },
  {
    term: 'FEMA (Foreign Exchange Management Act)',
    hindi: 'विदेशी मुद्रा प्रबंधन अधिनियम',
    definition:
      'The principal legislation governing foreign exchange transactions in India, enacted in 1999. FEMA regulates cross-border payments, foreign investment, and trade-related foreign exchange flows, and is administered by the Reserve Bank of India.',
    category: 'Compliance',
  },
  {
    term: 'FOB (Free on Board)',
    hindi: 'एफओबी / जहाज पर निःशुल्क',
    definition:
      'An Incoterms rule where the seller delivers goods on board the vessel at the named port of shipment, after which the buyer assumes all risks and costs. In Indian trade, FOB value is the standard basis for calculating export value and determining eligibility for various export incentive schemes.',
    category: 'Shipping',
  },
  {
    term: 'Free Trade Agreement (FTA)',
    hindi: 'मुक्त व्यापार समझौता',
    definition:
      'A bilateral or multilateral treaty between countries to reduce or eliminate customs duties, quotas, and trade barriers on goods and services. India has FTAs with ASEAN, Japan, South Korea, and several other trading partners, allowing preferential duty rates for eligible goods backed by a Certificate of Origin.',
    category: 'Compliance',
  },
  {
    term: 'Fumigation Certificate',
    hindi: 'धूमन प्रमाणपत्र',
    definition:
      'A document issued by an accredited agency certifying that exported goods, particularly agricultural products and wooden packaging, have been treated with approved fumigants to eliminate pests and pathogens. In India, fumigation certificates are required for compliance with ISPM-15 standards and importing country regulations.',
    category: 'Documentation',
  },
  {
    term: 'GST (Goods and Services Tax)',
    hindi: 'वस्तु एवं सेवा कर',
    definition:
      'India\'s comprehensive indirect tax regime implemented on 1 July 2017, replacing multiple central and state taxes. For international trade, GST applies as IGST on imports, while exports are zero-rated, allowing exporters to either ship under LUT without paying IGST or claim refund of IGST paid on exports.',
    category: 'Customs',
  },
  {
    term: 'HS Code (Harmonized System Code)',
    hindi: 'एचएस कोड / सामंजस्य प्रणाली कोड',
    definition:
      'An internationally standardized numerical system developed by the World Customs Organization for classifying traded goods. In India, HS codes form the basis of the ITC-HS classification and are used to determine applicable customs duties, trade policy restrictions, and eligibility for incentive schemes.',
    category: 'Customs',
  },
  {
    term: 'ICEGATE (Indian Customs Electronic Gateway)',
    hindi: 'आईसीगेट / भारतीय सीमा शुल्क इलेक्ट्रॉनिक गेटवे',
    definition:
      'The e-commerce portal of CBIC that provides electronic filing services for trade-related documents including Bills of Entry, Shipping Bills, and Import/Export General Manifests. ICEGATE facilitates paperless customs processing and integrates with banking, DGFT, and other government systems for end-to-end trade automation.',
    category: 'Compliance',
  },
  {
    term: 'IEC (Import Export Code)',
    hindi: 'आयात निर्यात कोड',
    definition:
      'A 10-digit unique identification code issued by DGFT that is mandatory for any person or entity engaged in import or export of goods and services in India. IEC registration is a one-time process, valid for life, and must be linked to the PAN of the entity.',
    category: 'Documentation',
  },
  {
    term: 'IGST (Integrated Goods and Services Tax)',
    hindi: 'एकीकृत वस्तु एवं सेवा कर',
    definition:
      'A component of GST levied on the import of goods into India, charged on the assessable value plus all applicable customs duties. IGST paid on imports can be claimed as input tax credit by registered taxpayers, making it cost-neutral for businesses that are GST-compliant.',
    category: 'Customs',
  },
  {
    term: 'Incoterms (International Commercial Terms)',
    hindi: 'इनकोटर्म्स / अंतर्राष्ट्रीय वाणिज्य शर्तें',
    definition:
      'A set of internationally recognized trade terms published by the International Chamber of Commerce (ICC) that define the responsibilities of buyers and sellers in international transactions. The current version, Incoterms 2020, includes 11 rules such as FOB, CIF, EXW, and DDP that allocate costs, risks, and obligations between parties.',
    category: 'Shipping',
  },
  {
    term: 'LC (Letter of Credit)',
    hindi: 'साख पत्र',
    definition:
      'A financial instrument issued by a bank guaranteeing payment to the exporter upon presentation of specified documents confirming shipment and compliance with agreed terms. LCs are widely used in Indian international trade to mitigate payment risk and are governed by UCP 600 guidelines issued by the ICC.',
    category: 'Finance',
  },
  {
    term: 'LUT (Letter of Undertaking)',
    hindi: 'वचनपत्र',
    definition:
      'A declaration filed by an exporter with the GST authorities under Rule 96A of the CGST Rules, allowing export of goods or services without payment of IGST. LUT must be filed annually on the GST portal, and the exporter undertakes to fulfill prescribed conditions, failing which IGST becomes payable with interest.',
    category: 'Documentation',
  },
  {
    term: 'MEIS (Merchandise Exports from India Scheme)',
    hindi: 'भारत से पण्य निर्यात योजना',
    definition:
      'A former export incentive scheme under India\'s Foreign Trade Policy that provided duty credit scrips to exporters based on a percentage of FOB value of exported goods. MEIS has been replaced by the RoDTEP scheme, but understanding it remains important for historical trade claims and policy context.',
    category: 'Finance',
  },
  {
    term: 'MEI (Marine Export Inspection)',
    hindi: 'समुद्री निर्यात निरीक्षण',
    definition:
      'An inspection regime administered by the Export Inspection Council (EIC) of India for marine and seafood products destined for export. MEI ensures that exported marine products meet the food safety and quality standards required by importing countries, with inspections covering processing facilities, hygiene standards, and product quality.',
    category: 'Compliance',
  },
  {
    term: 'NFEI (Niche and Farm Export Incentive)',
    hindi: 'विशिष्ट एवं कृषि निर्यात प्रोत्साहन',
    definition:
      'Incentive provisions under India\'s Foreign Trade Policy aimed at promoting exports of niche agricultural and farm products. These incentives support Indian exporters in reaching global markets for specialty crops, organic produce, and value-added farm products through financial assistance and market development support.',
    category: 'Finance',
  },
  {
    term: 'OBL (Original Bill of Lading)',
    hindi: 'मूल लदान बिल',
    definition:
      'The original set of the bill of lading document, typically issued in three originals, which serves as a negotiable document of title for the shipped goods. In Indian trade, surrender of at least one OBL to the shipping line at the destination port is required for the consignee to take delivery of the cargo.',
    category: 'Shipping',
  },
  {
    term: 'Packing List',
    hindi: 'पैकिंग सूची',
    definition:
      'A detailed document prepared by the exporter listing the contents, weight, dimensions, and packing details of each package in a shipment. The packing list accompanies the commercial invoice and bill of lading, and is used by customs authorities, freight forwarders, and the importer for verification and clearance.',
    category: 'Documentation',
  },
  {
    term: 'PCFC (Packing Credit in Foreign Currency)',
    hindi: 'विदेशी मुद्रा में पैकिंग ऋण',
    definition:
      'A pre-shipment export finance facility provided by authorized dealer banks in India, denominated in foreign currency, to exporters for procurement, manufacturing, and packing of goods meant for export. PCFC is available at internationally competitive interest rates (typically linked to LIBOR/SOFR) and must be liquidated from export proceeds within the stipulated period.',
    category: 'Finance',
  },
  {
    term: 'Phytosanitary Certificate',
    hindi: 'पादप स्वच्छता प्रमाणपत्र',
    definition:
      'A certificate issued by the Plant Quarantine authorities under the Directorate of Plant Protection, Quarantine and Storage (DPPQS) certifying that exported plant products are free from quarantine pests and diseases. It is a mandatory requirement for export of agricultural, horticultural, and plant-based products to most countries under the International Plant Protection Convention (IPPC).',
    category: 'Documentation',
  },
  {
    term: 'POD (Port of Discharge)',
    hindi: 'निर्वहन बंदरगाह',
    definition:
      'The designated seaport or airport where imported cargo is unloaded from the carrying vessel or aircraft at the destination country. In Indian trade documentation, the POD is a critical field in the bill of lading and shipping bill, determining the routing, freight charges, and applicable customs jurisdiction.',
    category: 'Shipping',
  },
  {
    term: 'RCMC (Registration-cum-Membership Certificate)',
    hindi: 'पंजीकरण-सह-सदस्यता प्रमाणपत्र',
    definition:
      'A certificate issued by Export Promotion Councils (EPCs) or commodity boards to exporters, serving as proof of registration and membership with the respective council. RCMC is mandatory for availing export benefits under the Foreign Trade Policy, including schemes such as RoDTEP and EPCG, and must be renewed periodically.',
    category: 'Documentation',
  },
  {
    term: 'RoDTEP (Remission of Duties and Taxes on Exported Products)',
    hindi: 'निर्यातित उत्पादों पर शुल्कों और करों की छूट',
    definition:
      'A Government of India scheme that reimburses embedded central, state, and local taxes and duties that are not refunded through other mechanisms such as GST input tax credit or duty drawback. RoDTEP replaced the MEIS scheme and provides export incentives as transferable duty credit scrips based on notified rates for specific HS codes.',
    category: 'Finance',
  },
  {
    term: 'SAD (Special Additional Duty)',
    hindi: 'विशेष अतिरिक्त शुल्क',
    definition:
      'An additional customs duty that was levied on imported goods to provide a level playing field with domestically produced goods subject to VAT or sales tax. With the introduction of GST and IGST on imports, SAD has been largely subsumed, but it remains relevant for understanding pre-GST duty structures and certain exemption notifications.',
    category: 'Customs',
  },
  {
    term: 'Safeguard Duty',
    hindi: 'रक्षोपाय शुल्क',
    definition:
      'A temporary duty imposed under the Customs Tariff Act on a surge in imports of a particular product that causes or threatens to cause serious injury to domestic industry. In India, safeguard duty investigations are conducted by the DGTR and the duty is levied for a specified period to allow the domestic industry time to adjust.',
    category: 'Customs',
  },
  {
    term: 'SCOMET (Special Chemicals, Organisms, Materials, Equipment and Technologies)',
    hindi: 'विशेष रसायन, जीव, सामग्री, उपकरण और प्रौद्योगिकियां',
    definition:
      'A list maintained by DGFT of items whose export from India is regulated due to their potential dual-use (civilian and military) applications. Export of SCOMET items requires a specific authorization from DGFT, and India\'s SCOMET controls align with international non-proliferation regimes such as the Wassenaar Arrangement and the Nuclear Suppliers Group.',
    category: 'Compliance',
  },
  {
    term: 'Shipping Bill',
    hindi: 'नौवहन बिल / शिपिंग बिल',
    definition:
      'The principal customs document filed by an exporter or customs broker through ICEGATE for clearance of export goods from India. The shipping bill contains details of the exporter, consignee, goods description, value, port of loading, and applicable export incentive claims, and serves as the basis for granting the customs Let Export Order.',
    category: 'Documentation',
  },
  {
    term: 'SWS (Social Welfare Surcharge)',
    hindi: 'सामाजिक कल्याण अधिभार',
    definition:
      'A surcharge levied at 10% on the aggregate of customs duties (excluding safeguard duty, countervailing duty, and anti-dumping duty) on imported goods into India. Introduced in the Union Budget 2018-19, the revenue collected is earmarked for financing education and social welfare initiatives of the Government of India.',
    category: 'Customs',
  },
];
