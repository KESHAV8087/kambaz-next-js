"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as client from "../../client";
import { useAccountStore } from "../../stores/useAccountStore";

export default function Signin() {
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const currentUser = useAccountStore((state) => state.currentUser);
  const setCurrentUser = useAccountStore((state) => state.setCurrentUser);
  const router = useRouter();

  useEffect(() => {
    if (currentUser) router.replace("/dashboard");
  }, [currentUser, router]);

  const signin = async () => {
    setError("");
    setBusy(true);
    try {
      const user = await client.signin(credentials.username, credentials.password);
      setCurrentUser(user);
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div id="wd-signin-screen">
      <h1 className="text-2xl font-bold mb-4">Sign in</h1>
      <input
        id="wd-username"
        type="text"
        placeholder="username"
        className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
        value={credentials.username}
        onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
      />
      <input
        id="wd-password"
        type="password"
        placeholder="password"
        className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
        value={credentials.password}
        onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
        onKeyDown={(e) => e.key === "Enter" && signin()}
      />
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <button
        id="wd-signin-btn"
        className="w-full px-4 py-2 bg-blue-600 text-white rounded mb-2 disabled:opacity-60"
        onClick={signin}
        disabled={busy}
      >
        Sign in
      </button>
      <Link id="wd-signup-link" href="/account/signup" className="text-blue-700">
        Sign up
      </Link>
    </div>
  );
}
