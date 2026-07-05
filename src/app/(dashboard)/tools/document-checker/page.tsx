'use client';

import ToolTabs from '@/components/tools/ToolTabs';
import { DocumentCheckerPage } from './DocumentCheckerTool';
import { PackagingCompliancePage } from '../packaging-compliance/PackagingComplianceTool';

// Document Checker with the former Packaging Compliance tool folded in as a
// "Destination Rules" tab — both answer "will this ship pass at the border?".
export default function DocumentCheckerWorkspace() {
  return (
    <ToolTabs
      tabs={[
        { id: 'documents', label: 'Document Checker', node: <DocumentCheckerPage /> },
        { id: 'destination-rules', label: 'Destination Rules', node: <PackagingCompliancePage /> },
      ]}
    />
  );
}
