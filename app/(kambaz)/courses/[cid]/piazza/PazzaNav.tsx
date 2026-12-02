"use client";
import Link from "next/link";
import type { Course } from "../../../types";

// The fixed Pazza Navigation Bar; children (the folder filters) stay pinned with it.
export default function PazzaNav({
  cid,
  course,
  active,
  isInstructor,
  userName,
  children,
}: {
  cid: string;
  course: Course | null;
  active: "qa" | "manage";
  isInstructor: boolean;
  userName: string;
  children?: React.ReactNode;
}) {
  const tab = (isActive: boolean) =>
    `px-2 py-1 font-semibold ${isActive ? "underline underline-offset-4 decoration-2" : "text-white/85 hover:text-white"}`;
  return (
    <div className="sticky top-0 z-20">
      <nav id="wd-pazza-nav" className="flex flex-wrap items-center gap-x-6 gap-y-1 bg-[#3b74a6] text-white px-4 py-2">
        <span id="wd-pazza-logo" className="text-2xl font-semibold tracking-tight">pazza</span>
        <span id="wd-pazza-course" className="font-semibold">{course ? course.number || course.name : ""}</span>
        <Link id="wd-pazza-qa-tab" href={`/courses/${cid}/piazza`} className={tab(active === "qa")}
          aria-current={active === "qa" ? "page" : undefined}>
          Q &amp; A
        </Link>
        {isInstructor && (
          <Link id="wd-pazza-manage-tab" href={`/courses/${cid}/piazza/manage`} className={tab(active === "manage")}
            aria-current={active === "manage" ? "page" : undefined}>
            Manage Class
          </Link>
        )}
        <span id="wd-pazza-user" className="ml-auto font-semibold">{userName}</span>
      </nav>
      {children}
    </div>
  );
}
