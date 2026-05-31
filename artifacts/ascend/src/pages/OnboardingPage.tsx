import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { createUserProfile, createPlayerStats } from "@/lib/db";
import type { FitnessLevel, Goal, Equipment, Injury, CharacterClass } from "@/lib/types";
import { CHARACTER_CLASSES } from "@/lib/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

const TOTAL_STEPS = 9;

export default function OnboardingPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState("Male");
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>("beginner");
  const [goal, setGoal] = useState<Goal>("Build Muscle");
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [days, setDays] = useState(4);
  const [injuries, setInjuries] = useState<Injury[]>(["None"]);
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(75);
  const [sleep, setSleep] = useState(7);
  const [charClass, setCharClass] = useState<CharacterClass>("Shadow Striker");

  const go = (n: number) => {
    if (n > 0) {
      if (step === 1 && !name.trim()) { toast.error("Enter your hunter name first"); return; }
      if (step === 4 && equipment.length === 0) { toast.error("Select at least one equipment option"); return; }
    }
    setDir(n);
    setStep(s => s + n);
  };

  const toggleEquipment = (e: Equipment) => {
    setEquipment(prev => prev.includes(e) ? prev.filter(x => x !== e) : [...prev, e]);
  };
  const toggleInjury = (i: Injury) => {
    if (i === "None") { setInjuries(["None"]); return; }
    setInjuries(prev => {
      const without = prev.filter(x => x !== "None");
      return without.includes(i) ? without.filter(x => x !== i) : [...without, i];
    });
  };

  const handleComplete = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await createUserProfile(user.id, {
        name, age, gender,
        fitness_level: fitnessLevel, goal, equipment,
        character_class: charClass,
        injuries: injuries.length === 0 ? ["None"] : injuries,
        height_cm: heightCm, weight_kg: weightKg, sleep_avg: sleep,
        training_days_per_week: days,
        units_preference: "metric", onboarding_complete: true
      });
      await createPlayerStats(user.id);
      setLocation("/awakening");
    } catch (err) {
      toast.error("Failed to save profile. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const levelOptions: { value: FitnessLevel; label: string; desc: string }[] = [
    { value: "beginner", label: "BEGINNER", desc: "Less than 1 year of consistent training" },
    { value: "intermediate", label: "INTERMEDIATE", desc: "1–3 years, comfortable with compound lifts" },
    { value: "advanced", label: "ADVANCED", desc: "3+ years, pushing serious limits" },
  ];
  const goalOptions: Goal[] = ["Build Muscle", "Lose Fat", "Improve Endurance", "General Fitness", "Looksmaxxing", "Get an Anime Physique"];
  const equipmentOptions: Equipment[] = ["No equipment", "Dumbbells", "Full home gym", "Commercial gym"];
  const injuryOptions: Injury[] = ["None", "Knees", "Lower Back", "Shoulders", "Wrists"];

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -80 : 80, opacity: 0 }),
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col px-5 pt-8 pb-10 max-w-[480px] mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-xs text-gray-600 mb-2 font-game tracking-wider">
          <span>STEP {step} OF {TOTAL_STEPS}</span>
          <span>{Math.round((step / TOTAL_STEPS) * 100)}%</span>
        </div>
        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #00d4ff, #7c3aed)" }}
            animate={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait" custom={dir}>
        <motion.div
          key={step}
          custom={dir}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="flex-1"
        >
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-game text-2xl text-white tracking-wide">Who are you, Hunter?</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 tracking-wider uppercase mb-2 block">Hunter Name</label>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name..."
                    data-testid="input-name"
                    className="w-full bg-[#12121a] border border-[#00d4ff]/20 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#00d4ff]/60 transition-all" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 tracking-wider uppercase mb-2 block">Age</label>
                  <input type="number" value={age} onChange={e => setAge(parseInt(e.target.value) || 18)} min={13} max={80}
                    data-testid="input-age"
                    className="w-full bg-[#12121a] border border-[#00d4ff]/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4ff]/60 transition-all" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 tracking-wider uppercase mb-2 block">Gender</label>
                  <div className="flex gap-2">
                    {["Male", "Female", "Other"].map(g => (
                      <button key={g} data-testid={`gender-${g}`} onClick={() => setGender(g)}
                        className={`flex-1 py-3 rounded-xl text-sm font-game tracking-wide transition-all border ${gender === g ? "bg-[#00d4ff]/10 border-[#00d4ff] text-[#00d4ff]" : "border-white/10 text-gray-500 hover:border-white/20"}`}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-game text-2xl text-white tracking-wide">What is your power level?</h2>
              {levelOptions.map(opt => (
                <button key={opt.value} data-testid={`level-${opt.value}`} onClick={() => setFitnessLevel(opt.value)}
                  className={`w-full p-4 rounded-xl text-left border transition-all ${fitnessLevel === opt.value ? "border-[#00d4ff] bg-[#00d4ff]/10" : "border-white/10 bg-[#12121a] hover:border-white/20"}`}>
                  <div className={`font-game tracking-wider text-sm ${fitnessLevel === opt.value ? "text-[#00d4ff]" : "text-white"}`}>{opt.label}</div>
                  <div className="text-xs text-gray-500 mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-3">
              <h2 className="font-game text-2xl text-white tracking-wide">Primary Objective</h2>
              <div className="grid grid-cols-2 gap-3">
                {goalOptions.map(g => (
                  <button key={g} data-testid={`goal-${g}`} onClick={() => setGoal(g)}
                    className={`p-3 rounded-xl text-left border transition-all ${goal === g ? "border-[#00d4ff] bg-[#00d4ff]/10" : "border-white/10 bg-[#12121a] hover:border-white/20"}`}>
                    <div className={`font-game text-xs tracking-wide leading-tight ${goal === g ? "text-[#00d4ff]" : "text-white"}`}>{g}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-3">
              <h2 className="font-game text-2xl text-white tracking-wide">What weapons do you have?</h2>
              <p className="text-gray-500 text-sm">Select all that apply</p>
              {equipmentOptions.map(e => (
                <button key={e} data-testid={`equipment-${e}`} onClick={() => toggleEquipment(e)}
                  className={`w-full p-4 rounded-xl text-left border transition-all flex items-center gap-3 ${equipment.includes(e) ? "border-[#00d4ff] bg-[#00d4ff]/10" : "border-white/10 bg-[#12121a] hover:border-white/20"}`}>
                  <div className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${equipment.includes(e) ? "border-[#00d4ff] bg-[#00d4ff]" : "border-white/20"}`}>
                    {equipment.includes(e) && <span className="text-black text-xs">✓</span>}
                  </div>
                  <span className={`font-game text-sm tracking-wide ${equipment.includes(e) ? "text-[#00d4ff]" : "text-white"}`}>{e}</span>
                </button>
              ))}
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className="space-y-6">
              <h2 className="font-game text-2xl text-white tracking-wide">How many days will you hunt?</h2>
              <div className="text-center">
                <div className="font-game text-8xl text-[#00d4ff]" style={{ textShadow: "0 0 30px rgba(0,212,255,0.5)" }}>{days}</div>
                <div className="text-gray-500 text-sm mt-2">days per week</div>
              </div>
              <input type="range" min={2} max={6} value={days} onChange={e => setDays(parseInt(e.target.value))}
                data-testid="slider-days"
                className="w-full accent-[#00d4ff]" />
              <div className="flex justify-between text-xs text-gray-600">
                <span>2 days</span><span>6 days</span>
              </div>
            </div>
          )}

          {/* STEP 6 */}
          {step === 6 && (
            <div className="space-y-3">
              <h2 className="font-game text-2xl text-white tracking-wide">Any wounds to protect?</h2>
              {injuryOptions.map(i => (
                <button key={i} data-testid={`injury-${i}`} onClick={() => toggleInjury(i)}
                  className={`w-full p-4 rounded-xl text-left border transition-all flex items-center gap-3 ${injuries.includes(i) ? "border-[#7c3aed] bg-[#7c3aed]/10" : "border-white/10 bg-[#12121a] hover:border-white/20"}`}>
                  <div className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${injuries.includes(i) ? "border-[#7c3aed] bg-[#7c3aed]" : "border-white/20"}`}>
                    {injuries.includes(i) && <span className="text-white text-xs">✓</span>}
                  </div>
                  <span className={`font-game text-sm tracking-wide ${injuries.includes(i) ? "text-[#7c3aed]" : "text-white"}`}>{i}</span>
                </button>
              ))}
            </div>
          )}

          {/* STEP 7 */}
          {step === 7 && (
            <div className="space-y-5">
              <h2 className="font-game text-2xl text-white tracking-wide">Body Measurements</h2>
              <div>
                <label className="text-xs text-gray-500 tracking-wider uppercase mb-2 block">Height (cm)</label>
                <input type="number" value={heightCm} onChange={e => setHeightCm(parseFloat(e.target.value) || 170)}
                  data-testid="input-height"
                  className="w-full bg-[#12121a] border border-[#00d4ff]/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4ff]/60 transition-all" />
              </div>
              <div>
                <label className="text-xs text-gray-500 tracking-wider uppercase mb-2 block">Weight (kg)</label>
                <input type="number" value={weightKg} onChange={e => setWeightKg(parseFloat(e.target.value) || 70)}
                  data-testid="input-weight"
                  className="w-full bg-[#12121a] border border-[#00d4ff]/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4ff]/60 transition-all" />
              </div>
            </div>
          )}

          {/* STEP 8 */}
          {step === 8 && (
            <div className="space-y-6">
              <h2 className="font-game text-2xl text-white tracking-wide">Recovery Data</h2>
              <p className="text-gray-500 text-sm">Average sleep per night</p>
              <div className="text-center">
                <div className="font-game text-8xl text-[#00d4ff]" style={{ textShadow: "0 0 30px rgba(0,212,255,0.5)" }}>{sleep}</div>
                <div className="text-gray-500 text-sm mt-2">hours per night</div>
              </div>
              <input type="range" min={4} max={10} value={sleep} onChange={e => setSleep(parseInt(e.target.value))}
                data-testid="slider-sleep"
                className="w-full accent-[#00d4ff]" />
              <div className="flex justify-between text-xs text-gray-600">
                <span>4 hrs</span><span>10 hrs</span>
              </div>
            </div>
          )}

          {/* STEP 9 */}
          {step === 9 && (
            <div className="space-y-3">
              <h2 className="font-game text-2xl text-white tracking-wide">Choose Your Class</h2>
              {(Object.keys(CHARACTER_CLASSES) as CharacterClass[]).map(cls => (
                <button key={cls} data-testid={`class-${cls}`} onClick={() => setCharClass(cls)}
                  className={`w-full p-4 rounded-xl text-left border transition-all ${charClass === cls ? "border-[#00d4ff] bg-[#00d4ff]/10" : "border-white/10 bg-[#12121a] hover:border-white/20"}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{CHARACTER_CLASSES[cls].icon}</span>
                    <div>
                      <div className={`font-game text-sm tracking-wide ${charClass === cls ? "text-[#00d4ff]" : "text-white"}`}>{cls}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{CHARACTER_CLASSES[cls].description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex gap-3 mt-8">
        {step > 1 && (
          <button data-testid="button-back" onClick={() => go(-1)}
            className="flex items-center gap-2 px-5 py-4 border border-white/10 rounded-xl text-gray-400 hover:border-white/20 transition-all">
            <ChevronLeft size={16} />
          </button>
        )}
        {step < TOTAL_STEPS ? (
          <button data-testid="button-next" onClick={() => go(1)}
            className="flex-1 py-4 bg-[#00d4ff] text-black font-game tracking-widest text-sm rounded-xl hover:bg-[#00d4ff]/90 transition-all flex items-center justify-center gap-2"
            style={{ boxShadow: "0 0 20px rgba(0,212,255,0.3)" }}>
            NEXT <ChevronRight size={16} />
          </button>
        ) : (
          <button data-testid="button-complete" onClick={handleComplete} disabled={saving}
            className="flex-1 py-4 bg-[#7c3aed] text-white font-game tracking-widest text-sm rounded-xl hover:bg-[#7c3aed]/90 disabled:opacity-50 transition-all"
            style={{ boxShadow: "0 0 20px rgba(124,58,237,0.4)" }}>
            {saving ? "AWAKENING..." : "COMPLETE AWAKENING"}
          </button>
        )}
      </div>
    </div>
  );
}
