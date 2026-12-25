// src/pages/PublicLogPage.tsx
import { useState, type FormEvent } from "react";
import { useParams } from "react-router";
import { getPublicLog, subscribe, useQuery } from "wasp/client/operations";
import { ReleaseCard } from "../ReleaseCard";

export const PublicLogPage = () => {
  const { slug = "" } = useParams();
  const { data, error } = useQuery(getPublicLog, { slug });
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));
    try {
      await subscribe({ slug, email });
      setMessage("Check your inbox to confirm.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  if (error) return <p className="p-10">{error.message}</p>;

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-5xl font-bold">What shipped</h1>
      <form className="mt-8 mb-12" onSubmit={handleSubmit}>
        <label className="font-bold" htmlFor="email">
          One email on Fridays, only if something shipped
        </label>
        <div className="mt-2 flex gap-2">
          <input className="field" id="email" name="email" type="email" required />
          <button className="btn">Subscribe</button>
        </div>
        <p className="mt-2 min-h-6" role="status">
          {message}
        </p>
      </form>
      {data?.releases.map((release) => (
        <ReleaseCard key={release.id} release={release} />
      ))}
    </main>
  );
};
