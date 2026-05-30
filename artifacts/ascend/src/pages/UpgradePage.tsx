import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { Check, ArrowLeft, Zap, Infinity, BarChart3, Star, Crown } from "lucide-react";
import { toast } from "sonner";

const FREE_FEATURES = [
  "3 AI workout generations per week",
  "Exercise preview photos",
  "Basic XP + leveling + streaks",
  "Manual food logging",
  "5 side quests per day",
];

const PRO_FEATURES = [
  "Unlimited AI workout generation",
  "Full smart nutrition system",
  "Advanced progress analytics",
  "Custom quest creation",
  "Exclusive SS/SSS rank animations",
  "Priority workout generation",
];

export default function UpgradePage() {
  const [, setLocation] = useLocation();

  const handleUpgrade = () => toast("🚀 Premium coming soon — stay tuned, Hunter!");

  return (
    <div className="min-h-screen bg-[#0a0a0f] pb-10 max-w-[480px] mx-auto">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #f59e0b, transparent 70%)" }} />
      </div>

      <div className="px-4 pt-6 relative z-10 space-y-6">
        {/* Back */}
        <button onClick={() => setLocation("/")} data-testid="button-back-upgrade"
          className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors">
          <ArrowLeft size={16} /> Back
        </button>

        {/* PRO badge */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-[#f59e0b] font-game text-xl tracking-widest"
            style={{ color: "#f59e0b", background: "rgba(245,158,11,0.1)", boxShadow: "0 0 30px rgba(245,158,11,0.3)" }}
          >
            <Crown size={22} fill="#f59e0b" /> PRO
          </motion.div>
          <h1 className="font-game text-3xl text-white tracking-wide">ASCEND TO GREATNESS</h1>
          <p className="text-gray-500 text-sm">Unlock the full power of the System</p>
        </div>

        {/* Feature comparison */}
        <div className="card-dark rounded-2xl p-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-game text-xs text-gray-500 tracking-widest uppercase mb-3">FREE</p>
              <div className="space-y-2.5">
                {FREE_FEATURES.map(f => (
                  <div key={f} className="flex items-start gap-2">
                    <Check size={12} className="text-gray-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-600 text-xs">{f}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="font-game text-xs text-[#f59e0b] tracking-widest uppercase mb-3">PRO</p>
              <div className="space-y-2.5">
                {PRO_FEATURES.map(f => (
                  <div key={f} className="flex items-start gap-2">
                    <Check size={12} className="text-[#f59e0b] mt-0.5 flex-shrink-0" />
                    <span className="text-white text-xs">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-2 gap-3">
          {/* Monthly */}
          <motion.div
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="card-dark rounded-2xl p-4 flex flex-col"
          >
            <div className="flex items-center gap-1 mb-3">
              <Zap size={14} className="text-[#00d4ff]" />
              <span className="font-game text-xs text-gray-500 tracking-wide uppercase">Monthly</span>
            </div>
            <div className="font-game text-3xl text-white mb-0.5">$9.99</div>
            <div className="text-gray-600 text-xs mb-4">per month</div>
            <button onClick={handleUpgrade} data-testid="button-monthly"
              className="mt-auto w-full py-3 border border-[#00d4ff]/40 text-[#00d4ff] font-game text-xs tracking-widest rounded-xl hover:bg-[#00d4ff]/10 transition-all">
              UNLOCK PRO
            </button>
          </motion.div>

          {/* Annual */}
          <motion.div
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
            className="rounded-2xl p-4 flex flex-col border-2 relative"
            style={{ background: "#12121a", borderColor: "#f59e0b", boxShadow: "0 0 20px rgba(245,158,11,0.2)" }}
          >
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#f59e0b] text-black text-[9px] font-game tracking-wider px-2 py-0.5 rounded-full whitespace-nowrap">
              BEST VALUE
            </div>
            <div className="flex items-center gap-1 mb-3">
              <Infinity size={14} className="text-[#f59e0b]" />
              <span className="font-game text-xs tracking-wide uppercase" style={{ color: "#f59e0b" }}>Annual</span>
            </div>
            <div className="font-game text-3xl text-white mb-0.5">$79.99</div>
            <div className="text-gray-600 text-xs mb-1">per year</div>
            <div className="text-[#f59e0b] text-xs mb-4 font-game">Save 33%</div>
            <button onClick={handleUpgrade} data-testid="button-annual"
              className="mt-auto w-full py-3 font-game text-xs tracking-widest rounded-xl text-black transition-all hover:opacity-90"
              style={{ background: "#f59e0b", boxShadow: "0 0 15px rgba(245,158,11,0.4)" }}>
              UNLOCK PRO
            </button>
          </motion.div>
        </div>

        {/* Feature icons */}
        <div className="grid grid-cols-3 gap-3">
          {[{ icon: <Zap size={20} />, label: "Unlimited AI" }, { icon: <BarChart3 size={20} />, label: "Analytics" }, { icon: <Star size={20} fill="#f59e0b" stroke="#f59e0b" />, label: "Exclusive" }].map(f => (
            <div key={f.label} className="card-dark rounded-xl p-3 flex flex-col items-center gap-2">
              <div style={{ color: "#f59e0b" }}>{f.icon}</div>
              <span className="text-xs text-gray-500 font-game tracking-wide">{f.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
