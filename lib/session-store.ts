"use client";
import { create } from "zustand";

export type Attendee = { id: number; name: string; manual: boolean; t: number };
export type Settings = { qrInterval: number; showPin: boolean; nameFormat: string };
export type Session = {
  id: string;
  name: string;
  pin: string;
  attendees: Attendee[];
  settings: Settings;
  lastAddedName: string;
  addAttendee: (name: string, source: "scan" | "manual") => void;
  removeAttendee: (aid: number) => void;
  exportCsv: () => void;
  setName: (name: string) => void;
};

type Store = {
  sessions: Record<string, Session>;
  createSession: (id: string, name: string) => void;
  updateSettings: (id: string, next: Settings) => void;
  removeAttendee: (id: string, aid: number) => void;
};

let nextAttendeeId = 1;
const randPin = () =>
  `${String(Math.floor(Math.random() * 1000)).padStart(3, "0")}-${String(Math.floor(Math.random() * 1000)).padStart(3, "0")}`;

export const useSessionStore = create<Store>((set, get) => ({
  sessions: {},
  createSession: (id, name) =>
    set((state) => {
      const base: Session = {
        id, name, pin: randPin(),
        attendees: [],
        settings: { qrInterval: 8, showPin: true, nameFormat: "" },
        lastAddedName: "",
        addAttendee: (n, src) => {
          set((s) => {
            const sess = s.sessions[id];
            if (!sess) return s;
            return {
              sessions: {
                ...s.sessions,
                [id]: {
                  ...sess,
                  attendees: [
                    { id: nextAttendeeId++, name: n, manual: src === "manual", t: Date.now() },
                    ...sess.attendees,
                  ],
                  lastAddedName: n,
                },
              },
            };
          });
        },
        removeAttendee: (aid) => get().removeAttendee(id, aid),
        exportCsv: () => {
          const sess = get().sessions[id];
          if (!sess) return;
          const rows = [["name", "manual", "timestamp"], ...sess.attendees.map(a => [a.name, String(a.manual), new Date(a.t).toISOString()])];
          const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
          const blob = new Blob([csv], { type: "text/csv" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = `${sess.name || "attendees"}.csv`; a.click();
          URL.revokeObjectURL(url);
        },
        setName: (n) => set((s) => ({ sessions: { ...s.sessions, [id]: { ...s.sessions[id], name: n } } })),
      };
      return { sessions: { ...state.sessions, [id]: base } };
    }),
  updateSettings: (id, next) =>
    set((s) => ({ sessions: { ...s.sessions, [id]: { ...s.sessions[id], settings: next } } })),
  removeAttendee: (id, aid) =>
    set((s) => {
      const sess = s.sessions[id];
      if (!sess) return s;
      return {
        sessions: {
          ...s.sessions,
          [id]: { ...sess, attendees: sess.attendees.filter(a => a.id !== aid) },
        },
      };
    }),
}));
