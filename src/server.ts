#!/usr/bin/env node
/**
 * Twitter MCP Server
 *
 * A standalone MCP server that exposes Twitter functionality to AI agents.
 *
 * Usage:
 *   npx @catalyst-team/twitter-mcp
 *   # or
 *   node dist/server.js
 *
 * Configuration via environment variables:
 *   - TWITTER_API_KEY: API key for twitterapi.io (required)
 */

import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { TwitterClient } from './client.js';
import { allToolDefinitions } from './tools/index.js';
import { createMcpHandler } from './index.js';

// Server metadata
const SERVER_NAME = 'twitter-mcp';
const SERVER_VERSION = '0.1.0';

/**
 * Create and configure the MCP server
 */
function createServer(): Server {
  const server = new Server(
    {
      name: SERVER_NAME,
      version: SERVER_VERSION,
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Get API key from environment
  const apiKey = process.env.TWITTER_API_KEY;

  if (!apiKey) {
    console.error('ERROR: TWITTER_API_KEY environment variable is required');
    console.error('Get your API key from https://twitterapi.io');
    process.exit(1);
  }

  // Initialize Twitter client
  const client = new TwitterClient({ apiKey });

  console.error(`Twitter API client initialized`);

  // Create the tool handler
  const handler = createMcpHandler(client);

  // Register list tools handler
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: allToolDefinitions.map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
      })),
    };
  });

  // Register call tool handler
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args = {} } = request.params;

    try {
      const result = await handler(name, args as Record<string, unknown>);

      // Check if result is an error response
      if (result && typeof result === 'object' && 'error' in result) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
          isError: true,
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                error: {
                  code: 'INTERNAL_ERROR',
                  message: errorMessage,
                },
              },
              null,
              2
            ),
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();

  // Handle shutdown gracefully
  process.on('SIGINT', async () => {
    await server.close();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await server.close();
    process.exit(0);
  });

  // Connect and run
  await server.connect(transport);

  // Log to stderr (stdout is reserved for MCP protocol)
  console.error(`${SERVER_NAME} v${SERVER_VERSION} started`);
  console.error(`Available tools: ${allToolDefinitions.length}`);
}

// Run the server
main().catch((error) => {
  console.error('Failed to start MCP server:', error);
  process.exit(1);
});
