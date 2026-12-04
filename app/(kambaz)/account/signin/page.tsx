"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import db from "../../database";
import { useAccountStore } from "../../stores/useAccountStore";

export default function Signin() {
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const setCurrentUser = useAccountStore((state) => state.setCurrentUser);
  const router = useRouter();

  const signin = () => {
    const user = db.users.find(
      (u) => u.username === credentials.username && u.password === credentials.password
    );
    if (!user) {
      setError("Invalid username or password");
      return;
    }
    setCurrentUser(user);
    router.push("/dashboard");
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
      />
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <button
        id="wd-signin-btn"
        className="w-full px-4 py-2 bg-blue-600 text-white rounded mb-2"
        onClick={signin}
      >
        Sign in
      </button>
      <Link id="wd-signup-link" href="/account/signup" className="text-blue-700">
        Sign up
      </Link>
    </div>
  );
}
