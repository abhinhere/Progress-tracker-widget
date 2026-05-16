import { motion } from "framer-motion";
import { Code2, GitBranch, TrendingUp, Zap } from "lucide-react";
import { useStore } from "../store";

function AnimatedBar({
  value,
  max,
  color,
  delay = 0,
}: {
  value: number;
  max: number;
  color: string;
  delay?: number;
}) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="h-1 w-full rounded-full bg-white/5 overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1.2, delay, ease: [0.4, 0, 0.2, 1] }}
      />
    </div>
  );
}

export function LeetCodeCard() {
  const { leetcode } = useStore();
  const totalPct = Math.round((leetcode.solved / leetcode.total) * 100);

  return (
    <motion.div
      className="glass-card p-3 space-y-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-neon-orange/10 flex items-center justify-center">
            <Code2 size={12} className="text-neon-orange" />
          </div>
          <span className="text-xs font-mono font-medium text-white/70 uppercase tracking-wider">LeetCode</span>
        </div>
        <span className="text-xs font-mono text-white/30">{totalPct}%</span>
      </div>

      {/* Circular progress */}
      <div className="flex items-center gap-3">
        <div className="relative w-14 h-14 flex-shrink-0">
          <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
            <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
            <motion.circle
              cx="28"
              cy="28"
              r="22"
              fill="none"
              stroke="#ff9f0a"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 22}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 22 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 22 * (1 - totalPct / 100) }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-sm font-mono font-semibold text-white">{leetcode.solved}</span>
          </div>
        </div>

        <div className="flex-1 space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-xs text-green-400/80 font-mono">Easy</span>
            <span className="text-xs font-mono text-white/50">{leetcode.easy}</span>
          </div>
          <AnimatedBar value={leetcode.easy} max={900} color="#34d399" delay={0.2} />
          <div className="flex justify-between items-center">
            <span className="text-xs text-yellow-400/80 font-mono">Med</span>
            <span className="text-xs font-mono text-white/50">{leetcode.medium}</span>
          </div>
          <AnimatedBar value={leetcode.medium} max={1200} color="#fbbf24" delay={0.3} />
          <div className="flex justify-between items-center">
            <span className="text-xs text-red-400/80 font-mono">Hard</span>
            <span className="text-xs font-mono text-white/50">{leetcode.hard}</span>
          </div>
          <AnimatedBar value={leetcode.hard} max={700} color="#f87171" delay={0.4} />
        </div>
      </div>
    </motion.div>
  );
}

export function GitHubCard() {
  const { github } = useStore();

  const maxVal = Math.max(...github.contributions, 1);
  const recent = github.contributions.slice(-35);

  return (
    <motion.div
      className="glass-card p-3 space-y-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-neon-green/10 flex items-center justify-center">
            <GitBranch size={12} className="text-neon-green" />
          </div>
          <span className="text-xs font-mono font-medium text-white/70 uppercase tracking-wider">GitHub</span>
        </div>
        <div className="flex items-center gap-1">
          <Zap size={10} className="text-neon-green" />
          <span className="text-xs font-mono text-neon-green">{github.streak}d</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-1">
        {[
          { label: "Today", value: github.todayCommits, color: "text-neon-green" },
          { label: "Week", value: github.weekCommits, color: "text-white/70" },
          { label: "Month", value: github.monthCommits, color: "text-white/50" },
        ].map((s) => (
          <div key={s.label} className="glass-inner rounded-lg p-2 text-center">
            <div className={`text-sm font-mono font-semibold ${s.color}`}>{s.value}</div>
            <div className="text-[10px] text-white/30 font-mono">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Contribution grid */}
      <div>
        <div className="flex items-end gap-0.5 h-8">
          {recent.map((v, i) => (
            <motion.div
              key={i}
              className="flex-1 rounded-sm"
              style={{
                background: v === 0
                  ? "rgba(255,255,255,0.04)"
                  : `rgba(0, 255, 135, ${0.15 + (v / maxVal) * 0.85})`,
              }}
              initial={{ height: 0 }}
              animate={{ height: `${Math.max((v / maxVal) * 100, 8)}%` }}
              transition={{ duration: 0.6, delay: i * 0.01, ease: "easeOut" }}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[9px] font-mono text-white/20">5w ago</span>
          <span className="text-[9px] font-mono text-white/20">today</span>
        </div>
      </div>
    </motion.div>
  );
}

export function ProgressSummaryCard() {
  const { leetcode, github } = useStore();

  return (
    <motion.div
      className="glass-card p-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-2">
        <TrendingUp size={12} className="text-neon-blue" />
        <span className="text-xs font-mono text-white/50 uppercase tracking-wider">Today's Progress</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <div className="flex justify-between">
            <span className="text-[10px] font-mono text-white/40">LC Today</span>
            <span className="text-[10px] font-mono text-neon-orange">+2</span>
          </div>
          <AnimatedBar value={2} max={5} color="#ff9f0a" delay={0.5} />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between">
            <span className="text-[10px] font-mono text-white/40">Commits</span>
            <span className="text-[10px] font-mono text-neon-green">{github.todayCommits}</span>
          </div>
          <AnimatedBar value={github.todayCommits} max={20} color="#00ff87" delay={0.6} />
        </div>
      </div>
    </motion.div>
  );
}
