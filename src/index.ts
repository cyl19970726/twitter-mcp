/**
 * Twitter MCP Server
 *
 * This package provides MCP (Model Context Protocol) tools for interacting with Twitter
 * via the twitterapi.io API.
 *
 * Tool Categories:
 * - User Tools: Get user profiles, followers, following
 * - Tweet Tools: Get tweets, user timelines, replies
 * - Search Tools: Search tweets with basic and advanced filters
 * - Trends Tools: Get trending topics
 *
 * Usage:
 * ```typescript
 * import { TwitterClient } from '@catalyst-team/twitter-mcp';
 * import { createMcpHandler, allToolDefinitions } from '@catalyst-team/twitter-mcp';
 *
 * const client = new TwitterClient({ apiKey: 'your-api-key' });
 * const handler = createMcpHandler(client);
 *
 * // Use with MCP server
 * const result = await handler('get_twitter_user', { userName: 'elonmusk' });
 * ```
 */

import { TwitterClient } from './client.js';
import {
  allToolDefinitions,
  // User handlers
  handleGetUser,
  handleGetUserFollowers,
  handleGetUserFollowing,
  // Tweet handlers
  handleGetTweet,
  handleGetUserTweets,
  handleGetTweetReplies,
  // Search handlers
  handleSearchTweets,
  handleAdvancedSearchTweets,
  // Trends handlers
  handleGetTrends,
  // V2 Action handlers
  handleLoginV2,
  handleCreateTweetV2,
  handleUploadMediaV2,
  handleDeleteTweetV2,
  handleLikeTweetV2,
  handleUnlikeTweetV2,
  handleRetweetV2,
  handleFollowUserV2,
  handleUnfollowUserV2,
  handleSendDMV2,
  handleGetMyInfo,
  handleUpdateProfileV2,
} from './tools/index.js';

// Re-export types
export * from './types.js';
export { TwitterClient, type TwitterClientConfig } from './client.js';
export { allToolDefinitions } from './tools/index.js';

// Tool handler type
export type ToolHandler = (
  toolName: string,
  args: Record<string, unknown>
) => Promise<unknown>;

/**
 * Create an MCP tool handler for the given Twitter client
 */
export function createMcpHandler(client: TwitterClient): ToolHandler {
  return async (toolName: string, args: Record<string, unknown>): Promise<unknown> => {
    try {
      switch (toolName) {
        // User Tools
        case 'get_twitter_user':
          return await handleGetUser(client, args as { userName: string });

        case 'get_twitter_user_followers':
          return await handleGetUserFollowers(client, args as {
            userName: string;
            cursor?: string;
          });

        case 'get_twitter_user_following':
          return await handleGetUserFollowing(client, args as {
            userName: string;
            cursor?: string;
          });

        // Tweet Tools
        case 'get_tweet':
          return await handleGetTweet(client, args as { tweetId: string });

        case 'get_user_tweets':
          return await handleGetUserTweets(client, args as {
            userName: string;
            cursor?: string;
            includeReplies?: boolean;
          });

        case 'get_tweet_replies':
          return await handleGetTweetReplies(client, args as {
            tweetId: string;
            cursor?: string;
          });

        // Search Tools
        case 'search_tweets':
          return await handleSearchTweets(client, args as {
            query: string;
            queryType?: 'Latest' | 'Top';
            cursor?: string;
          });

        case 'advanced_search_tweets':
          return await handleAdvancedSearchTweets(client, args as {
            query: string;
            startDate?: string;
            endDate?: string;
            fromUser?: string;
            toUser?: string;
            minLikes?: number;
            minRetweets?: number;
            cursor?: string;
          });

        // Trends Tools
        case 'get_twitter_trends':
          return await handleGetTrends(client, args as { woeid?: number });

        // V2 Action Tools
        case 'login_v2':
          return await handleLoginV2(client, args as {
            user_name: string;
            email: string;
            password: string;
            totp_secret?: string;
            proxy?: string;
          });

        case 'create_tweet_v2':
          return await handleCreateTweetV2(client, args as {
            login_cookies: string;
            tweet_text: string;
            reply_to_tweet_id?: string;
            media_ids?: string[];
            attachment_url?: string;
            community_id?: string;
            is_note_tweet?: boolean;
            proxy?: string;
          });

        case 'upload_media_v2':
          return await handleUploadMediaV2(client, args as {
            login_cookies: string;
            media_data: string;
            media_type: string;
            proxy?: string;
          });

        case 'delete_tweet_v2':
          return await handleDeleteTweetV2(client, args as {
            login_cookies: string;
            tweet_id: string;
            proxy?: string;
          });

        case 'like_tweet_v2':
          return await handleLikeTweetV2(client, args as {
            login_cookies: string;
            tweet_id: string;
            proxy?: string;
          });

        case 'unlike_tweet_v2':
          return await handleUnlikeTweetV2(client, args as {
            login_cookies: string;
            tweet_id: string;
            proxy?: string;
          });

        case 'retweet_v2':
          return await handleRetweetV2(client, args as {
            login_cookies: string;
            tweet_id: string;
            proxy?: string;
          });

        case 'follow_user_v2':
          return await handleFollowUserV2(client, args as {
            login_cookies: string;
            user_id: string;
            proxy?: string;
          });

        case 'unfollow_user_v2':
          return await handleUnfollowUserV2(client, args as {
            login_cookies: string;
            user_id: string;
            proxy?: string;
          });

        case 'send_dm_v2':
          return await handleSendDMV2(client, args as {
            login_cookies: string;
            user_id: string;
            text: string;
            proxy?: string;
          });

        case 'get_my_info':
          return await handleGetMyInfo(client);

        case 'update_profile_v2':
          return await handleUpdateProfileV2(client, args as {
            login_cookies: string;
            name?: string;
            description?: string;
            location?: string;
            url?: string;
            proxy?: string;
          });

        default:
          return {
            error: {
              code: 'UNKNOWN_TOOL',
              message: `Unknown tool: ${toolName}`,
            },
          };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      return {
        error: {
          code: 'INTERNAL_ERROR',
          message: errorMessage,
        },
      };
    }
  };
}

/**
 * Get all tool definitions for MCP registration
 */
export function getToolDefinitions() {
  return allToolDefinitions;
}

/**
 * MCP Server factory (for use with @modelcontextprotocol/sdk)
 *
 * Example usage with MCP SDK:
 * ```typescript
 * import { Server } from '@modelcontextprotocol/sdk/server/index.js';
 * import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
 * import { TwitterClient, registerMcpTools } from '@catalyst-team/twitter-mcp';
 *
 * const server = new Server(
 *   { name: 'twitter-mcp', version: '1.0.0' },
 *   { capabilities: { tools: {} } }
 * );
 *
 * const client = new TwitterClient({ apiKey: process.env.TWITTER_API_KEY! });
 * registerMcpTools(server, client);
 *
 * const transport = new StdioServerTransport();
 * await server.connect(transport);
 * ```
 */
export function registerMcpTools(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  server: any,
  client: TwitterClient
): void {
  const handler = createMcpHandler(client);

  // Register list tools handler
  server.setRequestHandler(
    { method: 'tools/list' },
    async () => ({ tools: allToolDefinitions })
  );

  // Register call tool handler
  server.setRequestHandler(
    { method: 'tools/call' },
    async (request: { params: { name: string; arguments?: Record<string, unknown> } }) => {
      const { name, arguments: args = {} } = request.params;
      const result = await handler(name, args);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
  );
}
