export type Role = "FACULTY" | "STUDENT" | "ADMIN" | "TA" | "USER";

export type User = {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  dob?: string | null;
  role: Role;
};

export type Course = {
  _id: string;
  name: string;
  number: string;
  description: string;
  startDate?: string;
  endDate?: string;
  image?: string;
  author?: string;
  enrolled?: boolean;
};

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

export type Choice = {
  _id?: string;
  _key?: string; // client-only key for unsaved choices
  text: string;
  correct?: boolean; // never sent to students
};

export type Question = {
  _id?: string;
  _key?: string; // client-only key for unsaved questions
  type: QuestionType;
  title: string;
  points: number;
  question: string; // HTML
  choices: Choice[];
  correctAnswer?: boolean; // never sent to students
  answers?: string[]; // never sent to students
};

export type QuizType = "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
export type AssignmentGroup = "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
export type ShowCorrectAnswers = "IMMEDIATELY" | "AFTER_DUE_DATE" | "NEVER";

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: QuizType;
  assignmentGroup: AssignmentGroup;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: ShowCorrectAnswers;
  accessCode?: string; // faculty only
  requiresAccessCode?: boolean; // student only
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string | null;
  availableDate: string | null;
  untilDate: string | null;
  published: boolean;
  questions: Question[];
  points: number;
  questionCount: number;
  // student list extras
  lastScore?: number | null;
  attemptsUsed?: number;
  attemptsAllowed?: number;
};

export type AnswerValue = string | boolean | null;
export type AnswerMap = Record<string, AnswerValue>;

export type GradedAnswer = {
  question: string;
  answer: AnswerValue;
  correct: boolean;
  pointsEarned: number;
};

export type CorrectAnswers = Record<string, string | boolean | string[] | null>;

export type Attempt = {
  _id: string;
  attemptNumber: number;
  answers: GradedAnswer[];
  score: number;
  totalPoints: number;
  createdAt: string;
};

export type AttemptResponse = {
  attempt: Attempt | null;
  attemptsUsed: number;
  attemptsAllowed: number;
  correctAnswers: CorrectAnswers | null;
};

export type PreviewResult = {
  answers: GradedAnswer[];
  score: number;
  totalPoints: number;
  correctAnswers: CorrectAnswers;
};
