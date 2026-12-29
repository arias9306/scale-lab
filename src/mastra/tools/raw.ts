import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import {
  type Operation,
  callOperation,
  operations,
} from '../services/operations';

const toTool = (operation: Operation) =>
  createTool({
    id: operation.id,
    description: operation.description,
    inputSchema: z.object({
      id: z.string().optional().describe('ID of one record'),
      query: z.string().optional().describe('Words to filter by'),
      page: z.number().int().optional().describe('Page number, starting at 1'),
      pageSize: z
        .number()
        .int()
        .optional()
        .describe('Records per page, at most 100'),
    }),
    execute: async (input) => callOperation(operation, input),
    // The model reads this short version. Your own code still gets the full answer.
    toModelOutput: (output) => {
      const { total, records } = output as Awaited<
        ReturnType<typeof callOperation>
      >;
      return {
        type: 'json',
        value: {
          total,
          records: records.map(({ id, name, status, validUntil }) => ({
            id,
            name,
            status,
            validUntil,
          })),
        },
      };
    },
  });

// One tool per service operation: the design this lab moves away from.
export const rawTools = (
  keep: (operation: Operation) => boolean = () => true,
) =>
  Object.fromEntries(
    operations
      .filter(keep)
      .map((operation) => [operation.id, toTool(operation)]),
  );
