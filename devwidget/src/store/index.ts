import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LeetCodeStats {
  solved: number;
  total: number;
  easy: number;
  easyTotal: number;
  medium: number;
  mediumTotal: number;
  hard: number;
  hardTotal: number;
  todaySolved: number;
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
  widgetPosition: "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
}

export interface LoadStatus {
  status: "idle" | "loading" | "success" | "error";
  error: string | null;
  lastUpdated: string | null;
}

interface AppStore {
  isExpanded: boolean;
  activeTab: "dashboard" | "timer" | "streak" | "settings";
  leetcode: LeetCodeStats;
  github: GitHubStats;
  leetcodeStatus: LoadStatus;
  githubStatus: LoadStatus;
  pomodoro: PomodoroState;
  settings: AppSettings;
  dailyGoal: number;
  codingStreak: number;
  lastActiveDate: string | null;

  setExpanded: (v: boolean) => void;
  setActiveTab: (tab: AppStore["activeTab"]) => void;
  updateLeetCode: (data: Partial<LeetCodeStats>) => void;
  updateGitHub: (data: Partial<GitHubStats>) => void;
  updateLeetCodeStatus: (data: Partial<LoadStatus>) => void;
  updateGitHubStatus: (data: Partial<LoadStatus>) => void;
  updatePomodoro: (data: Partial<PomodoroState>) => void;
  updateSettings: (data: Partial<AppSettings>) => void;
  syncCodingStreak: () => void;
  tickPomodoro: () => void;
  resetPomodoro: () => void;
  checkStreak: () => void;
}

export const EMPTY_LEETCODE_STATS: LeetCodeStats = {
  solved: 0,
  total: 0,
  easy: 0,
  easyTotal: 0,
  medium: 0,
  mediumTotal: 0,
  hard: 0,
  hardTotal: 0,
  todaySolved: 0,
  streak: 0,
  lastSolved: null,
};

export const EMPTY_GITHUB_STATS: GitHubStats = {
  username: "",
  todayCommits: 0,
  weekCommits: 0,
  monthCommits: 0,
  streak: 0,
  lastCommit: null,
  contributions: Array.from({ length: 52 }, () => 0),
};

const DEFAULT_STATUS: LoadStatus = {
  status: "idle",
  error: null,
  lastUpdated: null,
};

const DEFAULT_SETTINGS: AppSettings = {
  githubUsername: "",
  leetcodeUsername: "",
  alwaysOnTop: true,
  theme: "darker",
  accentColor: "green",
  compactMode: false,
  widgetPosition: "topRight",
};

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      isExpanded: true,
      activeTab: "dashboard",
      dailyGoal: 5,
      codingStreak: 0,
      lastActiveDate: null,

      leetcode: EMPTY_LEETCODE_STATS,
      github: EMPTY_GITHUB_STATS,
      leetcodeStatus: DEFAULT_STATUS,
      githubStatus: DEFAULT_STATUS,

      pomodoro: {
        mode: "work",
        timeLeft: 25 * 60,
        isRunning: false,
        sessionsCompleted: 3,
        workDuration: 25,
        breakDuration: 5,
        longBreakDuration: 15,
      },

      settings: DEFAULT_SETTINGS,

      setExpanded: (v) => set({ isExpanded: v }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      updateLeetCode: (data) =>
        set((s) => ({ leetcode: { ...s.leetcode, ...data } })),
      updateGitHub: (data) =>
        set((s) => ({ github: { ...s.github, ...data } })),
      updateLeetCodeStatus: (data) =>
        set((s) => ({ leetcodeStatus: { ...s.leetcodeStatus, ...data } })),
      updateGitHubStatus: (data) =>
        set((s) => ({ githubStatus: { ...s.githubStatus, ...data } })),
      updatePomodoro: (data) =>
        set((s) => ({ pomodoro: { ...s.pomodoro, ...data } })),
      updateSettings: (data) =>
        set((s) => ({ settings: { ...s.settings, ...data } })),
      syncCodingStreak: () =>
        set((s) => ({
          codingStreak: Math.max(s.leetcode.streak, s.github.streak),
        })),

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
      merge: (persisted, current) => {
        const stored = persisted as Partial<AppStore>;
        return {
          ...current,
          ...stored,
          leetcode: { ...current.leetcode, ...stored.leetcode },
          github: { ...current.github, ...stored.github },
          pomodoro: { ...current.pomodoro, ...stored.pomodoro, isRunning: false },
          settings: { ...current.settings, ...stored.settings },
          leetcodeStatus: current.leetcodeStatus,
          githubStatus: current.githubStatus,
        };
      },
    }
  )
);
