import { create } from "zustand";
import db from "../database";

export type User = (typeof db.users)[number];

type AccountState = {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
};

export const useAccountStore = create<AccountState>()((set) => ({
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),
}));
