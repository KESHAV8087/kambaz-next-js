"use client";
import { useEffect, useState } from "react";
import { HTTP_SERVER } from "../lab5/server";

type User = { _id: string; firstName?: string; lastName?: string; username: string; role: string; email?: string };
const USERS = `${HTTP_SERVER}/api/users`;

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const load = async (query = "") => {
    setError("");
    try {
      const response = await fetch(`${USERS}${query}`);
      setUsers(await response.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filterByRole = (next: string) => {
    setRole(next);
    setName("");
    void load(next ? `?role=${encodeURIComponent(next)}` : "");
  };
  const filterByName = (next: string) => {
    setName(next);
    setRole("");
    void load(next ? `?name=${encodeURIComponent(next)}` : "");
  };
  const createUser = async () => {
    const response = await fetch(USERS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: "New", lastName: `User ${users.length + 1}`, username: `newuser${Date.now()}`,
        password: "password123", section: "S101", role: "STUDENT",
      }),
    });
    const user = await response.json();
    setUsers((list) => [...list, user]);
  };
  const deleteUser = async (id: string) => {
    await fetch(`${USERS}/${id}`, { method: "DELETE" });
    setUsers((list) => list.filter((u) => u._id !== id));
  };

  return (
    <section id="wd-lab6-users" className="mb-8">
      <h3 className="text-xl font-semibold mb-2">Users</h3>
      <div className="flex flex-wrap gap-2 mb-3">
        <button type="button" onClick={createUser} className="wd-add-people px-3 py-1 rounded bg-red-600 text-white">+ Users</button>
        <input value={name} onChange={(e) => filterByName(e.target.value)} placeholder="Search people"
          className="wd-filter-by-name border border-gray-300 rounded px-2 py-1" />
        <select value={role} onChange={(e) => filterByRole(e.target.value)} aria-label="Filter by role"
          className="wd-select-role border border-gray-300 rounded px-2 py-1">
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <div className="overflow-x-auto">
        <table className="w-full max-w-3xl border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300">
              <th className="p-2">Name</th>
              <th className="p-2">Username</th>
              <th className="p-2">Role</th>
              <th className="p-2">Email</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="odd:bg-gray-50">
                <td className="p-2">{u.firstName} {u.lastName}</td>
                <td className="p-2">{u.username}</td>
                <td className="p-2">{u.role}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">
                  <button type="button" onClick={() => deleteUser(u._id)} className="px-2 py-0.5 rounded bg-red-600 text-white">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
