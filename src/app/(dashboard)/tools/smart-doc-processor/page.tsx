'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function SmartDocProcessorPage() {
  return (
    <ToolPage
      toolId="smart-doc-processor"
      title="Smart Document Processor"
      description="AI-powered document extraction & cross-validation engine — upload invoices, B/Ls, packing lists and catch errors before customs"
      icon={<Image src="/icons/3d/smart-doc.png" alt="Smart Doc" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'processing_mode',
          label: 'Processing Mode',
          type: 'select',
          required: true,
          options: [
            { value: 'extract_validate', label: 'Extract Fields & Validate' },
            { value: 'cross_check', label: 'Cross-Document Validation' },
            { value: 'compliance_check', label: 'Regulatory Compliance Check' },
            { value: 'readiness_score', label: 'Shipment Readiness Score' },
          ],
        },
        {
          name: 'document_content',
          label: 'Paste Document Content (Invoice, B/L, Packing List, etc.)',
          type: 'textarea',
          placeholder: 'Paste the full text of your trade document here — invoice details, B/L data, packing list contents, shipping bill info.\n\nFor cross-validation, paste multiple documents separated by "---DOCUMENT---" markers.\n\nExample:\nInvoice No: INV-2025-001\nExporter: Kumar Exports, IEC 0300012345\nHS Code: 09024010\nProduct: Darjeeling Tea, 500 KG\nFOB Value: USD 12,500\n---DOCUMENT---\nB/L No: MAEU123456\nShipper: Kumar Exports...',
          required: true,
        },
        {
          name: 'shipment_type',
          label: 'Shipment Type',
          type: 'select',
          options: [
            { value: 'export', label: 'Export from India' },
            { value: 'import', label: 'Import to India' },
          ],
        },
        {
          name: 'destination_country',
          label: 'Destination / Origin Country',
          type: 'text',
          placeholder: 'e.g., UAE, USA, UK, Germany',
        },
      ]}
      examples={[
        'Invoice No: INV-2025-001, Exporter: Kumar Exports IEC 0300012345, HS: 09024010, Darjeeling Tea 500 KG, FOB USD 12,500 to Dubai',
        'B/L MAEU123456, Shipper: Kumar Exports, Consignee: Al Rashid Trading, 25 pallets, 12,000 KG, Port: INMUN to AEJEA',
        'Cross-validate: Invoice says 500 KG but packing list shows 480 KG. HS 09024010 on invoice vs 09024020 on shipping bill.',
      ]}
    />
  );
}
