import { create } from "zustand";
import type { User } from "../types";

export type { User };

type AccountState = {
  currentUser: User | null;
  ready: boolean; // true once the session has been checked with the server
  setCurrentUser: (user: User | null) => void;
};

export const useAccountStore = create<AccountState>()((set) => ({
  currentUser: null,
  ready: false,
  setCurrentUser: (user) => set({ currentUser: user, ready: true }),
}));
