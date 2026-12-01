"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAccountStore } from "./stores/useAccountStore";

// Returns the signed-in user, or sends the visitor to Sign in.
export function useRequireUser() {
  const currentUser = useAccountStore((state) => state.currentUser);
  const ready = useAccountStore((state) => state.ready);
  const router = useRouter();
  useEffect(() => {
    if (ready && !currentUser) router.replace("/account/signin");
  }, [ready, currentUser, router]);
  return currentUser;
}
