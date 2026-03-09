'use client';

import ToolPage from '@/components/tools/ToolPage';
import { Ship } from 'lucide-react';

export default function FreightPredictorPage() {
  return (
    <ToolPage
      toolId="freight-predictor"
      title="Freight Rate Predictor"
      description="Predict current and future freight rates for shipping routes worldwide. Get estimates for different container types and optimize your logistics costs."
      icon={<Ship size={22} className="text-white" />}
      fields={[
        {
          name: 'originPort',
          label: 'Origin Port',
          type: 'text',
          placeholder: 'Origin port',
          required: true,
        },
        {
          name: 'destinationPort',
          label: 'Destination Port',
          type: 'text',
          placeholder: 'Destination port',
          required: true,
        },
        {
          name: 'containerType',
          label: 'Container Type',
          type: 'select',
          options: [
            { value: '20ft', label: '20ft Standard' },
            { value: '40ft', label: '40ft Standard' },
            { value: '40hc', label: '40ft High Cube' },
            { value: 'reefer', label: 'Reefer Container' },
          ],
        },
      ]}
      examples={[
        'Mumbai to Rotterdam 40ft',
        'Chennai to Los Angeles 20ft',
        'Mundra to Jebel Ali',
      ]}
    />
  );
}
