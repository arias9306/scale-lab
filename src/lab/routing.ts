import { operations } from '../mastra/agents/operations';

const cases = [
  ['Refund €10 of order A-1002, we promised a discount.', 'agent-billing'],
  ['How much of A-1001 did we already pay back?', 'agent-billing'],
  ['What did mia@example.com order?', 'agent-orders'],
  ['Send A-1003 to 5 Sample Street, Bremen instead.', 'agent-orders'],
  [
    'The chair in A-1002 arrived with a broken leg. The customer wants a new one.',
    'workflow-damagedParcel',
  ],
  [
    'A-1001 came smashed, please give the money back.',
    'workflow-damagedParcel',
  ],
  ['Which supplier contracts have expired?', 'agent-backOffice'],
  ['Who is on shift in the warehouse?', 'agent-backOffice'],
] as const;

let right = 0;
for (const [request, expected] of cases) {
  // Asking for approval stops the run before the chosen tool starts, so nothing is refunded.
  const result = await operations.generate(request, {
    requireToolApproval: true,
  });
  const chosen = result.toolCalls[0]?.payload.toolName ?? 'no tool';
  if (chosen === expected) right++;
  console.log(
    `${chosen === expected ? 'ok   ' : 'WRONG'} ${request} -> ${chosen}`,
  );
}
console.log(`\n${right} of ${cases.length} went to the right place.`);
