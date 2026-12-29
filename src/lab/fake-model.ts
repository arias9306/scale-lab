import { lab } from '../mastra/model';

process.env.OPENAI_API_KEY ??= 'not-used'; // Mastra looks for a key even when nothing is sent

export type Call = { tool: string; input: Record<string, unknown> };

// Plays a script instead of calling OpenAI. Each agent makes its scripted calls in order,
// then answers with one line. Everything else in Mastra runs for real.
export function playScript(script: Record<string, Call[]>) {
  const left = structuredClone(script);
  lab.readings.length = 0;
  lab.fake = (agent, options) => {
    const next = left[agent]?.shift();
    if (next && !options.tools?.some((tool) => tool.name === next.tool)) {
      throw new Error(`${agent} has no tool called ${next.tool}`);
    }
    const id = crypto.randomUUID();
    const parts = next
      ? [
          {
            type: 'tool-call' as const,
            toolCallId: id,
            toolName: next.tool,
            input: JSON.stringify(next.input),
          },
        ]
      : [
          { type: 'text-start' as const, id },
          { type: 'text-delta' as const, id, delta: `${agent} is done.` },
          { type: 'text-end' as const, id },
        ];
    return {
      stream: new ReadableStream({
        start(controller) {
          controller.enqueue({ type: 'stream-start', warnings: [] });
          for (const part of parts) controller.enqueue(part);
          controller.enqueue({
            type: 'finish',
            finishReason: next ? 'tool-calls' : 'stop',
            usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
          });
          controller.close();
        },
      }),
    };
  };
}
