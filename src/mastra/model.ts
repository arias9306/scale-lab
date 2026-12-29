import { ModelRouterLanguageModel } from '@mastra/core/llm';

type CallOptions = Parameters<ModelRouterLanguageModel['doStream']>[0];
type StreamResult = Awaited<ReturnType<ModelRouterLanguageModel['doStream']>>;

export type Reading = {
  agent: string;
  tools: number;
  toolTokens: number;
  messageTokens: number;
};

// The lab scripts use these. "fake" replaces OpenAI, so measuring needs no key.
export const lab: {
  readings: Reading[];
  fake?: (agent: string, options: CallOptions) => StreamResult;
} = { readings: [] };

// A rough estimate: about four characters per token. Mastra's own notes are not sent, so skip them.
const tokens = (value: unknown) =>
  Math.round(
    JSON.stringify(value ?? [], (key, part) =>
      key === 'providerOptions' ? undefined : part,
    ).length / 4,
  );

// A normal OpenAI model that first writes down how much it is sent.
class MeteredModel extends ModelRouterLanguageModel {
  constructor(private readonly agent: string) {
    super('openai/gpt-6-luna');
  }

  private measure(options: CallOptions) {
    const reading = {
      agent: this.agent,
      tools: options.tools?.length ?? 0,
      toolTokens: tokens(options.tools),
      messageTokens: tokens(options.prompt),
    };
    lab.readings.push(reading);
    console.log(
      `  ${reading.agent}: ${reading.tools} tools, ~${reading.toolTokens} tokens of tools, ~${reading.messageTokens} tokens of messages`,
    );
  }

  override async doGenerate(options: CallOptions) {
    this.measure(options);
    return lab.fake ? lab.fake(this.agent, options) : super.doGenerate(options);
  }

  override async doStream(options: CallOptions) {
    this.measure(options);
    return lab.fake ? lab.fake(this.agent, options) : super.doStream(options);
  }
}

export const model = (agent: string) => new MeteredModel(agent);
