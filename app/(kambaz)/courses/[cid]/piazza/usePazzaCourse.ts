"use client";
import { useEffect, useState } from "react";
import * as client from "../../../client";
import type { Course } from "../../../types";
import { useRequireUser } from "../../../useRequireUser";

// The course and whether the signed-in user is its instructor (the course author).
export function usePazzaCourse(cid: string) {
  const currentUser = useRequireUser();
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser) return;
    client
      .findCourseById(cid)
      .then(setCourse)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the course"));
  }, [cid, currentUser]);

  const isInstructor = !!course && !!currentUser && course.author === currentUser._id;
  const userName = currentUser
    ? [currentUser.firstName, currentUser.lastName].filter(Boolean).join(" ") || currentUser.username
    : "";
  return { currentUser, course, isInstructor, userName, error };
}
