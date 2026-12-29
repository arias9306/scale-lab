import { Agent } from '@mastra/core/agent';
import { model } from '../model';
import { rawTools } from '../tools/raw';

export const bigAgent = new Agent({
  id: 'bigAgent',
  name: 'Big agent',
  instructions: 'You help the staff of an online shop. Use your tools.',
  model: model('bigAgent'),
  tools: rawTools(),
});
