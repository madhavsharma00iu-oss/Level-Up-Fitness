import { useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { BottomNav } from "@/components/BottomNav";
import { getUserProfile, getPlayerStats, getTodayWorkout, getTodayNutrition, getCompletedSideQuests } from "@/lib/db";
import type { UserProfile, PlayerStats, WorkoutRecord, NutritionLog } from "@/lib/types";
import { RANKS, getXpForNextLevel, calculateCalories, CHARACTER_CLASSES, SIDE_QUESTS } from "@/lib/types";
import { Flame, Zap, Trophy, Star, TrendingUp } from "lucide-react";

function AuraRing({ auraPoints, size = 100, charClass = "Shadow Striker" }: { auraPoints: number; size?: number; charClass?: string }) {
  const tier = auraPoints >= 500 ? 5 : auraPoints >= 301 ? 4 : auraPoints >= 151 ? 3 : auraPoints >= 51 ? 2 : 1;
  const intensities = ["rgba(0,212,255,0.2)", "rgba(0,212,255,0.35)", "rgba(0,212,255,0.5)", "rgba(0,212,255,0.7)", "rgba(0,212,255,0.9)"];
  const glow = intensities[tier - 1];
  return (
    <motion.div
      className="rounded-full flex items-center justify-center relative"
      style={{ width: size, height: size, boxShadow: `0 0 ${10 + tier * 12}px ${glow}, 0 0 ${20 + tier * 20}px ${glow}40` }}
      animate={{ boxShadow: [`0 0 ${10 + tier * 12}px ${glow}`, `0 0 ${20 + tier * 20}px ${glow}`, `0 0 ${10 + tier * 12}px ${glow}`] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="w-full h-full rounded-full border-2 border-[#00d4ff]/30 flex items-center justify-center bg-[#12121a]">
        <span className="text-3xl">{CHARACTER_CLASSES[charClass as keyof typeof CHARACTER_CLASSES]?.icon || "⚔️"}</span>
      </div>
    </motion.div>
  );
}

function ReadinessGauge({ value }: { value: number }) {
  const r = 28; const circ = 2 * Math.PI * r;
  const progress = (value / 100) * circ;
  const color = value >= 70 ? "#00d4ff" : value >= 40 ? "#f59e0b" : "#ef4444";
  const label = value >= 70 ? "READY TO HUNT" : value >= 40 ? "MODERATE" : "RECOVER FIRST";
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: 72, height: 72 }}>
        <svg width={72} height={72} className="-rotate-90">
          <circle cx={36} cy={36} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={5} />
          <circle cx={36} cy={36} r={r} fill="none" stroke={color} strokeWidth={5}
            strokeDasharray={`${progress} ${circ}`} strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-game text-xs" style={{ color }}>{value}%</span>
        </div>
      </div>
      <span className="font-game text-[9px] tracking-wider" style={{ color }}>{label}</span>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [todayWorkout, setTodayWorkout] = useState<WorkoutRecord | null>(null);
  const [nutrition, setNutrition] = useState<NutritionLog | null>(null);
  const [completedQuests, setCompletedQuests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const today = new Date().toISOString().split("T")[0];
      const [p, s, w, n, cq] = await Promise.all([
        getUserProfile(user.id), getPlayerStats(user.id),
        getTodayWorkout(user.id), getTodayNutrition(user.id),
        getCompletedSideQuests(user.id, today)
      ]);
      setProfile(p); setStats(s); setTodayWorkout(w); setNutrition(n); setCompletedQuests(cq);
    } catch { /* ignore */ } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#00d4ff] border-t-transparent rounded-full animate-spin" /></div>;

  const level = stats?.level ?? 1;
  const xp = stats?.xp ?? 0;
  const xpNeeded = getXpForNextLevel(level);
  const rank = stats?.rank ?? "E";
  const rankInfo = RANKS[rank];
  const auraPoints = stats?.aura_points ?? 0;
  const streak = stats?.streak_current ?? 0;
  const totalWorkouts = stats?.total_workouts ?? 0;

  const calories = profile ? calculateCalories(profile, !!todayWorkout?.completed) : null;
  const calConsumed = nutrition?.calories ?? 0;
  const proteinConsumed = nutrition?.protein ?? 0;
  const calGoal = calories?.calories ?? 2000;
  const proteinGoal = calories?.protein ?? 150;

  const readiness = Math.min(100, Math.round(
    ((profile?.sleep_avg ?? 7) / 10) * 50 + (todayWorkout?.completed ? 0 : 30) + 20
  ));

  const weeklyTarget = profile?.training_days_per_week ?? 4;
  const weekCompleted = todayWorkout?.completed ? 1 : 0;

  return (
    <div className="min-h-screen bg-[#0a0a0f] pb-24 max-w-[480px] mx-auto">
      <div className="px-4 pt-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-xs tracking-widest font-game uppercase">Welcome back</p>
            <h1 className="font-game text-2xl text-white tracking-wide">{profile?.name ?? "Hunter"}</h1>
          </div>
          <motion.div
            className="px-3 py-1 rounded-lg font-game text-sm tracking-widest border"
            style={{ color: rankInfo.color, borderColor: rankInfo.color, boxShadow: `0 0 10px ${rankInfo.color}40` }}
            animate={{ boxShadow: [`0 0 10px ${rankInfo.color}40`, `0 0 20px ${rankInfo.color}60`, `0 0 10px ${rankInfo.color}40`] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {rank} RANK
          </motion.div>
        </div>

        {/* Player Card */}
        <div className="card-dark rounded-2xl p-4">
          <div className="flex items-center gap-4">
            <AuraRing auraPoints={auraPoints} size={80} charClass={profile?.character_class ?? "Shadow Striker"} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-game text-xs text-gray-500 tracking-wider">LVL {level}</span>
                <span className="text-gray-700">•</span>
                <span className="text-[#ff6b35] text-xs flex items-center gap-1"><Flame size={12} /> {streak} Day Streak</span>
              </div>
              <div className="xp-bar mb-1">
                <motion.div className="xp-bar-fill" animate={{ width: `${(xp / xpNeeded) * 100}%` }} transition={{ duration: 0.8 }} />
              </div>
              <div className="flex justify-between text-xs text-gray-600">
                <span>{xp.toLocaleString()} XP</span><span>{xpNeeded.toLocaleString()} XP</span>
              </div>
            </div>
            <ReadinessGauge value={readiness} />
          </div>
        </div>

        {/* Today's Quest Card */}
        <div className="card-dark rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Today's Quest</span>
            {todayWorkout?.completed && <span className="text-xs text-green-400 font-game tracking-wide">✓ COMPLETE</span>}
          </div>
          {todayWorkout ? (
            <div>
              <h3 className="font-game text-lg text-[#00d4ff] leading-tight" style={{ textShadow: "0 0 15px rgba(0,212,255,0.4)" }}>
                {todayWorkout.workout_json?.workoutName ?? "Today's Workout"}
              </h3>
              <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={10} fill={i < (todayWorkout.workout_json?.difficulty ?? 3) ? "#00d4ff" : "none"} stroke={i < (todayWorkout.workout_json?.difficulty ?? 3) ? "#00d4ff" : "#333"} />
                  ))}
                </span>
                <span>~{todayWorkout.workout_json?.estimatedMinutes ?? 45} min</span>
                <span className="text-[#00d4ff]">+{todayWorkout.workout_json?.xpReward ?? 300} XP</span>
              </div>
            </div>
          ) : (
            <p className="text-gray-600 text-sm">No quest yet — head to the Quest tab to generate one.</p>
          )}
          {!todayWorkout?.completed && (
            <button data-testid="button-start-quest" onClick={() => setLocation("/quest")}
              className="w-full mt-4 py-3 bg-[#00d4ff] text-black font-game tracking-widest text-sm rounded-xl transition-all hover:bg-[#00d4ff]/90"
              style={{ boxShadow: "0 0 20px rgba(0,212,255,0.3)" }}>
              START QUEST ▶
            </button>
          )}
        </div>

        {/* Weekly Mission */}
        <div className="card-dark rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Weekly Mission</span>
            <span className="text-xs text-[#00d4ff] font-game">{weekCompleted}/{weeklyTarget}</span>
          </div>
          <p className="text-white text-sm mb-3">Complete {weeklyTarget} workouts this week</p>
          <div className="flex gap-2">
            {Array.from({ length: weeklyTarget }).map((_, i) => (
              <div key={i} className={`flex-1 h-2 rounded-full transition-all ${i < weekCompleted ? "bg-[#00d4ff]" : "bg-white/5"}`}
                style={i < weekCompleted ? { boxShadow: "0 0 8px rgba(0,212,255,0.6)" } : {}} />
            ))}
          </div>
        </div>

        {/* Nutrition Card */}
        <div className="card-dark rounded-2xl p-4 cursor-pointer" onClick={() => setLocation("/nutrition")} data-testid="card-nutrition">
          <div className="flex items-center justify-between mb-3">
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Nutrition</span>
            <span className="text-xs text-gray-600">{calGoal - calConsumed} kcal remaining</span>
          </div>
          <div className="space-y-2">
            {[
              { label: "Calories", value: calConsumed, goal: calGoal, color: "#00d4ff" },
              { label: "Protein", value: proteinConsumed, goal: proteinGoal, color: "#7c3aed", unit: "g" },
            ].map(m => (
              <div key={m.label}>
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>{m.label}</span>
                  <span>{m.value}{m.unit ?? ""} / {m.goal}{m.unit ?? ""}</span>
                </div>
                <div className="power-meter">
                  <motion.div className="power-meter-fill" style={{ color: m.color, background: m.color, width: `${Math.min(100, (m.value / m.goal) * 100)}%` }}
                    animate={{ boxShadow: [`0 0 8px ${m.color}80`, `0 0 16px ${m.color}`, `0 0 8px ${m.color}80`] }}
                    transition={{ duration: 2, repeat: Infinity }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side Quests preview */}
        <div className="card-dark rounded-2xl p-4">
          <span className="font-game text-xs text-gray-500 tracking-widest uppercase block mb-3">Side Quests</span>
          <div className="space-y-2">
            {SIDE_QUESTS.slice(0, 3).map(q => (
              <div key={q.key} className="flex items-center gap-3">
                <span className="text-lg">{q.icon}</span>
                <span className={`text-sm flex-1 ${completedQuests.includes(q.key) ? "line-through text-gray-600" : "text-gray-300"}`}>{q.label}</span>
                <span className="text-xs text-[#00d4ff] font-game">+{q.xp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom stats */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "Workouts", value: totalWorkouts, icon: <Zap size={14} /> },
            { label: "Total XP", value: `${(xp / 1000).toFixed(1)}k`, icon: <Star size={14} /> },
            { label: "Best Streak", value: stats?.streak_best ?? 0, icon: <Flame size={14} /> },
            { label: "Aura", value: auraPoints, icon: <TrendingUp size={14} /> },
          ].map(s => (
            <div key={s.label} className="card-dark rounded-xl p-3 text-center" data-testid={`stat-${s.label}`}>
              <div className="text-[#00d4ff] flex justify-center mb-1">{s.icon}</div>
              <div className="font-game text-base text-white">{s.value}</div>
              <div className="text-[10px] text-gray-600 mt-0.5 leading-tight">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
