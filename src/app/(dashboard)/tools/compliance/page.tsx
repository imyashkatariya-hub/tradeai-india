'use client';

import ToolTabs from '@/components/tools/ToolTabs';
import { CustomsAssistantPage } from '../customs-assistant/CustomsAssistantTool';
import { ComplianceDashboardPage } from '../compliance-dashboard/ComplianceDashboardTool';
import { SmartDocProcessorPage } from '../smart-doc-processor/SmartDocProcessorTool';
import { IcegateDgftPage } from '../icegate-dgft/IcegateDgftTool';

// Consolidated Compliance workspace — merges Customs Declaration, Compliance
// Dashboard, Smart Doc Processor and the ICEGATE/DGFT hub into one surface.
export default function CompliancePage() {
  return (
    <ToolTabs
      tabs={[
        { id: 'customs', label: 'Customs Declaration', node: <CustomsAssistantPage /> },
        { id: 'dashboard', label: 'Compliance Health', node: <ComplianceDashboardPage /> },
        { id: 'documents', label: 'Document Processor', node: <SmartDocProcessorPage /> },
        { id: 'icegate', label: 'ICEGATE & DGFT', node: <IcegateDgftPage /> },
      ]}
    />
  );
}
