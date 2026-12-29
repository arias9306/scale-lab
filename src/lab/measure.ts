import { RequestContext } from '@mastra/core/request-context';
import { bigAgent } from '../mastra/agents/big-agent';
import { playScript } from './fake-model';

const as = (role: string) => new RequestContext([['role', role]]);
const refund = 'Refund order A-1001, we promised it on the phone.';

console.log('\n1. Big agent');
playScript({});
await bigAgent.generate(refund);
