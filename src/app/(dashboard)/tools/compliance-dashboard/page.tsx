'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function ComplianceDashboardPage() {
  return (
    <ToolPage
      toolId="compliance-dashboard"
      title="Compliance Dashboard"
      description="AI-powered compliance health score, deadline calendar, regulatory impact analyzer & audit trail for expert traders"
      icon={<Image src="/icons/3d/compliance-monitor.png" alt="Compliance" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'check_type',
          label: 'Compliance Check Type',
          type: 'select',
          required: true,
          options: [
            { value: 'health_score', label: 'Full Compliance Health Score' },
            { value: 'deadline_calendar', label: 'Upcoming Deadlines & Renewals' },
            { value: 'regulatory_impact', label: 'Regulatory Change Impact Analysis' },
            { value: 'audit_report', label: 'Generate Compliance Audit Report' },
          ],
        },
        {
          name: 'company_details',
          label: 'Company Details (IEC, GSTIN, licenses)',
          type: 'textarea',
          placeholder: 'Provide your trade details for compliance check:\n\nIEC: 0300012345\nGSTIN: 27AABCT1234A1ZV\nRCMC: Valid till Dec 2026\nActive Licenses: Advance Auth AA-0310012345 (export obligation ₹50 lakh, fulfilled ₹30 lakh)\nRecent Shipments: 15 in last 3 months\nProducts: Spices (0902, 0904), Textiles (6205)',
          required: true,
        },
        {
          name: 'time_range',
          label: 'Assessment Period',
          type: 'select',
          options: [
            { value: 'current', label: 'Current Status' },
            { value: '30days', label: 'Next 30 Days Deadlines' },
            { value: '90days', label: 'Next 90 Days Deadlines' },
            { value: '6months', label: '6 Month Review' },
          ],
        },
        {
          name: 'notification_text',
          label: 'Government Notification Text (for impact analysis)',
          type: 'textarea',
          placeholder: 'Paste a CBIC/DGFT notification here to analyze its impact on your trade...',
        },
      ]}
      examples={[
        'Full compliance health score for IEC 0300012345, GSTIN 27AABCT1234A1ZV, exports spices and textiles, 15 shipments/quarter',
        'Upcoming deadlines: Advance Auth AA-0310012345 expiry June 2026, RCMC renewal Dec 2026, 5 pending drawback claims',
        'Impact analysis: CBIC notification increasing BCD on HS 0902 from 10% to 15% effective April 2026',
      ]}
    />
  );
}
