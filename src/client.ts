/**
 * Twitter API Client
 * Wrapper for twitterapi.io
 *
 * API Docs: https://docs.twitterapi.io/
 */

import type {
  TwitterUser,
  Tweet,
  Trend,
  PaginatedResponse,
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
} from './types.js';

const API_BASE_URL = 'https://api.twitterapi.io';

export interface TwitterClientConfig {
  apiKey: string;
}

export class TwitterClient {
  private apiKey: string;

  constructor(config: TwitterClientConfig) {
    this.apiKey = config.apiKey;
  }

  private async request<T>(
    endpoint: string,
    params?: Record<string, string | number | boolean | undefined>
  ): Promise<T> {
    const url = new URL(`${API_BASE_URL}${endpoint}`);

    // Add query params
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'X-API-Key': this.apiKey,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Twitter API error: ${response.status} - ${error}`);
    }

    return response.json() as Promise<T>;
  }

  // ============================================
  // User Endpoints
  // ============================================

  /**
   * Get user profile by username
   */
  async getUserByUsername(userName: string): Promise<TwitterUser> {
    return this.request<TwitterUser>('/twitter/user/info', { userName });
  }

  /**
   * Get user profile by ID
   */
  async getUserById(userId: string): Promise<TwitterUser> {
    return this.request<TwitterUser>('/twitter/user/info_by_id', { userId });
  }

  /**
   * Get user's followers
   */
  async getUserFollowers(
    userName: string,
    cursor?: string
  ): Promise<PaginatedResponse<TwitterUser>> {
    return this.request<PaginatedResponse<TwitterUser>>(
      '/twitter/user/followers',
      { userName, cursor }
    );
  }

  /**
   * Get users that a user follows
   */
  async getUserFollowing(
    userName: string,
    cursor?: string
  ): Promise<PaginatedResponse<TwitterUser>> {
    return this.request<PaginatedResponse<TwitterUser>>(
      '/twitter/user/following',
      { userName, cursor }
    );
  }

  // ============================================
  // Tweet Endpoints
  // ============================================

  /**
   * Get a single tweet by ID
   */
  async getTweet(tweetId: string): Promise<Tweet> {
    const response = await this.request<{ tweets: Tweet[] }>('/twitter/tweets', { tweet_ids: tweetId });
    if (!response.tweets || response.tweets.length === 0) {
      throw new Error(`Tweet not found: ${tweetId}`);
    }
    return response.tweets[0];
  }

  /**
   * Get user's tweets (timeline)
   */
  async getUserTweets(
    userName: string,
    cursor?: string,
    includeReplies?: boolean
  ): Promise<PaginatedResponse<Tweet>> {
    return this.request<PaginatedResponse<Tweet>>('/twitter/user/tweets', {
      userName,
      cursor,
      includeReplies,
    });
  }

  /**
   * Get replies to a tweet
   */
  async getTweetReplies(
    tweetId: string,
    cursor?: string
  ): Promise<PaginatedResponse<Tweet>> {
    return this.request<PaginatedResponse<Tweet>>('/twitter/tweet/replies', {
      tweetId,
      cursor,
    });
  }

  // ============================================
  // Search Endpoints
  // ============================================

  /**
   * Search tweets using advanced search endpoint
   */
  async searchTweets(
    query: string,
    queryType: 'Latest' | 'Top' = 'Latest',
    cursor?: string
  ): Promise<PaginatedResponse<Tweet>> {
    return this.request<PaginatedResponse<Tweet>>('/twitter/tweet/advanced_search', {
      query,
      queryType,
      cursor,
    });
  }

  /**
   * Advanced search with filters
   */
  async advancedSearch(params: {
    query: string;
    startDate?: string;
    endDate?: string;
    fromUser?: string;
    toUser?: string;
    minLikes?: number;
    minRetweets?: number;
    cursor?: string;
  }): Promise<PaginatedResponse<Tweet>> {
    return this.request<PaginatedResponse<Tweet>>(
      '/twitter/tweet/advanced_search',
      params
    );
  }

  // ============================================
  // Trends Endpoints
  // ============================================

  /**
   * Get trending topics
   */
  async getTrends(woeid: number = 1): Promise<Trend[]> {
    return this.request<Trend[]>('/twitter/trends', { woeid });
  }

  // ============================================
  // POST Request Helper (for V2 Actions)
  // ============================================

  private async postRequest<T>(
    endpoint: string,
    body?: Record<string, unknown>
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'X-API-Key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Twitter API error: ${response.status} - ${error}`);
    }

    return response.json() as Promise<T>;
  }

  // ============================================
  // V2 Action Endpoints
  // ============================================

  /**
   * Login to Twitter and get login_cookie
   * POST /twitter/user_login_v2
   */
  async loginV2(input: LoginV2Input): Promise<LoginV2Output> {
    return this.postRequest<LoginV2Output>('/twitter/user_login_v2', {
      user_name: input.user_name,
      email: input.email,
      password: input.password,
      totp_secret: input.totp_secret,
      proxy: input.proxy,
    });
  }

  /**
   * Create a tweet
   * POST /twitter/create_tweet_v2
   */
  async createTweetV2(input: CreateTweetV2Input): Promise<CreateTweetV2Output> {
    return this.postRequest<CreateTweetV2Output>('/twitter/create_tweet_v2', {
      login_cookies: input.login_cookies,
      tweet_text: input.tweet_text,
      reply_to_tweet_id: input.reply_to_tweet_id,
      media_ids: input.media_ids,
      attachment_url: input.attachment_url,
      community_id: input.community_id,
      is_note_tweet: input.is_note_tweet,
      proxy: input.proxy,
    });
  }

  /**
   * Upload media and get media_id
   * POST /twitter/upload_media_v2
   */
  async uploadMediaV2(input: UploadMediaV2Input): Promise<UploadMediaV2Output> {
    return this.postRequest<UploadMediaV2Output>('/twitter/upload_media_v2', {
      login_cookies: input.login_cookies,
      media_data: input.media_data,
      media_type: input.media_type,
      proxy: input.proxy,
    });
  }

  /**
   * Delete a tweet
   * POST /twitter/delete_tweet_v2
   */
  async deleteTweetV2(input: DeleteTweetV2Input): Promise<{ status: string; msg: string }> {
    return this.postRequest<{ status: string; msg: string }>('/twitter/delete_tweet_v2', {
      login_cookies: input.login_cookies,
      tweet_id: input.tweet_id,
      proxy: input.proxy,
    });
  }

  /**
   * Like a tweet
   * POST /twitter/like_tweet_v2
   */
  async likeTweetV2(input: LikeTweetV2Input): Promise<{ status: string; msg: string }> {
    return this.postRequest<{ status: string; msg: string }>('/twitter/like_tweet_v2', {
      login_cookies: input.login_cookies,
      tweet_id: input.tweet_id,
      proxy: input.proxy,
    });
  }

  /**
   * Unlike a tweet
   * POST /twitter/unlike_tweet_v2
   */
  async unlikeTweetV2(input: UnlikeTweetV2Input): Promise<{ status: string; msg: string }> {
    return this.postRequest<{ status: string; msg: string }>('/twitter/unlike_tweet_v2', {
      login_cookies: input.login_cookies,
      tweet_id: input.tweet_id,
      proxy: input.proxy,
    });
  }

  /**
   * Retweet a tweet
   * POST /twitter/retweet_tweet_v2
   */
  async retweetV2(input: RetweetV2Input): Promise<{ status: string; msg: string }> {
    return this.postRequest<{ status: string; msg: string }>('/twitter/retweet_tweet_v2', {
      login_cookies: input.login_cookies,
      tweet_id: input.tweet_id,
      proxy: input.proxy,
    });
  }

  /**
   * Follow a user
   * POST /twitter/follow_user_v2
   */
  async followUserV2(input: FollowUserV2Input): Promise<{ status: string; msg: string }> {
    return this.postRequest<{ status: string; msg: string }>('/twitter/follow_user_v2', {
      login_cookies: input.login_cookies,
      user_id: input.user_id,
      proxy: input.proxy,
    });
  }

  /**
   * Unfollow a user
   * POST /twitter/unfollow_user_v2
   */
  async unfollowUserV2(input: UnfollowUserV2Input): Promise<{ status: string; msg: string }> {
    return this.postRequest<{ status: string; msg: string }>('/twitter/unfollow_user_v2', {
      login_cookies: input.login_cookies,
      user_id: input.user_id,
      proxy: input.proxy,
    });
  }

  /**
   * Send a direct message
   * POST /twitter/send_dm_v2
   */
  async sendDMV2(input: SendDMV2Input): Promise<{ status: string; msg: string }> {
    return this.postRequest<{ status: string; msg: string }>('/twitter/send_dm_v2', {
      login_cookies: input.login_cookies,
      user_id: input.user_id,
      text: input.text,
      proxy: input.proxy,
    });
  }

  /**
   * Get my account info
   * GET /oapi/my/info
   */
  async getMyInfo(): Promise<GetMyInfoOutput> {
    return this.request<GetMyInfoOutput>('/oapi/my/info');
  }

  /**
   * Update profile
   * PATCH /twitter/update_profile_v2
   */
  async updateProfileV2(input: UpdateProfileV2Input): Promise<{ status: string; msg: string }> {
    const url = `${API_BASE_URL}/twitter/update_profile_v2`;

    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'X-API-Key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        login_cookies: input.login_cookies,
        name: input.name,
        description: input.description,
        location: input.location,
        url: input.url,
        proxy: input.proxy,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Twitter API error: ${response.status} - ${error}`);
    }

    return response.json();
  }
}
