'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function TradeIntelligencePage() {
  return (
    <ToolPage
      toolId="trade-intelligence"
      title="Trade Intelligence Dashboard"
      description="Access comprehensive trade data analytics including market trends, competitor analysis, demand forecasts, and growth opportunities for your products."
      icon={<Image src="/icons/3d/trade-intel.png" alt="Trade Intelligence" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'product',
          label: 'Product',
          type: 'text',
          placeholder: 'Product or HS code',
          required: true,
        },
        {
          name: 'targetMarket',
          label: 'Target Market',
          type: 'text',
          placeholder: 'Target market/country',
        },
        {
          name: 'analysisType',
          label: 'Analysis Type',
          type: 'select',
          options: [
            { value: 'trends', label: 'Market Trends' },
            { value: 'competitors', label: 'Competitor Analysis' },
            { value: 'demand', label: 'Demand Forecast' },
            { value: 'opportunities', label: 'Growth Opportunities' },
          ],
        },
      ]}
      examples={[
        'Indian textile exports to USA trends',
        'Spices market demand in Middle East',
        'Auto parts export opportunities',
      ]}
    />
  );
}
