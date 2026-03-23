'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function LandedCostCalculatorPage() {
  return (
    <ToolPage
      toolId="landed-cost"
      title="Landed Cost Calculator"
      description="Calculate the total landed cost of importing goods into India, including duties, taxes, freight, insurance, and other charges."
      icon={<Image src="/icons/3d/exchange-rate.png" alt="Landed Cost" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'product',
          label: 'Product Description',
          type: 'text',
          placeholder: 'Product description',
          required: true,
        },
        {
          name: 'country',
          label: 'Origin Country',
          type: 'text',
          placeholder: 'Origin country',
          required: true,
        },
        {
          name: 'quantity',
          label: 'Quantity',
          type: 'text',
          placeholder: 'Quantity',
          required: true,
        },
        {
          name: 'unitPrice',
          label: 'Unit Price',
          type: 'text',
          placeholder: 'Unit price (USD)',
          required: true,
          isCurrencyField: true,
        },
        {
          name: 'port',
          label: 'Destination Port',
          type: 'text',
          placeholder: 'Destination port in India',
          required: true,
        },
      ]}
      examples={[
        '100 laptops from China at $500 each to Mumbai port',
        '500 MT crude palm oil from Malaysia',
      ]}
    />
  );
}
