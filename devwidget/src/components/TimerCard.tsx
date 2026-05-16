import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Coffee, Zap } from "lucide-react";
import { useStore } from "../store";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function formatTime(seconds: number) {
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

const MODE_COLORS = {
  work: { ring: "#00ff87", text: "text-neon-green", bg: "bg-neon-green/10", label: "FOCUS" },
  break: { ring: "#00d4ff", text: "text-neon-blue", bg: "bg-neon-blue/10", label: "BREAK" },
  longBreak: { ring: "#bf5af2", text: "text-neon-purple", bg: "bg-neon-purple/10", label: "LONG BREAK" },
};

export function TimerCard() {
  const { pomodoro, tickPomodoro, updatePomodoro, resetPomodoro } = useStore();
  const colors = MODE_COLORS[pomodoro.mode];

  const totalDuration =
    pomodoro.mode === "work"
      ? pomodoro.workDuration * 60
      : pomodoro.mode === "break"
      ? pomodoro.breakDuration * 60
      : pomodoro.longBreakDuration * 60;

  const progress = 1 - pomodoro.timeLeft / totalDuration;
  const circumference = 2 * Math.PI * 52;

  useEffect(() => {
    if (!pomodoro.isRunning) return;
    const id = setInterval(tickPomodoro, 1000);
    return () => clearInterval(id);
  }, [pomodoro.isRunning, tickPomodoro]);

  return (
    <motion.div
      className="glass-card p-4 space-y-4"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Mode selector */}
      <div className="flex gap-1">
        {(["work", "break", "longBreak"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => {
              const durations = {
                work: pomodoro.workDuration * 60,
                break: pomodoro.breakDuration * 60,
                longBreak: pomodoro.longBreakDuration * 60,
              };
              updatePomodoro({ mode, timeLeft: durations[mode], isRunning: false });
            }}
            className={`flex-1 py-1 rounded-md text-[10px] font-mono font-medium transition-all ${
              pomodoro.mode === mode
                ? `${MODE_COLORS[mode].bg} ${MODE_COLORS[mode].text}`
                : "text-white/30 hover:text-white/60"
            }`}
          >
            {MODE_COLORS[mode].label}
          </button>
        ))}
      </div>

      {/* Timer circle */}
      <div className="flex flex-col items-center">
        <div className="relative w-32 h-32">
          {/* Background glow */}
          <motion.div
            className="absolute inset-4 rounded-full blur-xl opacity-20"
            style={{ background: colors.ring }}
            animate={{ opacity: pomodoro.isRunning ? [0.15, 0.3, 0.15] : 0.1 }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            {/* Track */}
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="6" />
            {/* Progress */}
            <motion.circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke={colors.ring}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: circumference * (1 - progress) }}
              transition={{ duration: 0.5 }}
              style={{ filter: `drop-shadow(0 0 6px ${colors.ring}60)` }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.span
                key={pomodoro.timeLeft}
                className={`text-2xl font-mono font-semibold ${colors.text}`}
                initial={{ opacity: 0.7 }}
                animate={{ opacity: 1 }}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatTime(pomodoro.timeLeft)}
              </motion.span>
            </AnimatePresence>
            <span className="text-[9px] font-mono text-white/30 mt-0.5">
              {pomodoro.mode === "work" ? "stay focused" : "you earned it"}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={resetPomodoro}
          className="w-8 h-8 rounded-lg glass-inner flex items-center justify-center text-white/40 hover:text-white/80 transition-colors"
        >
          <RotateCcw size={13} />
        </button>

        <motion.button
          onClick={() => updatePomodoro({ isRunning: !pomodoro.isRunning })}
          className={`w-12 h-12 rounded-xl flex items-center justify-center font-medium transition-all ${colors.bg} ${colors.text} border border-current/20`}
          whileTap={{ scale: 0.92 }}
          style={{ boxShadow: `0 0 20px ${colors.ring}20` }}
        >
          {pomodoro.isRunning ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
        </motion.button>

        <div className="w-8 h-8 rounded-lg glass-inner flex items-center justify-center">
          {pomodoro.mode === "work" ? (
            <Zap size={13} className={colors.text} />
          ) : (
            <Coffee size={13} className={colors.text} />
          )}
        </div>
      </div>

      {/* Sessions */}
      <div className="flex items-center justify-center gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-all ${
              i < pomodoro.sessionsCompleted % 4
                ? "bg-neon-green shadow-[0_0_6px_#00ff87]"
                : "bg-white/10"
            }`}
          />
        ))}
        <span className="text-[10px] font-mono text-white/30 ml-1">
          {pomodoro.sessionsCompleted} sessions
        </span>
      </div>
    </motion.div>
  );
}
