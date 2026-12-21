import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { serverTools } from '../dist/server-tools.js';

const config = { TWITTER_PROVIDER: 'blipbird', BLIPBIRD_API_KEY: 'new', TWITTER_API_KEY: 'old' };
const original = globalThis.fetch;
afterEach(() => { globalThis.fetch = original; });

function stub(...responses) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: new URL(url), init });
    const next = responses.shift();
    if (next instanceof Error) throw next;
    return next instanceof Response ? next : Response.json({ status: 'success', ...next });
  };
  return calls;
}

test('credentials are never shared and selection is explicit', async () => {
  assert.throws(() => serverTools({ BLIPBIRD_API_KEY: 'new' }), /TWITTER_API_KEY/);
  assert.throws(() => serverTools({ ...config, BLIPBIRD_API_KEY: ' ' }), /BLIPBIRD_API_KEY/);
  assert.throws(() => serverTools({ ...config, TWITTER_PROVIDER: 'typo' }), /Unknown/);
  const calls = stub({ tweets: [{ id: '3' }] });
  const legacy = serverTools({ ...config, TWITTER_PROVIDER: undefined });
  assert.ok(legacy.tools.some(t => t.name === 'create_tweet_v2'));
  await legacy.handler('get_tweet', { tweetId: '3' });
  assert.equal(calls[0].url.origin, 'https://api.twitterapi.io');
  assert.equal(calls[0].init.headers['X-API-Key'], 'old');
});

test('rejects unsupported calls and invalid inputs before fetching', async () => {
  const calls = stub();
  const { tools, handler } = serverTools(config);
  assert.deepEqual(tools.map(t => t.name).sort(), ['get_tweet', 'search_tweets']);
  for (const name of ['login_v2', 'create_tweet_v2', 'get_user_tweets', 'advanced_search_tweets']) {
    await assert.rejects(handler(name, {}), /Unsupported/);
  }
  await assert.rejects(handler('get_tweet', { tweetId: '1,2' }), /tweetId/);
  for (const args of [{ query: ' ' }, { queryType: 'Other' }, { cursor: 3 }]) {
    await assert.rejects(handler('search_tweets', { query: 'x', ...args }));
  }
  assert.equal(calls.length, 0);
});

test('looks up a single matching tweet using only the new key', async () => {
  const calls = stub({ tweets: [{ id: '23' }] }, { tweets: [] }, { tweets: [{ id: '24' }] });
  const lookup = () => serverTools(config).handler('get_tweet', { tweetId: '23' });
  assert.deepEqual(await lookup(), { id: '23' });
  assert.equal(calls[0].url.href, 'https://api.blipbird.com/twitter/tweets?tweet_ids=23');
  assert.deepEqual(calls[0].init.headers, { 'X-API-Key': 'new' });
  assert.equal(calls[0].init.redirect, 'error');
  await assert.rejects(lookup(), /not found/);
  await assert.rejects(lookup(), /not found/);
});

test('search returns one page per call and preserves opaque cursors', async () => {
  const cursor = 'a+/=&';
  const calls = stub(
    { tweets: [{ id: '5' }], has_next_page: true, next_cursor: cursor },
    { tweets: [], has_next_page: false, next_cursor: '' }
  );
  const { handler } = serverTools(config);
  const query = 'a & #b';
  const first = await handler('search_tweets', { query });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url.pathname, '/twitter/tweet/advanced_search');
  assert.deepEqual(Object.fromEntries(calls[0].url.searchParams), { query, queryType: 'Latest' });
  const last = await handler('search_tweets', { query, queryType: 'Top', cursor: first.next_cursor });
  assert.equal(calls.length, 2);
  assert.deepEqual(Object.fromEntries(calls[1].url.searchParams), { query, queryType: 'Top', cursor });
  assert.deepEqual(last.tweets, []);
  assert.equal(last.has_next_page, false);
});

test('invalid pages and provider errors fail without retries or leaking response text', async () => {
  const calls = stub(
    { tweets: [], has_next_page: true }, { tweets: [], has_next_page: true, next_cursor: 'same' },
    { status: 'error', tweets: [] }, { tweets: [null], has_next_page: false },
    new Response('invalid'), new Response('private', { status: 429 }),
    new Error('private')
  );
  const search = () => serverTools(config).handler('search_tweets', { query: 'x', cursor: 'same' });
  const errors = [/pagination/, /pagination/, /Invalid tweet/, /Invalid tweet/, /Invalid tweet/, /HTTP 429/, /request failed/];
  for (const message of errors) {
    await assert.rejects(search(), err => message.test(err.message) && !err.message.includes('private'));
  }
  assert.equal(calls.length, errors.length);
});
