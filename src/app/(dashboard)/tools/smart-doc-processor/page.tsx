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
          name: 'document_type',
          label: 'Document Type',
          type: 'select',
          required: true,
          options: [
            { value: 'commercial-invoice', label: 'Commercial Invoice' },
            { value: 'bill-of-lading', label: 'Bill of Lading' },
            { value: 'packing-list', label: 'Packing List' },
            { value: 'shipping-bill', label: 'Shipping Bill' },
            { value: 'bill-of-entry', label: 'Bill of Entry' },
            { value: 'certificate-of-origin', label: 'Certificate of Origin' },
            { value: 'multiple', label: 'Multiple Documents (Cross-check)' },
          ],
        },
        {
          name: 'invoice_number',
          label: 'Invoice / Document Number',
          type: 'text',
          placeholder: 'e.g., INV-2025-001, MAEU123456',
          required: true,
        },
        {
          name: 'exporter_name',
          label: 'Exporter / Shipper',
          type: 'text',
          placeholder: 'Company name and IEC code',
          required: true,
        },
        {
          name: 'consignee',
          label: 'Consignee / Buyer',
          type: 'text',
          placeholder: 'Buyer company name',
        },
        {
          name: 'product_hs',
          label: 'Product & HS Code',
          type: 'text',
          placeholder: 'e.g., Darjeeling Tea, HS 09024010',
          required: true,
        },
        {
          name: 'quantity_weight',
          label: 'Quantity / Weight',
          type: 'text',
          placeholder: 'e.g., 500 KG, 25 pallets, 100 cartons',
        },
        {
          name: 'declared_value',
          label: 'Declared Value',
          type: 'text',
          placeholder: 'e.g., FOB USD 12,500',
        },
        {
          name: 'ports',
          label: 'Port of Loading → Discharge',
          type: 'text',
          placeholder: 'e.g., INMUN → AEJEA, JNPT → USLAX',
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
