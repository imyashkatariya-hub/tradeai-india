'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function LandedCostCalculatorPage() {
  return (
    <ToolPage
      toolId="landed-cost"
      // Fallback title/description/fields are used only if directionMode is ever stripped.
      // With directionMode set, the per-direction variants below take over on render.
      title="Trade Cost Calculator"
      description="Calculate import landed cost or export cost with incentives"
      icon={<Image src="/icons/3d/landed-cost.png" alt="Trade Cost" width={44} height={44} className="object-contain" />}
      fields={[
        { name: 'product', label: 'Product Description', type: 'text', placeholder: 'Product description', required: true },
        { name: 'country', label: 'Origin Country', type: 'text', placeholder: 'Origin country', required: true },
        { name: 'quantity', label: 'Quantity', type: 'text', placeholder: 'Quantity', required: true },
        { name: 'unitPrice', label: 'Unit Price', type: 'text', placeholder: 'Unit price (USD)', required: true, isCurrencyField: true },
        { name: 'port', label: 'Destination Port', type: 'text', placeholder: 'Destination port in India', required: true },
      ]}
      examples={[
        '100 laptops from China at $500 each to Mumbai port',
        '500 MT crude palm oil from Malaysia',
      ]}
      directionMode={{
        defaultDirection: 'import',
        importLabel: 'Import',
        importLabelHi: 'आयात',
        exportLabel: 'Export',
        exportLabelHi: 'निर्यात',

        // ── IMPORT variant — preserves existing behaviour exactly ──
        import: {
          title: 'Trade Cost Calculator',
          titleHi: 'व्यापार लागत कैलकुलेटर',
          description: 'Calculate import landed cost or export cost with incentives',
          descriptionHi: 'आयात लागत या निर्यात लागत की गणना करें',
          buttonLabel: 'Analyse with AI',
          buttonLabelHi: 'AI से विश्लेषण करें',
          fields: [
            {
              name: 'product',
              label: 'Product Description',
              labelHi: 'उत्पाद विवरण',
              type: 'text',
              placeholder: 'Product description',
              placeholderHi: 'उत्पाद विवरण',
              required: true,
            },
            {
              name: 'country',
              label: 'Origin Country',
              labelHi: 'मूल देश',
              type: 'text',
              placeholder: 'Origin country',
              placeholderHi: 'मूल देश',
              required: true,
            },
            {
              name: 'quantity',
              label: 'Quantity',
              labelHi: 'मात्रा',
              type: 'text',
              placeholder: 'Quantity',
              placeholderHi: 'मात्रा',
              required: true,
            },
            {
              name: 'unitPrice',
              label: 'Unit Price',
              labelHi: 'प्रति यूनिट मूल्य',
              type: 'text',
              placeholder: 'Unit price (USD)',
              placeholderHi: 'प्रति यूनिट मूल्य (USD)',
              required: true,
              isCurrencyField: true,
            },
            {
              name: 'port',
              label: 'Destination Port',
              labelHi: 'गंतव्य बंदरगाह',
              type: 'text',
              placeholder: 'Destination port in India',
              placeholderHi: 'भारत में गंतव्य बंदरगाह',
              required: true,
            },
          ],
          examples: [
            '100 laptops from China at $500 each to Mumbai port',
            '500 MT crude palm oil from Malaysia',
          ],
        },

        // ── EXPORT variant — new direction-aware fields + examples ──
        export: {
          title: 'Trade Cost Calculator',
          titleHi: 'व्यापार लागत कैलकुलेटर',
          description: 'Calculate import landed cost or export cost with incentives',
          descriptionHi: 'आयात लागत या निर्यात लागत की गणना करें',
          buttonLabel: 'Calculate Export Cost',
          buttonLabelHi: 'निर्यात लागत निकालें',
          fields: [
            {
              name: 'product',
              label: 'Product Description',
              labelHi: 'उत्पाद विवरण',
              type: 'text',
              placeholder: 'e.g. Basmati Rice, Leather Bags, Turmeric Powder',
              placeholderHi: 'उदा. बासमती चावल, चमड़े के बैग, हल्दी पाउडर',
              required: true,
            },
            {
              name: 'hsCode',
              label: 'HS Code (optional)',
              labelHi: 'एचएस कोड (वैकल्पिक)',
              type: 'text',
              placeholder: 'Leave blank to auto-detect',
              placeholderHi: 'स्वचालित पहचान के लिए खाली छोड़ें',
            },
            {
              name: 'quantity',
              label: 'Quantity',
              labelHi: 'मात्रा',
              type: 'text',
              placeholder: 'e.g. 50 MT, 200 units, 1000 kg',
              placeholderHi: 'उदा. 50 मीट्रिक टन, 200 यूनिट, 1000 किग्रा',
              required: true,
            },
            {
              name: 'unitPrice',
              label: 'Unit Price (Ex-factory)',
              labelHi: 'प्रति यूनिट एक्स-फैक्टरी मूल्य',
              type: 'text',
              placeholder: 'Ex-factory price per unit',
              placeholderHi: 'प्रति यूनिट एक्स-फैक्टरी मूल्य',
              required: true,
              isCurrencyField: true,
            },
            {
              name: 'destinationCountry',
              label: 'Destination Country',
              labelHi: 'गंतव्य देश',
              type: 'text',
              placeholder: 'UAE, USA, UK, Germany...',
              placeholderHi: 'यूएई, यूएसए, यूके, जर्मनी...',
              required: true,
            },
            {
              name: 'exportPort',
              label: 'Export Port',
              labelHi: 'निर्यात बंदरगाह',
              type: 'text',
              placeholder: 'JNPT, Mundra, Chennai, Kolkata',
              placeholderHi: 'जेएनपीटी, मुंद्रा, चेन्नई, कोलकाता',
              required: true,
            },
            {
              name: 'packagingCost',
              label: 'Packaging Cost (₹)',
              labelHi: 'पैकेजिंग लागत (₹)',
              type: 'number',
              placeholder: 'Optional — leave blank if unknown',
              placeholderHi: 'वैकल्पिक — अज्ञात हो तो खाली छोड़ें',
            },
            {
              name: 'sellingPrice',
              label: 'Selling Price per Unit (₹)',
              labelHi: 'प्रति यूनिट बिक्री मूल्य (₹)',
              type: 'number',
              placeholder: 'Optional — to calculate export margin',
              placeholderHi: 'वैकल्पिक — निर्यात मार्जिन के लिए',
            },
          ],
          examples: [
            '50 MT Basmati Rice to UAE via JNPT',
            '200 units leather bags to Germany from Mumbai',
            '1000 kg turmeric powder to USA via Chennai',
          ],
        },
      }}
    />
  );
}
