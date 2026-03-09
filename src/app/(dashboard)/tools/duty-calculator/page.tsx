'use client';

import ToolPage from '@/components/tools/ToolPage';
import { Calculator } from 'lucide-react';

export default function DutyCalculatorPage() {
  return (
    <ToolPage
      toolId="duty-calculator"
      title="Customs Duty Calculator"
      description="Calculate customs duties, GST, and other levies for importing goods into India. Get a complete breakdown of all applicable charges."
      icon={<Calculator size={22} className="text-white" />}
      fields={[
        {
          name: 'product',
          label: 'Product',
          type: 'text',
          placeholder: 'Product name or HS code',
          required: true,
        },
        {
          name: 'country',
          label: 'Country of Origin',
          type: 'text',
          placeholder: 'Country of origin',
          required: true,
        },
        {
          name: 'value',
          label: 'CIF Value',
          type: 'text',
          placeholder: 'CIF value (INR)',
          required: true,
          isCurrencyField: true,
        },
      ]}
      examples={[
        'Laptop from China CIF \u20B950,000',
        'Solar panels from Vietnam',
        'Crude palm oil from Malaysia',
      ]}
    />
  );
}
