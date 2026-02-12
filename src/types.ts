/**
 * Twitter MCP Types
 * Based on twitterapi.io API
 */

// ============================================
// Tool Definition Type
// ============================================
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

// ============================================
// User Types
// ============================================
export interface TwitterUser {
  id: string;
  userName: string;
  name: string;
  description?: string;
  location?: string;
  url?: string;
  profileImageUrl?: string;
  profileBannerUrl?: string;
  followersCount: number;
  followingCount: number;
  tweetsCount: number;
  createdAt: string;
  isVerified: boolean;
  isBlueVerified: boolean;
}

export interface GetUserByUsernameInput {
  userName: string;
}

export interface GetUserByIdInput {
  userId: string;
}

export interface GetUserFollowersInput {
  userName: string;
  cursor?: string;
}

export interface GetUserFollowingInput {
  userName: string;
  cursor?: string;
}

// ============================================
// Tweet Types
// ============================================
export interface Tweet {
  id: string;
  text: string;
  author: TwitterUser;
  createdAt: string;
  likeCount: number;
  retweetCount: number;
  replyCount: number;
  quoteCount: number;
  viewCount?: number;
  isReply: boolean;
  isQuote: boolean;
  isRetweet: boolean;
  entities?: {
    hashtags?: string[];
    mentions?: string[];
    urls?: string[];
  };
}

export interface GetTweetInput {
  tweetId: string;
}

export interface GetUserTweetsInput {
  userName: string;
  cursor?: string;
  includeReplies?: boolean;
}

export interface GetTweetRepliesInput {
  tweetId: string;
  cursor?: string;
}

// ============================================
// Search Types
// ============================================
export interface SearchTweetsInput {
  query: string;
  queryType?: 'Latest' | 'Top';
  cursor?: string;
}

export interface AdvancedSearchInput {
  query: string;
  startDate?: string;  // YYYY-MM-DD
  endDate?: string;    // YYYY-MM-DD
  fromUser?: string;
  toUser?: string;
  minLikes?: number;
  minRetweets?: number;
  cursor?: string;
}

// ============================================
// Trends Types
// ============================================
export interface Trend {
  name: string;
  url: string;
  tweetVolume?: number;
}

export interface GetTrendsInput {
  woeid?: number;  // Where On Earth ID, default 1 for worldwide
}

// ============================================
// API Response Types
// ============================================
export interface PaginatedResponse<T> {
  data: T[];
  cursor?: string;
  hasMore: boolean;
}

export interface ApiError {
  code: string;
  message: string;
}

// ============================================
// V2 Action Types
// ============================================

// Login V2
export interface LoginV2Input {
  user_name: string;
  email: string;
  password: string;
  totp_secret?: string;
  proxy?: string;
}

export interface LoginV2Output {
  login_cookie: string;
  status: string;
  msg: string;
}

// Create Tweet V2
export interface CreateTweetV2Input {
  login_cookies: string;
  tweet_text: string;
  reply_to_tweet_id?: string;
  media_ids?: string[];
  attachment_url?: string;
  community_id?: string;
  is_note_tweet?: boolean;
  proxy?: string;
}

export interface CreateTweetV2Output {
  tweet_id: string;
  status: string;
  msg: string;
}

// Upload Media V2
export interface UploadMediaV2Input {
  login_cookies: string;
  media_data: string;  // Base64 encoded
  media_type: string;  // MIME type
  proxy?: string;
}

export interface UploadMediaV2Output {
  media_id: string;
  status: string;
  msg: string;
}

// Like/Unlike Tweet V2
export interface LikeTweetV2Input {
  login_cookies: string;
  tweet_id: string;
  proxy?: string;
}

export interface UnlikeTweetV2Input {
  login_cookies: string;
  tweet_id: string;
  proxy?: string;
}

// Retweet V2
export interface RetweetV2Input {
  login_cookies: string;
  tweet_id: string;
  proxy?: string;
}

// Delete Tweet V2
export interface DeleteTweetV2Input {
  login_cookies: string;
  tweet_id: string;
  proxy?: string;
}

// Follow/Unfollow User V2
export interface FollowUserV2Input {
  login_cookies: string;
  user_id: string;
  proxy?: string;
}

export interface UnfollowUserV2Input {
  login_cookies: string;
  user_id: string;
  proxy?: string;
}

// Send DM V2
export interface SendDMV2Input {
  login_cookies: string;
  user_id: string;
  text: string;
  proxy?: string;
}

// Update Profile V2
export interface UpdateProfileV2Input {
  login_cookies: string;
  name?: string;
  description?: string;
  location?: string;
  url?: string;
  proxy?: string;
}

// Get My Info
export interface GetMyInfoOutput {
  recharge_credits: number;
}

// ============================================
// Handler Output Types
// ============================================
export type GetUserOutput = TwitterUser | { error: ApiError };
export type GetTweetOutput = Tweet | { error: ApiError };
export type SearchTweetsOutput = PaginatedResponse<Tweet> | { error: ApiError };
export type GetTrendsOutput = Trend[] | { error: ApiError };
