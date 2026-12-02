"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import * as client from "../../client";
import { useCoursesStore } from "../../stores/useCoursesStore";

export default function Breadcrumb({ cid }: { cid: string }) {
  const pathname = usePathname();
  const cached = useCoursesStore((state) => state.courses.find((c) => c._id === cid));
  const [name, setName] = useState(cached?.name ?? "");

  useEffect(() => {
    if (cached) {
      setName(cached.name);
      return;
    }
    client
      .findCourseById(cid)
      .then((course) => setName(course.name))
      .catch(() => setName("Course not found"));
  }, [cid, cached]);

  const segment = pathname.split("/")[3] ?? "";
  const section = segment === "piazza" ? "Pazza" : segment ? segment.charAt(0).toUpperCase() + segment.slice(1) : "";
  return (
    <h2 id="wd-course-heading" className="text-2xl font-bold text-red-700">
      {name}
      {section && ` > ${section}`}
    </h2>
  );
}
