// useDashboardData — returns all mock data for the selected period.
// Replace mock arrays with real API calls when backend is ready.

import { useState, useEffect } from 'react';

export type DashPeriod = 'This Month' | 'Last 3 Months' | 'This Year';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface KpiData {
  queries: number;       queriesChange: number;
  hsAccuracy: number;    hsAccuracyChange: number;
  dutiesAmount: number;  dutiesShipments: number;
  complianceScore: number; compliancePending: number;
}

export interface QueryActivityPoint {
  label: string;
  hs: number;
  duty: number;
}

export interface DutyBarPoint {
  label: string;
  bcd: number;
  igst: number;
  sws: number;
}

export interface DutyPiePoint {
  name: string;
  value: number;
}

export interface ToolUsagePoint {
  name: string;
  count: number;
}

export interface DashboardData {
  kpi: KpiData;
  queryActivity: QueryActivityPoint[];
  dutyBar: DutyBarPoint[];
  dutyPie: DutyPiePoint[];
  topTools: ToolUsagePoint[];
}

// ─── Data Sets ────────────────────────────────────────────────────────────────

const KPI_BY_PERIOD: Record<DashPeriod, KpiData> = {
  'This Month': {
    queries: 1284,       queriesChange: 23.1,
    hsAccuracy: 94.2,   hsAccuracyChange: 1.8,
    dutiesAmount: 28450000, dutiesShipments: 12,
    complianceScore: 87, compliancePending: 3,
  },
  'Last 3 Months': {
    queries: 3847,       queriesChange: 18.4,
    hsAccuracy: 93.5,   hsAccuracyChange: 2.3,
    dutiesAmount: 81200000, dutiesShipments: 38,
    complianceScore: 84, compliancePending: 7,
  },
  'This Year': {
    queries: 9241,       queriesChange: 34.6,
    hsAccuracy: 92.8,   hsAccuracyChange: 4.1,
    dutiesAmount: 284500000, dutiesShipments: 127,
    complianceScore: 89, compliancePending: 5,
  },
};

const QUERY_ACTIVITY_BY_PERIOD: Record<DashPeriod, QueryActivityPoint[]> = {
  'This Month': [
    { label: 'Mon', hs: 45, duty: 23 },
    { label: 'Tue', hs: 62, duty: 31 },
    { label: 'Wed', hs: 38, duty: 19 },
    { label: 'Thu', hs: 71, duty: 42 },
    { label: 'Fri', hs: 55, duty: 28 },
    { label: 'Sat', hs: 48, duty: 35 },
    { label: 'Sun', hs: 67, duty: 44 },
  ],
  'Last 3 Months': [
    { label: 'Jan', hs: 412, duty: 198 },
    { label: 'Feb', hs: 387, duty: 221 },
    { label: 'Mar', hs: 485, duty: 267 },
  ],
  'This Year': [
    { label: 'Q1', hs: 1284, duty: 686 },
    { label: 'Q2', hs: 1456, duty: 743 },
    { label: 'Q3', hs: 1823, duty: 912 },
    { label: 'Q4', hs: 2156, duty: 1087 },
  ],
};

const DUTY_BAR_BY_PERIOD: Record<DashPeriod, DutyBarPoint[]> = {
  'This Month': [
    { label: 'Week 1', bcd: 4200000,  igst: 7560000,  sws: 420000 },
    { label: 'Week 2', bcd: 3800000,  igst: 6840000,  sws: 380000 },
    { label: 'Week 3', bcd: 5100000,  igst: 9180000,  sws: 510000 },
    { label: 'Week 4', bcd: 4650000,  igst: 8370000,  sws: 465000 },
  ],
  'Last 3 Months': [
    { label: 'Jan', bcd: 18200000, igst: 32760000, sws: 1820000 },
    { label: 'Feb', bcd: 16500000, igst: 29700000, sws: 1650000 },
    { label: 'Mar', bcd: 19750000, igst: 35550000, sws: 1975000 },
  ],
  'This Year': [
    { label: 'Jan', bcd: 18200000, igst: 32760000, sws: 1820000 },
    { label: 'Feb', bcd: 16500000, igst: 29700000, sws: 1650000 },
    { label: 'Mar', bcd: 19750000, igst: 35550000, sws: 1975000 },
    { label: 'Apr', bcd: 21000000, igst: 37800000, sws: 2100000 },
    { label: 'May', bcd: 19800000, igst: 35640000, sws: 1980000 },
    { label: 'Jun', bcd: 22800000, igst: 41040000, sws: 2280000 },
  ],
};

