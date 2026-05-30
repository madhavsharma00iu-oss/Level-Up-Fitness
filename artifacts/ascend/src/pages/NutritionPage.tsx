import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { BottomNav } from "@/components/BottomNav";
import { getUserProfile, getTodayNutrition, updateNutrition, getTodayWorkout } from "@/lib/db";
import type { UserProfile, NutritionLog, FoodEntry } from "@/lib/types";
import { calculateCalories } from "@/lib/types";
import { Plus, X, Droplets } from "lucide-react";
import { toast } from "sonner";

function PowerMeter({ value, goal, color, label, unit = "" }: { value: number; goal: number; color: string; label: string; unit?: string }) {
  const pct = Math.min(100, goal > 0 ? (value / goal) * 100 : 0);
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-gray-400">{label}</span>
        <span className="text-gray-500">{Math.round(value)}{unit} / {Math.round(goal)}{unit}</span>
      </div>
      <div className="power-meter">
        <motion.div className="power-meter-fill transition-all duration-700"
          style={{ width: `${pct}%`, background: color, color }}
          animate={{ boxShadow: [`0 0 6px ${color}60`, `0 0 14px ${color}`, `0 0 6px ${color}60`] }}
          transition={{ duration: 2, repeat: Infinity }} />
      </div>
    </div>
  );
}

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snacks"] as const;
type MealType = typeof MEAL_TYPES[number];

