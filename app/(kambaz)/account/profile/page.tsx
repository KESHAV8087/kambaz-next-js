"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as client from "../../client";
import { useAccountStore } from "../../stores/useAccountStore";
import { useRequireUser } from "../../useRequireUser";

export default function Profile() {
  const currentUser = useRequireUser();
  const setCurrentUser = useAccountStore((state) => state.setCurrentUser);
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", dob: "", password: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!currentUser) return;
    setForm({
      firstName: currentUser.firstName ?? "",
      lastName: currentUser.lastName ?? "",
      email: currentUser.email ?? "",
      dob: currentUser.dob ? String(currentUser.dob).slice(0, 10) : "",
      password: "",
    });
  }, [currentUser]);

  if (!currentUser) return null;

  const update = async () => {
    setMessage("");
    try {
      const { password, ...rest } = form;
      const user = await client.updateProfile(password ? { ...rest, password } : rest);
      setCurrentUser(user);
      setMessage("Profile saved.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not save profile");
    }
  };

  const signout = async () => {
    try {
      await client.signout();
    } finally {
      setCurrentUser(null);
      router.push("/account/signin");
    }
  };

  const field = "w-full border border-gray-300 rounded px-3 py-2 mb-3";
  return (
    <div id="wd-profile-screen">
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <input id="wd-username" className={`${field} bg-gray-100`} value={currentUser.username} readOnly />
      <input id="wd-password" type="password" placeholder="new password (leave blank to keep)"
        className={field} value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <input id="wd-firstname" placeholder="first name" className={field} value={form.firstName}
        onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
      <input id="wd-lastname" placeholder="last name" className={field} value={form.lastName}
        onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
      <input id="wd-dob" type="date" className={field} value={form.dob}
        onChange={(e) => setForm({ ...form, dob: e.target.value })} />
      <input id="wd-email" type="email" placeholder="email" className={field} value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input id="wd-role" className={`${field} bg-gray-100`}
        value={currentUser.role === "FACULTY" ? "Faculty" : "Student"} readOnly />
      {message && <p className="text-gray-700 mb-2">{message}</p>}
      <button id="wd-update-profile-btn" className="w-full px-4 py-2 bg-blue-600 text-white rounded mb-2"
        onClick={update}>
        Update
      </button>
      <button id="wd-signout-btn" className="w-full px-4 py-2 bg-red-600 text-white rounded" onClick={signout}>
        Sign out
      </button>
    </div>
  );
}
