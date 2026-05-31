import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { BottomNav } from "@/components/BottomNav";
import { useGenerateWorkout } from "@workspace/api-client-react";
import { getTodayWorkout, saveWorkout, completeWorkout, getPlayerStats, updatePlayerStats, getUserProfile, getCompletedSideQuests, completeSideQuest, unlockAchievement, getUnlockedAchievements } from "@/lib/db";
import type { GeneratedWorkout, WorkoutExercise, PlayerStats } from "@/lib/types";
import { SIDE_QUESTS, getRankForLevel, getXpForNextLevel } from "@/lib/types";
import { ChevronDown, ChevronUp, Star, Clock, Zap, Eye, Play, Pause, Check } from "lucide-react";
import { toast } from "sonner";
import ExercisePreviewModal from "@/components/ExercisePreviewModal";
import QuestCompleteOverlay from "@/components/QuestCompleteOverlay";

function RestTimer({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const [remaining, setRemaining] = useState(seconds);
  const [active, setActive] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (active && remaining > 0) {
      intervalRef.current = setInterval(() => setRemaining(r => r - 1), 1000);
    } else if (remaining === 0) {
      onDone();
      setActive(false);
      setRemaining(seconds);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [active, remaining, seconds, onDone]);

  return (
    <div className="flex items-center gap-2">
      <button onClick={() => setActive(!active)}
        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-game tracking-wide border transition-all ${active ? "border-[#7c3aed] text-[#7c3aed] bg-[#7c3aed]/10" : "border-[#00d4ff]/30 text-[#00d4ff] hover:border-[#00d4ff]/60"}`}>
        {active ? <Pause size={10} /> : <Play size={10} />}
        REST {remaining}s
      </button>
    </div>
  );
}

function ExerciseCard({ exercise, index, onPreview, onDoneChange }: { exercise: WorkoutExercise; index: number; onPreview: (e: WorkoutExercise) => void; onDoneChange: (idx: number, done: boolean) => void }) {
  const [done, setDone] = useState(false);
  const [weight, setWeight] = useState("");

  const phaseColors: Record<string, string> = { start: "#00d4ff", middle: "#7c3aed", finish: "#f59e0b", cooldown: "#10b981" };
  const phaseColor = phaseColors[exercise.phase] ?? "#00d4ff";

  return (
    <motion.div
      data-testid={`exercise-card-${index}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`card-dark rounded-2xl p-4 transition-all ${done ? "border-green-500/40" : ""}`}
      style={done ? { borderColor: "rgba(34,197,94,0.4)", boxShadow: "0 0 15px rgba(34,197,94,0.1)" } : {}}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-game tracking-widest px-2 py-0.5 rounded uppercase"
              style={{ color: phaseColor, background: `${phaseColor}20`, border: `1px solid ${phaseColor}40` }}>
              {exercise.phase}
            </span>
          </div>
          <h3 className="font-game text-[#00d4ff] text-base leading-tight" style={{ textShadow: "0 0 10px rgba(0,212,255,0.4)" }}>
            {exercise.name}
          </h3>
          <p className="text-gray-500 text-xs mt-0.5">{exercise.realName}</p>
        </div>
        {done && <div className="w-8 h-8 rounded-full bg-green-500/20 border border-green-500 flex items-center justify-center flex-shrink-0"><Check size={16} className="text-green-400" /></div>}
      </div>

      <div className="flex items-center gap-2 flex-wrap mb-3">
        <span className="text-xs bg-[#00d4ff]/10 border border-[#00d4ff]/20 text-[#00d4ff] px-2 py-1 rounded-lg font-game">
          {exercise.sets} × {exercise.reps}
        </span>
        {exercise.muscleGroups.slice(0, 3).map(m => (
          <span key={m} className="text-xs bg-white/5 text-gray-500 px-2 py-1 rounded-lg">{m}</span>
        ))}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <input value={weight} onChange={e => setWeight(e.target.value)} placeholder="Weight (kg)"
          data-testid={`input-weight-${index}`}
          className="w-24 bg-black/40 border border-white/10 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-[#00d4ff]/40 placeholder-gray-700" />
        <RestTimer seconds={exercise.restSeconds} onDone={() => {}} />
        <button onClick={() => onPreview(exercise)} data-testid={`button-preview-${index}`}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-game tracking-wide border border-white/10 text-gray-400 hover:border-white/20 hover:text-white transition-all">
          <Eye size={10} /> PREVIEW
        </button>
        <button onClick={() => { const n = !done; setDone(n); onDoneChange(index, n); }} data-testid={`button-done-${index}`}
          className={`flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-game tracking-wide border transition-all ml-auto ${done ? "bg-green-500/20 border-green-500 text-green-400" : "bg-[#00d4ff]/10 border-[#00d4ff]/40 text-[#00d4ff] hover:border-[#00d4ff]"}`}>
          {done ? "✓ DONE" : "DONE"}
        </button>
      </div>
    </motion.div>
  );
}

