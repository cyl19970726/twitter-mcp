import { TwitterClient } from './client.js';
import { createMcpHandler, type ToolHandler } from './index.js';
import { allToolDefinitions } from './tools/index.js';

export function serverTools(env: NodeJS.ProcessEnv) {
  const provider = env.TWITTER_PROVIDER;
  if (!provider || provider === 'twitterapi.io') {
    const apiKey = env.TWITTER_API_KEY;
    if (!apiKey) throw new Error('TWITTER_API_KEY is required');
    return {
      tools: allToolDefinitions,
      handler: createMcpHandler(new TwitterClient({ apiKey })),
    };
  }

  if (provider !== 'blipbird') throw new Error('Unknown TWITTER_PROVIDER');
  const key = env.BLIPBIRD_API_KEY?.trim();
  if (!key) throw new Error('BLIPBIRD_API_KEY is required');

  return {
    tools: allToolDefinitions.filter(({ name }) => name === 'get_tweet' || name === 'search_tweets'),
    handler: readOnlyHandler(key),
  };
}

function readOnlyHandler(key: string): ToolHandler {
  return async (name, args) => {
    // A caller can bypass tools/list. Only construct requests for these two reads.
    let url: URL;
    if (name === 'get_tweet') {
      if (typeof args.tweetId !== 'string' || !/^\d{1,20}$/.test(args.tweetId)) {
        throw new Error('Expected one numeric tweetId');
      }
      url = new URL('https://api.blipbird.com/twitter/tweets');
      url.searchParams.set('tweet_ids', args.tweetId);
    } else if (name === 'search_tweets') {
      const { query, queryType = 'Latest', cursor } = args;
      if (typeof query !== 'string' || !query.trim()) throw new Error('Expected a query');
      if (queryType !== 'Latest' && queryType !== 'Top') throw new Error('Invalid queryType');
      url = new URL('https://api.blipbird.com/twitter/tweet/advanced_search');
      url.searchParams.set('query', query);
      url.searchParams.set('queryType', queryType);
      if (cursor !== undefined) {
        if (typeof cursor !== 'string' || !cursor.trim()) throw new Error('Invalid cursor');
        url.searchParams.set('cursor', cursor);
      }
    } else {
      throw new Error('Unsupported tool in read-only mode');
    }

    const response = await fetch(url, {
      headers: { 'X-API-Key': key },
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    }).catch(() => {
      throw new Error('Tweet request failed');
    });
    if (!response.ok) throw new Error(`Tweet request failed (HTTP ${response.status})`);

    const page = await response.json().catch(() => null);
    if (
      page?.status !== 'success' || !Array.isArray(page.tweets) ||
      !page.tweets.every((tweet: { id?: unknown }) => typeof tweet?.id === 'string' && tweet.id)
    ) {
      throw new Error('Invalid tweet response');
    }
    if (name === 'get_tweet') {
      if (page.tweets[0]?.id !== args.tweetId) throw new Error('Tweet not found');
      return page.tweets[0];
    }

    const { has_next_page: more, next_cursor: next } = page;
    if (
      typeof more !== 'boolean' ||
      (more && (typeof next !== 'string' || !next.trim() || next === args.cursor))
    ) {
      throw new Error('Invalid search pagination');
    }
    return page;
  };
}
