import { motion } from "framer-motion";
import { LeetCodeCard, GitHubCard, ProgressSummaryCard } from "./ProgressCard";
import { TimerCard } from "./TimerCard";
import { StreakCard } from "./StreakCard";
import { useStore } from "../store";

const stagger = {
  animate: { transition: { staggerChildren: 0.07 } },
};

export function Dashboard() {
  const { activeTab } = useStore();

  return (
    <motion.div
      className="p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-56px)]"
      variants={stagger}
      initial="initial"
      animate="animate"
    >
      {activeTab === "dashboard" && (
        <>
          <ProgressSummaryCard />
          <LeetCodeCard />
          <GitHubCard />
        </>
      )}
      {activeTab === "timer" && <TimerCard />}
      {activeTab === "streak" && <StreakCard />}
    </motion.div>
  );
}
