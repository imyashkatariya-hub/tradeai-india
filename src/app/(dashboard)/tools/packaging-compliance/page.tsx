'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function PackagingCompliancePage() {
  return (
    <ToolPage
      toolId="packaging-compliance"
      title="Packaging Compliance"
      description="Check packaging requirements and regulations for exporting products to different countries. Ensure your packaging meets all destination market standards."
      icon={<Image src="/icons/3d/market-products.png" alt="Packaging" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'product',
          label: 'Product',
          type: 'text',
          placeholder: 'Product description',
          required: true,
        },
        {
          name: 'destinationCountry',
          label: 'Destination Country',
          type: 'text',
          placeholder: 'Destination country',
          required: true,
        },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: [
            { value: 'food', label: 'Food & Beverages' },
            { value: 'pharma', label: 'Pharmaceuticals' },
            { value: 'textile', label: 'Textiles & Garments' },
            { value: 'electronics', label: 'Electronics' },
            { value: 'cosmetics', label: 'Cosmetics' },
            { value: 'chemicals', label: 'Chemicals' },
            { value: 'general', label: 'General Merchandise' },
          ],
        },
      ]}
      examples={[
        'Turmeric powder to USA',
        'Cotton garments to EU',
        'Ayurvedic products to Australia',
      ]}
    />
  );
}
