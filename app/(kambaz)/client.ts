import type {
  AnswerMap, AttemptResponse, Course, PreviewResult, Quiz, User,
} from "./types";

export const HTTP_SERVER =
  process.env.NEXT_PUBLIC_HTTP_SERVER ?? "http://localhost:4000";

// Requests go to this same site under /kambaz-api, which next.config.ts forwards
// to HTTP_SERVER. Keeping them same-site makes the session cookie first-party.
const API_BASE = "/kambaz-api";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Every call sends the session cookie so the server knows who is signed in.
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${path.replace(/^\/api/, "")}`, {
    method,
    credentials: "include",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message);
  }
  return data as T;
}

// Lets feature modules (such as Pazza) reuse the same request helper.
export const apiRequest = request;

// Account
export const signin = (username: string, password: string) =>
  request<User>("POST", "/api/users/signin", { username, password });
export const signup = (user: Partial<User> & { password: string }) =>
  request<User>("POST", "/api/users/signup", user);
export const signout = () => request<null>("POST", "/api/users/signout");
export const profile = () => request<User>("POST", "/api/users/profile");
export const updateProfile = (updates: Partial<User> & { password?: string }) =>
  request<User>("PUT", "/api/users/profile", updates);

// Courses
export const findMyCourses = () => request<Course[]>("GET", "/api/users/current/courses");
export const findAllCourses = () => request<Course[]>("GET", "/api/courses");
export const findCourseById = (courseId: string) =>
  request<Course>("GET", `/api/courses/${courseId}`);
export const createCourse = (course: Partial<Course>) =>
  request<Course>("POST", "/api/courses", course);
export const updateCourse = (course: Course) =>
  request<Course>("PUT", `/api/courses/${course._id}`, course);
export const deleteCourse = (courseId: string) =>
  request<null>("DELETE", `/api/courses/${courseId}`);
export const enroll = (courseId: string) =>
  request<{ enrolled: boolean }>("POST", `/api/courses/${courseId}/enrollments`);
export const unenroll = (courseId: string) =>
  request<{ enrolled: boolean }>("DELETE", `/api/courses/${courseId}/enrollments`);

// Quizzes
export const findQuizzesForCourse = (courseId: string) =>
  request<Quiz[]>("GET", `/api/courses/${courseId}/quizzes`);
export const createQuiz = (courseId: string) =>
  request<Quiz>("POST", `/api/courses/${courseId}/quizzes`, {});
export const findQuiz = (quizId: string) => request<Quiz>("GET", `/api/quizzes/${quizId}`);
export const updateQuiz = (quizId: string, updates: Partial<Quiz>) =>
  request<Quiz>("PUT", `/api/quizzes/${quizId}`, updates);
export const deleteQuiz = (quizId: string) =>
  request<null>("DELETE", `/api/quizzes/${quizId}`);
export const previewQuiz = (quizId: string, answers: AnswerMap) =>
  request<PreviewResult>("POST", `/api/quizzes/${quizId}/preview`, { answers });
export const checkAccessCode = (quizId: string, accessCode: string) =>
  request<{ ok: boolean }>("POST", `/api/quizzes/${quizId}/access`, { accessCode });
export const latestAttempt = (quizId: string) =>
  request<AttemptResponse>("GET", `/api/quizzes/${quizId}/attempts/latest`);
export const submitAttempt = (quizId: string, answers: AnswerMap, accessCode?: string) =>
  request<AttemptResponse>("POST", `/api/quizzes/${quizId}/attempts`, { answers, accessCode });
