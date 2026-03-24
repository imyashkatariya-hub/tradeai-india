'use client';

import ToolPage from '@/components/tools/ToolPage';
import BuyerFinderActions from '@/components/BuyerFinderActions';
import Image from 'next/image';

export default function BuyerSupplierFinderPage() {
  return (
    <ToolPage
      toolId="buyer-finder"
      title="Buyer/Supplier Finder"
      description="Find potential buyers and suppliers for your products across global markets. Get matched with verified trade partners based on your requirements."
      icon={<Image src="/icons/3d/buyer-finder.png" alt="Buyer Finder" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'product',
          label: 'Product Description',
          type: 'text',
          placeholder: 'Product description',
          required: true,
        },
        {
          name: 'targetMarket',
          label: 'Target Market',
          type: 'text',
          placeholder: 'Target country/market',
          required: true,
        },
        {
          name: 'quantity',
          label: 'Estimated Quantity',
          type: 'text',
          placeholder: 'Estimated quantity',
          required: false,
        },
        {
          name: 'hsCode',
          label: 'HS Code',
          type: 'text',
          placeholder: 'HS Code (optional)',
          required: false,
        },
      ]}
      examples={[
        'Cotton garments buyers in USA',
        'Basmati rice importers in UAE',
        'Handicraft buyers in Europe',
      ]}
      resultFooter={({ result, formData }) => (
        <BuyerFinderActions result={result} formData={formData} />
      )}
    />
  );
}
