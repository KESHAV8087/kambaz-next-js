"use client";
import { useState } from "react";
import ActionsMenu from "./ActionsMenu";
import * as api from "./api";
import type { Comment, PazzaRole } from "./types";
import { fullTime, roleLabel } from "./utils";

type Ctx = {
  postId: string;
  postAuthor: string;
  all: Comment[];
  myId: string;
  myRole: PazzaRole;
  onChanged: () => void;
};

function ReplyBox({ ctx, parent, placeholder, onDone }: { ctx: Ctx; parent?: string; placeholder: string; onDone?: () => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const send = async () => {
    if (!text.trim()) return;
    setError("");
    try {
      await api.createComment(ctx.postId, text.trim(), parent);
      setText("");
      onDone?.();
      ctx.onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not post");
    }
  };
  return (
    <div className="space-y-1">
      <textarea aria-label={placeholder} placeholder={placeholder} rows={2}
        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
        value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex gap-2">
        <button type="button" className="px-3 py-1 rounded bg-[#3b74a6] text-white text-sm disabled:opacity-50"
          disabled={!text.trim()} onClick={send}>
          {parent ? "Reply" : "Start discussion"}
        </button>
        {onDone && (
          <button type="button" className="px-3 py-1 rounded bg-gray-200 text-sm" onClick={onDone}>Cancel</button>
        )}
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
    </div>
  );
}

function CommentNode({ comment, ctx, depth }: { comment: Comment; ctx: Ctx; depth: number }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment.text);
  const [replying, setReplying] = useState(false);
  const [error, setError] = useState("");
  const children = ctx.all.filter((c) => c.parent === comment._id);
  const isTop = comment.parent === null;
  const canModify = ctx.myRole === "INSTRUCTOR" || comment.author === ctx.myId;
  const canResolve = canModify || ctx.postAuthor === ctx.myId;

  const run = async (action: () => Promise<unknown>) => {
    setError("");
    try {
      await action();
      setEditing(false);
      ctx.onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  return (
    <div className={`wd-pazza-comment ${isTop ? "border border-gray-300 rounded bg-white p-3" : "border-l-2 border-gray-200 pl-3 mt-3"}`}>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {isTop && (
          <span className="inline-flex rounded overflow-hidden border border-gray-300" role="group" aria-label="Discussion status">
            {[false, true].map((value) => (
              <button key={String(value)} type="button" disabled={!canResolve} aria-pressed={comment.resolved === value}
                className={`px-2 py-0.5 text-xs ${comment.resolved === value
                  ? value ? "bg-green-600 text-white" : "bg-orange-500 text-white"
                  : "bg-white text-gray-700"} disabled:cursor-not-allowed`}
                onClick={() => comment.resolved !== value && run(() => api.updateComment(comment._id, { resolved: value }))}>
                {value ? "Resolved" : "Unresolved"}
              </button>
            ))}
          </span>
        )}
        <span className="font-semibold">{comment.authorName}</span>
        <span className="text-xs px-1 rounded bg-gray-100 text-gray-700">{roleLabel(comment.authorRole)}</span>
        <span className="text-gray-500">{fullTime(comment.createdAt)}</span>
        {canModify && !editing && (
          <span className="ml-auto">
            <ActionsMenu
              onEdit={() => { setText(comment.text); setEditing(true); }}
              onDelete={() =>
                window.confirm(children.length ? "Delete this and all replies to it?" : "Delete this?") &&
                run(() => api.deleteComment(comment._id))
              }
            />
          </span>
        )}
      </div>

      {editing ? (
        <div className="mt-2 space-y-1">
          <textarea aria-label="Edit text" rows={2} className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
            value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex gap-2">
            <button type="button" className="px-3 py-1 rounded bg-[#3b74a6] text-white text-sm"
              onClick={() => text.trim() && run(() => api.updateComment(comment._id, { text: text.trim() }))}>
              Save
            </button>
            <button type="button" className="px-3 py-1 rounded bg-gray-200 text-sm" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <p className="mt-1 whitespace-pre-wrap">{comment.text}</p>
      )}
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {children.map((child) => (
        <CommentNode key={child._id} comment={child} ctx={ctx} depth={depth + 1} />
      ))}

      <div className="mt-2">
        {isTop ? (
          <ReplyBox ctx={ctx} parent={comment._id} placeholder="Reply to this followup discussion" />
        ) : replying ? (
          <ReplyBox ctx={ctx} parent={comment._id} placeholder={`Reply to ${comment.authorName}`} onDone={() => setReplying(false)} />
        ) : (
          <button type="button" className="text-sm text-blue-700" onClick={() => setReplying(true)}>Reply</button>
        )}
      </div>
    </div>
  );
}

export default function Discussion(props: Omit<Ctx, "all"> & { comments: Comment[] }) {
  const ctx: Ctx = { ...props, all: props.comments };
  const top = props.comments.filter((c) => c.parent === null);
  return (
    <section id="wd-pazza-followups" aria-labelledby="wd-pazza-followups-title" className="space-y-3">
      <h3 id="wd-pazza-followups-title" className="font-semibold text-lg">
        {top.length} Followup Discussion{top.length === 1 ? "" : "s"}
      </h3>
      {top.map((c) => (
        <CommentNode key={c._id} comment={c} ctx={ctx} depth={0} />
      ))}
      <div className="border border-dashed border-gray-300 rounded p-3 bg-gray-50">
        <ReplyBox ctx={ctx} placeholder="Start a new followup discussion" />
      </div>
    </section>
  );
}
