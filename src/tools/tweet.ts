/**
 * Tweet Tools - MCP tools for Twitter tweet operations
 */

import type { TwitterClient } from '../client.js';
import type {
  ToolDefinition,
  GetTweetInput,
  GetUserTweetsInput,
  GetTweetRepliesInput,
  Tweet,
  PaginatedResponse,
} from '../types.js';

export const tweetToolDefinitions: ToolDefinition[] = [
  {
    name: 'get_tweet',
    description: 'Get a single tweet by its ID. Returns tweet content, author info, engagement metrics (likes, retweets, replies, quotes, views).',
    inputSchema: {
      type: 'object',
      properties: {
        tweetId: {
          type: 'string',
          description: 'Tweet ID',
        },
      },
      required: ['tweetId'],
    },
  },
  {
    name: 'get_user_tweets',
    description: 'Get tweets from a user\'s timeline. Returns paginated list of tweets with engagement metrics.',
    inputSchema: {
      type: 'object',
      properties: {
        userName: {
          type: 'string',
          description: 'Twitter username (without @ symbol)',
        },
        cursor: {
          type: 'string',
          description: 'Pagination cursor for next page of results',
        },
        includeReplies: {
          type: 'boolean',
          description: 'Whether to include replies in results (default: false)',
        },
      },
      required: ['userName'],
    },
  },
  {
    name: 'get_tweet_replies',
    description: 'Get replies to a specific tweet. Returns paginated list of reply tweets.',
    inputSchema: {
      type: 'object',
      properties: {
        tweetId: {
          type: 'string',
          description: 'Tweet ID to get replies for',
        },
        cursor: {
          type: 'string',
          description: 'Pagination cursor for next page of results',
        },
      },
      required: ['tweetId'],
    },
  },
];

export async function handleGetTweet(
  client: TwitterClient,
  input: GetTweetInput
): Promise<Tweet> {
  return client.getTweet(input.tweetId);
}

export async function handleGetUserTweets(
  client: TwitterClient,
  input: GetUserTweetsInput
): Promise<PaginatedResponse<Tweet>> {
  return client.getUserTweets(input.userName, input.cursor, input.includeReplies);
}

export async function handleGetTweetReplies(
  client: TwitterClient,
  input: GetTweetRepliesInput
): Promise<PaginatedResponse<Tweet>> {
  return client.getTweetReplies(input.tweetId, input.cursor);
}
