"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAccountStore } from "../stores/useAccountStore";

// "/account" goes to Profile when signed in, otherwise to Sign in.
export default function Account() {
  const currentUser = useAccountStore((state) => state.currentUser);
  const router = useRouter();
  useEffect(() => {
    router.replace(currentUser ? "/account/profile" : "/account/signin");
  }, [currentUser, router]);
  return null;
}
