"use client";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import * as api from "./api";
import Glance from "./Glance";
import PazzaNav from "./PazzaNav";
import PostForm from "./PostForm";
import PostList from "./PostList";
import PostView from "./PostView";
import type { Folder, Post } from "./types";
import { usePazzaCourse } from "./usePazzaCourse";
import { plainText } from "./utils";

function PazzaQA() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const params = useSearchParams();
  const { currentUser, course, isInstructor, userName, error: courseError } = usePazzaCourse(cid);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [folder, setFolder] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [listOpen, setListOpen] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const selectedId = params.get("post");
  const editId = params.get("edit");
  const creating = params.get("new") === "1";
  const base = `/courses/${cid}/piazza`;

  const loadPosts = useCallback(async () => {
    try {
      setPosts(await api.findPosts(cid));
      setRefreshKey((k) => k + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load posts");
    }
  }, [cid]);

  useEffect(() => {
    if (!currentUser) return;
    api.findFolders(cid).then(setFolders).catch((e) => setError(e instanceof Error ? e.message : "Could not load folders"));
    loadPosts();
  }, [cid, currentUser, loadPosts]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (!folder || p.folders.includes(folder)) &&
        (!q || p.summary.toLowerCase().includes(q) || plainText(p.details).toLowerCase().includes(q))
    );
  }, [posts, folder, search]);

  if (!currentUser) return null;
  if (courseError) return <p className="text-red-600">{courseError}</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  const myRole = isInstructor ? "INSTRUCTOR" : "STUDENT";
  const editing = editId ? posts.find((p) => p._id === editId) : undefined;
  const go = (query = "") => router.push(query ? `${base}?${query}` : base);

  let main: React.ReactNode;
  if (creating || editing) {
    main = (
      <PostForm
        key={editing?._id ?? "new"}
        cid={cid}
        folders={folders}
        isInstructor={isInstructor}
        existing={editing}
        onSaved={async (post) => {
          await loadPosts();
          setFolder(null);
          setSearch("");
          go(`post=${post._id}`);
        }}
        onCancel={() => go(editing ? `post=${editing._id}` : "")}
      />
    );
  } else if (selectedId) {
    main = (
      <PostView
        key={selectedId}
        postId={selectedId}
        folders={folders}
        myId={currentUser._id}
        myRole={myRole}
        onEdit={() => go(`edit=${selectedId}`)}
        onDeleted={async () => {
          await loadPosts();
          go();
        }}
        onChanged={loadPosts}
      />
    );
  } else {
    main = <Glance cid={cid} refreshKey={refreshKey} />;
  }

  return (
    <div id="wd-pazza" className="border border-gray-300 bg-gray-50 min-w-0">
      <PazzaNav cid={cid} course={course} active="qa" isInstructor={isInstructor} userName={userName}>
        <div id="wd-pazza-folders" className="flex flex-wrap items-center gap-1 bg-gray-200 border-b border-gray-300 px-3 py-1 text-sm">
          <button type="button" onClick={() => setFolder(null)} aria-pressed={folder === null}
            className={`px-2 py-0.5 rounded ${folder === null ? "bg-white font-semibold underline" : "hover:bg-gray-100"}`}>
            All
          </button>
          {folders.map((f) => {
            const count = posts.filter((p) => p.folders.includes(f._id) && !p.viewed).length;
            return (
              <button key={f._id} type="button" onClick={() => setFolder(folder === f._id ? null : f._id)}
                aria-pressed={folder === f._id}
                className={`wd-pazza-folder px-2 py-0.5 rounded ${folder === f._id ? "bg-white font-semibold underline text-[#3b74a6]" : "hover:bg-gray-100"}`}>
                {f.name}
                {count > 0 && <span className="ml-1 text-xs px-1 rounded bg-[#3b74a6] text-white">{count}</span>}
              </button>
            );
          })}
        </div>
      </PazzaNav>

      <div className="flex min-h-[70vh]">
        {listOpen ? (
          <PostList
            posts={visible}
            selectedId={selectedId ?? editId}
            search={search}
            onSearch={setSearch}
            onSelect={(id) => go(`post=${id}`)}
            onNewPost={() => go("new=1")}
            onHide={() => setListOpen(false)}
          />
        ) : (
          <div className="border-r border-gray-300 bg-gray-50">
            <button id="wd-pazza-toggle-list" type="button" aria-label="Show list of posts" title="Show list of posts"
              className="px-1 py-1 text-gray-600 hover:text-gray-900" onClick={() => setListOpen(true)}>
              ▶
            </button>
          </div>
        )}
        <div className="flex-1 min-w-0">{main}</div>
      </div>
    </div>
  );
}

export default function PazzaPage() {
  return (
    <Suspense fallback={<p className="text-gray-600">Loading Pazza…</p>}>
      <PazzaQA />
    </Suspense>
  );
}
