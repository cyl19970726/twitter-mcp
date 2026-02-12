/**
 * User Tools - MCP tools for Twitter user operations
 */

import type { TwitterClient } from '../client.js';
import type {
  ToolDefinition,
  GetUserByUsernameInput,
  GetUserFollowersInput,
  GetUserFollowingInput,
  TwitterUser,
  PaginatedResponse,
} from '../types.js';

export const userToolDefinitions: ToolDefinition[] = [
  {
    name: 'get_twitter_user',
    description: 'Get Twitter user profile by username. Returns user info including followers count, following count, tweets count, verification status, and profile details.',
    inputSchema: {
      type: 'object',
      properties: {
        userName: {
          type: 'string',
          description: 'Twitter username (without @ symbol)',
        },
      },
      required: ['userName'],
    },
  },
  {
    name: 'get_twitter_user_followers',
    description: 'Get followers of a Twitter user. Returns paginated list of users who follow the specified user.',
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
      },
      required: ['userName'],
    },
  },
  {
    name: 'get_twitter_user_following',
    description: 'Get users that a Twitter user follows. Returns paginated list of users the specified user is following.',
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
      },
      required: ['userName'],
    },
  },
];

export async function handleGetUser(
  client: TwitterClient,
  input: GetUserByUsernameInput
): Promise<TwitterUser> {
  return client.getUserByUsername(input.userName);
}

export async function handleGetUserFollowers(
  client: TwitterClient,
  input: GetUserFollowersInput
): Promise<PaginatedResponse<TwitterUser>> {
  return client.getUserFollowers(input.userName, input.cursor);
}

export async function handleGetUserFollowing(
  client: TwitterClient,
  input: GetUserFollowingInput
): Promise<PaginatedResponse<TwitterUser>> {
  return client.getUserFollowing(input.userName, input.cursor);
}
