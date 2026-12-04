"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPlus } from "react-icons/fa6";
import { IoEllipsisVertical, IoRocketOutline } from "react-icons/io5";
import * as client from "../../../client";
import type { Quiz } from "../../../types";
import { useRequireUser } from "../../../useRequireUser";
import { availability, formatDate, plural } from "./utils";

type SortKey = "name" | "due" | "available";

const byDate = (a: string | null, b: string | null) => {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return new Date(a).getTime() - new Date(b).getTime();
};

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const currentUser = useRequireUser();
  const isFaculty = currentUser?.role === "FACULTY";
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("name");

  const load = useCallback(async () => {
    try {
      setQuizzes(await client.findQuizzesForCourse(cid));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load quizzes");
    } finally {
      setLoaded(true);
    }
  }, [cid]);

  useEffect(() => {
    if (currentUser) load();
  }, [currentUser, load]);

  const sorted = useMemo(() => {
    const list = [...quizzes];
    if (sortBy === "name") list.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === "due") list.sort((a, b) => byDate(a.dueDate, b.dueDate));
    if (sortBy === "available") list.sort((a, b) => byDate(a.availableDate, b.availableDate));
    return list;
  }, [quizzes, sortBy]);

  if (!currentUser) return null;

  const run = async (action: () => Promise<void>) => {
    setError("");
    setMenuFor(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const addQuiz = () => run(async () => {
    const quiz = await client.createQuiz(cid);
    router.push(`/courses/${cid}/quizzes/${quiz._id}/edit`);
  });
  const togglePublish = (quiz: Quiz) => run(async () => {
    const updated = await client.updateQuiz(quiz._id, { published: !quiz.published });
    setQuizzes((list) => list.map((q) => (q._id === quiz._id ? updated : q)));
  });
  const remove = (quiz: Quiz) => run(async () => {
    if (!window.confirm(`Delete "${quiz.title}"? Student attempts will be deleted too.`)) return;
    await client.deleteQuiz(quiz._id);
    setQuizzes((list) => list.filter((q) => q._id !== quiz._id));
  });

  return (
    <div id="wd-quizzes">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <label htmlFor="wd-quiz-sort" className="text-sm text-gray-700">Sort by</label>
          <select
            id="wd-quiz-sort"
            className="border border-gray-300 rounded px-2 py-1"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="name">Name</option>
            <option value="due">Due date</option>
            <option value="available">Available date</option>
          </select>
        </div>
        {isFaculty && (
          <button id="wd-add-quiz-btn" onClick={addQuiz}
            className="flex items-center gap-1 px-3 py-2 bg-red-600 text-white rounded">
            <FaPlus /> Quiz
          </button>
        )}
      </div>

      {error && <p className="text-red-600 mb-3">{error}</p>}

      <div className="border border-gray-300 rounded">
        <div className="bg-gray-100 border-b border-gray-300 px-4 py-3 font-semibold">
          Assignment Quizzes
        </div>

        {loaded && sorted.length === 0 && (
          <p id="wd-quizzes-empty" className="px-4 py-6 text-gray-600">
            {isFaculty
              ? "No quizzes yet. Click + Quiz to create the first one."
              : "No quizzes are available in this course yet."}
          </p>
        )}

        <ul id="wd-quiz-list" className="divide-y divide-gray-200">
          {sorted.map((quiz) => {
            const avail = availability(quiz);
            return (
              <li key={quiz._id} className="wd-quiz flex items-start gap-3 px-4 py-3 border-l-4 border-green-600">
                <IoRocketOutline className={`text-2xl mt-1 shrink-0 ${quiz.published ? "text-green-600" : "text-gray-400"}`} aria-hidden />
                <div className="flex-1 min-w-0">
                  <Link href={`/courses/${cid}/quizzes/${quiz._id}`}
                    className="wd-quiz-title font-semibold text-gray-900 hover:underline">
                    {quiz.title}
                  </Link>
                  <p className="text-sm text-gray-600 flex flex-wrap gap-x-3">
                    <span className={`font-semibold ${avail.status === "closed" ? "text-gray-500" : "text-gray-800"}`}>
                      {avail.label}
                    </span>
                    <span><b>Due</b> {formatDate(quiz.dueDate)}</span>
                    <span>{quiz.points} pts</span>
                    <span>{plural(quiz.questionCount, "Question")}</span>
                    {!isFaculty && quiz.lastScore != null && (
                      <span className="wd-quiz-score font-semibold text-gray-800">
                        Score {quiz.lastScore}/{quiz.points}
                      </span>
                    )}
                  </p>
                </div>

                {isFaculty && (
                  <div className="relative flex items-center gap-1 shrink-0">
                    <button
                      className="wd-quiz-publish-toggle text-lg px-1"
                      title={quiz.published ? "Published. Click to unpublish." : "Unpublished. Click to publish."}
                      aria-label={quiz.published ? "Unpublish quiz" : "Publish quiz"}
                      onClick={() => togglePublish(quiz)}
                    >
                      {quiz.published ? "✅" : "🚫"}
                    </button>
                    <button
                      className="wd-quiz-menu-btn p-1 rounded hover:bg-gray-200"
                      aria-label="Quiz options"
                      aria-expanded={menuFor === quiz._id}
                      onClick={() => setMenuFor(menuFor === quiz._id ? null : quiz._id)}
                    >
                      <IoEllipsisVertical className="text-xl" />
                    </button>
                    {menuFor === quiz._id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setMenuFor(null)} />
                        <ul className="wd-quiz-menu absolute right-0 top-8 z-20 w-48 bg-white border border-gray-300 rounded shadow">
                          <li>
                            <button className="w-full text-left px-3 py-2 hover:bg-gray-100"
                              onClick={() => router.push(`/courses/${cid}/quizzes/${quiz._id}`)}>
                              Edit
                            </button>
                          </li>
                          <li>
                            <button className="w-full text-left px-3 py-2 hover:bg-gray-100" onClick={() => togglePublish(quiz)}>
                              {quiz.published ? "Unpublish" : "Publish"}
                            </button>
                          </li>
                          <li>
                            <button className="w-full text-left px-3 py-2 text-red-600 hover:bg-gray-100" onClick={() => remove(quiz)}>
                              Delete
                            </button>
                          </li>
                          <li className="border-t border-gray-200 px-3 pt-2 pb-1 text-xs font-semibold uppercase text-gray-500">Sort</li>
                          {([["name", "By name"], ["due", "By due date"], ["available", "By available date"]] as [SortKey, string][]).map(([key, label]) => (
                            <li key={key}>
                              <button className={`w-full text-left px-3 py-2 hover:bg-gray-100 ${sortBy === key ? "font-semibold" : ""}`}
                                aria-pressed={sortBy === key}
                                onClick={() => {
                                  setSortBy(key);
                                  setMenuFor(null);
                                }}>
                                {sortBy === key ? "✓ " : ""}{label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
