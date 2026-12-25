// src/pages/DashboardPage.tsx
import { Link } from "react-router";
import type { AuthUser } from "wasp/auth";
import { logout } from "wasp/client/auth";
import { getReleases, publishRelease, useQuery } from "wasp/client/operations";
import { ReleaseCard } from "../ReleaseCard";

export const DashboardPage = ({ user }: { user: AuthUser }) => {
  const { data, error, isLoading } = useQuery(getReleases);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <header className="mb-10 flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <h1 className="mr-auto text-xl font-bold">ShipNote</h1>
        <Link className="underline" to={`/log/${user.slug}`}>
          Public page
        </Link>
        <Link className="underline" to="/agents">
          Agents
        </Link>
        <button className="underline" onClick={() => logout()}>
          Log out
        </button>
      </header>

      {isLoading && <p>Loading releases…</p>}
      {error && <p role="alert">{error.message}</p>}
      {data?.releases.length === 0 && (
        <p>Nothing here yet. Connect your coding agent and ask it to draft a release.</p>
      )}
      {data?.releases.map((release) => (
        <ReleaseCard key={release.id} release={release}>
          {!release.publishedAt && (
            <button className="btn mt-6" onClick={() => publishRelease({ id: release.id })}>
              Publish {release.version}
            </button>
          )}
        </ReleaseCard>
      ))}
    </main>
  );
};
