"use client";
import { create } from "zustand";
import type { User } from "@repo/shared";

export type SessionUser = Pick<User, "id" | "name" | "email" | "role"> | null;
interface SessionState { user: SessionUser; ready: boolean; set: (u: SessionUser) => void }
export const useSession = create<SessionState>((set) => ({ user: null, ready: false, set: (user) => set({ user, ready: true }) }));
