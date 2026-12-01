"use client";
import { useState } from "react";
import Link from "next/link";
import { useCoursesStore, type Course } from "../stores/useCoursesStore";

const emptyCourse: Course = {
  _id: "0",
  name: "New Course",
  number: "New Number",
  startDate: "2026-09-10",
  endDate: "2026-12-15",
  department: "D123",
  credits: 4,
  description: "New Description",
};

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const colors = ["bg-rose-600", "bg-indigo-600", "bg-emerald-600", "bg-amber-600"];

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title" className="text-3xl font-bold">Dashboard</h1>
      <hr className="my-3" />

      <div id="wd-dashboard-course-form" className="mb-6 max-w-xl">
        <div className="flex items-center justify-between mb-2">
          <h5 className="text-lg font-semibold">New Course</h5>
          <div className="flex gap-2">
            <button
              id="wd-add-new-course-click"
              className="px-3 py-1 bg-blue-600 text-white rounded"
              onClick={() => addCourse(course)}
            >
              Add
            </button>
            <button
              id="wd-update-course-click"
              className="px-3 py-1 bg-amber-500 text-white rounded"
              onClick={() => updateCourse(course)}
            >
              Update
            </button>
          </div>
        </div>
        <input
          id="wd-course-name"
          className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
          value={course.name}
          placeholder="Course name"
          onChange={(e) => setCourse({ ...course, name: e.target.value })}
        />
        <input
          id="wd-course-number"
          className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
          value={course.number}
          placeholder="Course number"
          onChange={(e) => setCourse({ ...course, number: e.target.value })}
        />
        <input
          id="wd-course-start-date"
          type="date"
          className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
          value={course.startDate}
          onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
        />
        <textarea
          id="wd-course-description"
          className="w-full border border-gray-300 rounded px-3 py-2"
          value={course.description}
          placeholder="Course description"
          onChange={(e) => setCourse({ ...course, description: e.target.value })}
        />
      </div>

      <h2 id="wd-dashboard-published" className="text-xl font-semibold mb-4">
        Published Courses ({courses.length})
      </h2>
      <div id="wd-dashboard-courses" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((c, index) => (
          <div
            key={c._id}
            className="wd-dashboard-course rounded-lg overflow-hidden border border-gray-200 shadow-sm"
          >
            <Link href={`/courses/${c._id}/home`} className="wd-dashboard-course-link block text-inherit no-underline">
              <div className={`h-36 ${colors[index % colors.length]}`} />
              <div className="p-3">
                <h3 className="wd-dashboard-course-title text-blue-700 font-semibold truncate">{c.name}</h3>
                <p className="wd-dashboard-course-description text-sm text-gray-600 h-10 overflow-hidden">
                  {c.description}
                </p>
              </div>
            </Link>
            <div className="flex gap-2 px-3 pb-3">
              <button
                id="wd-edit-course-click"
                className="px-3 py-1 bg-amber-500 text-white rounded"
                onClick={() => setCourse(c)}
              >
                Edit
              </button>
              <button
                id="wd-delete-course-click"
                className="px-3 py-1 bg-red-600 text-white rounded"
                onClick={() => deleteCourse(c._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
