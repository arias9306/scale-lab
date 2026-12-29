import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { euros, getOrder, getRefunded, refundOrder } from '../services/shop';
import { roleOf } from '../role';

export const refundOrderTool = createTool({
  id: 'refundOrder',
  description:
    'Refunds an order, in full or in part, and emails the customer. Checks the rules itself and says why if it refuses.',
  inputSchema: z.object({
    orderId: z.string().describe('For example A-1001'),
    amountCents: z
      .number()
      .int()
      .positive()
      .optional()
      .describe('Leave out to refund everything that is left'),
  }),
  execute: async ({ orderId, amountCents }, { requestContext }) =>
    refundOrder(roleOf(requestContext), orderId, amountCents),
});

export const paymentStatusTool = createTool({
  id: 'paymentStatus',
  description:
    'Says how much was paid for an order and how much was already refunded.',
  inputSchema: z.object({ orderId: z.string() }),
  execute: async ({ orderId }) => {
    const order = await getOrder(orderId);
    if (!order) return { message: `Order ${orderId} does not exist.` };
    return {
      paid: euros(order.totalCents),
      refunded: euros(await getRefunded(orderId)),
    };
  },
});
