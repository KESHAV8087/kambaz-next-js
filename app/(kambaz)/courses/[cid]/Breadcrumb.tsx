"use client";
import { usePathname } from "next/navigation";
import { useCoursesStore } from "../../stores/useCoursesStore";

export default function Breadcrumb({ cid }: { cid: string }) {
  const pathname = usePathname();
  const course = useCoursesStore((state) => state.courses.find((c) => c._id === cid));
  const courseName = course ? course.name : "Course not found";
  const segment = pathname.split("/")[3] ?? "";
  const section = segment ? segment.charAt(0).toUpperCase() + segment.slice(1) : "";
  return (
    <h2 id="wd-course-heading" className="text-2xl font-bold text-red-700">
      {courseName}
      {section && ` > ${section}`}
    </h2>
  );
}
