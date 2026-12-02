import type { Post } from "./types";

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const md = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;

export const plainText = (html: string) =>
  String(html || "")
    .replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

export type PostGroup = { key: string; label: string; posts: Post[] };

// Today, Yesterday, Last Week (the 7 days before that), then one group per Monday to Sunday week.
export function groupPosts(posts: Post[], now = new Date()): PostGroup[] {
  const today = startOfDay(now).getTime();
  const yesterday = today - DAY;
  const lastWeek = today - 7 * DAY;
  const groups: PostGroup[] = [];
  const byKey = new Map<string, PostGroup>();
  const put = (key: string, label: string, post: Post) => {
    let group = byKey.get(key);
    if (!group) {
      group = { key, label, posts: [] };
      byKey.set(key, group);
      groups.push(group);
    }
    group.posts.push(post);
  };
  for (const post of posts) {
    const t = new Date(post.createdAt);
    const time = t.getTime();
    if (time >= today) put("today", "Today", post);
    else if (time >= yesterday) put("yesterday", "Yesterday", post);
    else if (time >= lastWeek) put("lastweek", "Last Week", post);
    else {
      const monday = new Date(startOfDay(t).getTime() - ((t.getDay() + 6) % 7) * DAY);
      const sunday = new Date(monday.getTime() + 6 * DAY);
      put(`w${monday.getTime()}`, `${md(monday)} - ${md(sunday)}`, post);
    }
  }
  return groups;
}

export function shortTime(value: string, now = new Date()): string {
  const t = new Date(value);
  const today = startOfDay(now).getTime();
  if (t.getTime() >= today) return t.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  if (t.getTime() >= today - DAY) return "Yesterday";
  if (t.getTime() >= today - 6 * DAY) return t.toLocaleDateString(undefined, { weekday: "long" });
  return `${md(t)}/${String(t.getFullYear()).slice(2)}`;
}

export const fullTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
  });

export const roleLabel = (role: string) => (role === "INSTRUCTOR" ? "Instructor" : "Student");
