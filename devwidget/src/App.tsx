import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Timer,
  Flame,
  Settings2,
  ChevronDown,
  ChevronUp,
  Minus,
  Circle,
} from "lucide-react";
import { useStore } from "./store";
import { EMPTY_GITHUB_STATS, EMPTY_LEETCODE_STATS } from "./store";
import { Dashboard } from "./components/Dashboard";
import { SettingsModal } from "./components/SettingsModal";
import { fetchGitHubStats, fetchLeetCodeStats } from "./services/activity";

// Tauri API - gracefully degrade in browser
let tauriWindow: {
  appWindow?: {
    setAlwaysOnTop: (v: boolean) => Promise<void>;
    minimize: () => Promise<void>;
    close: () => Promise<void>;
    outerSize: () => Promise<{ width: number; height: number }>;
    setPosition: (position: unknown) => Promise<void>;
  };
  currentMonitor?: () => Promise<{
    position: { x: number; y: number };
    size: { width: number; height: number };
  } | null>;
  PhysicalPosition?: new (x: number, y: number) => unknown;
} = {};

async function loadTauri() {
  try {
    const { appWindow, currentMonitor, PhysicalPosition } = await import("@tauri-apps/api/window");
    tauriWindow.appWindow = appWindow as typeof tauriWindow.appWindow;
    tauriWindow.currentMonitor = currentMonitor;
    tauriWindow.PhysicalPosition = PhysicalPosition;
    return true;
  } catch {
    // running in browser, tauri not available
    return false;
  }
}

const TABS = [
  { id: "dashboard" as const, icon: LayoutDashboard, label: "Dash" },
  { id: "timer" as const, icon: Timer, label: "Focus" },
  { id: "streak" as const, icon: Flame, label: "Streak" },
];

const ACCENT_MAP = {
  green: "#00ff87",
  blue: "#00d4ff",
  purple: "#bf5af2",
  orange: "#ff9f0a",
};

type WidgetPosition = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";

async function placeWindow(position: WidgetPosition) {
  const appWindow = tauriWindow.appWindow;
  const currentMonitor = tauriWindow.currentMonitor;
  const PhysicalPosition = tauriWindow.PhysicalPosition;

  if (!appWindow || !currentMonitor || !PhysicalPosition) return;

  const monitor = await currentMonitor();
  if (!monitor) return;

  const size = await appWindow.outerSize();
  const margin = 16;
  const left = monitor.position.x + margin;
  const top = monitor.position.y + margin;
  const right = monitor.position.x + monitor.size.width - size.width - margin;
  const bottom = monitor.position.y + monitor.size.height - size.height - margin;

  const x = position.endsWith("Right") ? right : left;
  const y = position.startsWith("bottom") ? bottom : top;
  await appWindow.setPosition(new PhysicalPosition(Math.max(left, x), Math.max(top, y)));
}

