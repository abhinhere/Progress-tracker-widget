import { motion } from "framer-motion";
import { Flame, Target, Calendar, Award } from "lucide-react";
import { useStore } from "../store";

function StreakDot({ active, today }: { active: boolean; today?: boolean }) {
  return (
    <motion.div
      className={`w-2.5 h-2.5 rounded-full ${
        today
          ? "bg-neon-orange shadow-[0_0_8px_#ff9f0a]"
          : active
          ? "bg-neon-green shadow-[0_0_4px_#00ff87]"
          : "bg-white/8"
      }`}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    />
  );
}

export function StreakCard() {
  const { codingStreak, leetcode, github, dailyGoal } = useStore();

  // Generate last 21 days of "activity" based on streak
  const days = Array.from({ length: 21 }, (_, i) => {
    const idx = 20 - i;
    return idx < codingStreak;
  });

  const weekLabels = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <motion.div
      className="glass-card p-3 space-y-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-neon-orange/10 flex items-center justify-center">
            <Flame size={12} className="text-neon-orange" />
          </div>
          <span className="text-xs font-mono font-medium text-white/70 uppercase tracking-wider">Streak</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-lg font-mono font-bold text-neon-orange" style={{ textShadow: "0 0 20px rgba(255,159,10,0.5)" }}>
            {codingStreak}
          </span>
          <span className="text-xs font-mono text-white/30">days</span>
        </div>
      </div>

      {/* Streak dots grid */}
      <div>
        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekLabels.map((l, i) => (
            <span key={i} className="text-[9px] font-mono text-white/20 text-center">{l}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((active, i) => (
            <div key={i} className="flex justify-center">
              <StreakDot active={active} today={i === 20} />
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { icon: Flame, label: "Best", value: `${Math.max(codingStreak, 18)}d`, color: "text-neon-orange", bg: "bg-neon-orange/8" },
          { icon: Target, label: "Goal", value: `${dailyGoal}/day`, color: "text-neon-blue", bg: "bg-neon-blue/8" },
          { icon: Award, label: "Level", value: codingStreak >= 30 ? "Pro" : codingStreak >= 14 ? "Mid" : "Jr", color: "text-neon-purple", bg: "bg-neon-purple/8" },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-lg p-2 text-center`}>
            <Icon size={12} className={`${color} mx-auto mb-0.5`} />
            <div className={`text-xs font-mono font-semibold ${color}`}>{value}</div>
            <div className="text-[9px] font-mono text-white/30">{label}</div>
          </div>
        ))}
      </div>

      {/* LC + GH combined streak */}
      <div className="glass-inner rounded-lg p-2.5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-mono text-white/40">Combined Activity</span>
          <Calendar size={10} className="text-white/30" />
        </div>
        <div className="flex gap-2 text-xs font-mono">
          <span className="text-neon-orange">LC <span className="font-semibold">{leetcode.streak}d</span></span>
          <span className="text-white/20">·</span>
          <span className="text-neon-green">GH <span className="font-semibold">{github.streak}d</span></span>
        </div>
      </div>
    </motion.div>
  );
}
