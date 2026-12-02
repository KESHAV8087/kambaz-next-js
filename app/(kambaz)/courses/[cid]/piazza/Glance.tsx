"use client";
import { useEffect, useState } from "react";
import * as api from "./api";
import type { Stats } from "./types";

const line = (n: number, one: string, many: string, none: string) => (n === 0 ? none : `${n} ${n === 1 ? one : many}`);

export default function Glance({ cid, refreshKey }: { cid: string; refreshKey: number }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.findStats(cid).then(setStats).catch((e) => setError(e instanceof Error ? e.message : "Could not load stats"));
  }, [cid, refreshKey]);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!stats) return <p className="p-6 text-gray-600">Loading…</p>;

  return (
    <section id="wd-pazza-glance" className="p-6" aria-labelledby="wd-pazza-glance-title">
      <h2 id="wd-pazza-glance-title" className="text-2xl font-semibold mb-4">Class at a Glance</h2>
      <ul className="space-y-2 text-gray-800">
        <li>{line(stats.unread, "unread post", "unread posts", "No unread posts")}</li>
        <li>{line(stats.unanswered, "unanswered post", "unanswered posts", "No unanswered posts")}</li>
      </ul>
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
        {[
          ["Total posts", stats.total],
          ["Instructor responses", stats.instructorResponses],
          ["Student responses", stats.studentResponses],
          ["Students enrolled", stats.studentsEnrolled],
        ].map(([label, value]) => (
          <div key={String(label)} className="border border-gray-200 rounded p-3 bg-gray-50">
            <dt className="text-sm text-gray-600">{label}</dt>
            <dd className="text-2xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
