"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import * as client from "../client";
import { useCoursesStore, type Course } from "../stores/useCoursesStore";
import { useRequireUser } from "../useRequireUser";

const emptyCourse: Course = {
  _id: "",
  name: "New Course",
  number: "New Number",
  startDate: "2026-09-10",
  endDate: "2026-12-15",
  description: "New Description",
};

const colors = ["bg-rose-600", "bg-indigo-600", "bg-emerald-600", "bg-amber-600"];

function CourseCard({ course, index, children }: { course: Course; index: number; children?: React.ReactNode }) {
  return (
    <div className="wd-dashboard-course rounded-lg overflow-hidden border border-gray-200 shadow-sm">
      <Link href={`/courses/${course._id}/home`} className="wd-dashboard-course-link block text-inherit no-underline">
        <div className={`h-36 ${colors[index % colors.length]}`} />
        <div className="p-3">
          <h3 className="wd-dashboard-course-title text-blue-700 font-semibold truncate">{course.name}</h3>
          <p className="text-xs text-gray-500">{course.number}</p>
          <p className="wd-dashboard-course-description text-sm text-gray-600 h-10 overflow-hidden">
            {course.description}
          </p>
        </div>
      </Link>
      {children && <div className="flex gap-2 px-3 pb-3">{children}</div>}
    </div>
  );
}

export default function Dashboard() {
  const currentUser = useRequireUser();
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [catalog, setCatalog] = useState<Course[] | null>(null);
  const [error, setError] = useState("");
  const isFaculty = currentUser?.role === "FACULTY";

  const loadCourses = useCallback(async () => {
    try {
      setCourses(await client.findMyCourses());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load courses");
    }
  }, [setCourses]);

  useEffect(() => {
    if (currentUser) loadCourses();
  }, [currentUser, loadCourses]);

  if (!currentUser) return null;

  const run = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const onAdd = () => run(async () => {
    const { _id, ...fields } = course;
    void _id;
    addCourse(await client.createCourse(fields));
    setCourse(emptyCourse);
  });
  const onUpdate = () => run(async () => {
    if (!course._id) return setError("Click Edit on a course first.");
    updateCourse(await client.updateCourse(course));
    setCourse(emptyCourse);
  });
  const onDelete = (courseId: string) => run(async () => {
    if (!window.confirm("Delete this course and all its quizzes?")) return;
    await client.deleteCourse(courseId);
    deleteCourse(courseId);
  });
  const toggleCatalog = () => run(async () => {
    setCatalog(catalog ? null : await client.findAllCourses());
  });
  const onEnrollToggle = (c: Course) => run(async () => {
    if (c.enrolled) await client.unenroll(c._id);
    else await client.enroll(c._id);
    setCatalog(await client.findAllCourses());
    await loadCourses();
  });

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title" className="text-3xl font-bold">Dashboard</h1>
      <hr className="my-3" />
      {error && <p className="text-red-600 mb-3">{error}</p>}

      {isFaculty && (
        <div id="wd-dashboard-course-form" className="mb-6 max-w-xl">
          <div className="flex items-center justify-between mb-2">
            <h5 className="text-lg font-semibold">{course._id ? "Edit Course" : "New Course"}</h5>
            <div className="flex gap-2">
              <button id="wd-add-new-course-click" className="px-3 py-1 bg-blue-600 text-white rounded" onClick={onAdd}>
                Add
              </button>
              <button id="wd-update-course-click" className="px-3 py-1 bg-amber-500 text-white rounded" onClick={onUpdate}>
                Update
              </button>
            </div>
          </div>
          <input id="wd-course-name" className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
            value={course.name} placeholder="Course name"
            onChange={(e) => setCourse({ ...course, name: e.target.value })} />
          <input id="wd-course-number" className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
            value={course.number} placeholder="Course number"
            onChange={(e) => setCourse({ ...course, number: e.target.value })} />
          <input id="wd-course-start-date" type="date" className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
            value={course.startDate ?? ""}
            onChange={(e) => setCourse({ ...course, startDate: e.target.value })} />
          <textarea id="wd-course-description" className="w-full border border-gray-300 rounded px-3 py-2"
            value={course.description} placeholder="Course description"
            onChange={(e) => setCourse({ ...course, description: e.target.value })} />
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h2 id="wd-dashboard-published" className="text-xl font-semibold">
          {isFaculty ? "My Courses" : "Enrolled Courses"} ({courses.length})
        </h2>
        {!isFaculty && (
          <button id="wd-enroll-toggle" className="px-3 py-1 bg-blue-600 text-white rounded" onClick={toggleCatalog}>
            {catalog ? "Done" : "Enroll in courses"}
          </button>
        )}
      </div>

      {courses.length === 0 && (
        <p className="text-gray-600 mb-6">
          {isFaculty
            ? "You haven't created any courses yet. Use the form above to add one."
            : "You aren't enrolled in any courses yet. Click Enroll in courses to find one."}
        </p>
      )}

      <div id="wd-dashboard-courses" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {courses.map((c, index) => (
          <CourseCard key={c._id} course={c} index={index}>
            {isFaculty && (
              <>
                <button id="wd-edit-course-click" className="px-3 py-1 bg-amber-500 text-white rounded"
                  onClick={() => setCourse(c)}>
                  Edit
                </button>
                <button id="wd-delete-course-click" className="px-3 py-1 bg-red-600 text-white rounded"
                  onClick={() => onDelete(c._id)}>
                  Delete
                </button>
              </>
            )}
          </CourseCard>
        ))}
      </div>

      {catalog && (
        <div id="wd-course-catalog">
          <h2 className="text-xl font-semibold mb-3">All Courses</h2>
          {catalog.length === 0 && <p className="text-gray-600">No courses exist yet. Ask your faculty to create one.</p>}
          <ul className="divide-y divide-gray-200 border border-gray-200 rounded max-w-2xl">
            {catalog.map((c) => (
              <li key={c._id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{c.name}</p>
                  <p className="text-sm text-gray-600 truncate">{c.number}{c.description ? `, ${c.description}` : ""}</p>
                </div>
                <button
                  className={`wd-enroll-btn shrink-0 px-3 py-1 rounded text-white ${c.enrolled ? "bg-red-600" : "bg-green-600"}`}
                  onClick={() => onEnrollToggle(c)}
                >
                  {c.enrolled ? "Unenroll" : "Enroll"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
