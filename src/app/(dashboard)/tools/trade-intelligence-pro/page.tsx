'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function TradeIntelligenceProPage() {
  return (
    <ToolPage
      toolId="trade-intelligence-pro"
      title="Trade Intelligence Pro"
      description="Real-time trade flow analysis, competitor tracking, market opportunity finder & price benchmarking for expert traders"
      icon={<Image src="/icons/3d/trade-intel-pro.png" alt="Trade Intel Pro" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'analysis_type',
          label: 'Analysis Type',
          type: 'select',
          required: true,
          options: [
            { value: 'trade_flows', label: 'Product Trade Flow Analysis' },
            { value: 'competitor', label: 'Competitor Shipment Tracking' },
            { value: 'opportunity', label: 'Market Opportunity Finder' },
            { value: 'price_benchmark', label: 'Price Benchmarking' },
          ],
        },
        {
          name: 'hs_code_or_product',
          label: 'HS Code or Product Name',
          type: 'text',
          placeholder: 'e.g., 0902 or Darjeeling Tea or Tata Motors IEC 0300012345',
          required: true,
        },
        {
          name: 'target_market',
          label: 'Target Market / Country',
          type: 'text',
          placeholder: 'e.g., UAE, Middle East, USA, EU — or leave blank for global',
        },
        {
          name: 'time_period',
          label: 'Time Period',
          type: 'select',
          options: [
            { value: '12m', label: 'Last 12 Months' },
            { value: '6m', label: 'Last 6 Months' },
            { value: '3m', label: 'Last 3 Months' },
            { value: '3y', label: '3 Year Trend' },
          ],
        },
        {
          name: 'user_price',
          label: 'Your Price (USD/unit) — for benchmarking',
          type: 'number',
          placeholder: 'e.g., 4.50',
          isCurrencyField: true,
        },
      ]}
      examples={[
        'Trade flows for Basmati Rice (HS 1006.30) to Middle East',
        'Competitor analysis: Kumar Exports Pvt Ltd',
        'Market opportunities for Indian spices in EU',
        'Price benchmark for HS 09024010 India to UAE at $4.50/kg',
      ]}
    />
  );
}
