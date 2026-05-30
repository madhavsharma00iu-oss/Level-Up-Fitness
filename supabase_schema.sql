-- ASCEND: Level Up In Real Life — Supabase Schema
-- Run this entire file in your Supabase SQL Editor (supabase.com → your project → SQL Editor)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────────
-- USERS TABLE (extended profile — separate from auth.users)
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  name            TEXT NOT NULL DEFAULT '',
  age             INTEGER,
  gender          TEXT,
  goal            TEXT,
  character_class TEXT,
  equipment       TEXT[] DEFAULT '{}',
  fitness_level   TEXT,
  height_cm       NUMERIC,
  weight_kg       NUMERIC,
  sleep_avg       NUMERIC,
  injuries        TEXT[] DEFAULT '{}',
  units_preference TEXT DEFAULT 'metric',
  onboarding_complete BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────
-- PLAYER STATS TABLE
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.player_stats (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  level           INTEGER DEFAULT 1,
  xp              INTEGER DEFAULT 0,
  rank            TEXT DEFAULT 'E',
  aura_points     INTEGER DEFAULT 0,
  streak_current  INTEGER DEFAULT 0,
  streak_best     INTEGER DEFAULT 0,
  total_workouts  INTEGER DEFAULT 0,
  last_workout_date DATE,
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────
-- WORKOUTS TABLE
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.workouts (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date            DATE NOT NULL DEFAULT CURRENT_DATE,
  workout_json    JSONB NOT NULL,
  completed       BOOLEAN DEFAULT FALSE,
  xp_earned       INTEGER DEFAULT 0,
  duration_minutes INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS workouts_user_date_idx ON public.workouts(user_id, date);

-- ─────────────────────────────────────────────────────────────────
-- EXERCISE LOGS TABLE
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.exercise_logs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workout_id      UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_name   TEXT NOT NULL,
  sets_done       INTEGER DEFAULT 0,
  weight_used     NUMERIC,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────
-- NUTRITION LOGS TABLE
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.nutrition_logs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date            DATE NOT NULL DEFAULT CURRENT_DATE,
  calories        NUMERIC DEFAULT 0,
  protein         NUMERIC DEFAULT 0,
  carbs           NUMERIC DEFAULT 0,
  fats            NUMERIC DEFAULT 0,
  water_glasses   INTEGER DEFAULT 0,
  foods_json      JSONB DEFAULT '[]',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- ─────────────────────────────────────────────────────────────────
-- BODY METRICS TABLE
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.body_metrics (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date            DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg       NUMERIC,
  chest_cm        NUMERIC,
  waist_cm        NUMERIC,
  arms_cm         NUMERIC,
  legs_cm         NUMERIC,
  soreness_level  INTEGER,
  energy_level    INTEGER,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────
-- ACHIEVEMENTS TABLE
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.achievements (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_key TEXT NOT NULL,
  unlocked_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, achievement_key)
);

-- ─────────────────────────────────────────────────────────────────
-- SIDE QUEST LOGS TABLE
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.side_quest_logs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date            DATE NOT NULL DEFAULT CURRENT_DATE,
  quest_key       TEXT NOT NULL,
  completed       BOOLEAN DEFAULT TRUE,
  xp_earned       INTEGER DEFAULT 0,
  completed_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date, quest_key)
);

-- ─────────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ─────────────────────────────────────────────────────────────────
ALTER TABLE public.user_profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_stats     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_logs    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_logs   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.body_metrics     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.side_quest_logs  ENABLE ROW LEVEL SECURITY;

-- user_profiles policies
CREATE POLICY "Users can view own profile"    ON public.user_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile"  ON public.user_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile"  ON public.user_profiles FOR UPDATE USING (auth.uid() = user_id);

-- player_stats policies
CREATE POLICY "Users can view own stats"      ON public.player_stats FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own stats"    ON public.player_stats FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own stats"    ON public.player_stats FOR UPDATE USING (auth.uid() = user_id);

-- workouts policies
CREATE POLICY "Users can view own workouts"   ON public.workouts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own workouts" ON public.workouts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own workouts" ON public.workouts FOR UPDATE USING (auth.uid() = user_id);

-- exercise_logs policies
CREATE POLICY "Users can view own logs"       ON public.exercise_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own logs"     ON public.exercise_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- nutrition_logs policies
CREATE POLICY "Users can view own nutrition"  ON public.nutrition_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own nutrition" ON public.nutrition_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own nutrition" ON public.nutrition_logs FOR UPDATE USING (auth.uid() = user_id);

-- body_metrics policies
CREATE POLICY "Users can view own metrics"    ON public.body_metrics FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own metrics"  ON public.body_metrics FOR INSERT WITH CHECK (auth.uid() = user_id);

-- achievements policies
CREATE POLICY "Users can view own achievements" ON public.achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own achievements" ON public.achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- side_quest_logs policies
CREATE POLICY "Users can view own quests"     ON public.side_quest_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quests"   ON public.side_quest_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own quests"   ON public.side_quest_logs FOR UPDATE USING (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────
-- UPDATED_AT TRIGGER FUNCTION
-- ─────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE OR REPLACE TRIGGER player_stats_updated_at
  BEFORE UPDATE ON public.player_stats
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE OR REPLACE TRIGGER nutrition_logs_updated_at
  BEFORE UPDATE ON public.nutrition_logs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
