"use client";
import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa6";
import type { Question, QuestionType } from "../../../../../types";
import RichTextEditor from "../../RichText";
import { QUESTION_TYPES, keyOf, newKey } from "../../utils";

const INSTRUCTIONS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Enter your question and multiple answers, then select the one correct answer.",
  TRUE_FALSE: "Enter your question text, then select if True or False is the correct answer.",
  FILL_IN_BLANK:
    "Enter your question text, then add every possible correct answer for the blank. Answers are not case sensitive.",
};

// Returns an error message, or null if the question can be saved.
function validate(q: Question): string | null {
  if (!(Number(q.points) >= 0)) return "Points must be 0 or more.";
  if (q.type === "MULTIPLE_CHOICE") {
    const filled = q.choices.filter((c) => c.text.trim());
    if (filled.length < 2) return "Add at least two answers.";
    if (filled.filter((c) => c.correct).length !== 1) return "Select exactly one correct answer.";
  }
  if (q.type === "FILL_IN_BLANK" && !(q.answers ?? []).some((a) => a.trim())) {
    return "Add at least one correct answer.";
  }
  return null;
}

// Drops empty answers and choices before the question is kept.
function tidy(q: Question): Question {
  return {
    ...q,
    points: Number(q.points) || 0,
    choices: q.type === "MULTIPLE_CHOICE" ? q.choices.filter((c) => c.text.trim()) : [],
    answers: q.type === "FILL_IN_BLANK" ? (q.answers ?? []).map((a) => a.trim()).filter(Boolean) : [],
  };
}

