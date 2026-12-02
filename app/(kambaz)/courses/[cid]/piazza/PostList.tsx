"use client";
import { useMemo, useState } from "react";
import type { Post } from "./types";
import { groupPosts, plainText, shortTime } from "./utils";

export default function PostList({
  posts,
  selectedId,
  search,
  onSearch,
  onSelect,
  onNewPost,
  onHide,
}: {
  posts: Post[];
  selectedId: string | null;
  search: string;
  onSearch: (value: string) => void;
  onSelect: (id: string) => void;
  onNewPost: () => void;
  onHide: () => void;
}) {
  const groups = useMemo(() => groupPosts(posts), [posts]);
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const toggle = (key: string) =>
    setClosed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <aside id="wd-pazza-post-list" className="w-80 shrink-0 border-r border-gray-300 bg-white flex flex-col">
      <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-2 py-1">
        <button id="wd-pazza-toggle-list" type="button" aria-label="Hide list of posts" title="Hide list of posts"
          className="px-1 text-gray-600 hover:text-gray-900" onClick={onHide}>
          ◀
        </button>
        <span className="text-sm text-gray-500">{posts.length} posts</span>
      </div>
      <div className="flex gap-2 p-2 border-b border-gray-200">
        <button id="wd-pazza-new-post" type="button" onClick={onNewPost}
          className="shrink-0 px-3 py-1.5 rounded bg-[#3b74a6] text-white font-semibold">
          New Post
        </button>
        <input id="wd-pazza-search" type="search" placeholder="Search posts…" aria-label="Search posts"
          className="min-w-0 flex-1 border border-gray-300 rounded px-2 py-1"
          value={search} onChange={(e) => onSearch(e.target.value)} />
      </div>

      <div className="overflow-y-auto">
        {posts.length === 0 && <p className="p-4 text-sm text-gray-600">No posts here yet.</p>}
        {groups.map((group) => {
          const isOpen = !closed.has(group.key);
          return (
            <section key={group.key}>
              <button type="button" aria-expanded={isOpen} onClick={() => toggle(group.key)}
                className="wd-pazza-group w-full text-left px-3 py-1.5 bg-gray-100 border-b border-gray-200 text-xs font-semibold uppercase tracking-wide text-gray-700">
                {isOpen ? "▾" : "▸"} {group.label}
              </button>
              {isOpen && (
                <ul>
                  {group.posts.map((post) => {
                    const selected = post._id === selectedId;
                    return (
                      <li key={post._id}>
                        <button type="button" onClick={() => onSelect(post._id)} aria-current={selected ? "true" : undefined}
                          className={`wd-pazza-post-item w-full text-left px-3 py-2 border-b border-gray-200 flex gap-2 ${selected ? "bg-yellow-100" : "hover:bg-gray-50"}`}>
                          <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${post.viewed ? "bg-transparent" : "bg-[#3b74a6]"}`}
                            aria-label={post.viewed ? undefined : "Unread"} />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline gap-2">
                              <span className={`text-[10px] px-1 rounded shrink-0 ${post.authorRole === "INSTRUCTOR" ? "bg-amber-400 text-gray-900" : "bg-gray-200 text-gray-700"}`}>
                                {post.authorRole === "INSTRUCTOR" ? "Instr" : "Student"}
                              </span>
                              <span className="font-semibold truncate">{post.summary}</span>
                              <span className="ml-auto text-xs text-gray-500 shrink-0">{shortTime(post.createdAt)}</span>
                            </span>
                            <span className="block text-sm text-gray-600 line-clamp-3">{plainText(post.details)}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