export default function NutritionPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [nutrition, setNutrition] = useState<NutritionLog | null>(null);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [foods, setFoods] = useState<FoodEntry[]>([]);
  const [targets, setTargets] = useState({ calories: 2000, protein: 150, carbs: 200, fats: 70 });
  const [showAdd, setShowAdd] = useState(false);
  const [activeMeal, setActiveMeal] = useState<MealType>("Breakfast");
  const [newFood, setNewFood] = useState({ name: "", calories: "", protein: "", carbs: "", fats: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const [p, n, w] = await Promise.all([getUserProfile(user.id), getTodayNutrition(user.id), getTodayWorkout(user.id)]);
    setProfile(p);
    if (p) { const t = calculateCalories(p, !!w?.completed); setTargets(t); }
    if (n) { setNutrition(n); setWaterGlasses(n.water_glasses ?? 0); setFoods((n.foods_json as FoodEntry[]) ?? []); }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const save = async (updatedFoods: FoodEntry[], glasses: number) => {
    if (!user) return;
    const totals = updatedFoods.reduce((acc, f) => ({
      calories: acc.calories + (f.calories || 0),
      protein: acc.protein + (f.protein || 0),
      carbs: acc.carbs + (f.carbs || 0),
      fats: acc.fats + (f.fats || 0),
    }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
    setSaving(true);
    await updateNutrition(user.id, { ...totals, water_glasses: glasses, foods_json: updatedFoods as unknown as never[] });
    setSaving(false);
  };

  const addFood = async () => {
    if (!newFood.name) { toast.error("Enter food name"); return; }
    const entry: FoodEntry = {
      id: Date.now().toString(), name: newFood.name, meal: activeMeal,
      calories: parseFloat(newFood.calories) || 0,
      protein: parseFloat(newFood.protein) || 0,
      carbs: parseFloat(newFood.carbs) || 0,
      fats: parseFloat(newFood.fats) || 0,
      time: new Date().toISOString(),
    };
    const updated = [...foods, entry];
    setFoods(updated);
    setShowAdd(false);
    setNewFood({ name: "", calories: "", protein: "", carbs: "", fats: "" });
    await save(updated, waterGlasses);
    toast("Food logged!");
  };

  const removeFood = async (id: string) => {
    const updated = foods.filter(f => f.id !== id);
    setFoods(updated);
    await save(updated, waterGlasses);
  };

  const toggleGlass = async (idx: number) => {
    const newCount = idx < waterGlasses ? idx : idx + 1;
    setWaterGlasses(newCount);
    await save(foods, newCount);
  };

  const totals = foods.reduce((a, f) => ({ calories: a.calories + f.calories, protein: a.protein + f.protein, carbs: a.carbs + f.carbs, fats: a.fats + f.fats }), { calories: 0, protein: 0, carbs: 0, fats: 0 });

  return (
    <div className="min-h-screen bg-[#0a0a0f] pb-24 max-w-[480px] mx-auto">
      <div className="px-4 pt-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-game text-2xl text-white tracking-wide">Nutrition</h1>
          {saving && <div className="w-4 h-4 border-2 border-[#00d4ff] border-t-transparent rounded-full animate-spin" />}
        </div>

        {/* Macro targets */}
        <div className="card-dark rounded-2xl p-4 space-y-3">
          <div className="flex justify-between items-center mb-1">
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Daily Targets</span>
            <span className="text-xs text-gray-600">{Math.round(targets.calories - totals.calories)} kcal remaining</span>
          </div>
          <PowerMeter value={totals.calories} goal={targets.calories} color="#00d4ff" label="Calories" />
          <PowerMeter value={totals.protein} goal={targets.protein} color="#7c3aed" label="Protein" unit="g" />
          <PowerMeter value={totals.carbs} goal={targets.carbs} color="#06b6d4" label="Carbs" unit="g" />
          <PowerMeter value={totals.fats} goal={targets.fats} color="#f59e0b" label="Fats" unit="g" />
        </div>

        {/* Water tracker */}
        <div className="card-dark rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Droplets size={14} className="text-[#00d4ff]" />
              <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Hydration</span>
            </div>
            <span className="text-xs text-[#00d4ff] font-game">{waterGlasses}/8 — {Math.round((waterGlasses / 8) * 100)}%</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {Array.from({ length: 8 }).map((_, i) => (
              <button key={i} data-testid={`glass-${i}`} onClick={() => toggleGlass(i)}
                className={`w-10 h-12 rounded-lg border-2 transition-all flex flex-col items-center justify-end pb-1 ${i < waterGlasses ? "border-[#00d4ff] bg-[#00d4ff]/20" : "border-white/10 bg-white/2"}`}
                style={i < waterGlasses ? { boxShadow: "0 0 10px rgba(0,212,255,0.3)" } : {}}>
                <div className={`w-6 rounded-sm transition-all duration-300 ${i < waterGlasses ? "bg-[#00d4ff]" : "bg-white/10"}`}
                  style={{ height: `${30 + (i < waterGlasses ? 20 : 0)}%` }} />
              </button>
            ))}
          </div>
        </div>

        {/* Food log */}
        <div className="card-dark rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <span className="font-game text-xs text-gray-500 tracking-widest uppercase">Food Log</span>
            <button data-testid="button-add-food" onClick={() => setShowAdd(true)}
              className="flex items-center gap-1 px-3 py-1.5 bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-[#00d4ff] text-xs font-game rounded-lg hover:bg-[#00d4ff]/20 transition-all">
              <Plus size={12} /> ADD FOOD
            </button>
          </div>

          {/* Meal tabs */}
          <div className="flex border-b border-white/5">
            {MEAL_TYPES.map(m => (
              <button key={m} onClick={() => setActiveMeal(m)} data-testid={`meal-tab-${m}`}
                className={`flex-1 py-2.5 text-[10px] font-game tracking-wide transition-all ${activeMeal === m ? "text-[#00d4ff] border-b-2 border-[#00d4ff]" : "text-gray-600"}`}>
                {m}
              </button>
            ))}
          </div>

          <div className="p-3 space-y-2 min-h-[60px]">
            {foods.filter(f => f.meal === activeMeal).length === 0 ? (
              <p className="text-gray-700 text-xs text-center py-4">No {activeMeal.toLowerCase()} logged yet</p>
            ) : foods.filter(f => f.meal === activeMeal).map(f => (
              <div key={f.id} data-testid={`food-entry-${f.id}`} className="flex items-center gap-3 p-2 rounded-xl bg-black/20">
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm truncate">{f.name}</p>
                  <p className="text-gray-600 text-xs">{f.calories} kcal · {f.protein}g P · {f.carbs}g C · {f.fats}g F</p>
                </div>
                <button onClick={() => removeFood(f.id)} className="text-gray-700 hover:text-red-400 transition-colors flex-shrink-0"><X size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add food modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end px-4 pb-6 max-w-[480px] mx-auto">
          <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            className="w-full bg-[#12121a] border border-[#00d4ff]/15 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-game text-sm text-white tracking-wide">ADD FOOD</h3>
              <button onClick={() => setShowAdd(false)}><X size={18} className="text-gray-500" /></button>
            </div>
            <input value={newFood.name} onChange={e => setNewFood(p => ({ ...p, name: e.target.value }))} placeholder="Food name"
              data-testid="input-food-name"
              className="w-full bg-black/40 border border-[#00d4ff]/20 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-[#00d4ff]/60" />
            <div className="grid grid-cols-2 gap-2">
              {[["calories", "Calories (kcal)"], ["protein", "Protein (g)"], ["carbs", "Carbs (g)"], ["fats", "Fats (g)"]].map(([k, label]) => (
                <input key={k} type="number" value={(newFood as Record<string, string>)[k]} onChange={e => setNewFood(p => ({ ...p, [k]: e.target.value }))}
                  placeholder={label} data-testid={`input-food-${k}`}
                  className="bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-gray-700 text-sm focus:outline-none focus:border-[#00d4ff]/40" />
              ))}
            </div>
            <button onClick={addFood} data-testid="button-log-food"
              className="w-full py-3 bg-[#00d4ff] text-black font-game tracking-widest text-sm rounded-xl hover:bg-[#00d4ff]/90 transition-all">
              LOG FOOD
            </button>
          </motion.div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
