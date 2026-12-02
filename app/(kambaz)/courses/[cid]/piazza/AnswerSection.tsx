"use client";
import { useState } from "react";
import { SafeHtml } from "../quizzes/RichText";
import ActionsMenu from "./ActionsMenu";
import * as api from "./api";
import RichEditor from "./RichEditor";
import type { Answer, PazzaRole } from "./types";
import { fullTime, plainText } from "./utils";

// One section ("Students' Answer" or "Instructors' Answer") of a question.
export default function AnswerSection({
  postId,
  kind,
  answer,
  myRole,
  myId,
  onChanged,
}: {
  postId: string;
  kind: PazzaRole;
  answer: Answer | undefined;
  myRole: PazzaRole;
  myId: string;
  onChanged: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const title = kind === "STUDENT" ? "Students' Answer" : "Instructors' Answer";
  const canModify = !!answer && (myRole === "INSTRUCTOR" || answer.author === myId);

  const run = async (action: () => Promise<unknown>) => {
    setError("");
    try {
      await action();
      setEditing(false);
      setDraft("");
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const submit = () => {
    if (!plainText(draft)) return setError("The answer cannot be empty.");
    return run(() => (answer ? api.updateAnswer(answer._id, draft) : api.createAnswer(postId, draft)));
  };

  return (
    <section className={`wd-pazza-answer border border-gray-300 rounded bg-white border-l-4 ${kind === "INSTRUCTOR" ? "border-l-amber-400" : "border-l-[#3b74a6]"}`}
      aria-label={title}>
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-gray-50 border-b border-gray-200">
        <h3 className="font-semibold">{title}</h3>
        {answer && canModify && !editing && (
          <div className="flex items-center gap-2">
            <button type="button" className="text-sm px-2 py-0.5 border border-gray-300 rounded bg-white"
              onClick={() => { setDraft(answer.text); setEditing(true); }}>
              Edit
            </button>
            <ActionsMenu
              onEdit={() => { setDraft(answer.text); setEditing(true); }}
              onDelete={() => window.confirm("Delete this answer?") && run(() => api.deleteAnswer(answer._id))}
            />
          </div>
        )}
      </div>
      <div className="p-4 space-y-3">
        {answer && !editing && (
          <>
            <SafeHtml html={answer.text} />
            <p className="text-sm text-gray-600">
              {answer.authorName} answered on {fullTime(answer.createdAt)}
              {answer.updatedAt !== answer.createdAt && ` (edited ${fullTime(answer.updatedAt)})`}
            </p>
          </>
        )}
        {!answer && myRole !== kind && (
          <p className="text-gray-500 text-sm">
            {kind === "STUDENT" ? "No student has answered yet." : "No instructor has answered yet."}
          </p>
        )}
        {(editing || (!answer && myRole === kind)) && (
          <div className="space-y-2">
            {!answer && (
              <p className="text-sm text-gray-600">
                {kind === "STUDENT" ? "Help answer this question as a student." : "Answer this question as an instructor."}
              </p>
            )}
            <RichEditor id={`wd-pazza-answer-${kind.toLowerCase()}`} value={draft} onChange={setDraft} />
            <div className="flex gap-2">
              <button type="button" className="px-3 py-1 rounded bg-[#3b74a6] text-white" onClick={submit}>
                {answer ? "Save" : "Submit"}
              </button>
              {editing && (
                <button type="button" className="px-3 py-1 rounded bg-gray-200" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        )}
        {error && <p className="text-red-600 text-sm">{error}</p>}
      </div>
    </section>
  );
}
