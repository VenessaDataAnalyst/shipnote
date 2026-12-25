// src/jobs.ts
import type { Release } from "wasp/entities";
import { config } from "wasp/server";
import { emailSender } from "wasp/server/email";
import {
  sendDigest as sendDigestJob,
  type SendConfirmation,
  type SendDigest,
  type WeeklyDigest,
} from "wasp/server/jobs";

const subscriptionUrl = (token: string) =>
  `${config.frontendUrl}/subscription/${token}`;

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const toText = (release: Release) =>
  [
    `${release.version}: ${release.headline}`,
    ...release.added.map((line) => `  New: ${line}`),
    ...release.improved.map((line) => `  Improved: ${line}`),
    ...release.fixed.map((line) => `  Fixed: ${line}`),
  ].join("\n");

export const sendConfirmation: SendConfirmation<
  { subscriberId: number },
  void
> = async ({ subscriberId }, { entities }) => {
  const subscriber = await entities.Subscriber.findUnique({
    where: { id: subscriberId },
  });
  if (!subscriber || subscriber.confirmedAt) return;

  const url = subscriptionUrl(subscriber.token);
  await emailSender.send({
    to: subscriber.email,
    subject: "Confirm your subscription",
    text: `Confirm here: ${url}\n\nDidn't sign up? Ignore this and you won't hear from us.`,
    html: `<p><a href="${url}">Confirm your subscription</a></p><p>Didn't sign up? Ignore this and you won't hear from us.</p>`,
  });
};

export const weeklyDigest: WeeklyDigest<{}, void> = async (_args, { entities }) => {
  const pending = { publishedAt: { not: null }, digestedAt: null };
  const owners = await entities.User.findMany({
    where: { releases: { some: pending } },
    include: {
      releases: { where: pending, select: { id: true } },
      subscribers: { where: { confirmedAt: { not: null } } },
    },
  });

  for (const owner of owners) {
    const releaseIds = owner.releases.map(({ id }) => id);
    for (const { id: subscriberId } of owner.subscribers) {
      await sendDigestJob.submit({ subscriberId, releaseIds });
    }
    await entities.Release.updateMany({
      where: { id: { in: releaseIds } },
      data: { digestedAt: new Date() },
    });
  }
};

export const sendDigest: SendDigest<
  { subscriberId: number; releaseIds: number[] },
  void
> = async ({ subscriberId, releaseIds }, { entities }) => {
  const subscriber = await entities.Subscriber.findUnique({
    where: { id: subscriberId },
  });
  if (!subscriber?.confirmedAt) return; // They left between Friday and now.

  const releases = await entities.Release.findMany({
    where: { id: { in: releaseIds } },
    orderBy: { publishedAt: "asc" },
  });
  const body = releases.map(toText).join("\n\n");
  const url = subscriptionUrl(subscriber.token);

  await emailSender.send({
    to: subscriber.email,
    subject: `What shipped this week: ${releases.map((r) => r.version).join(", ")}`,
    text: `${body}\n\nUnsubscribe: ${url}`,
    html: `<pre style="font:15px/1.6 system-ui;white-space:pre-wrap">${escapeHtml(body)}</pre><p><a href="${url}">Unsubscribe</a></p>`,
  });
};
