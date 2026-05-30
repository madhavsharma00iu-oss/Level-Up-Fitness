import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { BottomNav } from "@/components/BottomNav";
import { getBodyMetrics, saveBodyMetrics, getWorkoutHistory } from "@/lib/db";
import type { BodyMetrics, WorkoutRecord } from "@/lib/types";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Plus, X, Trophy, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, getDay } from "date-fns";

function WorkoutCalendar({ history }: { history: WorkoutRecord[] }) {
  const [current, setCurrent] = useState(new Date());
  const start = startOfMonth(current);
  const end = endOfMonth(current);
  const days = eachDayOfInterval({ start, end });
  const firstDow = getDay(start);

  const completedDates = history.filter(w => w.completed).map(w => w.date);

  return (
    <div className="card-dark rounded-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setCurrent(d => new Date(d.getFullYear(), d.getMonth() - 1))} className="text-gray-500 hover:text-white p-1"><ChevronLeft size={16} /></button>
        <span className="font-game text-sm text-white tracking-wider">{format(current, "MMMM yyyy").toUpperCase()}</span>
        <button onClick={() => setCurrent(d => new Date(d.getFullYear(), d.getMonth() + 1))} className="text-gray-500 hover:text-white p-1"><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
          <div key={d} className="text-center text-[10px] text-gray-700 font-game">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDow }).map((_, i) => <div key={`empty-${i}`} />)}
        {days.map(day => {
          const dateStr = format(day, "yyyy-MM-dd");
          const isCompleted = completedDates.includes(dateStr);
          const isToday = isSameDay(day, new Date());
          return (
            <div key={dateStr} data-testid={`cal-day-${dateStr}`}
              className={`aspect-square rounded-lg flex items-center justify-center text-xs transition-all ${isCompleted ? "bg-green-500/20 border border-green-500/50 text-green-400" : isToday ? "border border-[#00d4ff]/60 text-[#00d4ff]" : "text-gray-600"}`}
              style={isCompleted ? { boxShadow: "0 0 6px rgba(34,197,94,0.3)" } : isToday ? { boxShadow: "0 0 8px rgba(0,212,255,0.3)" } : {}}>
              {format(day, "d")}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#12121a] border border-[#00d4ff]/20 rounded-lg px-3 py-2">
      <p className="text-gray-500 text-xs">{label}</p>
      <p className="text-[#00d4ff] text-sm font-game">{payload[0].value} kg</p>
    </div>
  );
}

export default function ProgressPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<BodyMetrics[]>([]);
  const [history, setHistory] = useState<WorkoutRecord[]>([]);
  const [showLogWeight, setShowLogWeight] = useState(false);
  const [newWeight, setNewWeight] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    const [m, h] = await Promise.all([getBodyMetrics(user.id), getWorkoutHistory(user.id)]);
    setMetrics(m); setHistory(h);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const weightData = metrics.filter(m => m.weight_kg).map(m => ({
    date: format(new Date(m.date), "MM/dd"), weight: m.weight_kg
  }));

  const logWeight = async () => {
    if (!user || !newWeight) return;
    await saveBodyMetrics(user.id, { weight_kg: parseFloat(newWeight) });
    toast("Weight logged!");
    setShowLogWeight(false);
    setNewWeight("");
    load();
  };

  // Build PR map from exercise logs
  const prs: Record<string, { weight: number; date: string }> = {};
  history.forEach(w => {
    (w.workout_json?.exercises ?? []).forEach((ex: { name: string }) => {
      // PRs would normally come from exercise_logs but we'll show workout names here
      if (!prs[ex.name]) prs[ex.name] = { weight: 0, date: w.date };
    });
  });

  return (
    <div className="min-h-screen bg-[#0a0a0f] pb-24 max-w-[480px] mx-auto">
      <div className="px-4 pt-6 space-y-4">
        <h1 className="font-game text-2xl text-white tracking-wide">Progress</h1>

        {/* Weight chart */}
        <div className="card-dark rounded-2xl p-4">
          <div className="flex items-center justify-between mb-4">
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Body Weight</span>
            <button onClick={() => setShowLogWeight(true)} data-testid="button-log-weight"
              className="flex items-center gap-1 px-3 py-1.5 bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-[#00d4ff] text-xs font-game rounded-lg hover:bg-[#00d4ff]/20 transition-all">
              <Plus size={12} /> LOG
            </button>
          </div>
          {weightData.length > 1 ? (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="date" tick={{ fill: "#52525b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#52525b", fontSize: 10 }} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="weight" stroke="#00d4ff" strokeWidth={2} dot={{ fill: "#00d4ff", r: 3 }}
                  style={{ filter: "drop-shadow(0 0 4px rgba(0,212,255,0.6))" }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-32 flex items-center justify-center text-gray-700 text-sm">
              Log your weight to see the chart
            </div>
          )}
        </div>

        {/* Stats summary */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Workouts", value: history.filter(w => w.completed).length },
            { label: "This Month", value: history.filter(w => w.completed && w.date.startsWith(format(new Date(), "yyyy-MM"))).length },
            { label: "Total XP", value: history.reduce((a, w) => a + (w.xp_earned || 0), 0) },
          ].map(s => (
            <div key={s.label} className="card-dark rounded-xl p-3 text-center">
              <div className="font-game text-xl text-[#00d4ff]">{s.value}</div>
              <div className="text-[10px] text-gray-600 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Calendar */}
        <WorkoutCalendar history={history} />

        {/* Personal records */}
        <div className="card-dark rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={14} className="text-[#f59e0b]" />
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Personal Records</span>
          </div>
          {history.length === 0 ? (
            <p className="text-gray-700 text-sm text-center py-4">Complete workouts to track PRs</p>
          ) : (
            <div className="space-y-2">
              {history.slice(0, 5).map(w => (
                <div key={w.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <span className="text-[#f59e0b] text-sm">🏆</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm truncate">{w.workout_json?.workoutName ?? "Workout"}</p>
                    <p className="text-gray-600 text-xs">{format(new Date(w.date), "MMM d, yyyy")}</p>
                  </div>
                  <span className="text-xs text-[#00d4ff] font-game">+{w.xp_earned} XP</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Log weight modal */}
      {showLogWeight && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end px-4 pb-6 max-w-[480px] mx-auto">
          <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            className="w-full bg-[#12121a] border border-[#00d4ff]/15 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-game text-sm text-white tracking-wide">LOG WEIGHT</h3>
              <button onClick={() => setShowLogWeight(false)}><X size={18} className="text-gray-500" /></button>
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Weight (kg)</label>
              <input type="number" step="0.1" value={newWeight} onChange={e => setNewWeight(e.target.value)}
                data-testid="input-weight-log" placeholder="e.g. 75.5"
                className="w-full bg-black/40 border border-[#00d4ff]/20 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-[#00d4ff]/60" />
            </div>
            <button onClick={logWeight} data-testid="button-save-weight"
              className="w-full py-3 bg-[#00d4ff] text-black font-game tracking-widest text-sm rounded-xl hover:bg-[#00d4ff]/90 transition-all">
              SAVE
            </button>
          </motion.div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
