// src/operations.ts
import type { Release } from "wasp/entities";
import { HttpError } from "wasp/errors";
import { sendConfirmation } from "wasp/server/jobs";
import type {
  DraftRelease,
  GetPublicLog,
  GetReleases,
  GetSubscription,
  PublishRelease,
  Subscribe,
  ToggleSubscription,
} from "wasp/server/operations";
import { draftInput, subscribeInput, type DraftInput } from "./schemas";

export const getReleases: GetReleases<void, { releases: Release[] }> = async (
  _args,
  context,
) => {
  if (!context.user) throw new HttpError(401);
  const releases = await context.entities.Release.findMany({
    where: { userId: context.user.id },
    orderBy: { createdAt: "desc" },
  });
  return { releases };
};

export const draftRelease: DraftRelease<DraftInput, Release> = async (
  args,
  context,
) => {
  if (!context.user) throw new HttpError(401);
  const parsed = draftInput.safeParse(args);
  if (!parsed.success) throw new HttpError(400, "That draft is missing something.");

  return context.entities.Release.create({
    data: { ...parsed.data, userId: context.user.id },
  });
};

export const publishRelease: PublishRelease<{ id: number }, void> = async (
  { id },
  context,
) => {
  if (!context.user) throw new HttpError(401);
  const { count } = await context.entities.Release.updateMany({
    where: { id, userId: context.user.id, publishedAt: null },
    data: { publishedAt: new Date() },
  });
  if (count === 0) throw new HttpError(404, "No draft with that ID.");
};

export type PublicRelease = Pick<
  Release,
  "id" | "version" | "headline" | "added" | "improved" | "fixed" | "publishedAt"
>;

export const getPublicLog: GetPublicLog<
  { slug: string },
  { releases: PublicRelease[] }
> = async ({ slug }, context) => {
  const owner = await context.entities.User.findUnique({
    where: { slug: String(slug) },
    select: {
      releases: {
        where: { publishedAt: { not: null } },
        orderBy: { publishedAt: "desc" },
        select: {
          id: true,
          version: true,
          headline: true,
          added: true,
          improved: true,
          fixed: true,
          publishedAt: true,
        },
      },
    },
  });
  if (!owner) throw new HttpError(404, "No changelog here.");
  return owner;
};

export const subscribe: Subscribe<{ slug: string; email: string }, void> = async (
  args,
  context,
) => {
  const parsed = subscribeInput.safeParse(args);
  if (!parsed.success) throw new HttpError(400, "That email doesn't look right.");
  const { slug, email } = parsed.data;

  const owner = await context.entities.User.findUnique({ where: { slug } });
  if (!owner) throw new HttpError(404, "No changelog here.");

  const subscriber = await context.entities.Subscriber.upsert({
    where: { userId_email: { userId: owner.id, email } },
    update: {},
    create: { userId: owner.id, email },
  });

  if (!subscriber.confirmedAt) {
    await sendConfirmation.submit(
      { subscriberId: subscriber.id },
      { singletonKey: String(subscriber.id), singletonHours: 1 },
    );
  }
};

export const getSubscription: GetSubscription<
  { token: string },
  { email: string; confirmed: boolean }
> = async ({ token }, context) => {
  const subscriber = await context.entities.Subscriber.findUnique({
    where: { token: String(token) },
  });
  if (!subscriber) throw new HttpError(404, "This link is no longer valid.");
  return { email: subscriber.email, confirmed: subscriber.confirmedAt !== null };
};

export const toggleSubscription: ToggleSubscription<
  { token: string; confirmed: boolean },
  void
> = async ({ token, confirmed }, context) => {
  await context.entities.Subscriber.updateMany({
    where: { token: String(token) },
    data: { confirmedAt: confirmed ? new Date() : null },
  });
};
