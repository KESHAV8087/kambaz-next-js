"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPencil } from "react-icons/fa6";
import * as client from "../../../../../client";
import type { AnswerMap, PreviewResult, Quiz } from "../../../../../types";
import { useRequireUser } from "../../../../../useRequireUser";
import QuestionView from "../../QuestionView";
import { SafeHtml } from "../../RichText";
import { availability, formatDate, keyOf } from "../../utils";

export default function TakeQuiz() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const currentUser = useRequireUser();
  const isFaculty = currentUser?.role === "FACULTY";
  const base = `/courses/${cid}/quizzes/${qid}`;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [blocked, setBlocked] = useState("");
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [current, setCurrent] = useState(0);
  const [accessCode, setAccessCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [seed] = useState(() => Math.random().toString(36).slice(2));
  const submittedRef = useRef(false);

  useEffect(() => {
    if (!currentUser) return;
    (async () => {
      try {
        const loaded = await client.findQuiz(qid);
        setQuiz(loaded);
        if (currentUser.role !== "FACULTY") {
          const status = await client.latestAttempt(qid);
          const avail = availability(loaded);
          if (status.attemptsUsed >= status.attemptsAllowed) setBlocked("You have used all your attempts for this quiz.");
          else if (avail.status !== "available") setBlocked(avail.status === "closed" ? "This quiz is closed." : `${avail.label}.`);
        }
        const needsCode = currentUser.role !== "FACULTY" && !!loaded.requiresAccessCode;
        setUnlocked(!needsCode);
        if (!needsCode) setStartedAt(Date.now());
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load the quiz");
      }
    })();
  }, [currentUser, qid]);

  const submit = useCallback(async () => {
    if (!quiz || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError("");
    try {
      if (isFaculty) {
        setPreview(await client.previewQuiz(quiz._id, answers));
        window.scrollTo({ top: 0 });
      } else {
        await client.submitAttempt(quiz._id, answers, accessCode || undefined);
        router.push(base);
      }
    } catch (e) {
      submittedRef.current = false;
      setError(e instanceof Error ? e.message : "Could not submit the quiz");
    } finally {
      setSubmitting(false);
    }
  }, [quiz, isFaculty, answers, accessCode, router, base]);

  // Countdown for timed quizzes; submits automatically when time runs out.
  const limitMs = quiz && quiz.timeLimit > 0 ? quiz.timeLimit * 60_000 : 0;
  const remaining = limitMs && startedAt ? Math.max(0, startedAt + limitMs - now) : null;
  useEffect(() => {
    if (!limitMs || !startedAt || preview) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [limitMs, startedAt, preview]);
  useEffect(() => {
    if (remaining === 0 && !preview) submit();
  }, [remaining, preview, submit]);

  if (!currentUser) return null;
  if (error && !quiz) return <p className="text-red-600">{error}</p>;
  if (!quiz) return <p className="text-gray-600">Loading quiz…</p>;

  if (blocked) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-3">{quiz.title}</h1>
        <p className="text-gray-700 mb-4">{blocked}</p>
        <Link href={base} className="text-blue-700">Back to the quiz</Link>
      </div>
    );
  }

  const unlock = async () => {
    setError("");
    try {
      await client.checkAccessCode(quiz._id, accessCode);
      setUnlocked(true);
      setStartedAt(Date.now());
    } catch {
      setError("That access code is not correct.");
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-md">
        <h1 className="text-2xl font-bold mb-3">{quiz.title}</h1>
        <label htmlFor="wd-access-code" className="block mb-2">This quiz requires an access code.</label>
        <input id="wd-access-code" type="password" className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
          value={accessCode} onChange={(e) => setAccessCode(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && unlock()} />
        {error && <p className="text-red-600 mb-2">{error}</p>}
        <button className="px-4 py-2 bg-red-600 text-white rounded" onClick={unlock}>Start quiz</button>
      </div>
    );
  }

  const questions = quiz.questions;
  const oneAtATime = quiz.oneQuestionAtATime && !preview;
  const visible = oneAtATime ? questions.slice(current, current + 1) : questions;
  const canGoBack = !quiz.lockQuestionsAfterAnswering;
  const answeredCount = questions.filter((q) => {
    const value = answers[keyOf(q)];
    return value !== undefined && value !== null && value !== "";
  }).length;
  const clock = remaining === null ? null
    : `${Math.floor(remaining / 60000)}:${String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0")}`;

  // Warn before submitting with unanswered questions (the timer submits without asking).
  const confirmSubmit = () => {
    const unanswered = questions.length - answeredCount;
    if (unanswered > 0 && !window.confirm(`You have ${unanswered} unanswered question${unanswered === 1 ? "" : "s"}. Submit anyway?`)) return;
    submit();
  };

  return (
    <div id="wd-take-quiz" className="max-w-3xl">
      {isFaculty && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-800 rounded px-4 py-2 mb-4">
          <span>This is a preview of the quiz. Answers are graded but not saved.</span>
          <Link id="wd-preview-edit-quiz" href={`${base}/edit?tab=questions`}
            className="flex items-center gap-2 px-3 py-1 bg-white border border-red-300 rounded">
            <FaPencil /> Edit Quiz
          </Link>
        </div>
      )}

      <h1 className="text-2xl font-bold mb-1">{quiz.title}</h1>
      <p className="text-sm text-gray-600 mb-4">
        Started {startedAt ? formatDate(new Date(startedAt).toISOString()) : ""}
        {clock && !preview && <span className="ml-4 font-semibold text-gray-900" aria-live="polite">Time left {clock}</span>}
      </p>
      {quiz.description && !preview && <SafeHtml html={quiz.description} className="mb-4 text-gray-800" />}

      {preview && (
        <div id="wd-preview-result" className="border border-gray-300 rounded px-4 py-3 mb-4">
          <p className="text-lg">Score <b>{preview.score} out of {preview.totalPoints}</b></p>
          <div className="flex gap-3 mt-2">
            <button className="px-3 py-1 bg-gray-200 rounded" onClick={() => {
              setPreview(null);
              setAnswers({});
              setCurrent(0);
              setStartedAt(Date.now());
              submittedRef.current = false;
            }}>
              Preview again
            </button>
            <Link href={base} className="px-3 py-1 bg-gray-200 rounded">Back to quiz details</Link>
          </div>
        </div>
      )}

      {questions.length === 0 && <p className="text-gray-600">This quiz has no questions yet.</p>}

      <div className="space-y-4 mb-4">
        {visible.map((question) => {
          const index = questions.indexOf(question);
          const id = keyOf(question);
          const graded = preview?.answers.find((a) => a.question === id);
          return (
            <QuestionView
              key={id}
              question={question}
              index={index}
              value={answers[id] ?? null}
              onChange={preview ? undefined : (value) => setAnswers((prev) => ({ ...prev, [id]: value }))}
              result={graded}
              correct={preview ? preview.correctAnswers[id] : undefined}
              shuffleSeed={quiz.shuffleAnswers ? seed : undefined}
            />
          );
        })}
      </div>

      {!preview && questions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-300 pt-4">
          {oneAtATime ? (
            <div className="flex items-center gap-2">
              {canGoBack && (
                <button className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                  disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
                  Previous
                </button>
              )}
              <span className="text-sm text-gray-600">Question {current + 1} of {questions.length}</span>
              <button className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                disabled={current === questions.length - 1} onClick={() => setCurrent((c) => c + 1)}>
                Next
              </button>
            </div>
          ) : (
            <span className="text-sm text-gray-600">{answeredCount} of {questions.length} answered</span>
          )}
          <div className="flex items-center gap-3">
            {error && <span className="text-red-600 text-sm">{error}</span>}
            <button id="wd-submit-quiz-btn" className="px-4 py-2 bg-red-600 text-white rounded disabled:opacity-60"
              disabled={submitting} onClick={confirmSubmit}>
              Submit Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
