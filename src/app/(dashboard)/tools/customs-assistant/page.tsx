'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function CustomsAssistantPage() {
  return (
    <ToolPage
      toolId="customs-assistant"
      title="Customs Declaration Assistant"
      description="Step-by-step customs declaration guidance. Get HS classification, duty estimation, FTA checks, compliance validation, and a readiness score — all in one analysis."
      icon={<Image src="/icons/3d/shield-check.png" alt="Customs" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'product',
          label: 'Product Description',
          type: 'textarea',
          placeholder: 'Describe your product in detail — name, material, composition, end use, brand (if any)...',
          required: true,
        },
        {
          name: 'tradeType',
          label: 'Trade Type',
          type: 'select',
          placeholder: 'Select import or export',
          required: true,
          options: [
            { value: 'import', label: 'Import into India' },
            { value: 'export', label: 'Export from India' },
          ],
        },
        {
          name: 'country',
          label: 'Partner Country',
          type: 'text',
          placeholder: 'Country of origin (import) or destination (export)',
          required: true,
        },
        {
          name: 'value',
          label: 'Declared Value',
          type: 'text',
          placeholder: 'Total value with currency (e.g., USD 50,000 CIF Mumbai)',
          isCurrencyField: false,
        },
        {
          name: 'quantity',
          label: 'Quantity & Weight',
          type: 'text',
          placeholder: 'e.g., 1000 units, 500 kg gross weight',
        },
        {
          name: 'additionalInfo',
          label: 'Additional Information',
          type: 'textarea',
          placeholder: 'Any special conditions — FTA preference claim, related party transaction, assists provided, special permits held...',
        },
      ]}
      examples={[
        'Import 500 units LED panels from China, CIF Mumbai $25,000',
        'Export 2000 kg Darjeeling tea to Japan, FOB Kolkata',
        'Import auto parts from Thailand under India-ASEAN FTA',
        'Export handicrafts to USA, 200 pieces, $15,000 FOB',
      ]}
    />
  );
}
