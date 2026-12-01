"use client";
import { useEffect } from "react";
import * as client from "./client";
import { useAccountStore } from "./stores/useAccountStore";

// Restores the signed-in user from the server session after a page refresh.
export default function Session({ children }: { children: React.ReactNode }) {
  const ready = useAccountStore((state) => state.ready);
  const setCurrentUser = useAccountStore((state) => state.setCurrentUser);

  useEffect(() => {
    if (ready) return;
    client
      .profile()
      .then((user) => setCurrentUser(user))
      .catch(() => setCurrentUser(null));
  }, [ready, setCurrentUser]);

  if (!ready) {
    return <p className="p-6 text-gray-600">Loading…</p>;
  }
  return <>{children}</>;
}