export default function QuestPage() {
  const { user } = useAuth();
  const [workout, setWorkout] = useState<GeneratedWorkout | null>(null);
  const [workoutId, setWorkoutId] = useState<string | null>(null);
  const [completedDone, setCompletedDone] = useState(false);
  const [previewExercise, setPreviewExercise] = useState<WorkoutExercise | null>(null);
  const [sideQuestsOpen, setSideQuestsOpen] = useState(true);
  const [completedSideQuests, setCompletedSideQuests] = useState<string[]>([]);
  const [showCompleteOverlay, setShowCompleteOverlay] = useState(false);
  const [didLevelUp, setDidLevelUp] = useState(false);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [exerciseDoneStates, setExerciseDoneStates] = useState<boolean[]>([]);
  const generateMutation = useGenerateWorkout();

  const loadData = useCallback(async () => {
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];
    const [w, sq, s] = await Promise.all([
      getTodayWorkout(user.id), getCompletedSideQuests(user.id, today), getPlayerStats(user.id)
    ]);
    if (w) { setWorkout(w.workout_json as GeneratedWorkout); setWorkoutId(w.id); setCompletedDone(w.completed); }
    setCompletedSideQuests(sq); setStats(s); setLoading(false);
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => { if (workout) setExerciseDoneStates(new Array(workout.exercises.length).fill(false)); }, [workout]);

  const generate = async () => {
    if (!user) {
      toast.error("Create a free account to generate AI workouts!");
      return;
    }
    const profile = await getUserProfile(user.id);
    if (!profile) { toast.error("Complete onboarding first to generate workouts"); return; }
    generateMutation.mutate({
      data: {
        fitnessLevel: profile.fitness_level,
        goal: profile.goal,
        equipment: profile.equipment,
        trainingDaysPerWeek: profile.training_days_per_week ?? 4,
        injuriesToAvoid: profile.injuries?.filter(i => i !== "None") ?? [],
        className: profile.character_class,
      }
    }, {
      onSuccess: async (data) => {
        const saved = await saveWorkout(user.id, data);
        setWorkout(data as unknown as GeneratedWorkout);
        setWorkoutId(saved.id);
      },
      onError: () => toast.error("Failed to generate workout. Check your API key.")
    });
  };

  const allDone = exerciseDoneStates.length > 0 && exerciseDoneStates.every(Boolean);

  const handleQuestComplete = async () => {
    if (!workoutId || !user || !workout || !stats) return;
    const xpEarned = workout.xpReward ?? 300;
    const newXp = (stats.xp ?? 0) + xpEarned;
    let newLevel = stats.level ?? 1;
    let remaining = newXp;
    while (remaining >= getXpForNextLevel(newLevel)) { remaining -= getXpForNextLevel(newLevel); newLevel++; }
    const newRank = getRankForLevel(newLevel);
    const leveledUp = newLevel > (stats.level ?? 1);

    // Streak calculation
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const lastDate = stats.last_workout_date;
    let newStreak = stats.streak_current ?? 0;
    if (lastDate === yesterday) {
      newStreak = newStreak + 1;
    } else if (lastDate !== today) {
      newStreak = 1;
    }
    const newBestStreak = Math.max(newStreak, stats.streak_best ?? 0);

    await completeWorkout(workoutId, xpEarned, workout.estimatedMinutes);
    await updatePlayerStats(user.id, {
      xp: remaining, level: newLevel, rank: newRank,
      total_workouts: (stats.total_workouts ?? 0) + 1,
      streak_current: newStreak, streak_best: newBestStreak,
      last_workout_date: today,
    });
    const hour = new Date().getHours();
    if (hour >= 22) {
      const unlocked = await getUnlockedAchievements(user.id);
      if (!unlocked.find(a => a.achievement_key === "night_owl")) {
        await unlockAchievement(user.id, "night_owl");
        toast("🌙 Achievement: Night Owl unlocked!");
      }
    }
    if ((stats.total_workouts ?? 0) === 0) {
      const unlocked = await getUnlockedAchievements(user.id);
      if (!unlocked.find(a => a.achievement_key === "first_blood")) {
        await unlockAchievement(user.id, "first_blood");
        toast("🩸 Achievement: First Blood unlocked!");
      }
    }
    // 7-day streak achievement
    if (newStreak >= 7) {
      const unlocked = await getUnlockedAchievements(user.id);
      if (!unlocked.find(a => a.achievement_key === "iron_will")) {
        await unlockAchievement(user.id, "iron_will");
        toast("🔥 Achievement: Iron Will unlocked!");
      }
    }
    // 100 workouts achievement
    if ((stats.total_workouts ?? 0) + 1 >= 100) {
      const unlocked = await getUnlockedAchievements(user.id);
      if (!unlocked.find(a => a.achievement_key === "centurion")) {
        await unlockAchievement(user.id, "centurion");
        toast("💯 Achievement: Centurion unlocked!");
      }
    }

    setDidLevelUp(leveledUp);
    setShowCompleteOverlay(true);
    setCompletedDone(true);
  };

  const handleSideQuest = async (questKey: string, xp: number) => {
    if (!user || completedSideQuests.includes(questKey)) return;
    await completeSideQuest(user.id, questKey, xp);
    setCompletedSideQuests(prev => [...prev, questKey]);
    toast(`+${xp} XP — Side quest complete!`);
  };

  if (loading) return <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#00d4ff] border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-[#0a0a0f] pb-24 max-w-[480px] mx-auto">
      <div className="px-4 pt-6 space-y-4">
        <h1 className="font-game text-2xl text-white tracking-wide">Daily Quest</h1>

        {/* Generate button */}
        {!workout && !generateMutation.isPending && (
          <motion.button data-testid="button-generate" onClick={generate}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="w-full py-5 border border-[#00d4ff]/40 rounded-2xl font-game tracking-widest text-[#00d4ff] text-sm hover:bg-[#00d4ff]/5 transition-all"
            style={{ boxShadow: "0 0 20px rgba(0,212,255,0.1)" }}>
            ⚔️ GENERATE NEW QUEST
          </motion.button>
        )}

        {generateMutation.isPending && (
          <div className="w-full py-8 border border-[#00d4ff]/20 rounded-2xl flex flex-col items-center gap-3 card-dark">
            <motion.div className="w-10 h-10 border-2 border-[#00d4ff] border-t-transparent rounded-full"
              animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
            <motion.p className="font-game text-xs text-[#00d4ff] tracking-widest"
              animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}>
              CONTACTING THE SYSTEM...
            </motion.p>
          </div>
        )}

        {/* Workout Header */}
        {workout && (
          <div className="card-dark rounded-2xl p-5">
            <h2 className="font-game text-xl text-[#00d4ff] leading-tight mb-1" style={{ textShadow: "0 0 15px rgba(0,212,255,0.4)" }}>
              {workout.workoutName}
            </h2>
            <p className="text-gray-500 text-xs italic mb-3">{workout.lore}</p>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={12} fill={i < workout.difficulty ? "#00d4ff" : "none"} stroke={i < workout.difficulty ? "#00d4ff" : "#333"} />
                ))}
              </div>
              <span className="text-xs text-gray-500 flex items-center gap-1"><Clock size={10} /> {workout.estimatedMinutes} min</span>
              <span className="text-xs text-[#00d4ff] flex items-center gap-1"><Zap size={10} /> +{workout.xpReward} XP</span>
              {completedDone && <span className="text-xs text-green-400 font-game">✓ COMPLETED</span>}
            </div>
            {!completedDone && (
              <button data-testid="button-regenerate" onClick={generate}
                className="mt-3 text-xs text-gray-600 hover:text-gray-400 underline transition-colors">
                Generate new quest
              </button>
            )}
          </div>
        )}

        {/* Exercise cards */}
        {workout && (
          <div className="space-y-3">
            {workout.exercises.map((ex, i) => (
              <ExerciseCard key={ex.id} exercise={ex} index={i} onPreview={setPreviewExercise}
                onDoneChange={(idx, d) => setExerciseDoneStates(prev => { const next = [...prev]; next[idx] = d; return next; })} />
            ))}
          </div>
        )}

        {/* Complete quest button */}
        {workout && !completedDone && allDone && (
          <motion.button data-testid="button-complete-quest" onClick={handleQuestComplete}
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full py-5 bg-[#7c3aed] text-white font-game tracking-widest text-base rounded-2xl hover:bg-[#7c3aed]/90 transition-all"
            style={{ boxShadow: "0 0 30px rgba(124,58,237,0.5)" }}>
            ⚡ QUEST COMPLETE — CLAIM REWARD
          </motion.button>
        )}

        {/* Side Quests */}
        <div className="card-dark rounded-2xl overflow-hidden">
          <button onClick={() => setSideQuestsOpen(!sideQuestsOpen)} data-testid="button-side-quests"
            className="w-full p-4 flex items-center justify-between">
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Side Quests</span>
            {sideQuestsOpen ? <ChevronUp size={16} className="text-gray-600" /> : <ChevronDown size={16} className="text-gray-600" />}
          </button>
          <AnimatePresence>
            {sideQuestsOpen && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                <div className="px-4 pb-4 space-y-2">
                  {SIDE_QUESTS.map(q => (
                    <button key={q.key} data-testid={`side-quest-${q.key}`} onClick={() => handleSideQuest(q.key, q.xp)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${completedSideQuests.includes(q.key) ? "border-green-500/30 bg-green-500/5" : "border-white/5 hover:border-white/10 bg-black/20"}`}>
                      <span className="text-xl">{q.icon}</span>
                      <span className={`flex-1 text-sm ${completedSideQuests.includes(q.key) ? "line-through text-gray-600" : "text-gray-300"}`}>{q.label}</span>
                      <span className="text-xs text-[#00d4ff] font-game">+{q.xp} XP</span>
                      {completedSideQuests.includes(q.key) && <Check size={14} className="text-green-400" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {previewExercise && <ExercisePreviewModal exercise={previewExercise} onClose={() => setPreviewExercise(null)} />}
      {showCompleteOverlay && workout && (
        <QuestCompleteOverlay
          xpEarned={workout.xpReward}
          leveledUp={didLevelUp}
          onContinue={() => { setShowCompleteOverlay(false); }}
        />
      )}
      <BottomNav />
    </div>
  );
}
