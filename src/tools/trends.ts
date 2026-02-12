/**
 * Trends Tools - MCP tools for Twitter trends
 */

import type { TwitterClient } from '../client.js';
import type {
  ToolDefinition,
  GetTrendsInput,
  Trend,
} from '../types.js';

export const trendsToolDefinitions: ToolDefinition[] = [
  {
    name: 'get_twitter_trends',
    description: 'Get trending topics on Twitter. Returns list of current trending hashtags and topics with tweet volume.',
    inputSchema: {
      type: 'object',
      properties: {
        woeid: {
          type: 'number',
          description: 'Where On Earth ID for location-specific trends. Default: 1 (worldwide). Examples: 23424977 (USA), 23424975 (UK), 23424856 (Japan)',
        },
      },
    },
  },
];

export async function handleGetTrends(
  client: TwitterClient,
  input: GetTrendsInput
): Promise<Trend[]> {
  return client.getTrends(input.woeid);
}
