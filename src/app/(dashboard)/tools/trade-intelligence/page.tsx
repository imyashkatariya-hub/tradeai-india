'use client';

import ToolTabs from '@/components/tools/ToolTabs';
import { TradeIntelligencePage } from './TradeIntelligenceTool';
import { TradeIntelligenceProPage } from '../trade-intelligence-pro/TradeIntelProTool';
import { ShipmentSearchPage } from '../shipment-search/ShipmentSearchTool';

// One Trade Intelligence surface — merges the standard dashboard, Intel Pro
// (competitor/price analysis) and Shipment Search (raw customs records).
export default function TradeIntelligenceWorkspace() {
  return (
    <ToolTabs
      tabs={[
        { id: 'overview', label: 'Trade Intelligence', node: <TradeIntelligencePage /> },
        { id: 'pro', label: 'Intel Pro', node: <TradeIntelligenceProPage /> },
        { id: 'shipments', label: 'Shipment Search', node: <ShipmentSearchPage /> },
      ]}
    />
  );
}
