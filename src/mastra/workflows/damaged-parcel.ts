import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { roleOf } from '../role';
import {
  getOrder,
  getRefunded,
  refundProblem,
  openCarrierClaim,
  refundOrder,
  sendReplacement,
} from '../services/shop';

const request = z.object({
  orderId: z.string().describe('For example A-1001'),
  wants: z
    .enum(['refund', 'replacement'])
    .describe('What the customer asked for'),
});
const result = z.object({ ok: z.boolean(), message: z.string() });

const check = createStep({
  id: 'check',
  inputSchema: request,
  outputSchema: request,
  execute: async ({ inputData, requestContext, bail }) => {
    const order = await getOrder(inputData.orderId);
    const refuse = (message: string) => bail({ ok: false, message }); // ends the whole workflow here
    if (!order) return refuse(`Order ${inputData.orderId} does not exist.`);
    if (order.status !== 'delivered')
      return refuse('This order has not been delivered yet.');
    if (order.claimed)
      return refuse('There is already a claim for this order.');
    if (await getRefunded(order.id))
      return refuse(
        'This order was already refunded, so a person must look at it.',
      );
    const problem = refundProblem(roleOf(requestContext), order.totalCents);
    return problem ? refuse(problem) : inputData;
  },
});

const claim = createStep({
  id: 'claim',
  inputSchema: request,
  outputSchema: request,
  execute: async ({ inputData }) => {
    await openCarrierClaim(inputData.orderId);
    return inputData;
  },
});

const refund = createStep({
  id: 'refund',
  inputSchema: request,
  outputSchema: result,
  execute: async ({ inputData, requestContext }) =>
    refundOrder(roleOf(requestContext), inputData.orderId),
});

const replace = createStep({
  id: 'replace',
  inputSchema: request,
  outputSchema: result,
  execute: async ({ inputData }) => sendReplacement(inputData.orderId),
});

export const damagedParcel = createWorkflow({
  id: 'damagedParcel',
  description:
    'Handles a parcel that arrived damaged, from the carrier claim to the refund or replacement. Use it for every damaged delivery.',
  inputSchema: request,
  outputSchema: result,
})
  .then(check)
  .then(claim)
  .branch([
    [async ({ inputData }) => inputData.wants === 'refund', refund],
    [async ({ inputData }) => inputData.wants === 'replacement', replace],
  ])
  // A branch returns { refund: ... } or { replace: ... }, so pick the one that ran.
  .map(async ({ inputData }) => (inputData.refund ?? inputData.replace)!)
  .commit();
