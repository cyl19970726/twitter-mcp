/**
 * Action V2 Tools - MCP tools for Twitter POST/ACTION operations
 * Based on twitterapi.io V2 endpoints
 * API Docs: https://docs.twitterapi.io/api-reference/endpoint/user_login_v2
 */

import type { TwitterClient } from '../client.js';
import type {
  ToolDefinition,
  LoginV2Input,
  LoginV2Output,
  CreateTweetV2Input,
  CreateTweetV2Output,
  UploadMediaV2Input,
  UploadMediaV2Output,
  LikeTweetV2Input,
  UnlikeTweetV2Input,
  RetweetV2Input,
  DeleteTweetV2Input,
  FollowUserV2Input,
  UnfollowUserV2Input,
  SendDMV2Input,
  UpdateProfileV2Input,
  GetMyInfoOutput,
} from '../types.js';

// ============================================
// Tool Definitions
// ============================================

export const actionV2ToolDefinitions: ToolDefinition[] = [
  // Authentication
  {
    name: 'login_v2',
    description: 'Login to Twitter using email/username/password and get login_cookie for V2 actions. Requires TOTP secret for 2FA. Returns login_cookie that must be stored securely for subsequent V2 API calls.',
    inputSchema: {
      type: 'object',
      properties: {
        user_name: {
          type: 'string',
          description: 'Twitter username (without @)',
        },
        email: {
          type: 'string',
          description: 'Email address associated with the account',
        },
        password: {
          type: 'string',
          description: 'Account password',
        },
        totp_secret: {
          type: 'string',
          description: 'TOTP/2FA secret key (obtained from Twitter 2FA settings when selecting "can\'t scan QR code")',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional but recommended for stability)',
        },
      },
      required: ['user_name', 'email', 'password'],
    },
  },

  // Tweet Actions
  {
    name: 'create_tweet_v2',
    description: 'Create a new tweet. Supports text-only tweets, replies, and media attachments. Requires login_cookie from login_v2.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        tweet_text: {
          type: 'string',
          description: 'The text content of the tweet (max 280 chars, or 25000 if is_note_tweet=true)',
        },
        reply_to_tweet_id: {
          type: 'string',
          description: 'Tweet ID to reply to (optional)',
        },
        media_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Media IDs from upload_media_v2 (optional)',
        },
        attachment_url: {
          type: 'string',
          description: 'URL to attach (optional)',
        },
        community_id: {
          type: 'string',
          description: 'Community ID to post to (optional)',
        },
        is_note_tweet: {
          type: 'boolean',
          description: 'Set true for long-form tweets (Twitter Premium only)',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies', 'tweet_text'],
    },
  },

  {
    name: 'upload_media_v2',
    description: 'Upload an image or video to Twitter and get media_id for use in create_tweet_v2. Supports common image formats and video files.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        media_data: {
          type: 'string',
          description: 'Base64-encoded media data',
        },
        media_type: {
          type: 'string',
          description: 'Media MIME type (e.g., image/jpeg, video/mp4)',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies', 'media_data', 'media_type'],
    },
  },

  {
    name: 'delete_tweet_v2',
    description: 'Delete a tweet. Requires login_cookie and the tweet must belong to the authenticated account.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        tweet_id: {
          type: 'string',
          description: 'Tweet ID to delete',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies', 'tweet_id'],
    },
  },

  // Engagement Actions
  {
    name: 'like_tweet_v2',
    description: 'Like a tweet. Requires login_cookie.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        tweet_id: {
          type: 'string',
          description: 'Tweet ID to like',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies', 'tweet_id'],
    },
  },

  {
    name: 'unlike_tweet_v2',
    description: 'Unlike a tweet. Requires login_cookie.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        tweet_id: {
          type: 'string',
          description: 'Tweet ID to unlike',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies', 'tweet_id'],
    },
  },

  {
    name: 'retweet_v2',
    description: 'Retweet a tweet. Requires login_cookie.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        tweet_id: {
          type: 'string',
          description: 'Tweet ID to retweet',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies', 'tweet_id'],
    },
  },

  // User Actions
  {
    name: 'follow_user_v2',
    description: 'Follow a Twitter user. Requires login_cookie.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        user_id: {
          type: 'string',
          description: 'User ID to follow',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies', 'user_id'],
    },
  },

  {
    name: 'unfollow_user_v2',
    description: 'Unfollow a Twitter user. Requires login_cookie.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        user_id: {
          type: 'string',
          description: 'User ID to unfollow',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies', 'user_id'],
    },
  },

  // Messaging
  {
    name: 'send_dm_v2',
    description: 'Send a direct message to a user. Requires login_cookie.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        user_id: {
          type: 'string',
          description: 'Recipient user ID',
        },
        text: {
          type: 'string',
          description: 'Message text content',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies', 'user_id', 'text'],
    },
  },

  // Account Info
  {
    name: 'get_my_info',
    description: 'Get current account info including remaining API credits. Uses X-API-Key authentication.',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },

  // Profile Updates
  {
    name: 'update_profile_v2',
    description: 'Update Twitter profile information. Requires login_cookie.',
    inputSchema: {
      type: 'object',
      properties: {
        login_cookies: {
          type: 'string',
          description: 'Login cookie obtained from login_v2',
        },
        name: {
          type: 'string',
          description: 'Display name',
        },
        description: {
          type: 'string',
          description: 'Bio/description',
        },
        location: {
          type: 'string',
          description: 'Location',
        },
        url: {
          type: 'string',
          description: 'Website URL',
        },
        proxy: {
          type: 'string',
          description: 'Proxy URL (optional)',
        },
      },
      required: ['login_cookies'],
    },
  },
];

