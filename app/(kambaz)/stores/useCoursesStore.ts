import { create } from "zustand";
import type { Course } from "../types";

export type { Course };

type CoursesState = {
  courses: Course[];
  setCourses: (courses: Course[]) => void;
  addCourse: (course: Course) => void;
  deleteCourse: (courseId: string) => void;
  updateCourse: (course: Course) => void;
};

// Caches what the server returns; the server is the source of truth.
export const useCoursesStore = create<CoursesState>()((set) => ({
  courses: [],
  setCourses: (courses) => set({ courses }),
  addCourse: (course) => set((state) => ({ courses: [...state.courses, course] })),
  deleteCourse: (courseId) =>
    set((state) => ({ courses: state.courses.filter((c) => c._id !== courseId) })),
  updateCourse: (course) =>
    set((state) => ({
      courses: state.courses.map((c) => (c._id === course._id ? course : c)),
    })),
}));
