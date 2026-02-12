/**
 * Test Twitter API connection
 *
 * Usage: pnpm -F @catalyst-team/twitter-mcp exec tsx scripts/test-api.ts
 */

import 'dotenv/config';
import { TwitterClient } from '../src/client.js';

async function main() {
  const apiKey = process.env.TWITTER_API_KEY;

  if (!apiKey) {
    console.error('TWITTER_API_KEY not found in .env');
    process.exit(1);
  }

  console.log('API Key:', apiKey.substring(0, 10) + '...');

  const client = new TwitterClient({ apiKey });

  // Test 1: Get user by username
  console.log('\n--- Test 1: Get User ---');
  try {
    const user = await client.getUserByUsername('elonmusk');
    console.log('User:', JSON.stringify(user, null, 2));
  } catch (error) {
    console.error('Error:', error);
  }

  // Test 2: Search tweets
  console.log('\n--- Test 2: Search Tweets ---');
  try {
    const tweets = await client.searchTweets('polymarket', 'Latest');
    console.log('Tweets:', JSON.stringify(tweets, null, 2));
  } catch (error) {
    console.error('Error:', error);
  }

  // Test 3: Get trends
  console.log('\n--- Test 3: Get Trends ---');
  try {
    const trends = await client.getTrends();
    console.log('Trends:', JSON.stringify(trends, null, 2));
  } catch (error) {
    console.error('Error:', error);
  }
}

main().catch(console.error);
