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
import { Dashboard } from "./components/Dashboard";
import { SettingsModal } from "./components/SettingsModal";

// Tauri API - gracefully degrade in browser
let tauriWindow: {
  appWindow?: {
    setAlwaysOnTop: (v: boolean) => Promise<void>;
    minimize: () => Promise<void>;
    close: () => Promise<void>;
  };
} = {};

async function loadTauri() {
  try {
    const { appWindow } = await import("@tauri-apps/api/window");
    tauriWindow.appWindow = appWindow as typeof tauriWindow.appWindow;
  } catch {
    // running in browser, tauri not available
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

export default function App() {
  const { activeTab, setActiveTab, isExpanded, setExpanded, settings, pomodoro } = useStore();
  const [showSettings, setShowSettings] = useState(false);
  const accent = ACCENT_MAP[settings.accentColor];

  useEffect(() => {
    loadTauri();
  }, []);

  useEffect(() => {
    tauriWindow.appWindow?.setAlwaysOnTop(settings.alwaysOnTop);
  }, [settings.alwaysOnTop]);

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
