"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as client from "../../client";
import { useAccountStore } from "../../stores/useAccountStore";
import type { Role } from "../../types";

export default function Signup() {
  const [form, setForm] = useState({
    username: "",
    password: "",
    verify: "",
    firstName: "",
    lastName: "",
    role: "STUDENT" as Role,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const setCurrentUser = useAccountStore((state) => state.setCurrentUser);
  const router = useRouter();

  const signup = async () => {
    setError("");
    if (!form.username || !form.password) {
      setError("Enter a username and password.");
      return;
    }
    if (form.password !== form.verify) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const user = await client.signup({
        username: form.username,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        role: form.role,
      });
      setCurrentUser(user);
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  };

  const field = "w-full border border-gray-300 rounded px-3 py-2 mb-3";
  return (
    <div id="wd-signup-screen">
      <h1 className="text-2xl font-bold mb-4">Sign up</h1>
      <input id="wd-username" type="text" placeholder="username" className={field}
        value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
      <input id="wd-password" type="password" placeholder="password" className={field}
        value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <input id="wd-password-verify" type="password" placeholder="verify password" className={field}
        value={form.verify} onChange={(e) => setForm({ ...form, verify: e.target.value })} />
      <input id="wd-signup-firstname" type="text" placeholder="first name" className={field}
        value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
      <input id="wd-signup-lastname" type="text" placeholder="last name" className={field}
        value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
      <label htmlFor="wd-signup-role" className="block text-sm text-gray-700 mb-1">I am a</label>
      <select id="wd-signup-role" className={field} value={form.role}
        onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <button id="wd-signup-btn" onClick={signup} disabled={busy}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded mb-2 disabled:opacity-60">
        Sign up
      </button>
      <Link id="wd-signin-link" href="/account/signin" className="text-blue-700">Sign in</Link>
    </div>
  );
}
