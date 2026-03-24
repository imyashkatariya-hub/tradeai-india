'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function FTAFinderPage() {
  return (
    <ToolPage
      toolId="fta-finder"
      title="FTA / PTA Benefit Finder"
      description="Find duty savings under India's Free Trade Agreements. Compare MFN vs preferential rates, check Rules of Origin, and calculate exact savings for your product."
      icon={<Image src="/icons/3d/fta-finder.png" alt="FTA Finder" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'product',
          label: 'Product / HS Code',
          type: 'text',
          placeholder: 'Product name or 8-digit HS code (e.g., 8471.30.00 or Laptop)',
          required: true,
        },
        {
          name: 'country',
          label: 'Partner Country',
          type: 'text',
          placeholder: 'Country of origin or destination (e.g., Thailand, Japan, UAE)',
          required: true,
        },
        {
          name: 'tradeType',
          label: 'Trade Direction',
          type: 'select',
          placeholder: 'Import or Export',
          required: true,
          options: [
            { value: 'import', label: 'Importing into India' },
            { value: 'export', label: 'Exporting from India' },
          ],
        },
        {
          name: 'value',
          label: 'Shipment Value',
          type: 'text',
          placeholder: 'Approximate value (e.g., USD 50,000)',
          isCurrencyField: false,
        },
      ]}
      examples={[
        'Auto parts from Thailand under ASEAN FTA',
        'Electronics from South Korea under India-Korea CEPA',
        'Textiles to Japan under India-Japan CEPA',
        'Gems & jewelry to UAE under India-UAE CEPA',
        'Steel from Australia under India-Australia ECTA',
      ]}
    />
  );
}
