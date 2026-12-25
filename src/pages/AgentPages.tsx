// src/pages/AgentPages.tsx
import { McpConnections, McpConsentForm } from "wasp/client/mcp";

export const ConnectPage = () => (
  <main className="mx-auto max-w-md px-6 py-20">
    <McpConsentForm />
  </main>
);

export const AgentsPage = () => (
  <main className="mx-auto max-w-xl px-6 py-20">
    <McpConnections />
  </main>
);
