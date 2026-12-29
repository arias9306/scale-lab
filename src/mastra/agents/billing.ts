import { Agent } from '@mastra/core/agent';
import { model } from '../model';
import { refundOrderTool, paymentStatusTool } from '../tools/billing';

export const billing = new Agent({
  id: 'billing',
  name: 'Billing',
  description:
    'Handles refunds and payment status for one order. Needs the order ID. Returns what was refunded, or why not.',
  instructions:
    'You handle payments and refunds for an online shop. Use your tools and never guess an amount. Reply in one or two sentences.',
  model: model('billing'),
  //   tools: rawTools((operation) => operation.area === 'billing'),
  tools: { refundOrder: refundOrderTool, paymentStatus: paymentStatusTool },
});
