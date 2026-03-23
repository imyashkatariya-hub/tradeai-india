'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function IcegateDgftPage() {
  return (
    <ToolPage
      toolId="icegate-dgft"
      title="ICEGATE & DGFT Hub"
      description="Shipping bill tracking, IEC dashboard, duty drawback claims, DGFT licenses & latest government notifications — all in one place"
      icon={<Image src="/icons/3d/iec-card.png" alt="ICEGATE" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'query_type',
          label: 'What do you need?',
          type: 'select',
          required: true,
          options: [
            { value: 'shipping_bill_status', label: 'Shipping Bill Status Tracker' },
            { value: 'iec_dashboard', label: 'IEC Health Dashboard' },
            { value: 'drawback_tracker', label: 'Duty Drawback Claim Tracker' },
            { value: 'license_tracker', label: 'DGFT License & Authorization Tracker' },
            { value: 'notification_feed', label: 'Latest Government Notifications (CBIC/DGFT/RBI)' },
          ],
        },
        {
          name: 'reference_number',
          label: 'Reference Number (Shipping Bill / IEC / License No.)',
          type: 'text',
          placeholder: 'e.g., SB 9876543 or IEC 0300012345 or AA 0310012345',
          required: true,
        },
        {
          name: 'port_code',
          label: 'Port Code (if applicable)',
          type: 'text',
          placeholder: 'e.g., INMUN (Mundra), INJNP (JNPT), INCHE (Chennai)',
        },
        {
          name: 'product_hs_codes',
          label: 'Your Product HS Codes (comma-separated, for notifications filter)',
          type: 'text',
          placeholder: 'e.g., 0902, 6205, 8517',
        },
      ]}
      examples={[
        'Shipping bill status for SB 9876543 at JNPT port',
        'IEC health dashboard for IEC 0300012345',
        'Drawback claim status for shipping bills SB 9876543, SB 9876544, SB 9876545',
        'Latest CBIC notifications affecting HS codes 0902, 0904, 0910 (spices)',
      ]}
    />
  );
}
