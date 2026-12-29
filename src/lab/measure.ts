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
