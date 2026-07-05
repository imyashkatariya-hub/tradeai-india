'use client';

import ToolTabs from '@/components/tools/ToolTabs';
import { LandedCostCalculatorPage } from './LandedCostTool';
import { SupplyChainPage } from '../supply-chain/SupplyChainTool';

// Landed Cost with the former Supply Chain Optimizer folded in — routing/port
// choices are part of costing a shipment, not a standalone paid tool.
export default function LandedCostWorkspace() {
  return (
    <ToolTabs
      tabs={[
        { id: 'cost', label: 'Landed / Export Cost', node: <LandedCostCalculatorPage /> },
        { id: 'supply-chain', label: 'Supply Chain', node: <SupplyChainPage /> },
      ]}
    />
  );
}
