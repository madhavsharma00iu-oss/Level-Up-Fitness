import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Drawer } from "vaul";
import type { WorkoutExercise } from "@/lib/types";
import { X } from "lucide-react";

interface WgerImage { image: string; is_main: boolean; }

function fetchWgerImages(exerciseName: string): Promise<WgerImage[]> {
  return fetch(`https://wger.de/api/v2/exercise/search/?term=${encodeURIComponent(exerciseName)}&language=english&format=json`)
    .then(r => r.json())
    .then(async (data) => {
      const suggestions = data?.suggestions ?? [];
      if (!suggestions.length) return [];
      const exerciseId = suggestions[0]?.data?.id;
      if (!exerciseId) return [];
      const imgRes = await fetch(`https://wger.de/api/v2/exerciseimage/?format=json&exercise_base=${exerciseId}`);
      const imgData = await imgRes.json();
      return (imgData.results ?? []) as WgerImage[];
    }).catch(() => []);
}

export default function ExercisePreviewModal({ exercise, onClose }: { exercise: WorkoutExercise; onClose: () => void }) {
  const [images, setImages] = useState<WgerImage[]>([]);
  const [activeImg, setActiveImg] = useState(0);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    fetchWgerImages(exercise.realName).then(imgs => setImages(imgs));
    const interval = setInterval(() => setActiveImg(a => a === 0 ? 1 : 0), 2000);
    return () => clearInterval(interval);
  }, [exercise.realName]);

  const primaryMuscles = exercise.muscleGroups.slice(0, 2);
  const secondaryMuscles = exercise.muscleGroups.slice(2);

  return (
    <Drawer.Root open onOpenChange={open => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/70 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 max-w-[480px] mx-auto rounded-t-3xl bg-[#0e0e18] border-t border-[#00d4ff]/15 max-h-[90vh] overflow-y-auto">
          <div className="p-4">
            {/* Handle */}
            <div className="w-10 h-1 bg-white/10 rounded-full mx-auto mb-4" />

            {/* Close */}
            <button onClick={onClose} data-testid="button-close-preview" className="absolute top-5 right-5 text-gray-600 hover:text-white transition-colors">
              <X size={20} />
            </button>

            {/* Images */}
            <div className="flex gap-2 mb-5">
              {[0, 1].map(idx => (
                <div key={idx} className="flex-1 rounded-xl bg-[#12121a] border border-[#00d4ff]/10 overflow-hidden" style={{ minHeight: 140 }}>
                  <AnimatePresence mode="wait">
                    {images[idx] ? (
                      <motion.img
                        key={images[idx].image}
                        src={`https://wger.de${images[idx].image}`}
                        alt={`${exercise.realName} ${idx === 0 ? "start" : "end"}`}
                        className="w-full h-36 object-contain p-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: activeImg === idx ? 1 : 0.4 }}
                        transition={{ duration: 0.5 }}
                        style={activeImg === idx ? { filter: "brightness(1.1)" } : {}}
                        onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                    ) : (
                      <div className="h-36 flex flex-col items-center justify-center text-gray-700">
                        <span className="text-3xl mb-1">💪</span>
                        <span className="text-xs">{idx === 0 ? "START" : "END"}</span>
                      </div>
                    )}
                  </AnimatePresence>
                  <p className="text-center text-[10px] font-game tracking-widest text-[#00d4ff] pb-2">{idx === 0 ? "START POSITION" : "END POSITION"}</p>
                </div>
              ))}
            </div>

            {/* Arrow indicator */}
            <div className="flex justify-center mb-4">
              <motion.span className="text-[#00d4ff]/50 text-xl"
                animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 2, repeat: Infinity }}>
                ↕
              </motion.span>
            </div>

            {/* Info */}
            <div className="space-y-3">
              <div>
                <h2 className="font-game text-xl text-[#00d4ff]" style={{ textShadow: "0 0 15px rgba(0,212,255,0.4)" }}>{exercise.name}</h2>
                <p className="text-gray-500 text-sm">{exercise.realName}</p>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs bg-[#00d4ff]/10 border border-[#00d4ff]/20 text-[#00d4ff] px-3 py-1.5 rounded-lg font-game">{exercise.sets} × {exercise.reps}</span>
                <span className="text-xs text-gray-500">Rest: {exercise.restSeconds}s</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {primaryMuscles.map(m => (
                  <span key={m} className="text-xs bg-[#00d4ff]/10 border border-[#00d4ff]/20 text-[#00d4ff] px-2 py-1 rounded-lg">{m}</span>
                ))}
                {secondaryMuscles.map(m => (
                  <span key={m} className="text-xs bg-[#7c3aed]/10 border border-[#7c3aed]/20 text-[#7c3aed] px-2 py-1 rounded-lg">{m}</span>
                ))}
              </div>

              <p className="text-gray-400 text-sm leading-relaxed">{exercise.instructions}</p>
              <p className="text-[#7c3aed] text-xs italic">&ldquo;{exercise.flavorText}&rdquo;</p>

              {/* Modifier toggle */}
              <div className="border border-white/10 rounded-xl overflow-hidden">
                <div className="flex">
                  <button onClick={() => setShowAdvanced(false)} data-testid="button-beginner"
                    className={`flex-1 py-2.5 text-xs font-game tracking-wide transition-all ${!showAdvanced ? "bg-[#00d4ff]/10 text-[#00d4ff]" : "text-gray-600 hover:text-gray-400"}`}>
                    BEGINNER
                  </button>
                  <button onClick={() => setShowAdvanced(true)} data-testid="button-advanced"
                    className={`flex-1 py-2.5 text-xs font-game tracking-wide transition-all ${showAdvanced ? "bg-[#7c3aed]/10 text-[#7c3aed]" : "text-gray-600 hover:text-gray-400"}`}>
                    ADVANCED
                  </button>
                </div>
                <div className="p-3 bg-black/20">
                  <p className="text-gray-400 text-sm">
                    {showAdvanced ? exercise.advancedProg : exercise.beginnerMod}
                  </p>
                </div>
              </div>
            </div>

            <div className="h-6" />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
