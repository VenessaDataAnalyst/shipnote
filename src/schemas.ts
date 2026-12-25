// src/schemas.ts
import { z } from "zod";

const lines = z.array(z.string().trim().min(1).max(200)).max(12);

export const listInput = z.object({});

export const draftInput = z.object({
  version: z.string().trim().min(1).max(30).describe("For example 2.4.0"),
  headline: z.string().trim().min(1).max(90).describe("The one change users will care about most."),
  added: lines.describe("New capabilities. One plain sentence each."),
  improved: lines.describe("Things that got better."),
  fixed: lines.describe("Bugs users could have noticed."),
});

export const subscribeInput = z.object({
  slug: z.string().min(1),
  email: z.email().trim().toLowerCase(),
});

export const releaseOut = z.object({
  id: z.number(),
  version: z.string(),
  headline: z.string(),
  added: z.array(z.string()),
  improved: z.array(z.string()),
  fixed: z.array(z.string()),
});

export const releasesOut = z.object({ releases: z.array(releaseOut) });

export type DraftInput = z.infer<typeof draftInput>;
