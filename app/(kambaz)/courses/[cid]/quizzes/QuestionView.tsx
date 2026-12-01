"use client";
import { FaCheck, FaXmark } from "react-icons/fa6";
import type { AnswerValue, GradedAnswer, Question } from "../../../types";
import { SafeHtml } from "./RichText";
import { keyOf, shuffled } from "./utils";

type Props = {
  question: Question;
  index: number;
  value: AnswerValue;
  onChange?: (value: AnswerValue) => void; // omitted means read-only
  result?: GradedAnswer; // graded mode: green or red
  correct?: string | boolean | string[] | null; // shown only when the quiz allows it
  shuffleSeed?: string; // set to shuffle multiple choice answers
};

export default function QuestionView({ question, index, value, onChange, result, correct, shuffleSeed }: Props) {
  const id = keyOf(question);
  const readOnly = !onChange;
  const tone = result
    ? result.correct
      ? "border-green-600 bg-green-50"
      : "border-red-600 bg-red-50"
    : "border-gray-300 bg-white";
  const choices = shuffleSeed ? shuffled(question.choices, shuffleSeed + id) : question.choices;

  return (
    <div className={`wd-question border-2 rounded ${tone}`} id={`wd-question-${id}`}>
      <div className="flex items-center justify-between gap-3 bg-gray-100 border-b border-gray-300 px-4 py-2">
        <h4 className="font-semibold flex items-center gap-2">
          {result && (result.correct
            ? <FaCheck className="text-green-700" aria-label="Correct" />
            : <FaXmark className="text-red-700" aria-label="Incorrect" />)}
          Question {index + 1}
          {question.title && <span className="font-normal text-gray-600">{question.title}</span>}
        </h4>
        <span className="text-sm text-gray-700 shrink-0">
          {result ? `${result.pointsEarned} / ${question.points} pts` : `${question.points} pts`}
        </span>
      </div>
      <div className="p-4 space-y-3">
        <SafeHtml html={question.question} />

        {question.type === "MULTIPLE_CHOICE" && (
          <div className="space-y-2" role="radiogroup">
            {choices.map((choice) => {
              const choiceId = choice._id ?? "";
              const isCorrect = typeof correct === "string" && correct === keyOf(choice);
              return (
                <label key={keyOf(choice)} className={`flex items-start gap-2 rounded px-2 py-1 ${isCorrect ? "outline outline-2 outline-green-600" : ""}`}>
                  <input
                    type="radio"
                    className="mt-1"
                    name={`q-${id}`}
                    checked={value === choiceId}
                    disabled={readOnly}
                    onChange={() => onChange?.(choiceId)}
                  />
                  <span>{choice.text}</span>
                  {isCorrect && <span className="text-xs text-green-700 font-semibold ml-auto">Correct answer</span>}
                </label>
              );
            })}
          </div>
        )}

        {question.type === "TRUE_FALSE" && (
          <div className="space-y-2" role="radiogroup">
            {[true, false].map((option) => {
              const isCorrect = typeof correct === "boolean" && correct === option;
              return (
                <label key={String(option)} className={`flex items-center gap-2 rounded px-2 py-1 ${isCorrect ? "outline outline-2 outline-green-600" : ""}`}>
                  <input
                    type="radio"
                    name={`q-${id}`}
                    checked={value === option}
                    disabled={readOnly}
                    onChange={() => onChange?.(option)}
                  />
                  <span>{option ? "True" : "False"}</span>
                  {isCorrect && <span className="text-xs text-green-700 font-semibold ml-auto">Correct answer</span>}
                </label>
              );
            })}
          </div>
        )}

        {question.type === "FILL_IN_BLANK" && (
          <div>
            <input
              type="text"
              aria-label={`Answer for question ${index + 1}`}
              className="border border-gray-300 rounded px-3 py-2 w-full max-w-sm disabled:bg-gray-100"
              value={typeof value === "string" ? value : ""}
              disabled={readOnly}
              onChange={(e) => onChange?.(e.target.value)}
            />
            {Array.isArray(correct) && (
              <p className="text-sm text-green-700 mt-2">
                Accepted answers: {correct.join(", ")}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
