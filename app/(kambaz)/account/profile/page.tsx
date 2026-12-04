"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccountStore, type User } from "../../stores/useAccountStore";

export default function Profile() {
  const currentUser = useAccountStore((state) => state.currentUser);
  const setCurrentUser = useAccountStore((state) => state.setCurrentUser);
  const router = useRouter();
  const [profile, setProfile] = useState<User | null>(currentUser);

  useEffect(() => {
    if (!currentUser) {
      router.replace("/account/signin");
    }
  }, [currentUser, router]);

  if (!currentUser || !profile) return null;

  const signout = () => {
    setCurrentUser(null);
    router.push("/account/signin");
  };

  return (
    <div id="wd-profile-screen">
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <input id="wd-username" className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
        value={profile.username} onChange={(e) => setProfile({ ...profile, username: e.target.value })} />
      <input id="wd-password" type="password" className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
        value={profile.password} onChange={(e) => setProfile({ ...profile, password: e.target.value })} />
      <input id="wd-firstname" className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
        value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
      <input id="wd-lastname" className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
        value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
      <input id="wd-dob" type="date" className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
        value={profile.dob} onChange={(e) => setProfile({ ...profile, dob: e.target.value })} />
      <input id="wd-email" type="email" className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
        value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
      <select id="wd-role" className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
        value={profile.role} onChange={(e) => setProfile({ ...profile, role: e.target.value })}>
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
        <option value="FACULTY">Faculty</option>
        <option value="STUDENT">Student</option>
        <option value="TA">TA</option>
      </select>
      <button id="wd-update-profile-btn" className="w-full px-4 py-2 bg-blue-600 text-white rounded mb-2"
        onClick={() => setCurrentUser(profile)}>
        Update
      </button>
      <button id="wd-signout-btn" className="w-full px-4 py-2 bg-red-600 text-white rounded" onClick={signout}>
        Sign out
      </button>
    </div>
  );
}
