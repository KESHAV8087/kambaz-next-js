"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import * as client from "../../../../../client";
import type { AssignmentGroup, Quiz, QuizType, ShowCorrectAnswers } from "../../../../../types";
import { useRequireUser } from "../../../../../useRequireUser";
import RichTextEditor from "../../RichText";
import {
  ASSIGNMENT_GROUPS, QUIZ_TYPES, SHOW_ANSWERS, fromLocalInput, toLocalInput, totalPoints,
} from "../../utils";
import QuestionsEditor from "./QuestionsEditor";

type Tab = "details" | "questions";

function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentUser = useRequireUser();
  const [tab, setTab] = useState<Tab>(searchParams.get("tab") === "questions" ? "questions" : "details");
  const [draft, setDraft] = useState<Quiz | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [openEdits, setOpenEdits] = useState(0);
  const listUrl = `/courses/${cid}/quizzes`;

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role !== "FACULTY") {
      router.replace(`${listUrl}/${qid}`);
      return;
    }
    client.findQuiz(qid).then(setDraft).catch((e) => setError(e instanceof Error ? e.message : "Could not load the quiz"));
  }, [currentUser, qid, router, listUrl]);

  const onOpenEditsChange = useCallback((count: number) => setOpenEdits(count), []);

  if (!currentUser) return null;
  if (error && !draft) return <p className="text-red-600">{error}</p>;
  if (!draft) return <p className="text-gray-600">Loading quiz…</p>;

  const set = <K extends keyof Quiz>(key: K, value: Quiz[K]) => setDraft({ ...draft, [key]: value });
  const points = totalPoints(draft.questions);

  const save = async (publish: boolean) => {
    if (openEdits > 0 && !window.confirm("Some questions have edits that were not updated. Save without those edits?")) return;
    setSaving(true);
    setError("");
    try {
      await client.updateQuiz(draft._id, { ...draft, published: publish ? true : draft.published });
      router.push(publish ? listUrl : `${listUrl}/${draft._id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the quiz");
      setSaving(false);
    }
  };

  const field = "border border-gray-300 rounded px-3 py-2";
  const checkbox = (id: string, label: string, key: "shuffleAnswers" | "multipleAttempts" | "oneQuestionAtATime" | "webcamRequired" | "lockQuestionsAfterAnswering") => (
    <label htmlFor={id} className="flex items-center gap-2">
      <input id={id} type="checkbox" checked={draft[key]} onChange={(e) => set(key, e.target.checked)} />
      {label}
    </label>
  );

  return (
    <div id="wd-quiz-editor" className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-end gap-4 mb-3 text-sm">
        <span>Points <b>{points}</b></span>
        <span className={draft.published ? "text-green-700" : "text-gray-500"}>
          {draft.published ? "✅ Published" : "🚫 Not Published"}
        </span>
      </div>

      <div role="tablist" className="flex border-b border-gray-300 mb-4">
        {(["details", "questions"] as Tab[]).map((t) => (
          <button
            key={t}
            id={`wd-quiz-${t}-tab`}
            role="tab"
            aria-selected={tab === t}
            className={`px-4 py-2 -mb-px border border-b-0 rounded-t ${tab === t ? "bg-white border-gray-300 text-gray-900 font-semibold" : "border-transparent text-red-700"}`}
            onClick={() => setTab(t)}
          >
            {t === "details" ? "Details" : "Questions"}
          </button>
        ))}
      </div>

      {tab === "details" && (
        <div id="wd-quiz-details-editor" className="space-y-5">
          <input id="wd-quiz-title" aria-label="Quiz title" className={`${field} w-full`}
            value={draft.title} onChange={(e) => set("title", e.target.value)} />

          <div>
            <h5 className="mb-1">Quiz Instructions:</h5>
            <RichTextEditor id="wd-quiz-description" label="Quiz instructions"
              value={draft.description} onChange={(html) => set("description", html)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[12rem_1fr] gap-x-6 gap-y-4 items-start">
            <label htmlFor="wd-quiz-type" className="md:text-right md:pt-2">Quiz Type</label>
            <select id="wd-quiz-type" className={`${field} max-w-xs`} value={draft.quizType}
              onChange={(e) => set("quizType", e.target.value as QuizType)}>
              {(Object.keys(QUIZ_TYPES) as QuizType[]).map((k) => <option key={k} value={k}>{QUIZ_TYPES[k]}</option>)}
            </select>

            <label htmlFor="wd-quiz-points" className="md:text-right md:pt-2">Points</label>
            <div>
              <input id="wd-quiz-points" className={`${field} w-28 bg-gray-100`} value={points} readOnly />
              <p className="text-xs text-gray-600 mt-1">The sum of the question points.</p>
            </div>

            <label htmlFor="wd-assignment-group" className="md:text-right md:pt-2">Assignment Group</label>
            <select id="wd-assignment-group" className={`${field} max-w-xs`} value={draft.assignmentGroup}
              onChange={(e) => set("assignmentGroup", e.target.value as AssignmentGroup)}>
              {(Object.keys(ASSIGNMENT_GROUPS) as AssignmentGroup[]).map((k) => <option key={k} value={k}>{ASSIGNMENT_GROUPS[k]}</option>)}
            </select>

            <span className="md:text-right md:pt-1">Options</span>
            <div className="space-y-3">
              {checkbox("wd-shuffle-answers", "Shuffle Answers", "shuffleAnswers")}
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="wd-time-limit-on" className="flex items-center gap-2">
                  <input id="wd-time-limit-on" type="checkbox" checked={draft.timeLimit > 0}
                    onChange={(e) => set("timeLimit", e.target.checked ? 20 : 0)} />
                  Time Limit
                </label>
                {draft.timeLimit > 0 && (
                  <>
                    <input id="wd-time-limit" type="number" min={1} aria-label="Time limit in minutes"
                      className={`${field} w-24 py-1`} value={draft.timeLimit}
                      onChange={(e) => set("timeLimit", Math.max(1, Number(e.target.value) || 1))} />
                    <span>Minutes</span>
                  </>
                )}
              </div>
              <div className="border border-gray-300 rounded p-3 space-y-2">
                {checkbox("wd-multiple-attempts", "Allow Multiple Attempts", "multipleAttempts")}
                {draft.multipleAttempts && (
                  <label htmlFor="wd-how-many-attempts" className="flex items-center gap-2 ml-6">
                    How Many Attempts
                    <input id="wd-how-many-attempts" type="number" min={1} className={`${field} w-20 py-1`}
                      value={draft.howManyAttempts}
                      onChange={(e) => set("howManyAttempts", Math.max(1, Number(e.target.value) || 1))} />
                  </label>
                )}
              </div>
              <div>
                <label htmlFor="wd-show-correct-answers" className="block mb-1">Show Correct Answers</label>
                <select id="wd-show-correct-answers" className={`${field} max-w-xs`} value={draft.showCorrectAnswers}
                  onChange={(e) => set("showCorrectAnswers", e.target.value as ShowCorrectAnswers)}>
                  {(Object.keys(SHOW_ANSWERS) as ShowCorrectAnswers[]).map((k) => <option key={k} value={k}>{SHOW_ANSWERS[k]}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="wd-access-code-input" className="block mb-1">Access Code</label>
                <input id="wd-access-code-input" className={`${field} max-w-xs w-full`} placeholder="Leave blank for none"
                  value={draft.accessCode ?? ""} onChange={(e) => set("accessCode", e.target.value)} />
              </div>
              {checkbox("wd-one-question-at-a-time", "One Question at a Time", "oneQuestionAtATime")}
              {checkbox("wd-webcam-required", "Webcam Required", "webcamRequired")}
              {checkbox("wd-lock-questions", "Lock Questions After Answering", "lockQuestionsAfterAnswering")}
            </div>

            <span className="md:text-right md:pt-1">Assign</span>
            <div className="border border-gray-300 rounded p-4 space-y-3 max-w-lg">
              <label htmlFor="wd-quiz-due-date" className="block">
                <span className="font-semibold block mb-1">Due</span>
                <input id="wd-quiz-due-date" type="datetime-local" className={`${field} w-full`}
                  value={toLocalInput(draft.dueDate)} onChange={(e) => set("dueDate", fromLocalInput(e.target.value))} />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label htmlFor="wd-quiz-available-date" className="block">
                  <span className="font-semibold block mb-1">Available from</span>
                  <input id="wd-quiz-available-date" type="datetime-local" className={`${field} w-full`}
                    value={toLocalInput(draft.availableDate)} onChange={(e) => set("availableDate", fromLocalInput(e.target.value))} />
                </label>
                <label htmlFor="wd-quiz-until-date" className="block">
                  <span className="font-semibold block mb-1">Until</span>
                  <input id="wd-quiz-until-date" type="datetime-local" className={`${field} w-full`}
                    value={toLocalInput(draft.untilDate)} onChange={(e) => set("untilDate", fromLocalInput(e.target.value))} />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "questions" && (
        <QuestionsEditor
          questions={draft.questions}
          onChange={(questions) => setDraft((d) => (d ? { ...d, questions } : d))}
          onOpenEditsChange={onOpenEditsChange}
        />
      )}

      <hr className="my-5" />
      {error && <p className="text-red-600 mb-3">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button id="wd-quiz-cancel-btn" className="px-4 py-2 bg-gray-200 rounded" onClick={() => router.push(listUrl)}>
          Cancel
        </button>
        <button id="wd-quiz-save-publish-btn" className="px-4 py-2 bg-gray-200 rounded disabled:opacity-60"
          disabled={saving} onClick={() => save(true)}>
          Save &amp; Publish
        </button>
        <button id="wd-quiz-save-btn" className="px-4 py-2 bg-red-600 text-white rounded disabled:opacity-60"
          disabled={saving} onClick={() => save(false)}>
          Save
        </button>
      </div>
    </div>
  );
}

export default function QuizEditorPage() {
  return (
    <Suspense fallback={<p className="text-gray-600">Loading quiz…</p>}>
      <QuizEditor />
    </Suspense>
  );
}
