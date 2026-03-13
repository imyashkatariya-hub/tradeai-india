// Mock data for dashboard — structured for easy API replacement later

export interface UserProfile {
  name: string;
  email: string;
  company: string;
  plan: 'Free' | 'Starter' | 'Pro' | 'Enterprise';
  queriesUsed: number;
  queriesLimit: number;
  joinedDate: string;
  avatar?: string;
}

export interface StatCard {
  label: string;
  value: string | number;
  subLabel: string;
  icon: string;
  color: string;
  bgColor: string;
  href: string;
}

export interface ActivityDataPoint {
  date: string;
  imports: number;
  exports: number;
}

export interface ToolUsage {
  name: string;
  value: number;
  color: string;
}

export interface RecentQuery {
  id: string;
  tool: string;
  toolIcon: string;
  query: string;
  result: string;
  confidence: number;
  confidenceLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  date: string;
  relativeTime: string;
}

export interface TradeAlert {
  id: string;
  type: 'warning' | 'info' | 'tip';
  icon: string;
  title: string;
  description: string;
  date: string;
}

export const mockUser: UserProfile = {
  name: 'Rajesh Kumar',
  email: 'rajesh@exportsindia.com',
  company: 'Kumar Exports Pvt Ltd',
  plan: 'Starter',
  queriesUsed: 47,
  queriesLimit: 100,
  joinedDate: '2025-10-15',
};

export const mockStats: StatCard[] = [
  {
    label: 'Queries Used',
    value: '47/100',
    subLabel: 'This month',
    icon: 'Search',
    color: '#2E75B6',
    bgColor: 'rgba(46, 117, 182, 0.12)',
    href: '/dashboard',
  },
  {
    label: 'HS Codes Found',
    value: 23,
    subLabel: '+5 this week',
    icon: 'Tag',
    color: '#16A34A',
    bgColor: 'rgba(22, 163, 74, 0.12)',
    href: '/tools/hs-code',
  },
  {
    label: 'Documents Checked',
    value: 12,
    subLabel: '98% pass rate',
    icon: 'FileCheck',
    color: '#FF6B35',
    bgColor: 'rgba(255, 107, 53, 0.12)',
    href: '/tools/document-checker',
  },
  {
    label: 'Duties Calculated',
    value: '₹34.2L',
    subLabel: 'Total duty value analyzed',
    icon: 'IndianRupee',
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.12)',
    href: '/tools/duty-calculator',
  },
];

// 30 days of activity data
export const mockActivityData: ActivityDataPoint[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (29 - i));
  return {
    date: date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    imports: Math.floor(Math.random() * 8) + 1,
    exports: Math.floor(Math.random() * 6) + 1,
  };
});

export const mockToolUsage: ToolUsage[] = [
  { name: 'HS Classifier', value: 35, color: '#2E75B6' },
  { name: 'Duty Calculator', value: 25, color: '#FF6B35' },
  { name: 'Document Checker', value: 15, color: '#16A34A' },
  { name: 'Landed Cost', value: 10, color: '#F5A623' },
  { name: 'Others', value: 15, color: '#8B5CF6' },
];

export const mockRecentQueries: RecentQuery[] = [
  {
    id: '1',
    tool: 'HS Classifier',
    toolIcon: 'Search',
    query: 'Cotton shirts men\'s knitted',
    result: '6105.10.00',
    confidence: 96,
    confidenceLevel: 'HIGH',
    date: '2026-03-12T10:30:00',
    relativeTime: '2 hrs ago',
  },
  {
    id: '2',
    tool: 'Duty Calculator',
    toolIcon: 'Calculator',
    query: 'HS 8517.12 from China',
    result: 'BCD 20% + IGST 18%',
    confidence: 99,
    confidenceLevel: 'HIGH',
    date: '2026-03-12T07:15:00',
    relativeTime: '5 hrs ago',
  },
  {
    id: '3',
    tool: 'Doc Checker',
    toolIcon: 'FileCheck',
    query: 'Commercial Invoice #INV-2025-034',
    result: '2 issues found',
    confidence: 0,
    confidenceLevel: 'HIGH',
    date: '2026-03-11T14:00:00',
    relativeTime: 'Yesterday',
  },
  {
    id: '4',
    tool: 'Buyer Finder',
    toolIcon: 'Users',
    query: 'Basmati rice importers UAE',
    result: '12 matches',
    confidence: 87,
    confidenceLevel: 'MEDIUM',
    date: '2026-03-10T09:00:00',
    relativeTime: '2 days ago',
  },
  {
    id: '5',
    tool: 'Freight Predictor',
    toolIcon: 'Ship',
    query: 'Mumbai → Rotterdam, 20ft FCL',
    result: '₹1,45,000 est.',
    confidence: 78,
    confidenceLevel: 'MEDIUM',
    date: '2026-03-09T16:30:00',
    relativeTime: '3 days ago',
  },
];

export const mockTradeAlerts: TradeAlert[] = [
  {
    id: '1',
    type: 'warning',
    icon: '⚠️',
    title: 'CBIC Notification: BCD rate change on HS 7208 (Steel)',
    description: 'Effective 01 Apr 2026. Basic Customs Duty reduced from 15% to 10% for flat-rolled steel products.',
    date: '2026-03-10',
  },
  {
    id: '2',
    type: 'info',
    icon: '📢',
    title: 'DGFT Update: New RoDTEP rates published',
    description: 'Updated RoDTEP schedule for textile HS codes (Chapters 50-63). Check your export incentive rates.',
    date: '2026-03-08',
  },
  {
    id: '3',
    type: 'tip',
    icon: '💡',
    title: 'New Feature: Bulk HS Code Classification',
    description: 'You can now classify products in bulk by uploading a CSV file. Try it in the HS Code Classifier tool.',
    date: '2026-03-05',
  },
];
