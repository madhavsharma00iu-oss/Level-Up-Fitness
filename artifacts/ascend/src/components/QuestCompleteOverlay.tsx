import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Props { xpEarned: number; leveledUp: boolean; onContinue: () => void; }

export default function QuestCompleteOverlay({ xpEarned, leveledUp, onContinue }: Props) {
  const [displayXp, setDisplayXp] = useState(0);

  useEffect(() => {
    let current = 0;
    const step = xpEarned / 60;
    const interval = setInterval(() => {
      current += step;
      if (current >= xpEarned) { setDisplayXp(xpEarned); clearInterval(interval); }
      else setDisplayXp(Math.round(current));
    }, 16);
    return () => clearInterval(interval);
  }, [xpEarned]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center px-8"
    >
      {/* Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <motion.div key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, background: Math.random() > 0.5 ? "#00d4ff" : "#7c3aed" }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1, 0], opacity: [0, 1, 0], x: (Math.random() - 0.5) * 200, y: (Math.random() - 0.5) * 200 }}
            transition={{ duration: 1.5, delay: Math.random() * 0.5 }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center space-y-6">
        <motion.h1
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
          className="font-game text-5xl text-[#00d4ff] tracking-widest"
          style={{ textShadow: "0 0 40px rgba(0,212,255,0.8)" }}
        >
          QUEST COMPLETE
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-1"
        >
          <p className="text-gray-500 text-sm font-game tracking-widest">XP EARNED</p>
          <p className="font-game text-7xl text-[#00d4ff]" style={{ textShadow: "0 0 30px rgba(0,212,255,0.6)" }}>
            +{displayXp}
          </p>
        </motion.div>

        {leveledUp && (
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.8 }}
            className="font-game text-2xl text-[#7c3aed] tracking-widest"
            style={{ textShadow: "0 0 20px rgba(124,58,237,0.8)" }}
          >
            ⬆ LEVEL UP!
          </motion.div>
        )}

        <motion.button
          data-testid="button-continue"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
          onClick={onContinue}
          className="px-10 py-4 bg-[#00d4ff] text-black font-game tracking-widest text-sm rounded-xl hover:bg-[#00d4ff]/90 transition-all"
          style={{ boxShadow: "0 0 20px rgba(0,212,255,0.4)" }}
        >
          CONTINUE
        </motion.button>
      </div>
    </motion.div>
  );
}
