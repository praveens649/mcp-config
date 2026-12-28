
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from
  "@modelcontextprotocol/client/stdio";
import { process } from "zod/v4/core";

const client = new Client({
  name: "clientops-client",
  version: "1.0.0"
});

const transport = new StdioClientTransport({
  command: process.execPath,
  args: ["--import", "tsx", "src/server.ts"]
});

async function main() {
  try {
    // 1. Establish connection
    await client.connect(transport);
    console.log("Connected to MCP server\n");

    // 2. Discover available tools
    const { tools } = await client.listTools();

    console.log("Available tools:");

    for (const tool of tools) {
      console.log(`- ${tool.name}: ${tool.description}`);
    }

    // 3. Execute get_customer
    const result = await client.callTool({
      name: "get_customer",
      arguments: {
        customer_id: "AC-101"
      }
    });

    // 4. Process tool response
    console.log("\nTool response:");

    if (result.isError) {
      console.error("Tool execution failed");
    }

    for (const block of result.content) {
      if (block.type === "text") {
        console.log(block.text);
      }
    }

    if (result.isError) {
      process.exitCode = 1;
    }

  } catch (error) {
    console.error("MCP client error:", error);
    process.exitCode = 1;
  } finally {
    // 5. Release connection
    await client.close();
    console.log("\nConnection closed");
  }
}

main();
