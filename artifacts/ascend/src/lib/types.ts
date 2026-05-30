export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type Goal = 'Build Muscle' | 'Lose Fat' | 'Improve Endurance' | 'General Fitness' | 'Looksmaxxing' | 'Get an Anime Physique';
export type Equipment = 'No equipment' | 'Dumbbells' | 'Full home gym' | 'Commercial gym';
export type Injury = 'None' | 'Knees' | 'Lower Back' | 'Shoulders' | 'Wrists';
export type CharacterClass = 'Shadow Striker' | 'Iron Monarch' | 'Adaptive Fighter' | 'Phantom Archer' | 'Elemental Mage';
export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export interface UserProfile {
  id: string;
  user_id: string;
  name: string;
  age: number;
  gender: string;
  goal: Goal;
  character_class: CharacterClass;
  equipment: Equipment[];
  fitness_level: FitnessLevel;
  height_cm: number;
  weight_kg: number;
  sleep_avg: number;
  injuries: Injury[];
  units_preference: 'metric' | 'imperial';
  training_days_per_week?: number;
  onboarding_complete: boolean;
  created_at: string;
}

export interface PlayerStats {
  id: string;
  user_id: string;
  level: number;
  xp: number;
  rank: Rank;
  aura_points: number;
  streak_current: number;
  streak_best: number;
  total_workouts: number;
  last_workout_date: string | null;
  updated_at: string;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  realName: string;
  sets: number;
  reps: string;
  restSeconds: number;
  muscleGroups: string[];
  instructions: string;
  flavorText: string;
  beginnerMod: string;
  advancedProg: string;
  phase: 'start' | 'middle' | 'finish' | 'cooldown';
}

export interface GeneratedWorkout {
  workoutName: string;
  lore: string;
  estimatedMinutes: number;
  xpReward: number;
  difficulty: number;
  exercises: WorkoutExercise[];
}

export interface WorkoutRecord {
  id: string;
  user_id: string;
  date: string;
  workout_json: GeneratedWorkout;
  completed: boolean;
  xp_earned: number;
  duration_minutes: number;
}

export interface NutritionLog {
  id: string;
  user_id: string;
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  water_glasses: number;
  foods_json: FoodEntry[];
}

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  meal: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
  time: string;
}

export interface BodyMetrics {
  id: string;
  user_id: string;
  date: string;
  weight_kg: number;
  chest_cm?: number;
  waist_cm?: number;
  arms_cm?: number;
  legs_cm?: number;
}

export interface Achievement {
  key: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export interface SideQuest {
  key: string;
  label: string;
  xp: number;
  icon: string;
}

export const RANKS: Record<Rank, { title: string; minLevel: number; maxLevel: number; color: string }> = {
  'E': { title: 'Awakened Hunter', minLevel: 1, maxLevel: 10, color: '#a1a1aa' },
  'D': { title: 'Iron Trainee', minLevel: 11, maxLevel: 20, color: '#84cc16' },
  'C': { title: 'Shadow Warrior', minLevel: 21, maxLevel: 35, color: '#3b82f6' },
  'B': { title: 'Aura Knight', minLevel: 36, maxLevel: 50, color: '#06b6d4' },
  'A': { title: 'Phantom Elite', minLevel: 51, maxLevel: 70, color: '#a855f7' },
  'S': { title: "Monarch's Chosen", minLevel: 71, maxLevel: 85, color: '#f59e0b' },
  'SS': { title: 'Dungeon Conqueror', minLevel: 86, maxLevel: 95, color: '#f97316' },
  'SSS': { title: 'Shadow Monarch', minLevel: 96, maxLevel: 100, color: '#ef4444' },
};

export const CHARACTER_CLASSES: Record<CharacterClass, { icon: string; description: string }> = {
  'Shadow Striker': { icon: '⚔️', description: 'Calisthenics + cardio, agility focus' },
  'Iron Monarch': { icon: '🏋️', description: 'Heavy lifting, raw strength, powerlifting' },
  'Adaptive Fighter': { icon: '🥊', description: 'Mixed conditioning, martial arts style' },
  'Phantom Archer': { icon: '🏹', description: 'Endurance, flexibility, stamina' },
  'Elemental Mage': { icon: '🌀', description: 'Yoga, mobility, mindfulness' },
};

export const ACHIEVEMENTS: Achievement[] = [
  { key: 'first_blood', name: 'First Blood', description: 'Complete your first workout', icon: '🩸' },
  { key: 'iron_will', name: 'Iron Will', description: '7-day streak', icon: '🔥' },
  { key: 'unstoppable', name: 'Unstoppable', description: '30-day streak', icon: '⚡' },
  { key: 'centurion', name: 'Centurion', description: '100 workouts completed', icon: '💯' },
  { key: 'shadow_monarch', name: 'Shadow Monarch', description: 'Reach SSS rank', icon: '👑' },
  { key: 'meat_shield', name: 'Meat Shield', description: 'Log 200g+ protein in one day', icon: '🥩' },
  { key: 'night_owl', name: 'Night Owl', description: 'Complete a workout after 10pm', icon: '🌙' },
  { key: 'spartan', name: 'Spartan', description: '5 workouts in one week', icon: '⚔️' },
  { key: 'ghost_protocol', name: 'Ghost Protocol', description: '3 consecutive days no rest', icon: '👻' },
];

export const SIDE_QUESTS: SideQuest[] = [
  { key: 'water', label: 'Drink 3 litres of water today', xp: 50, icon: '💧' },
  { key: 'sleep', label: 'Sleep 8+ hours tonight', xp: 75, icon: '😴' },
  { key: 'steps', label: 'Walk 8,000 steps', xp: 100, icon: '🚶' },
  { key: 'meditate', label: 'Meditate for 10 minutes', xp: 50, icon: '🧘' },
  { key: 'protein', label: 'Hit your protein goal today', xp: 100, icon: '🥩' },
];

export function getRankForLevel(level: number): Rank {
  if (level <= 10) return 'E';
  if (level <= 20) return 'D';
  if (level <= 35) return 'C';
  if (level <= 50) return 'B';
  if (level <= 70) return 'A';
  if (level <= 85) return 'S';
  if (level <= 95) return 'SS';
  return 'SSS';
}

export function getXpForNextLevel(level: number): number {
  return level * 500;
}

export function calculateCalories(profile: UserProfile, isTrainingDay: boolean): { calories: number; protein: number; carbs: number; fats: number } {
  const { weight_kg, height_cm, age, gender, goal } = profile;
  let bmr = gender === 'Male'
    ? 10 * weight_kg + 6.25 * height_cm - 5 * age + 5
    : 10 * weight_kg + 6.25 * height_cm - 5 * age - 161;
  
  const activityMultiplier = isTrainingDay ? 1.55 : 1.2;
  let tdee = bmr * activityMultiplier;
  
  if (goal === 'Build Muscle' || goal === 'Get an Anime Physique') tdee += 300;
  if (goal === 'Lose Fat') tdee -= 400;
  
  const protein = Math.round(weight_kg * 2.2);
  const fats = Math.round(tdee * 0.25 / 9);
  const carbs = Math.round((tdee - protein * 4 - fats * 9) / 4);
  
  return { calories: Math.round(tdee), protein, carbs, fats };
}
