import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { buildWorkflowPlan, runWorkflowStep } from '@/lib/trade-agent';
import { createTradeWorkflow, updateWorkflowSteps, type WorkflowStep } from '@/lib/db';
import { canAccessTool, type SubscriptionTier } from '@/lib/access-control';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// POST /api/agent/workflow — streams SSE events while executing steps
export async function POST(req: Request) {
 try {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  const user = session.user as Record<string, unknown>;
  const userId = user.id as string;
  const email = user.email as string;
  const tier = (user.subscriptionTier as SubscriptionTier) || 'FREE';

  // Gated behind STARTER+ (uses several Pro tools). Admin bypasses via canAccessTool.
  if (!canAccessTool(tier, 'buyer-finder', email)) {
    return new Response(
      JSON.stringify({ error: 'AI Trade Agent requires a Starter or Pro plan.' }),
      { status: 403 }
    );
  }

  const body = (await req.json()) as {
    intent?: 'export' | 'import';
    product?: string;
    quantity?: string;
    destination?: string;
    origin?: string;
  };

  if (!body.intent || !body.product) {
    return new Response(JSON.stringify({ error: 'intent and product are required' }), { status: 400 });
  }
  if (body.intent !== 'export' && body.intent !== 'import') {
    return new Response(JSON.stringify({ error: 'intent must be export or import' }), { status: 400 });
  }

  const plan = buildWorkflowPlan({
    intent: body.intent,
    product: body.product,
    quantity: body.quantity,
    destination: body.destination,
    origin: body.origin,
  });

  // Helper to strip the `query` field before persisting.
  const toStoredSteps = (): WorkflowStep[] =>
    plan.map(({ query: _q, ...s }) => s as WorkflowStep);

  const workflowId = createTradeWorkflow({
    userId,
    intent: body.intent,
    product: body.product,
    quantity: body.quantity,
    destination: body.destination,
    origin: body.origin,
    steps: toStoredSteps(),
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      function send(event: string, data: Record<string, unknown>) {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      }

      send('workflow_started', { workflowId, totalSteps: plan.length });

      let anyFailed = false;
      for (let i = 0; i < plan.length; i++) {
        const step = plan[i];
        step.status = 'running';
        send('step_started', { index: i, key: step.key, label: step.label });

        try {
          const output = await runWorkflowStep(step);
          step.output = output;
          step.status = 'done';
          step.finished_at = new Date().toISOString();
          send('step_completed', { index: i, key: step.key, output });
        } catch (err) {
          anyFailed = true;
          step.status = 'error';
          step.error = err instanceof Error ? err.message : 'Unknown error';
          step.finished_at = new Date().toISOString();
          send('step_failed', { index: i, key: step.key, error: step.error });
        }

        // Persist after each step so a reload shows progress.
        updateWorkflowSteps(workflowId, toStoredSteps());
      }

      const finalStatus = anyFailed ? 'FAILED' : 'COMPLETED';
      updateWorkflowSteps(workflowId, toStoredSteps(), finalStatus);
      send('workflow_completed', { workflowId, status: finalStatus });

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    },
  });
 } catch (err) {
    console.error('[agent/workflow]', err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Failed to start workflow' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
 }
}
