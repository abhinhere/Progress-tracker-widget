import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LeetCodeStats {
  solved: number;
  total: number;
  easy: number;
  medium: number;
  hard: number;
  streak: number;
  lastSolved: string | null;
}

export interface GitHubStats {
  username: string;
  todayCommits: number;
  weekCommits: number;
  monthCommits: number;
  streak: number;
  lastCommit: string | null;
  contributions: number[];
}

export interface PomodoroState {
  mode: "work" | "break" | "longBreak";
  timeLeft: number;
  isRunning: boolean;
  sessionsCompleted: number;
  workDuration: number;
  breakDuration: number;
  longBreakDuration: number;
}

export interface AppSettings {
  githubUsername: string;
  leetcodeUsername: string;
  alwaysOnTop: boolean;
  theme: "dark" | "darker";
  accentColor: "green" | "blue" | "purple" | "orange";
  compactMode: boolean;
}

interface AppStore {
  isExpanded: boolean;
  activeTab: "dashboard" | "timer" | "streak" | "settings";
  leetcode: LeetCodeStats;
  github: GitHubStats;
  pomodoro: PomodoroState;
  settings: AppSettings;
  dailyGoal: number;
  codingStreak: number;
  lastActiveDate: string | null;

  setExpanded: (v: boolean) => void;
  setActiveTab: (tab: AppStore["activeTab"]) => void;
  updateLeetCode: (data: Partial<LeetCodeStats>) => void;
  updateGitHub: (data: Partial<GitHubStats>) => void;
  updatePomodoro: (data: Partial<PomodoroState>) => void;
  updateSettings: (data: Partial<AppSettings>) => void;
  tickPomodoro: () => void;
  resetPomodoro: () => void;
  checkStreak: () => void;
}

const MOCK_CONTRIBUTIONS = Array.from({ length: 52 }, () =>
  Math.floor(Math.random() * 8)
);

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      isExpanded: true,
      activeTab: "dashboard",
      dailyGoal: 5,
      codingStreak: 12,
      lastActiveDate: new Date().toDateString(),

      leetcode: {
        solved: 347,
        total: 2800,
        easy: 142,
        medium: 178,
        hard: 27,
        streak: 12,
        lastSolved: new Date().toISOString(),
      },

      github: {
        username: "devuser",
        todayCommits: 7,
        weekCommits: 34,
        monthCommits: 127,
        streak: 18,
        lastCommit: new Date().toISOString(),
        contributions: MOCK_CONTRIBUTIONS,
      },

      pomodoro: {
        mode: "work",
        timeLeft: 25 * 60,
        isRunning: false,
        sessionsCompleted: 3,
        workDuration: 25,
        breakDuration: 5,
        longBreakDuration: 15,
      },

      settings: {
        githubUsername: "devuser",
        leetcodeUsername: "devuser",
        alwaysOnTop: true,
        theme: "darker",
        accentColor: "green",
        compactMode: false,
      },

      setExpanded: (v) => set({ isExpanded: v }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      updateLeetCode: (data) =>
        set((s) => ({ leetcode: { ...s.leetcode, ...data } })),
      updateGitHub: (data) =>
        set((s) => ({ github: { ...s.github, ...data } })),
      updatePomodoro: (data) =>
        set((s) => ({ pomodoro: { ...s.pomodoro, ...data } })),
      updateSettings: (data) =>
        set((s) => ({ settings: { ...s.settings, ...data } })),

      tickPomodoro: () => {
        const { pomodoro } = get();
        if (!pomodoro.isRunning) return;

        if (pomodoro.timeLeft <= 0) {
          const nextMode =
            pomodoro.mode === "work"
              ? pomodoro.sessionsCompleted % 4 === 3
                ? "longBreak"
                : "break"
              : "work";

          const durations = {
            work: pomodoro.workDuration * 60,
            break: pomodoro.breakDuration * 60,
            longBreak: pomodoro.longBreakDuration * 60,
          };

          set((s) => ({
            pomodoro: {
              ...s.pomodoro,
              mode: nextMode,
              timeLeft: durations[nextMode],
              sessionsCompleted:
                pomodoro.mode === "work"
                  ? s.pomodoro.sessionsCompleted + 1
                  : s.pomodoro.sessionsCompleted,
            },
          }));
        } else {
          set((s) => ({
            pomodoro: { ...s.pomodoro, timeLeft: s.pomodoro.timeLeft - 1 },
          }));
        }
      },

      resetPomodoro: () => {
        const { pomodoro } = get();
        set((s) => ({
          pomodoro: {
            ...s.pomodoro,
            timeLeft:
              pomodoro.mode === "work"
                ? pomodoro.workDuration * 60
                : pomodoro.mode === "break"
                ? pomodoro.breakDuration * 60
                : pomodoro.longBreakDuration * 60,
            isRunning: false,
          },
        }));
      },

      checkStreak: () => {
        const today = new Date().toDateString();
        const { lastActiveDate, codingStreak } = get();
        const yesterday = new Date(Date.now() - 86400000).toDateString();

        if (lastActiveDate === today) return;
        if (lastActiveDate === yesterday) {
          set({ codingStreak: codingStreak + 1, lastActiveDate: today });
        } else {
          set({ codingStreak: 1, lastActiveDate: today });
        }
      },
    }),
    {
      name: "devwidget-storage",
      partialize: (s) => ({
        leetcode: s.leetcode,
        github: s.github,
        pomodoro: { ...s.pomodoro, isRunning: false },
        settings: s.settings,
        codingStreak: s.codingStreak,
        lastActiveDate: s.lastActiveDate,
        dailyGoal: s.dailyGoal,
      }),
    }
  )
);
