import { create } from "zustand";
import db from "../database";

export type Course = (typeof db.courses)[number];

type CoursesState = {
  courses: Course[];
  addCourse: (course: Course) => void;
  deleteCourse: (courseId: string) => void;
  updateCourse: (course: Course) => void;
};

export const useCoursesStore = create<CoursesState>()((set) => ({
  courses: db.courses,
  addCourse: (course) =>
    set((state) => ({
      courses: [...state.courses, { ...course, _id: new Date().getTime().toString() }],
    })),
  deleteCourse: (courseId) =>
    set((state) => ({ courses: state.courses.filter((c) => c._id !== courseId) })),
  updateCourse: (course) =>
    set((state) => ({
      courses: state.courses.map((c) => (c._id === course._id ? course : c)),
    })),
}));
