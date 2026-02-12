/**
 * MCP Tools Index
 */

// Re-export all tool definitions and handlers
export {
  userToolDefinitions,
  handleGetUser,
  handleGetUserFollowers,
  handleGetUserFollowing,
} from './user.js';

export {
  tweetToolDefinitions,
  handleGetTweet,
  handleGetUserTweets,
  handleGetTweetReplies,
} from './tweet.js';

export {
  searchToolDefinitions,
  handleSearchTweets,
  handleAdvancedSearchTweets,
} from './search.js';

export {
  trendsToolDefinitions,
  handleGetTrends,
} from './trends.js';

// V2 Actions
export {
  actionV2ToolDefinitions,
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
} from './action_v2.js';

// Combined tool definitions
import { userToolDefinitions } from './user.js';
import { tweetToolDefinitions } from './tweet.js';
import { searchToolDefinitions } from './search.js';
import { trendsToolDefinitions } from './trends.js';
import { actionV2ToolDefinitions } from './action_v2.js';

export const allToolDefinitions = [
  ...userToolDefinitions,
  ...tweetToolDefinitions,
  ...searchToolDefinitions,
  ...trendsToolDefinitions,
  ...actionV2ToolDefinitions,
];
