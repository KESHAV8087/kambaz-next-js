import type {
  AssignmentGroup, Question, QuestionType, Quiz, QuizType, ShowCorrectAnswers,
} from "../../../types";

export const QUIZ_TYPES: Record<QuizType, string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};

export const ASSIGNMENT_GROUPS: Record<AssignmentGroup, string> = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};

export const SHOW_ANSWERS: Record<ShowCorrectAnswers, string> = {
  IMMEDIATELY: "Immediately after submitting",
  AFTER_DUE_DATE: "After the due date",
  NEVER: "Never",
};

export const QUESTION_TYPES: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

export function formatDate(value: string | null | undefined): string {
  if (!value) return "No date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No date";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export type Availability = { label: string; status: "closed" | "available" | "upcoming" };

// "Closed" uses the Until date (the spec's "after Available Date" reads as a typo).
export function availability(quiz: Pick<Quiz, "availableDate" | "untilDate">, now = new Date()): Availability {
  if (quiz.untilDate && now > new Date(quiz.untilDate)) return { label: "Closed", status: "closed" };
  if (quiz.availableDate && now < new Date(quiz.availableDate)) {
    return { label: `Not available until ${formatDate(quiz.availableDate)}`, status: "upcoming" };
  }
  return { label: "Available", status: "available" };
}

// <input type="datetime-local"> works in local time without a timezone suffix.
export function toLocalInput(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

let counter = 0;
export const newKey = () => `k${Date.now().toString(36)}${(counter++).toString(36)}`;
export const keyOf = (item: { _id?: string; _key?: string }) => item._id ?? item._key ?? "";

export function newQuestion(type: QuestionType = "MULTIPLE_CHOICE"): Question {
  return {
    _key: newKey(),
    type,
    title: "New Question",
    points: 1,
    question: "",
    choices: type === "MULTIPLE_CHOICE"
      ? [{ _key: newKey(), text: "", correct: true }, { _key: newKey(), text: "", correct: false }]
      : [],
    correctAnswer: true,
    answers: type === "FILL_IN_BLANK" ? [""] : [],
  };
}

export const totalPoints = (questions: Question[]) =>
  questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

// Deterministic shuffle so the order stays the same across re-renders of one attempt.
export function shuffled<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const random = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 100000) / 100000;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
