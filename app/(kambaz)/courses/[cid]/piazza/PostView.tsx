"use client";
import { useCallback, useEffect, useState } from "react";
import { SafeHtml } from "../quizzes/RichText";
import ActionsMenu from "./ActionsMenu";
import AnswerSection from "./AnswerSection";
import Discussion from "./Discussion";
import * as api from "./api";
import type { Folder, PazzaRole, PostDetail } from "./types";
import { fullTime, roleLabel } from "./utils";

export default function PostView({
  postId,
  folders,
  myId,
  myRole,
  onEdit,
  onDeleted,
  onChanged,
}: {
  postId: string;
  folders: Folder[];
  myId: string;
  myRole: PazzaRole;
  onEdit: () => void;
  onDeleted: () => void;
  onChanged: () => void;
}) {
  const [detail, setDetail] = useState<PostDetail | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setDetail(await api.findPost(postId));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the post");
    }
  }, [postId]);

  // Opening a post counts a view (once per user) and marks it read.
  useEffect(() => {
    setDetail(null);
    setError("");
    (async () => {
      try {
        await api.viewPost(postId);
      } catch {
        /* the load below reports any problem */
      }
      await load();
      onChanged();
    })();
    // onChanged refreshes the list; re-running on its identity would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId, load]);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!detail) return <p className="p-6 text-gray-600">Loading post…</p>;

  const { post, answers, comments } = detail;
  const canModify = myRole === "INSTRUCTOR" || post.author === myId;
  const folderNames = post.folders.map((id) => folders.find((f) => f._id === id)?.name).filter(Boolean);
  const refresh = async () => {
    await load();
    onChanged();
  };
  const remove = async () => {
    if (!window.confirm("Delete this post and all its answers and discussions?")) return;
    try {
      await api.deletePost(post._id);
      onDeleted();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the post");
    }
  };

  return (
    <article id="wd-pazza-post" className="p-6 space-y-5">
      <div className="border border-gray-300 rounded bg-white">
        <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-gray-200 bg-gray-50">
          <span className="font-semibold capitalize">{post.type === "QUESTION" ? "question" : "note"}</span>
          {post.visibility === "INDIVIDUAL" && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-gray-700 text-white">Private</span>
          )}
          <span id="wd-pazza-post-views" className="ml-auto text-sm px-2 py-0.5 rounded bg-gray-700 text-white">
            {post.views} view{post.views === 1 ? "" : "s"}
          </span>
          {canModify && (
            <>
              <button id="wd-pazza-edit-post" type="button" onClick={onEdit}
                className="text-sm px-2 py-0.5 border border-gray-300 rounded bg-white">
                Edit
              </button>
              <ActionsMenu onEdit={onEdit} onDelete={remove} />
            </>
          )}
        </div>
        <div className="p-4 space-y-3">
          <h2 className="text-3xl font-semibold text-gray-800 break-words">{post.summary}</h2>
          <SafeHtml html={post.details} className="text-gray-900" />
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100 text-sm text-gray-600">
            {folderNames.map((name) => (
              <span key={name} className="px-2 py-0.5 rounded bg-gray-100 text-gray-800">{name}</span>
            ))}
            <span className="ml-auto">
              Posted by <b>{post.authorName}</b> ({roleLabel(post.authorRole)}) on {fullTime(post.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {post.type === "QUESTION" && (
        <>
          <AnswerSection postId={post._id} kind="STUDENT" myRole={myRole} myId={myId}
            answer={answers.find((a) => a.authorRole === "STUDENT")} onChanged={refresh} />
          <AnswerSection postId={post._id} kind="INSTRUCTOR" myRole={myRole} myId={myId}
            answer={answers.find((a) => a.authorRole === "INSTRUCTOR")} onChanged={refresh} />
        </>
      )}

      <Discussion postId={post._id} postAuthor={post.author} comments={comments}
        myId={myId} myRole={myRole} onChanged={refresh} />
    </article>
  );
}
