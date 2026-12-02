"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import * as api from "../api";
import PazzaNav from "../PazzaNav";
import type { Folder } from "../types";
import { usePazzaCourse } from "../usePazzaCourse";

const TABS = [
  "General Settings", "Customize Q&A", "Manage Folders", "Manage Enrollment",
  "Create Groups", "Customize Course Page", "Pazza Network",
];

function FolderRow({
  folder,
  checked,
  onCheck,
  onRename,
}: {
  folder: Folder;
  checked: boolean;
  onCheck: (checked: boolean) => void;
  onRename: (name: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(folder.name);
  const [error, setError] = useState("");

  const save = async () => {
    setError("");
    try {
      await onRename(name.trim());
      setEditing(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not rename");
    }
  };

  return (
    <li className="wd-pazza-folder-row flex flex-wrap items-center gap-3 px-3 py-2 border-b border-gray-200">
      <input type="checkbox" aria-label={`Select ${folder.name}`} checked={checked} onChange={(e) => onCheck(e.target.checked)} />
      {editing ? (
        <>
          <input aria-label="Folder name" className="border border-gray-300 rounded px-2 py-1"
            value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && save()} />
          <button type="button" className="px-3 py-1 rounded bg-[#3b74a6] text-white text-sm" onClick={save}>Save</button>
          <button type="button" className="px-3 py-1 rounded bg-gray-200 text-sm"
            onClick={() => { setName(folder.name); setEditing(false); setError(""); }}>
            Cancel
          </button>
        </>
      ) : (
        <>
          <span className="min-w-32 font-medium">{folder.name}</span>
          <button type="button" className="px-3 py-1 rounded border border-gray-300 text-sm bg-white"
            onClick={() => { setName(folder.name); setEditing(true); }}>
            Edit
          </button>
        </>
      )}
      {error && <span className="text-red-600 text-sm">{error}</span>}
    </li>
  );
}

export default function ManageClass() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser, course, isInstructor, userName } = usePazzaCourse(cid);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");

  // Only instructors may be here; students are sent back to Q & A.
  useEffect(() => {
    if (course && currentUser && !isInstructor) router.replace(`/courses/${cid}/piazza`);
  }, [course, currentUser, isInstructor, router, cid]);

  useEffect(() => {
    if (isInstructor) api.findFolders(cid).then(setFolders).catch((e) => setError(e.message));
  }, [cid, isInstructor]);

  if (!currentUser || !course) return null;
  if (!isInstructor) return <p className="text-gray-600">Only instructors can manage the class.</p>;

  const run = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const add = () => run(async () => {
    if (!newName.trim()) throw new Error("Type a folder name first.");
    const folder = await api.addFolder(cid, newName.trim());
    setFolders((list) => [...list, folder]);
    setNewName("");
  });

  const removeSelected = () => run(async () => {
    if (!window.confirm(`Delete ${selected.size} folder${selected.size === 1 ? "" : "s"}? Posts stay, but lose these folders.`)) return;
    setFolders(await api.deleteFolders(cid, [...selected]));
    setSelected(new Set());
  });

  return (
    <div id="wd-pazza" className="border border-gray-300 bg-gray-50 min-w-0">
      <PazzaNav cid={cid} course={course} active="manage" isInstructor userName={userName} />
      <div className="flex flex-wrap gap-1 border-b border-gray-300 bg-white px-3 pt-2" role="tablist">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={t === "Manage Folders"} disabled={t !== "Manage Folders"}
            className={`px-3 py-2 text-sm rounded-t ${t === "Manage Folders"
              ? "border border-b-white border-gray-300 -mb-px bg-white font-semibold text-[#3b74a6]"
              : "text-gray-400 cursor-not-allowed"}`}>
            {t}
          </button>
        ))}
      </div>

      <section id="wd-pazza-manage-folders" className="p-6 max-w-2xl" aria-labelledby="wd-pazza-manage-title">
        <h2 id="wd-pazza-manage-title" className="text-2xl font-semibold mb-1">Configure Class Folders</h2>
        <p className="text-gray-600 mb-4">Folders organize posts. Every post needs at least one folder.</p>

        <div className="flex gap-2 mb-4">
          <input id="wd-pazza-new-folder" aria-label="New folder name" placeholder="Add a folder, for example hw7"
            className="flex-1 border border-gray-300 rounded px-3 py-2 bg-white"
            value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
          <button id="wd-pazza-add-folder" type="button" onClick={add} className="px-4 py-2 rounded bg-[#3b74a6] text-white font-semibold">
            Add Folder
          </button>
        </div>
        {error && <p className="text-red-600 mb-3">{error}</p>}

        <ul className="border border-gray-300 rounded bg-white">
          {folders.map((f) => (
            <FolderRow
              key={f._id}
              folder={f}
              checked={selected.has(f._id)}
              onCheck={(on) =>
                setSelected((prev) => {
                  const next = new Set(prev);
                  if (on) next.add(f._id);
                  else next.delete(f._id);
                  return next;
                })
              }
              onRename={async (name) => {
                const updated = await api.renameFolder(f._id, name);
                setFolders((list) => list.map((x) => (x._id === f._id ? updated : x)));
              }}
            />
          ))}
          {folders.length === 0 && <li className="px-3 py-4 text-gray-600">No folders yet.</li>}
        </ul>

        <button id="wd-pazza-delete-folders" type="button" disabled={selected.size === 0} onClick={removeSelected}
          className="mt-4 px-4 py-2 rounded bg-red-600 text-white disabled:opacity-50">
          Delete selected folders
        </button>
      </section>
    </div>
  );
}
