'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function SupplyChainPage() {
  return (
    <ToolPage
      toolId="supply-chain"
      title="Supply Chain Optimizer"
      description="Port performance comparison, shipping line rates, route optimization, cost savings finder & shipment pipeline manager"
      icon={<Image src="/icons/3d/supply-chain.png" alt="Supply Chain" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'analysis_type',
          label: 'Analysis Type',
          type: 'select',
          required: true,
          options: [
            { value: 'port_compare', label: 'Port Performance Comparison' },
            { value: 'shipping_lines', label: 'Shipping Line Rate Comparison' },
            { value: 'cost_optimize', label: 'Cost Optimization Recommendations' },
            { value: 'route_analysis', label: 'Route Analysis & Transit Time' },
            { value: 'pipeline', label: 'Shipment Pipeline Summary' },
          ],
        },
        {
          name: 'shipment_details',
          label: 'Shipment / Route Details',
          type: 'textarea',
          placeholder: 'Describe your shipment or route:\n\nOrigin: Kochi factory → Mundra Port\nDestination: Jebel Ali, UAE\nProduct: Spices (HS 0902)\nContainer: 40ft\nShipping Line: Currently using Maersk\nFrequency: 4 shipments/month\nCurrent cost: $1,800 per container',
          required: true,
        },
        {
          name: 'origin_port',
          label: 'Origin Port',
          type: 'text',
          placeholder: 'e.g., INMUN (Mundra), INJNP (JNPT), INCHE (Chennai), INCOK (Kochi)',
        },
        {
          name: 'destination_port',
          label: 'Destination Port',
          type: 'text',
          placeholder: 'e.g., AEJEA (Jebel Ali), USLAX (Los Angeles), SGSIN (Singapore)',
        },
        {
          name: 'container_type',
          label: 'Container Type',
          type: 'select',
          options: [
            { value: '20ft', label: '20ft Standard' },
            { value: '40ft', label: '40ft Standard' },
            { value: '40hc', label: '40ft High Cube' },
            { value: 'lcl', label: 'LCL (Less than Container)' },
          ],
        },
      ]}
      examples={[
        'Compare ports: JNPT vs Mundra vs Chennai for spice exports to UAE',
        'Shipping line rates: Mundra to Jebel Ali, 40ft container — compare Maersk, MSC, CMA CGM, Hapag-Lloyd',
        'Cost optimization: 4 monthly shipments from Kochi to UAE via Mundra, currently $1,800/container with Maersk',
        'Route analysis: Cotton textiles from Ahmedabad factory to Rotterdam, Netherlands',
      ]}
    />
  );
}