export default function QuestionEditor({
  draft,
  onChange,
  onCancel,
  onSave,
}: {
  draft: Question;
  onChange: (q: Question) => void;
  onCancel: () => void;
  onSave: (q: Question) => void;
}) {
  const [error, setError] = useState("");
  const id = keyOf(draft);

  const changeType = (type: QuestionType) => {
    const next: Question = { ...draft, type };
    if (type === "MULTIPLE_CHOICE" && next.choices.length < 2) {
      next.choices = [
        ...next.choices,
        ...Array.from({ length: 2 - next.choices.length }, (_, i) => ({
          _key: newKey(), text: "", correct: next.choices.length === 0 && i === 0,
        })),
      ];
    }
    if (type === "FILL_IN_BLANK" && !(next.answers ?? []).length) next.answers = [""];
    if (type === "TRUE_FALSE" && typeof next.correctAnswer !== "boolean") next.correctAnswer = true;
    onChange(next);
  };

  const save = () => {
    const problem = validate(draft);
    if (problem) {
      setError(problem);
      return;
    }
    onSave(tidy(draft));
  };

  const answers = draft.answers ?? [];

  return (
    <div className="wd-question-editor border-2 border-blue-500 rounded bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-300 px-4 py-3">
        <input
          aria-label="Question title"
          className="wd-question-title border border-gray-300 rounded px-2 py-1 flex-1 min-w-40"
          value={draft.title}
          onChange={(e) => onChange({ ...draft, title: e.target.value })}
        />
        <select
          aria-label="Question type"
          className="wd-question-type border border-gray-300 rounded px-2 py-1"
          value={draft.type}
          onChange={(e) => changeType(e.target.value as QuestionType)}
        >
          {(Object.keys(QUESTION_TYPES) as QuestionType[]).map((type) => (
            <option key={type} value={type}>{QUESTION_TYPES[type]}</option>
          ))}
        </select>
        <label className="flex items-center gap-1 ml-auto">
          <span className="text-sm">pts:</span>
          <input
            type="number"
            min={0}
            aria-label="Points"
            className="wd-question-points border border-gray-300 rounded px-2 py-1 w-20"
            value={draft.points}
            onChange={(e) => onChange({ ...draft, points: e.target.value === "" ? 0 : Number(e.target.value) })}
          />
        </label>
      </div>

      <div className="p-4 space-y-4">
        <p className="text-sm text-gray-700">{INSTRUCTIONS[draft.type]}</p>
        <div>
          <h5 className="font-semibold mb-1">Question:</h5>
          <RichTextEditor
            id={`wd-question-text-${id}`}
            label="Question text"
            value={draft.question}
            onChange={(html) => onChange({ ...draft, question: html })}
          />
        </div>

        {draft.type === "MULTIPLE_CHOICE" && (
          <div>
            <h5 className="font-semibold mb-2">Answers:</h5>
            <div className="space-y-2">
              {draft.choices.map((choice, index) => (
                <div key={keyOf(choice)} className="flex items-start gap-2">
                  <label className={`flex items-center gap-1 text-sm w-36 shrink-0 pt-2 ${choice.correct ? "text-green-700 font-semibold" : "text-gray-700"}`}>
                    <input
                      type="radio"
                      name={`correct-${id}`}
                      checked={!!choice.correct}
                      onChange={() =>
                        onChange({
                          ...draft,
                          choices: draft.choices.map((c, i) => ({ ...c, correct: i === index })),
                        })
                      }
                    />
                    {choice.correct ? "Correct Answer" : "Possible Answer"}
                  </label>
                  <textarea
                    aria-label={`Answer ${index + 1}`}
                    rows={2}
                    className="flex-1 border border-gray-300 rounded px-2 py-1"
                    value={choice.text}
                    onChange={(e) =>
                      onChange({
                        ...draft,
                        choices: draft.choices.map((c, i) => (i === index ? { ...c, text: e.target.value } : c)),
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label={`Remove answer ${index + 1}`}
                    className="p-2 text-gray-600 hover:text-red-600"
                    onClick={() => onChange({ ...draft, choices: draft.choices.filter((_, i) => i !== index) })}
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="mt-2 flex items-center gap-1 text-red-700"
              onClick={() =>
                onChange({
                  ...draft,
                  choices: [...draft.choices, { _key: newKey(), text: "", correct: draft.choices.length === 0 }],
                })
              }
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        {draft.type === "TRUE_FALSE" && (
          <div>
            <h5 className="font-semibold mb-2">Answers:</h5>
            {[true, false].map((option) => (
              <label key={String(option)} className={`flex items-center gap-2 py-1 ${draft.correctAnswer === option ? "text-green-700 font-semibold" : ""}`}>
                <input
                  type="radio"
                  name={`tf-${id}`}
                  checked={draft.correctAnswer === option}
                  onChange={() => onChange({ ...draft, correctAnswer: option })}
                />
                {option ? "True" : "False"}
              </label>
            ))}
          </div>
        )}

        {draft.type === "FILL_IN_BLANK" && (
          <div>
            <h5 className="font-semibold mb-2">Answers:</h5>
            <div className="space-y-2">
              {answers.map((answer, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-sm text-gray-700 w-36 shrink-0">Possible Answer</span>
                  <input
                    aria-label={`Possible answer ${index + 1}`}
                    className="flex-1 border border-gray-300 rounded px-2 py-1"
                    value={answer}
                    onChange={(e) =>
                      onChange({ ...draft, answers: answers.map((a, i) => (i === index ? e.target.value : a)) })
                    }
                  />
                  <button
                    type="button"
                    aria-label={`Remove possible answer ${index + 1}`}
                    className="p-2 text-gray-600 hover:text-red-600"
                    onClick={() => onChange({ ...draft, answers: answers.filter((_, i) => i !== index) })}
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="mt-2 flex items-center gap-1 text-red-700"
              onClick={() => onChange({ ...draft, answers: [...answers, ""] })}
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        {error && <p className="text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button type="button" className="wd-question-cancel px-3 py-1 bg-gray-200 rounded" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="wd-question-save px-3 py-1 bg-red-600 text-white rounded" onClick={save}>
            Update Question
          </button>
        </div>
      </div>
    </div>
  );
}
