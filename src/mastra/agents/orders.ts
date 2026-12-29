import { Agent } from '@mastra/core/agent';
import { model } from '../model';
import { findOrdersTool, changeAddressTool } from '../tools/orders';

export const orders = new Agent({
  id: 'orders',
  name: 'Orders',
  description:
    'Finds orders by order ID or customer email, and changes the delivery address of orders that have not left yet.',
  instructions:
    'You look up and change orders for an online shop. Use your tools and never guess an order ID. Reply in one or two sentences.',
  model: model('orders'),
  //   tools: rawTools((operation) => operation.area === 'orders'),
  tools: { findOrders: findOrdersTool, changeAddress: changeAddressTool },
});