const DUTY_PIE_BY_PERIOD: Record<DashPeriod, DutyPiePoint[]> = {
  'This Month':    [
    { name: 'Textiles',    value: 34 },
    { name: 'Electronics', value: 28 },
    { name: 'Chemicals',   value: 19 },
    { name: 'Pharma',      value: 12 },
    { name: 'Other',       value: 7  },
  ],
  'Last 3 Months': [
    { name: 'Textiles',    value: 31 },
    { name: 'Electronics', value: 30 },
    { name: 'Chemicals',   value: 21 },
    { name: 'Pharma',      value: 11 },
    { name: 'Other',       value: 7  },
  ],
  'This Year':     [
    { name: 'Textiles',    value: 29 },
    { name: 'Electronics', value: 32 },
    { name: 'Chemicals',   value: 20 },
    { name: 'Pharma',      value: 13 },
    { name: 'Other',       value: 6  },
  ],
};

const TOP_TOOLS_BY_PERIOD: Record<DashPeriod, ToolUsagePoint[]> = {
  'This Month': [
    { name: 'HS Code Classifier',   count: 487 },
    { name: 'Duty Calculator',      count: 312 },
    { name: 'Document Checker',     count: 201 },
    { name: 'TradeGuide AI',        count: 189 },
    { name: 'Buyer/Supplier Finder',count: 143 },
    { name: 'Landed Cost Calc',     count: 98  },
    { name: 'Trade Intelligence',   count: 76  },
    { name: 'Freight Predictor',    count: 65  },
    { name: 'Sanctions Checker',    count: 54  },
    { name: 'Compliance Dashboard', count: 38  },
  ],
  'Last 3 Months': [
    { name: 'HS Code Classifier',   count: 1428 },
    { name: 'Duty Calculator',      count: 923  },
    { name: 'Document Checker',     count: 612  },
    { name: 'TradeGuide AI',        count: 541  },
    { name: 'Buyer/Supplier Finder',count: 398  },
    { name: 'Landed Cost Calc',     count: 287  },
    { name: 'Trade Intelligence',   count: 213  },
    { name: 'Freight Predictor',    count: 178  },
    { name: 'Sanctions Checker',    count: 145  },
    { name: 'Compliance Dashboard', count: 122  },
  ],
  'This Year': [
    { name: 'HS Code Classifier',   count: 3841 },
    { name: 'Duty Calculator',      count: 2456 },
    { name: 'Document Checker',     count: 1632 },
    { name: 'TradeGuide AI',        count: 1423 },
    { name: 'Buyer/Supplier Finder',count: 1087 },
    { name: 'Landed Cost Calc',     count: 743  },
    { name: 'Trade Intelligence',   count: 589  },
    { name: 'Freight Predictor',    count: 478  },
    { name: 'Sanctions Checker',    count: 367  },
    { name: 'Compliance Dashboard', count: 312  },
  ],
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

function buildData(p: DashPeriod): DashboardData {
  return {
    kpi:           KPI_BY_PERIOD[p],
    queryActivity: QUERY_ACTIVITY_BY_PERIOD[p],
    dutyBar:       DUTY_BAR_BY_PERIOD[p],
    dutyPie:       DUTY_PIE_BY_PERIOD[p],
    topTools:      TOP_TOOLS_BY_PERIOD[p],
  };
}

/**
 * Returns dashboard data for the given period with a 400ms loading simulation.
 * Uses a "committed period" approach to avoid calling setState synchronously
 * inside an effect — only one setState call happens, at the end of the timer.
 */
export function useDashboardData(period: DashPeriod): {
  data: DashboardData;
  loading: boolean;
} {
  // committedPeriod is the period whose data is currently displayed.
  // When it lags behind `period`, we're in a loading state.
  const [committedPeriod, setCommittedPeriod] = useState<DashPeriod>(period);

  useEffect(() => {
    const t = setTimeout(() => setCommittedPeriod(period), 400);
    return () => clearTimeout(t);
  }, [period]);

  return {
    data:    buildData(committedPeriod),
    loading: committedPeriod !== period,
  };
}
