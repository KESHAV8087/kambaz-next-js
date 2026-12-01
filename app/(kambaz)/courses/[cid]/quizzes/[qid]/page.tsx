"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencil } from "react-icons/fa6";
import * as client from "../../../../client";
import type { AttemptResponse, Quiz } from "../../../../types";
import { useRequireUser } from "../../../../useRequireUser";
import QuestionView from "../QuestionView";
import { SafeHtml } from "../RichText";
import {
  ASSIGNMENT_GROUPS, QUIZ_TYPES, SHOW_ANSWERS, availability, formatDate, keyOf, plural,
} from "../utils";

const yesNo = (value: boolean) => (value ? "Yes" : "No");

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const currentUser = useRequireUser();
  const isFaculty = currentUser?.role === "FACULTY";
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<AttemptResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser) return;
    (async () => {
      try {
        setQuiz(await client.findQuiz(qid));
        if (currentUser.role !== "FACULTY") setAttempts(await client.latestAttempt(qid));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load the quiz");
      }
    })();
  }, [currentUser, qid]);

  if (!currentUser) return null;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!quiz) return <p className="text-gray-600">Loading quiz…</p>;

  const avail = availability(quiz);
  const base = `/courses/${cid}/quizzes/${qid}`;

  if (isFaculty) {
    const rows: [string, string][] = [
      ["Quiz Type", QUIZ_TYPES[quiz.quizType]],
      ["Points", String(quiz.points)],
      ["Assignment Group", ASSIGNMENT_GROUPS[quiz.assignmentGroup]],
      ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
      ["Time Limit", quiz.timeLimit > 0 ? `${quiz.timeLimit} Minutes` : "No time limit"],
      ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
      ...(quiz.multipleAttempts ? [["How Many Attempts", String(quiz.howManyAttempts)] as [string, string]] : []),
      ["Show Correct Answers", SHOW_ANSWERS[quiz.showCorrectAnswers]],
      ["Access Code", quiz.accessCode ? quiz.accessCode : "None"],
      ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
      ["Webcam Required", yesNo(quiz.webcamRequired)],
      ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
    ];
    return (
      <div id="wd-quiz-details" className="max-w-3xl">
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          <Link id="wd-quiz-preview-btn" href={`${base}/take`} className="px-4 py-2 bg-gray-200 rounded">
            Preview
          </Link>
          <Link id="wd-quiz-edit-btn" href={`${base}/edit`} className="flex items-center gap-2 px-4 py-2 bg-gray-200 rounded">
            <FaPencil /> Edit
          </Link>
        </div>
        <hr className="mb-4" />
        <h1 className="text-2xl font-bold mb-1">{quiz.title}</h1>
        <p className={`text-sm mb-4 ${quiz.published ? "text-green-700" : "text-gray-500"}`}>
          {quiz.published ? "Published" : "Not published"}
        </p>
        {quiz.description && <SafeHtml html={quiz.description} className="mb-4 text-gray-800" />}
        <dl className="grid grid-cols-[minmax(0,16rem)_1fr] gap-x-6 gap-y-2 mb-6">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-right font-semibold">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="p-2">Due</th>
                <th className="p-2">For</th>
                <th className="p-2">Available from</th>
                <th className="p-2">Until</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2">{formatDate(quiz.dueDate)}</td>
                <td className="p-2">Everyone</td>
                <td className="p-2">{formatDate(quiz.availableDate)}</td>
                <td className="p-2">{formatDate(quiz.untilDate)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Student view
  const used = attempts?.attemptsUsed ?? 0;
  const allowed = attempts?.attemptsAllowed ?? 1;
  const canStart = avail.status === "available" && used < allowed;
  const last = attempts?.attempt ?? null;

  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-3">{quiz.title}</h1>
      <dl className="flex flex-wrap gap-x-8 gap-y-1 border-y border-gray-300 py-3 mb-4 text-sm">
        <div><dt className="inline font-semibold">Due </dt><dd className="inline">{formatDate(quiz.dueDate)}</dd></div>
        <div><dt className="inline font-semibold">Points </dt><dd className="inline">{quiz.points}</dd></div>
        <div><dt className="inline font-semibold">Questions </dt><dd className="inline">{quiz.questionCount}</dd></div>
        <div><dt className="inline font-semibold">Time Limit </dt><dd className="inline">{quiz.timeLimit > 0 ? `${quiz.timeLimit} Minutes` : "None"}</dd></div>
        <div><dt className="inline font-semibold">Attempts </dt><dd className="inline">{used} of {allowed} used</dd></div>
        <div><dt className="inline font-semibold">Status </dt><dd className="inline">{avail.label}</dd></div>
      </dl>
      {quiz.description && <SafeHtml html={quiz.description} className="mb-6 text-gray-800" />}

      <div className="text-center mb-8">
        {canStart ? (
          <Link id="wd-start-quiz-btn" href={`${base}/take`} className="inline-block px-5 py-2 bg-red-600 text-white rounded">
            {used > 0 ? "Retake the Quiz" : "Take the Quiz"}
          </Link>
        ) : (
          <p className="text-gray-600">
            {used >= allowed
              ? "You have used all your attempts for this quiz."
              : avail.status === "closed"
                ? "This quiz is closed."
                : avail.label + "."}
          </p>
        )}
      </div>

      {last && (
        <section id="wd-last-attempt" aria-labelledby="wd-last-attempt-heading">
          <h2 id="wd-last-attempt-heading" className="text-xl font-semibold mb-1">
            Last attempt (attempt {last.attemptNumber})
          </h2>
          <p className="text-gray-700 mb-4">
            Submitted {formatDate(last.createdAt)}. Score{" "}
            <span className="font-semibold">{last.score} out of {last.totalPoints}</span>.
            {!attempts?.correctAnswers && " Correct answers are hidden for this quiz."}
          </p>
          <div className="space-y-4">
            {quiz.questions.map((question, index) => {
              const graded = last.answers.find((a) => a.question === keyOf(question));
              return (
                <QuestionView
                  key={keyOf(question)}
                  question={question}
                  index={index}
                  value={graded?.answer ?? null}
                  result={graded ?? { question: keyOf(question), answer: null, correct: false, pointsEarned: 0 }}
                  correct={attempts?.correctAnswers?.[keyOf(question)] ?? undefined}
                />
              );
            })}
          </div>
          <p className="text-sm text-gray-600 mt-4">{plural(allowed - used, "attempt")} remaining.</p>
        </section>
      )}
    </div>
  );
}
