'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';

export default function DocumentGeneratorPage() {
  return (
    <ToolPage
      toolId="document-generator"
      title="Trade Document Generator"
      description="Generate professional export/import documents — Commercial Invoice, Packing List, Shipping Bill, Bill of Entry. AI validates and formats per CBIC rules."
      icon={<Image src="/icons/3d/doc-generator.png" alt="Document Generator" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'docType',
          label: 'Document Type',
          type: 'select',
          placeholder: 'Select document to generate',
          required: true,
          options: [
            { value: 'commercial-invoice', label: 'Commercial Invoice' },
            { value: 'packing-list', label: 'Packing List' },
            { value: 'shipping-bill', label: 'Shipping Bill (Export)' },
            { value: 'bill-of-entry', label: 'Bill of Entry (Import)' },
            { value: 'certificate-of-origin', label: 'Certificate of Origin' },
            { value: 'bill-of-lading', label: 'Bill of Lading Instructions' },
            { value: 'letter-of-credit', label: 'LC Application Draft' },
            { value: 'proforma-invoice', label: 'Proforma Invoice' },
          ],
        },
        {
          name: 'exporterName',
          label: 'Exporter / Seller Company',
          type: 'text',
          placeholder: 'Company name',
          required: true,
        },
        {
          name: 'exporterIEC',
          label: 'IEC Code',
          type: 'text',
          placeholder: 'e.g., 0300012345',
        },
        {
          name: 'exporterGSTIN',
          label: 'GSTIN',
          type: 'text',
          placeholder: 'e.g., 27AABCU9603R1ZM',
        },
        {
          name: 'exporterAddress',
          label: 'Exporter Address',
          type: 'text',
          placeholder: 'Full address including city, state, PIN code',
          required: true,
        },
        {
          name: 'buyerName',
          label: 'Buyer / Importer Company',
          type: 'text',
          placeholder: 'Company name',
          required: true,
        },
        {
          name: 'buyerCountry',
          label: 'Buyer Country',
          type: 'text',
          placeholder: 'e.g., UAE, USA, Germany, Japan',
          required: true,
        },
        {
          name: 'buyerAddress',
          label: 'Buyer Address',
          type: 'text',
          placeholder: 'Full address of the buyer',
        },
        {
          name: 'productName',
          label: 'Product Name',
          type: 'text',
          placeholder: 'e.g., Basmati Rice, Cotton Shirts, Engineering Goods',
          required: true,
        },
        {
          name: 'hsCode',
          label: 'HS Code',
          type: 'text',
          placeholder: 'e.g., 1006.30, 6105.10',
        },
        {
          name: 'quantity',
          label: 'Quantity & Weight',
          type: 'text',
          placeholder: 'e.g., 500 kg, 100 cartons, 2000 pieces',
          required: true,
        },
        {
          name: 'unitPrice',
          label: 'Unit Price',
          type: 'text',
          placeholder: 'e.g., USD 25 per kg, USD 12 per piece',
        },
        {
          name: 'totalValue',
          label: 'Total Value',
          type: 'text',
          placeholder: 'e.g., USD 12,500',
          required: true,
        },
        {
          name: 'incoterms',
          label: 'Incoterms',
          type: 'select',
          options: [
            { value: 'FOB', label: 'FOB (Free on Board)' },
            { value: 'CIF', label: 'CIF (Cost, Insurance & Freight)' },
            { value: 'CFR', label: 'CFR (Cost & Freight)' },
            { value: 'EXW', label: 'EXW (Ex Works)' },
            { value: 'DDP', label: 'DDP (Delivered Duty Paid)' },
            { value: 'DAP', label: 'DAP (Delivered at Place)' },
          ],
        },
        {
          name: 'portLoading',
          label: 'Port of Loading',
          type: 'text',
          placeholder: 'e.g., JNPT Mumbai, Mundra, Chennai',
        },
        {
          name: 'portDischarge',
          label: 'Port of Discharge',
          type: 'text',
          placeholder: 'e.g., Jebel Ali, Los Angeles, Hamburg',
        },
      ]}
      examples={[
        'Commercial Invoice for 500 kg Basmati Rice to Dubai, FOB Mumbai',
        'Packing List for 100 cartons cotton shirts to USA',
        'Shipping Bill for engineering goods export to Germany',
        'Proforma Invoice for spices export to Saudi Arabia',
      ]}
    />
  );
}
