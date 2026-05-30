import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Eye, EyeOff, Zap } from "lucide-react";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) { toast.error("Fill in all fields"); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    setLocation("/");
  };

  const handleSignup = async () => {
    if (!email || !password) { toast.error("Fill in all fields"); return; }
    if (password !== confirm) { toast.error("Passwords don't match"); return; }
    if (password.length < 6) { toast.error("Password must be 6+ characters"); return; }
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Account created! Begin your awakening.");
    setLocation("/onboarding");
  };

  const handleGuest = () => {
    const count = parseInt(localStorage.getItem("guestWorkouts") || "0");
    if (count >= 3) { setLocation("/upgrade"); return; }
    setLocation("/quest");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center px-6 overflow-hidden relative">
      {/* Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 15 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-[#00d4ff] rounded-full"
            style={{ left: `${Math.random() * 100}%`, bottom: -10, opacity: 0.3 + Math.random() * 0.4 }}
            animate={{ y: [0, -(600 + Math.random() * 400)] }}
            transition={{ duration: 4 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 5, ease: "linear" }}
          />
        ))}
      </div>

      <div className="w-full max-w-sm relative z-10">
        {/* Logo */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="font-game text-5xl text-[#00d4ff] tracking-widest" style={{ textShadow: "0 0 30px rgba(0,212,255,0.6)" }}>
            ASCEND
          </h1>
          <p className="text-gray-500 text-xs tracking-[0.3em] mt-2 uppercase">Level Up In Real Life</p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-[#12121a] border border-[#00d4ff]/15 rounded-2xl p-6"
        >
          <div className="flex mb-6 bg-black/40 rounded-xl p-1">
            {(["login", "signup"] as const).map((t) => (
              <button
                key={t}
                data-testid={`tab-${t}`}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-game tracking-wider transition-all ${
                  tab === t ? "bg-[#00d4ff] text-black" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {t === "login" ? "ARISE" : "AWAKEN"}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-500 tracking-wider uppercase mb-1 block">Email</label>
              <input
                data-testid="input-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="hunter@system.io"
                className="w-full bg-black/40 border border-[#00d4ff]/20 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-[#00d4ff]/60 focus:shadow-[0_0_10px_rgba(0,212,255,0.2)] transition-all"
              />
            </div>
            <div className="relative">
              <label className="text-xs text-gray-500 tracking-wider uppercase mb-1 block">Password</label>
              <input
                data-testid="input-password"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/40 border border-[#00d4ff]/20 rounded-xl px-4 py-3 pr-12 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-[#00d4ff]/60 focus:shadow-[0_0_10px_rgba(0,212,255,0.2)] transition-all"
              />
              <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-9 text-gray-500 hover:text-gray-300">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {tab === "signup" && (
              <div>
                <label className="text-xs text-gray-500 tracking-wider uppercase mb-1 block">Confirm Password</label>
                <input
                  data-testid="input-confirm"
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-[#00d4ff]/20 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-[#00d4ff]/60 transition-all"
                />
              </div>
            )}

            <button
              data-testid="button-submit"
              onClick={tab === "login" ? handleLogin : handleSignup}
              disabled={loading}
              className="w-full py-4 bg-[#00d4ff] text-black font-game tracking-widest text-sm rounded-xl hover:bg-[#00d4ff]/90 disabled:opacity-50 transition-all"
              style={{ boxShadow: "0 0 20px rgba(0,212,255,0.3)" }}
            >
              {loading ? "PROCESSING..." : tab === "login" ? "ENTER THE SYSTEM" : "BEGIN YOUR JOURNEY"}
            </button>
          </div>
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={handleGuest}
          data-testid="button-guest"
          className="w-full mt-4 py-3 text-gray-600 text-xs tracking-wider hover:text-gray-400 transition-colors flex items-center justify-center gap-2"
        >
          <Zap size={12} />
          Continue as Guest — 3 free AI workouts
        </motion.button>
      </div>
    </div>
  );
}
