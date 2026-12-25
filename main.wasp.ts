// main.wasp.ts
import { action, app, job, page, query, route } from "@wasp/spec";
import { App } from "./src/App" with { type: "ref" };
import { AgentsPage, ConnectPage } from "./src/pages/AgentPages" with { type: "ref" };
import { LoginPage, SignupPage } from "./src/pages/AuthPages" with { type: "ref" };
import { DashboardPage } from "./src/pages/DashboardPage" with { type: "ref" };
import { PublicLogPage } from "./src/pages/PublicLogPage" with { type: "ref" };
import { SubscriptionPage } from "./src/pages/SubscriptionPage" with { type: "ref" };
import { draftInput, listInput, releaseOut, releasesOut } from "./src/schemas" with { type: "ref" };
import {
  draftRelease,
  getPublicLog,
  getReleases,
  getSubscription,
  publishRelease,
  subscribe,
  toggleSubscription,
} from "./src/operations" with { type: "ref" };
import { sendConfirmation, sendDigest, weeklyDigest } from "./src/jobs" with { type: "ref" };

const retries = { pgBoss: { retryLimit: 5, retryDelay: 30, retryBackoff: true } };

export default app({
  name: "shipnote",
  wasp: { version: "^0.27.0" },
  title: "ShipNote",
  client: { rootComponent: App },
  auth: {
    userEntity: "User",
    methods: { usernameAndPassword: {} },
    onAuthFailedRedirectTo: "/login",
  },
  emailSender: {
    // Dummy prints emails to your terminal. `wasp build` flips this to Resend.
    provider: process.env.NODE_ENV === "production" ? "Resend" : "Dummy",
    defaultFrom: { name: "ShipNote", email: "releases@example.com" },
  },
  mcp: {
    instructions:
      "ShipNote stores release notes. Call get_releases to match the house style, " +
      "then draft_release once per version. Drafts stay private until the user publishes them.",
    consentRoute: "ConnectRoute",
  },
  spec: [
    route("DashboardRoute", "/", page(DashboardPage, { authRequired: true })),
    route("LoginRoute", "/login", page(LoginPage)),
    route("SignupRoute", "/signup", page(SignupPage)),
    route("PublicLogRoute", "/log/:slug", page(PublicLogPage)),
    route("SubscriptionRoute", "/subscription/:token", page(SubscriptionPage)),
    route("ConnectRoute", "/connect", page(ConnectPage, { authRequired: true })),
    route("AgentsRoute", "/agents", page(AgentsPage, { authRequired: true })),

    query(getReleases, {
      entities: ["Release"],
      expose: {
        mcp: {
          description: "Lists the user's releases, newest first, drafts included.",
          input: listInput,
          output: releasesOut,
        },
      },
    }),
    action(draftRelease, {
      entities: ["Release"],
      expose: {
        mcp: {
          description:
            "Saves a private draft of release notes written for end users, not developers. " +
            "Skip chores, refactors and dependency bumps.",
          input: draftInput,
          output: releaseOut,
        },
      },
    }),
    action(publishRelease, { entities: ["Release"] }),

    query(getPublicLog, { entities: ["User"], auth: false }),
    query(getSubscription, { entities: ["Subscriber"], auth: false }),
    action(subscribe, { entities: ["User", "Subscriber"], auth: false }),
    action(toggleSubscription, { entities: ["Subscriber"], auth: false }),

    job(sendConfirmation, {
      executor: "PgBoss",
      entities: ["Subscriber"],
      performExecutorOptions: retries,
    }),
    job(sendDigest, {
      executor: "PgBoss",
      entities: ["Subscriber", "Release"],
      performExecutorOptions: retries,
    }),
    job(weeklyDigest, {
      executor: "PgBoss",
      entities: ["User", "Release"],
      schedule: { cron: "0 14 * * 5" }, // Fridays, 14:00 UTC
    }),
  ],
});
