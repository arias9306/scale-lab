import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { changeAddress, findOrders, getOrder } from '../services/shop';
import { roleOf } from '../role';

export const findOrdersTool = createTool({
  id: 'findOrders',
  description:
    'Finds orders by order ID or by customer email. Give one of the two.',
  inputSchema: z.object({
    orderId: z.string().optional(),
    email: z.string().optional(),
  }),
  execute: async ({ orderId, email }) => {
    const found = orderId
      ? [await getOrder(orderId)]
      : await findOrders(email ?? '');
    return found
      .filter((order) => order !== undefined)
      .map(({ id, item, status, address }) => ({ id, item, status, address }));
  },
});

export const changeAddressTool = createTool({
  id: 'changeAddress',
  description:
    'Changes the delivery address of an order that has not left the warehouse.',
  inputSchema: z.object({
    orderId: z.string(),
    address: z.string().describe('Full new address'),
  }),
  execute: async ({ orderId, address }, { requestContext }) =>
    changeAddress(roleOf(requestContext), orderId, address),
});
