'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function CustomsAssistantPage() {
  return (
    <ToolPage
      toolId="customs-assistant"
      title="Customs Declaration Assistant"
      description="Step-by-step customs declaration guidance. Get HS classification, duty estimation, FTA checks, compliance validation, and a readiness score — all in one analysis."
      icon={<Image src="/icons/3d/customs.png" alt="Customs" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'product',
          label: 'Product Name',
          type: 'text',
          placeholder: 'e.g., LED Panels, Darjeeling Tea, Auto Parts, Handicrafts',
          required: true,
        },
        {
          name: 'material',
          label: 'Material / Composition',
          type: 'text',
          placeholder: 'e.g., Aluminum frame, 100% cotton, stainless steel',
        },
        {
          name: 'hsCode',
          label: 'HS Code (if known)',
          type: 'text',
          placeholder: 'e.g., 8541.40, 0902.40',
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
          name: 'fta_preference',
          label: 'FTA / Trade Agreement',
          type: 'select',
          options: [
            { value: 'none', label: 'No FTA preference' },
            { value: 'asean', label: 'India-ASEAN FTA' },
            { value: 'japan', label: 'India-Japan CEPA' },
            { value: 'korea', label: 'India-Korea CEPA' },
            { value: 'singapore', label: 'India-Singapore CECA' },
            { value: 'safta', label: 'SAFTA' },
            { value: 'mercosur', label: 'India-MERCOSUR PTA' },
            { value: 'efta', label: 'India-EFTA TEPA' },
            { value: 'other', label: 'Other FTA / PTA' },
          ],
        },
        {
          name: 'special_conditions',
          label: 'Special Conditions',
          type: 'text',
          placeholder: 'e.g., Related party, special permits, duty exemption scheme',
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