// ============================================
// Handlers
// ============================================

export async function handleLoginV2(
  client: TwitterClient,
  input: LoginV2Input
): Promise<LoginV2Output> {
  return client.loginV2(input);
}

export async function handleCreateTweetV2(
  client: TwitterClient,
  input: CreateTweetV2Input
): Promise<CreateTweetV2Output> {
  return client.createTweetV2(input);
}

export async function handleUploadMediaV2(
  client: TwitterClient,
  input: UploadMediaV2Input
): Promise<UploadMediaV2Output> {
  return client.uploadMediaV2(input);
}

export async function handleDeleteTweetV2(
  client: TwitterClient,
  input: DeleteTweetV2Input
): Promise<{ status: string; msg: string } | { error: { code: string; message: string } }> {
  return client.deleteTweetV2(input);
}

export async function handleLikeTweetV2(
  client: TwitterClient,
  input: LikeTweetV2Input
): Promise<{ status: string; msg: string } | { error: { code: string; message: string } }> {
  return client.likeTweetV2(input);
}

export async function handleUnlikeTweetV2(
  client: TwitterClient,
  input: UnlikeTweetV2Input
): Promise<{ status: string; msg: string } | { error: { code: string; message: string } }> {
  return client.unlikeTweetV2(input);
}

export async function handleRetweetV2(
  client: TwitterClient,
  input: RetweetV2Input
): Promise<{ status: string; msg: string } | { error: { code: string; message: string } }> {
  return client.retweetV2(input);
}

export async function handleFollowUserV2(
  client: TwitterClient,
  input: FollowUserV2Input
): Promise<{ status: string; msg: string } | { error: { code: string; message: string } }> {
  return client.followUserV2(input);
}

export async function handleUnfollowUserV2(
  client: TwitterClient,
  input: UnfollowUserV2Input
): Promise<{ status: string; msg: string } | { error: { code: string; message: string } }> {
  return client.unfollowUserV2(input);
}

export async function handleSendDMV2(
  client: TwitterClient,
  input: SendDMV2Input
): Promise<{ status: string; msg: string } | { error: { code: string; message: string } }> {
  return client.sendDMV2(input);
}

export async function handleGetMyInfo(
  client: TwitterClient
): Promise<GetMyInfoOutput> {
  return client.getMyInfo();
}

export async function handleUpdateProfileV2(
  client: TwitterClient,
  input: UpdateProfileV2Input
): Promise<{ status: string; msg: string } | { error: { code: string; message: string } }> {
  return client.updateProfileV2(input);
}
