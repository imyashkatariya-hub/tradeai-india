'use client';

import ToolTabs from '@/components/tools/ToolTabs';
import { LandedCostCalculatorPage } from './LandedCostTool';
import { SupplyChainPage } from '../supply-chain/SupplyChainTool';
import { ProformaInvoiceTool } from './ProformaInvoiceTool';

// Landed Cost with the former Supply Chain Optimizer folded in — routing/port
// choices are part of costing a shipment, not a standalone paid tool. Plus a
// one-click Quotation / Proforma Invoice generator off the same numbers.
export default function LandedCostWorkspace() {
  return (
    <ToolTabs
      tabs={[
        { id: 'cost', label: 'Landed / Export Cost', node: <LandedCostCalculatorPage /> },
        { id: 'quotation', label: 'Quotation / PI', node: <ProformaInvoiceTool /> },
        { id: 'supply-chain', label: 'Supply Chain', node: <SupplyChainPage /> },
      ]}
    />
  );
}
