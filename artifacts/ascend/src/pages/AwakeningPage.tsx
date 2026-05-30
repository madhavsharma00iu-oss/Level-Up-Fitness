import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { getUserProfile } from "@/lib/db";
import { RANKS } from "@/lib/types";

export default function AwakeningPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [name, setName] = useState("Hunter");
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (user) {
      getUserProfile(user.id).then(p => { if (p?.name) setName(p.name); }).catch(() => {});
    }
    const timers = [
      setTimeout(() => setPhase(1), 800),
      setTimeout(() => setPhase(2), 2800),
      setTimeout(() => setPhase(3), 4800),
      setTimeout(() => setPhase(4), 6200),
      setTimeout(() => setPhase(5), 7800),
      setTimeout(() => setPhase(6), 9400),
    ];
    return () => timers.forEach(clearTimeout);
  }, [user]);

  const rankInfo = RANKS["E"];

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center overflow-hidden">
      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 40 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-[#00d4ff]"
            style={{
              width: Math.random() * 4 + 1,
              height: Math.random() * 4 + 1,
              left: `${Math.random() * 100}%`,
              bottom: -10,
              opacity: 0.2 + Math.random() * 0.5,
            }}
            animate={{ y: -(window.innerHeight + 100) }}
            transition={{
              duration: 3 + Math.random() * 5,
              repeat: Infinity,
              delay: Math.random() * 6,
              ease: "linear",
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-8 space-y-6">
        <AnimatePresence>
          {phase >= 1 && (
            <motion.p
              key="text1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8 }}
              className="font-game text-2xl text-gray-300 tracking-[0.2em]"
            >
              {name}... you have awakened.
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase >= 2 && (
            <motion.p
              key="text2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="font-game text-lg text-gray-500 tracking-[0.15em]"
            >
              Your rank has been determined.
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase >= 3 && (
            <motion.div
              key="rank"
              initial={{ scale: 3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, type: "spring", stiffness: 200 }}
              className="flex flex-col items-center my-4"
            >
              <div
                className="w-40 h-40 rounded-full flex items-center justify-center border-4 border-[#00d4ff] relative"
                style={{ boxShadow: "0 0 60px rgba(0,212,255,0.8), 0 0 120px rgba(0,212,255,0.4), inset 0 0 40px rgba(0,212,255,0.2)" }}
              >
                <motion.span
                  className="font-game text-7xl text-[#00d4ff]"
                  animate={{ textShadow: ["0 0 20px rgba(0,212,255,0.8)", "0 0 60px rgba(0,212,255,1)", "0 0 20px rgba(0,212,255,0.8)"] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  E
                </motion.span>
                {/* Shockwave rings */}
                {[1, 2, 3].map(i => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-full border border-[#00d4ff]"
                    initial={{ scale: 1, opacity: 0.8 }}
                    animate={{ scale: 2 + i * 0.5, opacity: 0 }}
                    transition={{ duration: 1, delay: i * 0.15 }}
                  />
                ))}
              </div>
              <div className="mt-4 font-game text-xl text-[#00d4ff] tracking-[0.3em]">RANK: E</div>
              <div className="text-gray-500 text-sm tracking-wider mt-1">{rankInfo.title}</div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase >= 4 && (
            <motion.p
              key="text3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
              className="font-game text-xl text-gray-300 tracking-[0.15em]"
            >
              Your journey begins now.
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase >= 5 && (
            <motion.p
              key="text4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, type: "spring" }}
              className="font-game text-4xl text-[#00d4ff] tracking-[0.3em]"
              style={{ textShadow: "0 0 30px rgba(0,212,255,0.8)" }}
            >
              ARISE.
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase >= 6 && (
            <motion.button
              key="btn"
              data-testid="button-enter"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              onClick={() => setLocation("/")}
              className="mt-8 px-10 py-4 border border-[#00d4ff] text-[#00d4ff] font-game tracking-[0.3em] text-sm rounded-xl hover:bg-[#00d4ff]/10 transition-all"
              style={{ boxShadow: "0 0 20px rgba(0,212,255,0.3)" }}
            >
              ENTER THE SYSTEM
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
