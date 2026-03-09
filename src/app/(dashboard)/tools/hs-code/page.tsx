'use client';

import ToolPage from '@/components/tools/ToolPage';
import { Search } from 'lucide-react';

export default function HSCodeClassifierPage() {
  return (
    <ToolPage
      toolId="hs-code"
      title="HS Code Classifier"
      description="Classify your products with accurate HS codes for Indian customs. Describe your product and get the correct tariff classification."
      icon={<Search size={22} className="text-white" />}
      fields={[
        {
          name: 'product',
          label: 'Product Description',
          type: 'textarea',
          placeholder: 'Describe your product in detail...',
          required: true,
        },
        {
          name: 'composition',
          label: 'Material Composition',
          type: 'text',
          placeholder: 'Material composition if applicable',
          required: false,
        },
      ]}
      examples={[
        'Cotton shirts 60% cotton 40% polyester',
        'Embroidered silk saree',
        'Basmati rice 1121 variety',
        'Stainless steel kitchen utensils',
      ]}
    />
  );
}
