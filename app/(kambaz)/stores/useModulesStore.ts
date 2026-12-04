import { create } from "zustand";
import db from "../database";

type Lesson = (typeof db.modules)[number]["lessons"][number];

export type Module = {
  _id: string;
  name: string;
  description: string;
  course: string;
  lessons: Lesson[];
  editing?: boolean;
};

type ModulesState = {
  modules: Module[];
  addModule: (name: string, course: string) => void;
  deleteModule: (moduleId: string) => void;
  updateModule: (module: Module) => void;
  editModule: (moduleId: string) => void;
};

export const useModulesStore = create<ModulesState>()((set) => ({
  modules: db.modules,
  addModule: (name, course) =>
    set((state) => ({
      modules: [
        ...state.modules,
        { _id: new Date().getTime().toString(), name, description: "", course, lessons: [] },
      ],
    })),
  deleteModule: (moduleId) =>
    set((state) => ({ modules: state.modules.filter((m) => m._id !== moduleId) })),
  updateModule: (module) =>
    set((state) => ({
      modules: state.modules.map((m) => (m._id === module._id ? module : m)),
    })),
  editModule: (moduleId) =>
    set((state) => ({
      modules: state.modules.map((m) => (m._id === moduleId ? { ...m, editing: true } : m)),
    })),
}));
