import { Agent } from '@mastra/core/agent';
import { model } from '../model';
import { damagedParcel } from '../workflows/damaged-parcel';
import { backOffice } from './back-office';
import { billing } from './billing';
import { orders } from './orders';

export const operations = new Agent({
  id: 'operations',
  name: 'Operations assistant',
  instructions: `You help the staff of an online shop. You do not do the work yourself: you delegate it.
- Damaged deliveries always go to the damagedParcel workflow, never to billing.
- Put everything the specialist needs in the prompt, such as the order ID.
- If a request covers two areas, delegate twice.
- Report only what a specialist told you. If it refused, say why.`,
  model: model('operations'),
  agents: { billing, orders, backOffice },
  workflows: { damagedParcel },
  defaultOptions: {
    maxSteps: 8, //stops a run that keeps going in circles
    delegation: {
      // Specialists get the last four chat messages and not the main agent's instructions.
      messageFilter: ({ messages }) =>
        messages.filter((message) => message.role !== 'system').slice(-4),
    },
  },
});
