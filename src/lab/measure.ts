import { RequestContext } from '@mastra/core/request-context';
import { bigAgent } from '../mastra/agents/big-agent';
import { playScript } from './fake-model';
import { operations } from '../mastra/agents/operations';

const as = (role: string) => new RequestContext([['role', role]]);
const refund = 'Refund order A-1001, we promised it on the phone.';

console.log('\n1. Big agent');
playScript({});
await bigAgent.generate(refund);

console.log('\n2. Main agent and a specialist');
playScript({
  operations: [
    {
      tool: 'agent-billing',
      input: { prompt: 'Refund order A-1001 in full.' },
    },
  ],
  billing: [{ tool: 'refundOrder', input: { orderId: 'A-1001' } }],
});
await operations.generate(refund, { requestContext: as('support') });
// await operations.generate(refund, { requestContext: as('viewer') });

console.log('\n3. A rare question, after a long chat');
playScript({
  operations: [
    {
      tool: 'agent-backOffice',
      input: { prompt: 'Which supplier contracts have expired?' },
    },
  ],
  backOffice: [
    { tool: 'search_tools', input: { query: 'supplier contracts list' } },
    { tool: 'suppliers_contracts_list', input: {} },
  ],
});
const oldChat = Array.from({ length: 30 }, (_, i) => ({
  role: i % 2 ? ('assistant' as const) : ('user' as const),
  content:
    'We talked for a while about the banner of the summer campaign. '.repeat(6),
}));
await operations.generate([
  ...oldChat,
  { role: 'user', content: 'Which supplier contracts have expired?' },
]);

console.log('\n4. A damaged parcel');
playScript({
  operations: [
    {
      tool: 'workflow-damagedParcel',
      input: { inputData: { orderId: 'A-1002', wants: 'refund' } },
    },
  ],
});
await operations.generate(
  'The chair in A-1002 arrived broken, they want a refund.',
  { requestContext: as('manager') },
);

// await operations.generate(
//   'The chair in A-1002 arrived broken, they want a refund.',
//   { requestContext: as('support') },
// );
