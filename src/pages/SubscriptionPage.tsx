// src/pages/SubscriptionPage.tsx
import { useParams } from "react-router";
import { getSubscription, toggleSubscription, useQuery } from "wasp/client/operations";

export const SubscriptionPage = () => {
  const { token = "" } = useParams();
  const { data, error } = useQuery(getSubscription, { token });

  if (error) return <p className="p-10">{error.message}</p>;
  if (!data) return <p className="p-10">Loading…</p>;

  return (
    <main className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-3xl font-bold">
        {data.confirmed ? "You're subscribed" : "Get the Friday digest?"}
      </h1>
      <p className="my-6">{data.email}</p>
      <button
        className="btn"
        onClick={() => toggleSubscription({ token, confirmed: !data.confirmed })}
      >
        {data.confirmed ? "Unsubscribe" : "Confirm subscription"}
      </button>
    </main>
  );
};
