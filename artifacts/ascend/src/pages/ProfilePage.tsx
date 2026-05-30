import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { BottomNav } from "@/components/BottomNav";
import { getUserProfile, getPlayerStats, getUnlockedAchievements } from "@/lib/db";
import type { UserProfile, PlayerStats } from "@/lib/types";
import { RANKS, ACHIEVEMENTS, CHARACTER_CLASSES, getXpForNextLevel } from "@/lib/types";
import { LogOut, Settings, RefreshCw } from "lucide-react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [unlockedKeys, setUnlockedKeys] = useState<string[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    const [p, s, a] = await Promise.all([getUserProfile(user.id), getPlayerStats(user.id), getUnlockedAchievements(user.id)]);
    setProfile(p); setStats(s); setUnlockedKeys(a.map(x => x.achievement_key));
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setLocation("/auth");
  };

  const handleRedoOnboarding = async () => {
    if (!user) return;
    await supabase.from("user_profiles").update({ onboarding_complete: false }).eq("user_id", user.id);
    toast("Resetting character... refresh the page to start over.");
    setTimeout(() => window.location.reload(), 1000);
  };

  const rank = stats?.rank ?? "E";
  const rankInfo = RANKS[rank as keyof typeof RANKS] ?? RANKS["E"];
  const level = stats?.level ?? 1;
  const xp = stats?.xp ?? 0;
  const xpNeeded = getXpForNextLevel(level);
  const aura = stats?.aura_points ?? 0;
  const cls = profile?.character_class ?? "Shadow Striker";
  const clsInfo = CHARACTER_CLASSES[cls as keyof typeof CHARACTER_CLASSES];

  const auraTier = aura >= 500 ? 5 : aura >= 301 ? 4 : aura >= 151 ? 3 : aura >= 51 ? 2 : 1;
  const auraColors = ["rgba(0,212,255,0.2)", "rgba(0,212,255,0.4)", "rgba(0,212,255,0.6)", "rgba(0,212,255,0.8)", "rgba(0,212,255,1)"];

  const pinnedAchievements = ACHIEVEMENTS.filter(a => unlockedKeys.includes(a.key)).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#0a0a0f] pb-24 max-w-[480px] mx-auto">
      <div className="px-4 pt-6 space-y-4">
        <h1 className="font-game text-2xl text-white tracking-wide">Profile</h1>

        {/* Hero */}
        <div className="card-dark rounded-2xl p-5 flex flex-col items-center text-center">
          {/* Avatar with aura */}
          <motion.div
            className="w-24 h-24 rounded-full flex items-center justify-center text-4xl mb-3 border-2 border-[#00d4ff]/30"
            style={{ boxShadow: `0 0 ${10 + auraTier * 10}px ${auraColors[auraTier - 1]}, 0 0 ${20 + auraTier * 20}px ${auraColors[auraTier - 1]}50` }}
            animate={{ boxShadow: [`0 0 ${10 + auraTier * 10}px ${auraColors[auraTier - 1]}`, `0 0 ${20 + auraTier * 20}px ${auraColors[auraTier - 1]}`, `0 0 ${10 + auraTier * 10}px ${auraColors[auraTier - 1]}`] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {clsInfo?.icon ?? "⚔️"}
          </motion.div>

          <h2 className="font-game text-xl text-white mb-1">{profile?.name ?? "Hunter"}</h2>
          <div className="flex items-center gap-2 mb-3">
            <span className="font-game text-sm px-2 py-0.5 rounded border"
              style={{ color: rankInfo.color, borderColor: rankInfo.color }}>
              {rank}
            </span>
            <span className="text-gray-500 text-sm">{rankInfo.title}</span>
          </div>

          {/* XP bar */}
          <div className="w-full mb-1">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span className="font-game">LVL {level}</span>
              <span>{xp.toLocaleString()} / {xpNeeded.toLocaleString()} XP</span>
            </div>
            <div className="xp-bar">
              <motion.div className="xp-bar-fill" animate={{ width: `${(xp / xpNeeded) * 100}%` }} transition={{ duration: 0.8 }} />
            </div>
          </div>
        </div>

        {/* Class card */}
        <div className="card-dark rounded-2xl p-4 flex items-center gap-4">
          <span className="text-3xl">{clsInfo?.icon ?? "⚔️"}</span>
          <div>
            <p className="text-gray-500 text-xs font-game tracking-widest uppercase mb-0.5">Class</p>
            <p className="font-game text-[#00d4ff] text-base">{cls}</p>
            <p className="text-gray-500 text-xs mt-0.5">{clsInfo?.description}</p>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "Workouts", value: stats?.total_workouts ?? 0 },
            { label: "Total XP", value: `${((stats?.xp ?? 0) / 1000).toFixed(1)}k` },
            { label: "Best Streak", value: stats?.streak_best ?? 0 },
            { label: "Aura", value: stats?.aura_points ?? 0 },
          ].map(s => (
            <div key={s.label} className="card-dark rounded-xl p-3 text-center">
              <div className="font-game text-lg text-[#00d4ff]">{s.value}</div>
              <div className="text-[10px] text-gray-600 mt-0.5 leading-tight">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Pinned achievements */}
        {pinnedAchievements.length > 0 && (
          <div className="card-dark rounded-2xl p-4">
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase block mb-3">Pinned Achievements</span>
            <div className="flex gap-3">
              {pinnedAchievements.map(a => (
                <div key={a.key} className="flex-1 flex flex-col items-center gap-1 p-3 bg-[#00d4ff]/5 border border-[#00d4ff]/10 rounded-xl">
                  <span className="text-2xl">{a.icon}</span>
                  <span className="text-[10px] font-game text-[#00d4ff] text-center tracking-wide">{a.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Achievement grid */}
        <div className="card-dark rounded-2xl p-4">
          <span className="font-game text-xs text-gray-500 tracking-widest uppercase block mb-3">Achievements</span>
          <div className="grid grid-cols-3 gap-2">
            {ACHIEVEMENTS.map(a => {
              const unlocked = unlockedKeys.includes(a.key);
              return (
                <div key={a.key} data-testid={`achievement-${a.key}`}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all ${unlocked ? "border-[#00d4ff]/20 bg-[#00d4ff]/5" : "border-white/5 bg-black/20 opacity-40"}`}>
                  <span className={`text-2xl ${!unlocked ? "grayscale" : ""}`}>{a.icon}</span>
                  <span className={`text-[10px] font-game text-center leading-tight ${unlocked ? "text-white" : "text-gray-700"}`}>
                    {unlocked ? a.name : "???"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Settings */}
        <div className="card-dark rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center gap-3">
            <Settings size={16} className="text-gray-500" />
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Settings</span>
          </div>
          <div className="divide-y divide-white/5">
            <button onClick={handleRedoOnboarding} data-testid="button-redo-onboarding"
              className="w-full flex items-center gap-3 px-4 py-4 text-gray-400 hover:text-white text-sm transition-colors text-left">
              <RefreshCw size={15} />
              Redo Onboarding
            </button>
            <button onClick={handleSignOut} data-testid="button-signout"
              className="w-full flex items-center gap-3 px-4 py-4 text-red-500 hover:text-red-400 text-sm transition-colors text-left">
              <LogOut size={15} />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
