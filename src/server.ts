
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

// Mock database
const customers = [
  {
    id: "AC-101",
    name: "Acme Retail",
    email: "acme@example.com",
    plan: "Premium",
    status: "Active"
  },
  {
    id: "AC-102",
    name: "Nova Technologies",
    email: "nova@example.com",
    plan: "Standard",
    status: "Active"
  },
  {
    id: "AC-103",
    name: "Rova Technologies",
    email: "rova@example.com",
    plan: "Standard",
    status: "Inactive"
  }
];

function createServer() {
  const server = new McpServer({
    name: "clientops-mcp",
    version: "1.0.0"
  });

  server.registerTool(
    "get_customer",
    {
      description: "Retrieve customer details using a customer ID",
      inputSchema: z.object({
        customer_id: z.string()
          .regex(/^AC-\d{3}$/)
          .describe("Customer ID, for example AC-101")
      })
    },
    async ({ customer_id }) => {
      const customer = customers.find(
        c => c.id === customer_id
      );

      if (!customer) {
        return {
          content: [
            {
              type: "text",
              text: `Customer ${customer_id} not found`
            }
          ],
          isError: true
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(customer, null, 2)
          }
        ]
      };
    },
  );
  server.registerTool(
    "list_customers",
    {
      description: "List customers with the requested status",
      inputSchema: z.object({
        status: z.string().describe("Customer status to filter by, for example Active")
      })
    },
    async ({ status }) => {
      const matchingCustomers = customers.filter(
        customer => customer.status === status
      );

      if (matchingCustomers.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: `No customers found with status "${status}".`
            }
          ]
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(matchingCustomers, null, 2)
          }
        ]
      };
    }
  );

  return server;
}

void serveStdio(createServer);

console.error("ClientOps MCP server is running");
