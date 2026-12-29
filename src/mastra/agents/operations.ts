import { Agent } from '@mastra/core/agent';
import { model } from '../model';
import { billing } from './billing';
import { orders } from './orders';
import { backOffice } from './back-office';

export const operations = new Agent({
  id: 'operations',
  name: 'Operations assistant',
  instructions: `You help the staff of an online shop. You do not do the work yourself: you delegate it.
- Put everything the specialist needs in the prompt, such as the order ID.
- If a request covers two areas, delegate twice.
- Report only what a specialist told you. If it refused, say why.`,
  model: model('operations'),
  agents: { billing, orders, backOffice },
});
