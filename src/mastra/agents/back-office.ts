import { Agent } from '@mastra/core/agent';
import { ToolSearchProcessor } from '@mastra/core/processors';
import { model } from '../model';
import { rawTools } from '../tools/raw';

const lookups = new ToolSearchProcessor({
  tools: rawTools((operation) => operation.readOnly),
  search: { topK: 3, autoLoad: true }, // the best three matches can be called straight away
  storage: 'context', // forget loaded tools when the task ends
});

export const backOffice = new Agent({
  id: 'backOffice',
  name: 'Back office',
  description:
    'Looks up anything else in the company, read-only: suppliers, stock, shipping, products, marketing, staff and reports.',
  instructions: `You look things up in the company's internal services.
Search for a tool with two or three words that name the thing and the action, such as "contracts list".
Reply with the answer in at most three sentences.`,
  model: model('backOffice'),
  inputProcessors: [lookups],
});
