export type PazzaRole = "INSTRUCTOR" | "STUDENT";

export type Folder = { _id: string; name: string; order: number };

export type PostType = "QUESTION" | "NOTE";

export type Post = {
  _id: string;
  course: string;
  type: PostType;
  summary: string;
  details: string;
  folders: string[];
  visibility: "CLASS" | "INDIVIDUAL";
  visibleTo: string[];
  visibleToInstructors: boolean;
  author: string;
  authorName: string;
  authorRole: PazzaRole;
  views: number;
  viewed: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PostInput = Pick<
  Post,
  "type" | "summary" | "details" | "folders" | "visibility" | "visibleTo" | "visibleToInstructors"
>;

export type Answer = {
  _id: string;
  post: string;
  author: string;
  authorName: string;
  authorRole: PazzaRole;
  text: string;
  createdAt: string;
  updatedAt: string;
};

export type Comment = {
  _id: string;
  post: string;
  parent: string | null;
  author: string;
  authorName: string;
  authorRole: PazzaRole;
  text: string;
  resolved: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PostDetail = { post: Post; answers: Answer[]; comments: Comment[] };

export type CourseUser = { _id: string; name: string; role: PazzaRole };

export type Stats = {
  unread: number;
  unanswered: number;
  total: number;
  instructorResponses: number;
  studentResponses: number;
  studentsEnrolled: number;
};
