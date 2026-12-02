import { apiRequest as request } from "../../../client";
import type { Answer, Comment, CourseUser, Folder, Post, PostDetail, PostInput, Stats } from "./types";

export const findFolders = (cid: string) => request<Folder[]>("GET", `/api/courses/${cid}/pazza/folders`);
export const addFolder = (cid: string, name: string) =>
  request<Folder>("POST", `/api/courses/${cid}/pazza/folders`, { name });
export const renameFolder = (fid: string, name: string) =>
  request<Folder>("PUT", `/api/pazza/folders/${fid}`, { name });
export const deleteFolders = (cid: string, ids: string[]) =>
  request<Folder[]>("POST", `/api/courses/${cid}/pazza/folders/delete`, { ids });

export const findUsers = (cid: string) => request<CourseUser[]>("GET", `/api/courses/${cid}/pazza/users`);
export const findStats = (cid: string) => request<Stats>("GET", `/api/courses/${cid}/pazza/stats`);

export const findPosts = (cid: string) => request<Post[]>("GET", `/api/courses/${cid}/pazza/posts`);
export const createPost = (cid: string, post: PostInput) =>
  request<Post>("POST", `/api/courses/${cid}/pazza/posts`, post);
export const findPost = (pid: string) => request<PostDetail>("GET", `/api/pazza/posts/${pid}`);
export const viewPost = (pid: string) => request<{ views: number }>("POST", `/api/pazza/posts/${pid}/view`);
export const updatePost = (pid: string, post: PostInput) => request<Post>("PUT", `/api/pazza/posts/${pid}`, post);
export const deletePost = (pid: string) => request<null>("DELETE", `/api/pazza/posts/${pid}`);

export const createAnswer = (pid: string, text: string) =>
  request<Answer>("POST", `/api/pazza/posts/${pid}/answers`, { text });
export const updateAnswer = (aid: string, text: string) => request<Answer>("PUT", `/api/pazza/answers/${aid}`, { text });
export const deleteAnswer = (aid: string) => request<null>("DELETE", `/api/pazza/answers/${aid}`);

export const createComment = (pid: string, text: string, parent?: string) =>
  request<Comment>("POST", `/api/pazza/posts/${pid}/comments`, { text, parent });
export const updateComment = (id: string, changes: { text?: string; resolved?: boolean }) =>
  request<Comment>("PUT", `/api/pazza/comments/${id}`, changes);
export const deleteComment = (id: string) => request<null>("DELETE", `/api/pazza/comments/${id}`);