export default function App() {
  const {
    activeTab,
    setActiveTab,
    isExpanded,
    setExpanded,
    settings,
    pomodoro,
    updateGitHub,
    updateLeetCode,
    updateGitHubStatus,
    updateLeetCodeStatus,
    syncCodingStreak,
  } = useStore();
  const [showSettings, setShowSettings] = useState(false);
  const [tauriReady, setTauriReady] = useState(false);
  const accent = ACCENT_MAP[settings.accentColor];

  useEffect(() => {
    loadTauri().then(setTauriReady);
  }, []);

  useEffect(() => {
    tauriWindow.appWindow?.setAlwaysOnTop(settings.alwaysOnTop);
  }, [settings.alwaysOnTop]);

  useEffect(() => {
    if (!tauriReady) return;
    placeWindow((settings.widgetPosition ?? "topRight") as WidgetPosition);
  }, [settings.widgetPosition, tauriReady]);

  useEffect(() => {
    let cancelled = false;

    async function refreshGitHub() {
      const username = settings.githubUsername.trim();
      if (!username) {
        updateGitHub(EMPTY_GITHUB_STATS);
        updateGitHubStatus({ status: "idle", error: null, lastUpdated: null });
        syncCodingStreak();
        return;
      }

      updateGitHubStatus({ status: "loading", error: null });
      try {
        const data = await fetchGitHubStats(username);
        if (cancelled) return;
        updateGitHub(data);
        updateGitHubStatus({
          status: "success",
          error: null,
          lastUpdated: new Date().toISOString(),
        });
        syncCodingStreak();
      } catch (error) {
        if (cancelled) return;
        updateGitHub({ ...EMPTY_GITHUB_STATS, username });
        updateGitHubStatus({
          status: "error",
          error: error instanceof Error ? error.message : "GitHub sync failed",
        });
        syncCodingStreak();
      }
    }

    async function refreshLeetCode() {
      const username = settings.leetcodeUsername.trim();
      if (!username) {
        updateLeetCode(EMPTY_LEETCODE_STATS);
        updateLeetCodeStatus({ status: "idle", error: null, lastUpdated: null });
        syncCodingStreak();
        return;
      }

      updateLeetCodeStatus({ status: "loading", error: null });
      try {
        const data = await fetchLeetCodeStats(username);
        if (cancelled) return;
        updateLeetCode(data);
        updateLeetCodeStatus({
          status: "success",
          error: null,
          lastUpdated: new Date().toISOString(),
        });
        syncCodingStreak();
      } catch (error) {
        if (cancelled) return;
        updateLeetCode(EMPTY_LEETCODE_STATS);
        updateLeetCodeStatus({
          status: "error",
          error: error instanceof Error ? error.message : "LeetCode sync failed",
        });
        syncCodingStreak();
      }
    }

    const refreshAll = () => {
      void refreshGitHub();
      void refreshLeetCode();
    };

    refreshAll();
    const id = window.setInterval(refreshAll, 10 * 60 * 1000);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [
    settings.githubUsername,
    settings.leetcodeUsername,
    updateGitHub,
    updateLeetCode,
    updateGitHubStatus,
    updateLeetCodeStatus,
    syncCodingStreak,
  ]);

  const handleMinimize = () => tauriWindow.appWindow?.minimize();

  return (
    <div
      className="relative w-full h-full flex items-start justify-center"
      style={{ background: "transparent" }}
    >
      <div className="noise-overlay" />

      <motion.div
        className="relative w-full glass rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)]"
        style={{ maxWidth: 340 }}
        animate={{ height: isExpanded ? "auto" : 52 }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        {/* Accent glow top border */}
        <div
          className="absolute top-0 left-8 right-8 h-px opacity-60"
          style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
        />

        {/* Title bar / drag region */}
        <div className="drag-region flex items-center justify-between px-3 h-[52px]">
          {/* App identity */}
          <div className="flex items-center gap-2">
            <div
              className="w-5 h-5 rounded-md flex items-center justify-center"
              style={{ background: `${accent}18`, boxShadow: `0 0 12px ${accent}30` }}
            >
              <Circle size={8} style={{ color: accent, fill: accent }} />
            </div>
            <span className="text-xs font-mono font-semibold text-white/80 tracking-tight">
              devwidget
            </span>
            {pomodoro.isRunning && (
              <motion.div
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-full"
                style={{ background: `${accent}15` }}
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
                <span className="text-[9px] font-mono" style={{ color: accent }}>
                  {Math.floor(pomodoro.timeLeft / 60)}:{String(pomodoro.timeLeft % 60).padStart(2, "0")}
                </span>
              </motion.div>
            )}
          </div>

          {/* Window controls */}
          <div className="no-drag flex items-center gap-1">
            <button
              onClick={() => setExpanded(!isExpanded)}
              className="w-6 h-6 rounded-lg hover:bg-white/8 flex items-center justify-center text-white/30 hover:text-white/70 transition-colors"
            >
              {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
            <button
              onClick={handleMinimize}
              className="w-6 h-6 rounded-lg hover:bg-white/8 flex items-center justify-center text-white/30 hover:text-white/70 transition-colors"
            >
              <Minus size={12} />
            </button>
          </div>
        </div>

        {/* Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Tab nav */}
              <div className="flex items-center px-2 pb-2 gap-1">
                {TABS.map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-mono transition-all ${
                      activeTab === id
                        ? "text-black font-medium"
                        : "text-white/35 hover:text-white/60"
                    }`}
                    style={
                      activeTab === id
                        ? { background: accent, boxShadow: `0 0 16px ${accent}40` }
                        : {}
                    }
                  >
                    <Icon size={11} />
                    <span>{label}</span>
                  </button>
                ))}
                <button
                  onClick={() => setShowSettings(true)}
                  className={`flex items-center justify-center w-8 py-1.5 rounded-lg text-xs transition-all ${
                    showSettings ? "text-white/80" : "text-white/35 hover:text-white/60"
                  }`}
                >
                  <Settings2 size={11} />
                </button>
              </div>

              {/* Main content */}
              <Dashboard />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Settings sheet */}
        <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
      </motion.div>
    </div>
  );
}
