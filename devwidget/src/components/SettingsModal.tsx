import { motion, AnimatePresence } from "framer-motion";
import { X, User, Clock, Monitor, Palette, Move } from "lucide-react";
import { useStore } from "../store";

interface Props {
  open: boolean;
  onClose: () => void;
}

const ACCENT_COLORS = [
  { key: "green", label: "Neon Green", color: "#00ff87" },
  { key: "blue", label: "Cyber Blue", color: "#00d4ff" },
  { key: "purple", label: "Electric Purple", color: "#bf5af2" },
  { key: "orange", label: "Amber", color: "#ff9f0a" },
] as const;

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <span className="text-xs font-mono text-white/50">{label}</span>
      <div className="no-drag">{children}</div>
    </div>
  );
}

function Input({ value, onChange, placeholder }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="glass-inner rounded-md px-2 py-1 text-xs font-mono text-white/80 w-36 outline-none focus:ring-1 focus:ring-white/20 placeholder-white/20 bg-transparent"
    />
  );
}

function NumericInput({ value, onChange, min, max }: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        className="w-5 h-5 rounded glass-inner text-white/50 hover:text-white/80 text-xs flex items-center justify-center"
      >-</button>
      <span className="text-xs font-mono text-white/80 w-8 text-center">{value}m</span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        className="w-5 h-5 rounded glass-inner text-white/50 hover:text-white/80 text-xs flex items-center justify-center"
      >+</button>
    </div>
  );
}

const POSITION_OPTIONS = [
  { key: "topLeft", label: "TL" },
  { key: "topRight", label: "TR" },
  { key: "bottomLeft", label: "BL" },
  { key: "bottomRight", label: "BR" },
] as const;

export function SettingsModal({ open, onClose }: Props) {
  const { settings, pomodoro, updateSettings, updatePomodoro } = useStore();
  const widgetPosition = settings.widgetPosition ?? "topRight";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-0 z-50 flex items-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            className="relative w-full glass rounded-t-2xl p-4 space-y-1 max-h-[80%] overflow-y-auto"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            {/* Handle */}
            <div className="w-8 h-0.5 bg-white/20 rounded-full mx-auto mb-3" />

            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-mono font-semibold text-white/80">Settings</span>
              <button
                onClick={onClose}
                className="w-6 h-6 rounded-lg glass-inner flex items-center justify-center text-white/40 hover:text-white/80"
              >
                <X size={12} />
              </button>
            </div>

            {/* Accounts */}
            <div className="glass-inner rounded-xl p-3 space-y-0">
              <div className="flex items-center gap-2 mb-2">
                <User size={11} className="text-white/40" />
                <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider">Accounts</span>
              </div>
              <SettingRow label="GitHub">
                <Input
                  value={settings.githubUsername}
                  onChange={(v) => updateSettings({ githubUsername: v })}
                  placeholder="username"
                />
              </SettingRow>
              <SettingRow label="LeetCode">
                <Input
                  value={settings.leetcodeUsername}
                  onChange={(v) => updateSettings({ leetcodeUsername: v })}
                  placeholder="username"
                />
              </SettingRow>
            </div>

            {/* Timer */}
            <div className="glass-inner rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={11} className="text-white/40" />
                <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider">Pomodoro</span>
              </div>
              <SettingRow label="Focus">
                <NumericInput value={pomodoro.workDuration} onChange={(v) => updatePomodoro({ workDuration: v })} min={5} max={90} />
              </SettingRow>
              <SettingRow label="Short Break">
                <NumericInput value={pomodoro.breakDuration} onChange={(v) => updatePomodoro({ breakDuration: v })} min={1} max={30} />
              </SettingRow>
              <SettingRow label="Long Break">
                <NumericInput value={pomodoro.longBreakDuration} onChange={(v) => updatePomodoro({ longBreakDuration: v })} min={5} max={60} />
              </SettingRow>
            </div>

            {/* Display */}
            <div className="glass-inner rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <Monitor size={11} className="text-white/40" />
                <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider">Display</span>
              </div>
              <SettingRow label="Position">
                <div className="flex items-center gap-1">
                  <Move size={11} className="text-white/30" />
                  <div className="grid grid-cols-2 gap-1">
                    {POSITION_OPTIONS.map(({ key, label }) => (
                      <button
                        key={key}
                        onClick={() => updateSettings({ widgetPosition: key })}
                        className={`w-7 h-5 rounded text-[9px] font-mono transition-all ${
                          widgetPosition === key
                            ? "bg-neon-green/40 text-white"
                            : "glass-inner text-white/35 hover:text-white/70"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </SettingRow>
              <SettingRow label="Always on Top">
                <button
                  onClick={() => updateSettings({ alwaysOnTop: !settings.alwaysOnTop })}
                  className={`w-8 h-4 rounded-full transition-colors relative ${settings.alwaysOnTop ? "bg-neon-green/50" : "bg-white/10"}`}
                >
                  <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${settings.alwaysOnTop ? "left-4" : "left-0.5"}`} />
                </button>
              </SettingRow>
            </div>

            {/* Accent */}
            <div className="glass-inner rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <Palette size={11} className="text-white/40" />
                <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider">Accent</span>
              </div>
              <div className="flex gap-2">
                {ACCENT_COLORS.map(({ key, color }) => (
                  <button
                    key={key}
                    onClick={() => updateSettings({ accentColor: key })}
                    className={`w-6 h-6 rounded-full transition-all ${settings.accentColor === key ? "ring-2 ring-white/40 ring-offset-1 ring-offset-transparent scale-110" : ""}`}
                    style={{ background: color, boxShadow: `0 0 8px ${color}60` }}
                  />
                ))}
              </div>
            </div>

            {/* Version */}
            <div className="text-center pt-1">
              <span className="text-[9px] font-mono text-white/15">DevWidget v0.1.0 - Built with Tauri + React</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
