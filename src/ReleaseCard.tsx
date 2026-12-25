// src/ReleaseCard.tsx
import type { ReactNode } from "react";
import type { PublicRelease } from "./operations";

const Group = ({ label, items }: { label: string; items: string[] }) =>
  items.length > 0 && (
    <div className="mt-4 sm:grid sm:grid-cols-[6rem_1fr]">
      <h3 className="font-mono text-sm font-bold">{label}</h3>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );

export const ReleaseCard = ({
  release,
  children,
}: {
  release: PublicRelease;
  children?: ReactNode;
}) => (
  <article className="border-t-2 border-ink py-8">
    <p className="font-mono text-sm">
      <span className="bg-wasp px-2 py-0.5 font-bold">{release.version}</span>{" "}
      {release.publishedAt
        ? release.publishedAt.toLocaleDateString("en", { dateStyle: "long" })
        : "Draft, only you can see this"}
    </p>
    <h2 className="mt-3 text-2xl font-bold text-balance">{release.headline}</h2>
    <Group label="New" items={release.added} />
    <Group label="Improved" items={release.improved} />
    <Group label="Fixed" items={release.fixed} />
    {children}
  </article>
);
