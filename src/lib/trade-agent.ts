import { queryTool, TOOL_PROMPTS } from './anthropic';
import type { WorkflowStep } from './db';

export interface WorkflowInput {
  intent: 'export' | 'import';
  product: string;
  quantity?: string;
  destination?: string;
  origin?: string;
}

// A step that's been planned but not yet run — carries the query text
// we'll send to Claude. The `query` field is stripped before persisting.
export type PlannedStep = WorkflowStep & { query: string };

// Build the ordered list of steps for a trade workflow.
export function buildWorkflowPlan(input: WorkflowInput): PlannedStep[] {
  const { intent, product, quantity, destination, origin } = input;

  const blueprint: Array<{ key: string; label: string; tool: string }> = [
    { key: 'classify', label: 'Classify the product (HS code)', tool: 'hs-code' },
    {
      key: 'cost',
      label: intent === 'export' ? 'Calculate export cost + incentives' : 'Calculate landed cost + duties',
      tool: intent === 'export' ? 'landed-cost-export' : 'landed-cost',
    },
    { key: 'compliance', label: 'Packaging & labeling compliance', tool: 'packaging-compliance' },
    {
      key: 'buyers',
      label: intent === 'export' ? 'Find potential buyers' : 'Find potential suppliers',
      tool: 'buyer-finder',
    },
    { key: 'sanctions', label: 'Sanctions & risk check', tool: 'sanctions-checker' },
    { key: 'finance', label: 'Trade finance recommendation', tool: 'trade-finance' },
  ];

  return blueprint.map((b) => ({
    ...b,
    status: 'pending' as const,
    query: buildStepQuery(b.key, intent, product, quantity, destination, origin),
  }));
}

function buildStepQuery(
  key: string,
  intent: 'export' | 'import',
  product: string,
  quantity?: string,
  destination?: string,
  origin?: string,
): string {
  const qtyLine = quantity ? `Quantity: ${quantity}` : '';
  const destLine = destination ? `Destination: ${destination}` : '';
  const originLine = origin ? `Origin: ${origin}` : '';

  switch (key) {
    case 'classify':
      return `Classify this product for Indian trade:\nProduct: ${product}\n${qtyLine}\nIntent: ${intent} ${intent === 'export' ? 'from India' : 'into India'}.\nReturn the most likely 8-digit ITC-HS code, a confidence score, export policy, and RoDTEP rate if applicable.`;
    case 'cost':
      return intent === 'export'
        ? `Calculate the complete export cost and claimable incentives for:\nProduct: ${product}\n${qtyLine}\n${destLine}\nAssume typical ex-factory pricing for this category. Include RoDTEP, drawback, GST refund where applicable, freight, and port charges. Give a clean bottom-line total.`
        : `Calculate the landed cost in India for:\nProduct: ${product}\n${qtyLine}\n${originLine}\nInclude BCD, SWS, IGST, ADD if applicable, freight, insurance. Show a per-unit landed cost and total.`;
    case 'compliance':
      return `List the packaging, labeling, and certification requirements for ${intent === 'export' ? `exporting ${product} from India to ${destination || 'the destination'}` : `importing ${product} into India from ${origin || 'the origin'}`}. Call out any mandatory certifications (BIS, FSSAI, CE, FDA) and language/labeling rules.`;
    case 'buyers':
      return intent === 'export'
        ? `Find 5 realistic potential buyers/importers for ${product} in ${destination || 'key markets'}. Include company type, country, contact strategy, and a draft introduction email.`
        : `Find 5 realistic potential suppliers for ${product} in ${origin || 'major sourcing countries'}. Include company type, reliability indicators, and what to ask in an RFQ.`;
    case 'sanctions':
      return `Outline the sanctions and compliance risks for ${intent === 'export' ? `exporting ${product} to ${destination || 'the destination'}` : `importing ${product} from ${origin || 'the origin'}`}. Flag any OFAC/UN/EU/India MEA concerns for that country or product category.`;
    case 'finance':
      return intent === 'export'
        ? `Recommend the best trade finance structure for an Indian exporter shipping ${product} (${quantity || 'a mid-size order'}) to ${destination || 'the destination'}. Compare LC vs DP vs advance, name 2-3 suitable Indian banks, and flag key risks.`
        : `Recommend the best trade finance structure for an Indian importer sourcing ${product} (${quantity || 'a mid-size order'}) from ${origin || 'the origin'}. Compare LC vs TT vs DA, suggest 2-3 suitable Indian banks, and flag key risks.`;
    default:
      return `${product} — ${intent}`;
  }
}

// Runs a single step: picks the right system prompt and calls Claude.
export async function runWorkflowStep(step: PlannedStep): Promise<string> {
  const systemPrompt = TOOL_PROMPTS[step.tool];
  if (!systemPrompt) {
    throw new Error(`No prompt configured for tool "${step.tool}"`);
  }
  const output = await queryTool(step.tool, systemPrompt, step.query);
  return output || 'No output generated.';
}
