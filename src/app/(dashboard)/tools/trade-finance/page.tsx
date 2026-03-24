'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function TradeFinancePage() {
  return (
    <ToolPage
      toolId="trade-finance"
      title="Trade Finance Assistant"
      description="Get expert guidance on trade finance options including Letters of Credit, documentary collections, and payment terms. Optimize your deal structure for safety and cost efficiency."
      icon={<Image src="/icons/3d/trade-finance.png" alt="Trade Finance" width={56} height={56} className="object-contain" />}
      fields={[
        {
          name: 'dealType',
          label: 'Deal Type',
          type: 'select',
          options: [
            { value: 'export', label: 'Export Deal' },
            { value: 'import', label: 'Import Deal' },
          ],
        },
        {
          name: 'product',
          label: 'Product',
          type: 'text',
          placeholder: 'Product description',
        },
        {
          name: 'value',
          label: 'Deal Value',
          type: 'text',
          placeholder: 'Deal value (USD)',
          isCurrencyField: true,
        },
        {
          name: 'buyerCountry',
          label: 'Buyer/Seller Country',
          type: 'text',
          placeholder: 'Buyer/Seller country',
        },
        {
          name: 'paymentTerms',
          label: 'Payment Terms',
          type: 'text',
          placeholder: 'Proposed payment terms (e.g. LC at sight, 90 days DA)',
        },
      ]}
      examples={[
        'Export $50,000 textiles to UAE buyer via LC',
        'Import machinery from Germany $200,000 DA terms',
      ]}
    />
  );
}
