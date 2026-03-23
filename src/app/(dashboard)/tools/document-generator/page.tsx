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
          name: 'exporterDetails',
          label: 'Exporter / Seller Details',
          type: 'textarea',
          placeholder: 'Company name, address, IEC code, GSTIN, PAN, bank details, authorized signatory...',
          required: true,
        },
        {
          name: 'buyerDetails',
          label: 'Buyer / Importer Details',
          type: 'textarea',
          placeholder: 'Company name, address, country, contact person...',
          required: true,
        },
        {
          name: 'productDetails',
          label: 'Product & Shipment Details',
          type: 'textarea',
          placeholder: 'Product name, HS code, quantity, unit price, currency, total value, weight (gross/net), number of packages, Incoterms (FOB/CIF/etc.)...',
          required: true,
        },
        {
          name: 'shippingDetails',
          label: 'Shipping Details',
          type: 'text',
          placeholder: 'Port of loading, port of discharge, vessel/flight, date of shipment...',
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
