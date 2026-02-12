/**
 * Search Tools - MCP tools for Twitter search operations
 */

import type { TwitterClient } from '../client.js';
import type {
  ToolDefinition,
  SearchTweetsInput,
  AdvancedSearchInput,
  Tweet,
  PaginatedResponse,
} from '../types.js';

export const searchToolDefinitions: ToolDefinition[] = [
  {
    name: 'search_tweets',
    description: 'Search for tweets by keyword or phrase. Returns paginated list of matching tweets sorted by recency or relevance.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query (keywords, hashtags, or phrases)',
        },
        queryType: {
          type: 'string',
          enum: ['Latest', 'Top'],
          description: 'Sort order: "Latest" for most recent, "Top" for most relevant (default: Latest)',
        },
        cursor: {
          type: 'string',
          description: 'Pagination cursor for next page of results',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'advanced_search_tweets',
    description: 'Advanced tweet search with filters for date range, specific users, and engagement thresholds. More powerful than basic search.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query (keywords, hashtags, or phrases)',
        },
        startDate: {
          type: 'string',
          description: 'Start date filter in YYYY-MM-DD format',
        },
        endDate: {
          type: 'string',
          description: 'End date filter in YYYY-MM-DD format',
        },
        fromUser: {
          type: 'string',
          description: 'Filter tweets from this username',
        },
        toUser: {
          type: 'string',
          description: 'Filter tweets replying to this username',
        },
        minLikes: {
          type: 'number',
          description: 'Minimum number of likes',
        },
        minRetweets: {
          type: 'number',
          description: 'Minimum number of retweets',
        },
        cursor: {
          type: 'string',
          description: 'Pagination cursor for next page of results',
        },
      },
      required: ['query'],
    },
  },
];

export async function handleSearchTweets(
  client: TwitterClient,
  input: SearchTweetsInput
): Promise<PaginatedResponse<Tweet>> {
  return client.searchTweets(input.query, input.queryType, input.cursor);
}

export async function handleAdvancedSearchTweets(
  client: TwitterClient,
  input: AdvancedSearchInput
): Promise<PaginatedResponse<Tweet>> {
  return client.advancedSearch({
    query: input.query,
    startDate: input.startDate,
    endDate: input.endDate,
    fromUser: input.fromUser,
    toUser: input.toUser,
    minLikes: input.minLikes,
    minRetweets: input.minRetweets,
    cursor: input.cursor,
  });
}
