'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function SanctionsCheckerPage() {
  return (
    <ToolPage
      toolId="sanctions-checker"
      title="Sanctions Checker"
      description="Screen companies and individuals against global sanctions lists, restricted party databases, and denied persons lists to ensure trade compliance."
      icon={<Image src="/icons/3d/compliance-shield.png" alt="Sanctions Checker" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'entityName',
          label: 'Entity Name',
          type: 'text',
          placeholder: 'Company or individual name',
          required: true,
        },
        {
          name: 'country',
          label: 'Country',
          type: 'text',
          placeholder: 'Country (optional)',
        },
      ]}
      examples={[
        'Rashid Trading LLC Dubai',
        'Kim Industries North Korea',
        'Mehta Exports Pvt Ltd India',
      ]}
    />
  );
}
