"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import * as api from "./api";
import RichEditor from "./RichEditor";
import type { CourseUser, Folder, Post, PostInput, PostType } from "./types";
import { plainText } from "./utils";

type Errors = Partial<Record<"folders" | "summary" | "details" | "visibility" | "form", string>>;

const empty: PostInput = {
  type: "QUESTION",
  summary: "",
  details: "",
  folders: [],
  visibility: "CLASS",
  visibleTo: [],
  visibleToInstructors: false,
};

export default function PostForm({
  cid,
  folders,
  isInstructor,
  existing,
  onSaved,
  onCancel,
}: {
  cid: string;
  folders: Folder[];
  isInstructor: boolean;
  existing?: Post;
  onSaved: (post: Post) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<PostInput>(() =>
    existing
      ? {
          type: existing.type,
          summary: existing.summary,
          details: existing.details,
          folders: existing.folders,
          visibility: existing.visibility,
          visibleTo: existing.visibleTo,
          visibleToInstructors: existing.visibleToInstructors,
        }
      : empty
  );
  const [users, setUsers] = useState<CourseUser[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.findUsers(cid).then(setUsers).catch(() => setUsers([]));
  }, [cid]);

  const set = <K extends keyof PostInput>(key: K, value: PostInput[K]) => setForm((f) => ({ ...f, [key]: value }));
  const toggleIn = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (form.folders.length === 0) e.folders = "Select at least one folder.";
    if (!form.summary.trim()) e.summary = "Summary is required.";
    else if (form.summary.length > 100) e.summary = "Summary must be 100 characters or fewer.";
    if (!plainText(form.details)) e.details = "Details are required.";
    if (form.visibility === "INDIVIDUAL" && form.visibleTo.length === 0 && !form.visibleToInstructors) {
      e.visibility = "Choose at least one person, or Instructors.";
    }
    return e;
  };

  const submit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const saved = existing ? await api.updatePost(existing._id, form) : await api.createPost(cid, form);
      onSaved(saved);
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Could not save the post" });
      setSaving(false);
    }
  };

  const label = "font-semibold w-32 shrink-0";
  const fieldError = (msg?: string) => (msg ? <p className="text-red-600 text-sm mt-1" role="alert">{msg}</p> : null);
  const typeTab = (type: PostType, text: string) => (
    <button type="button" role="tab" aria-selected={form.type === type}
      className={`px-4 py-2 rounded-t border ${form.type === type ? "bg-white border-gray-300 border-b-white font-semibold" : "bg-gray-100 border-transparent text-gray-700"}`}
      onClick={() => set("type", type)}>
      {text}
    </button>
  );

  return (
    <div id="wd-pazza-post-form" className="p-6 space-y-5">
      <h2 className="text-xl font-semibold">{existing ? "Edit Post" : "New Post"}</h2>

      <div className="flex items-end gap-1 border-b border-gray-300" role="tablist" aria-label="Post type">
        {typeTab("QUESTION", "Question")}
        {typeTab("NOTE", "Note")}
      </div>

      <div className="flex flex-col sm:flex-row gap-3" role="group" aria-labelledby="wd-pazza-post-to-label">
        <span id="wd-pazza-post-to-label" className={label}>Post to</span>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2">
              <input type="radio" name="post-to" checked={form.visibility === "CLASS"} onChange={() => set("visibility", "CLASS")} />
              Entire Class
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="post-to" checked={form.visibility === "INDIVIDUAL"} onChange={() => set("visibility", "INDIVIDUAL")} />
              Individual Students / Instructors
            </label>
          </div>
          {form.visibility === "INDIVIDUAL" && (
            <div id="wd-pazza-post-to-users" className="border border-gray-300 rounded max-h-48 overflow-y-auto p-2 space-y-1 bg-white">
              <label className="flex items-center gap-2 font-semibold">
                <input type="checkbox" checked={form.visibleToInstructors}
                  onChange={(e) => set("visibleToInstructors", e.target.checked)} />
                Instructors
              </label>
              {users.map((u) => (
                <label key={u._id} className="flex items-center gap-2">
                  <input type="checkbox" checked={form.visibleTo.includes(u._id)}
                    onChange={() => set("visibleTo", toggleIn(form.visibleTo, u._id))} />
                  {u.name} <span className="text-xs text-gray-500">({u.role === "INSTRUCTOR" ? "Instructor" : "Student"})</span>
                </label>
              ))}
            </div>
          )}
          {fieldError(errors.visibility)}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3" role="group" aria-labelledby="wd-pazza-folders-label">
          <span id="wd-pazza-folders-label" className={label}>Select Folder(s)</span>
          <div>
            <div className="flex flex-wrap gap-2">
              {folders.map((f) => {
                const on = form.folders.includes(f._id);
                return (
                  <button key={f._id} type="button" aria-pressed={on}
                    className={`px-2 py-0.5 rounded border text-sm ${on ? "bg-[#3b74a6] text-white border-[#3b74a6]" : "bg-white border-gray-300 text-gray-800"}`}
                    onClick={() => set("folders", toggleIn(form.folders, f._id))}>
                    {f.name}
                  </button>
                );
              })}
            </div>
            {isInstructor && (
              <Link href={`/courses/${cid}/piazza/manage`} className="inline-block mt-2 text-sm text-blue-700">
                Manage and reorder folders
              </Link>
            )}
            {fieldError(errors.folders)}
          </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="wd-pazza-summary" className={label}>Summary</label>
        <div className="flex-1">
          <input id="wd-pazza-summary" maxLength={100} className="w-full border border-gray-300 rounded px-3 py-2"
            placeholder="Enter a one line summary, 100 characters or less"
            value={form.summary} onChange={(e) => set("summary", e.target.value)} />
          <p className="text-xs text-gray-500 mt-1">{form.summary.length}/100</p>
          {fieldError(errors.summary)}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <span className={label}>Details</span>
        <div className="flex-1 min-w-0">
          <RichEditor id="wd-pazza-details" value={form.details} onChange={(html) => set("details", html)} />
          {fieldError(errors.details)}
        </div>
      </div>

      {fieldError(errors.form)}
      <div className="flex gap-2">
        <button id="wd-pazza-submit-post" type="button" disabled={saving} onClick={submit}
          className="px-4 py-2 rounded bg-[#3b74a6] text-white font-semibold disabled:opacity-60">
          {existing ? "Save Changes" : form.type === "QUESTION" ? "Post My Question" : "Post My Note"}
        </button>
        <button id="wd-pazza-cancel-post" type="button" onClick={onCancel} className="px-4 py-2 rounded bg-gray-200">
          Cancel
        </button>
      </div>
    </div>
  );
}
