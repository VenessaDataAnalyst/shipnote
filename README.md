# ShipNote

A changelog your coding agent can draft over MCP, and only you can publish. Built with [Wasp](https://wasp.sh) 0.27.

## Run it

You need Node.js 26.15.1 or newer, and Docker running.

```bash
npm i -g @wasp/cli@latest
wasp install
wasp db migrate-dev
wasp dev
```

Sign up at http://localhost:3000/signup, then connect your agent:

```bash
claude mcp add --transport http shipnote http://localhost:3001/mcp
```

## Before you deploy

- Change `defaultFrom` in `main.wasp.ts` to a domain you've verified with Resend.
- Set `RESEND_API_KEY` on the server.
- Run `wasp install` before `wasp build`.
