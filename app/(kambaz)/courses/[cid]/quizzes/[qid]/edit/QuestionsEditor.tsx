"use client";
import { useEffect, useState } from "react";
import { FaPencil, FaPlus, FaTrash } from "react-icons/fa6";
import type { Question } from "../../../../../types";
import QuestionView from "../../QuestionView";
import { keyOf, newQuestion, totalPoints } from "../../utils";

// What the faculty view highlights as correct for a question.
function correctOf(q: Question): string | boolean | string[] | null {
  if (q.type === "MULTIPLE_CHOICE") {
    const right = q.choices.find((c) => c.correct);
    return right ? keyOf(right) : null;
  }
  if (q.type === "TRUE_FALSE") return q.correctAnswer ?? true;
  return q.answers ?? [];
}
import QuestionEditor from "./QuestionEditor";

export default function QuestionsEditor({
  questions,
  onChange,
  onOpenEditsChange,
}: {
  questions: Question[];
  onChange: (questions: Question[]) => void;
  onOpenEditsChange: (count: number) => void;
}) {
  // Questions currently open in edit mode, keyed by question key, holding the unsaved copy.
  const [drafts, setDrafts] = useState<Record<string, Question>>({});
  // Questions added but never saved; Cancel removes them.
  const [fresh, setFresh] = useState<Set<string>>(new Set());

  useEffect(() => {
    onOpenEditsChange(Object.keys(drafts).length);
  }, [drafts, onOpenEditsChange]);

  const closeDraft = (key: string) =>
    setDrafts((d) => {
      const next = { ...d };
      delete next[key];
      return next;
    });

  const addQuestion = () => {
    const q = newQuestion();
    const key = keyOf(q);
    onChange([...questions, q]);
    setDrafts((d) => ({ ...d, [key]: q }));
    setFresh((f) => new Set(f).add(key));
  };

  const cancel = (key: string) => {
    if (fresh.has(key)) onChange(questions.filter((q) => keyOf(q) !== key));
    closeDraft(key);
  };

  const save = (key: string, updated: Question) => {
    onChange(questions.map((q) => (keyOf(q) === key ? updated : q)));
    setFresh((f) => {
      const next = new Set(f);
      next.delete(key);
      return next;
    });
    closeDraft(key);
  };

  const remove = (key: string) => {
    if (!window.confirm("Delete this question?")) return;
    onChange(questions.filter((q) => keyOf(q) !== key));
    closeDraft(key);
  };

  return (
    <div id="wd-quiz-questions-editor">
      <div className="flex justify-end mb-3 text-lg">
        Points <span id="wd-quiz-questions-points" className="font-semibold ml-2">{totalPoints(questions)}</span>
      </div>
      <hr className="mb-4" />

      {questions.length === 0 && (
        <p className="text-gray-600 mb-4">This quiz has no questions yet. Click New Question to add one.</p>
      )}

      <div className="space-y-4 mb-4">
        {questions.map((question, index) => {
          const key = keyOf(question);
          const draft = drafts[key];
          if (draft) {
            return (
              <QuestionEditor
                key={key}
                draft={draft}
                onChange={(q) => setDrafts((d) => ({ ...d, [key]: q }))}
                onCancel={() => cancel(key)}
                onSave={(q) => save(key, q)}
              />
            );
          }
          return (
            <div key={key}>
              <QuestionView question={question} index={index} value={null} correct={correctOf(question)} />
              <div className="flex justify-end gap-2 mt-2">
                <button type="button" className="wd-edit-question flex items-center gap-1 px-3 py-1 bg-gray-200 rounded"
                  onClick={() => setDrafts((d) => ({ ...d, [key]: question }))}>
                  <FaPencil /> Edit
                </button>
                <button type="button" className="wd-delete-question flex items-center gap-1 px-3 py-1 bg-gray-200 text-red-700 rounded"
                  onClick={() => remove(key)}>
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center">
        <button id="wd-new-question-btn" type="button" onClick={addQuestion}
          className="inline-flex items-center gap-1 px-4 py-2 bg-gray-200 rounded">
          <FaPlus /> New Question
        </button>
      </div>
    </div>
  );
}
