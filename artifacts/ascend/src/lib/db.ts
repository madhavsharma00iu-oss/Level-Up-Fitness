import { supabase } from './supabase';
import type { UserProfile, PlayerStats, WorkoutRecord, NutritionLog, BodyMetrics } from './types';

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase.from('user_profiles').select('*').eq('user_id', userId).single();
  if (error?.code === 'PGRST116') return null;
  if (error) throw error;
  return data as UserProfile;
}

export async function createUserProfile(userId: string, profile: Partial<UserProfile>): Promise<UserProfile> {
  const { data, error } = await supabase.from('user_profiles').insert({ user_id: userId, ...profile }).select().single();
  if (error) throw error;
  return data as UserProfile;
}

export async function updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
  const { data, error } = await supabase.from('user_profiles').upsert({ user_id: userId, ...updates }).select().single();
  if (error) throw error;
  return data as UserProfile;
}

export async function getPlayerStats(userId: string): Promise<PlayerStats | null> {
  const { data, error } = await supabase.from('player_stats').select('*').eq('user_id', userId).single();
  if (error?.code === 'PGRST116') return null;
  if (error) throw error;
  return data as PlayerStats;
}

export async function createPlayerStats(userId: string): Promise<PlayerStats> {
  const { data, error } = await supabase.from('player_stats').insert({
    user_id: userId, level: 1, xp: 0, rank: 'E', aura_points: 0,
    streak_current: 0, streak_best: 0, total_workouts: 0
  }).select().single();
  if (error) throw error;
  return data as PlayerStats;
}

export async function updatePlayerStats(userId: string, updates: Partial<PlayerStats>): Promise<PlayerStats> {
  const { data, error } = await supabase.from('player_stats').upsert({ user_id: userId, ...updates }).select().single();
  if (error) throw error;
  return data as PlayerStats;
}

export async function getTodayWorkout(userId: string): Promise<WorkoutRecord | null> {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase.from('workouts').select('*').eq('user_id', userId).eq('date', today).single();
  if (error?.code === 'PGRST116') return null;
  if (error) throw error;
  return data as WorkoutRecord;
}

export async function saveWorkout(userId: string, workoutData: unknown): Promise<WorkoutRecord> {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase.from('workouts').upsert({
    user_id: userId, date: today, workout_json: workoutData, completed: false, xp_earned: 0, duration_minutes: 0
  }, { onConflict: 'user_id,date' }).select().single();
  if (error) throw error;
  return data as WorkoutRecord;
}

export async function completeWorkout(workoutId: string, xpEarned: number, duration: number): Promise<WorkoutRecord> {
  const { data, error } = await supabase.from('workouts').update({
    completed: true, xp_earned: xpEarned, duration_minutes: duration
  }).eq('id', workoutId).select().single();
  if (error) throw error;
  return data as WorkoutRecord;
}

export async function getWorkoutHistory(userId: string): Promise<WorkoutRecord[]> {
  const { data, error } = await supabase.from('workouts').select('*').eq('user_id', userId).order('date', { ascending: false });
  if (error) throw error;
  return (data || []) as WorkoutRecord[];
}

export async function getTodayNutrition(userId: string): Promise<NutritionLog | null> {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase.from('nutrition_logs').select('*').eq('user_id', userId).eq('date', today).single();
  if (error?.code === 'PGRST116') return null;
  if (error) throw error;
  return data as NutritionLog;
}

export async function updateNutrition(userId: string, updates: Partial<NutritionLog>): Promise<NutritionLog> {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase.from('nutrition_logs').upsert({
    user_id: userId, date: today, ...updates
  }, { onConflict: 'user_id,date' }).select().single();
  if (error) throw error;
  return data as NutritionLog;
}

export async function getBodyMetrics(userId: string): Promise<BodyMetrics[]> {
  const { data, error } = await supabase.from('body_metrics').select('*').eq('user_id', userId).order('date', { ascending: true });
  if (error) throw error;
  return (data || []) as BodyMetrics[];
}

export async function saveBodyMetrics(userId: string, metrics: Partial<BodyMetrics>): Promise<BodyMetrics> {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase.from('body_metrics').upsert({ user_id: userId, date: today, ...metrics }).select().single();
  if (error) throw error;
  return data as BodyMetrics;
}

export async function getUnlockedAchievements(userId: string): Promise<Array<{ achievement_key: string; unlocked_at: string }>> {
  const { data, error } = await supabase.from('achievements').select('*').eq('user_id', userId);
  if (error) throw error;
  return data || [];
}

export async function unlockAchievement(userId: string, achievementKey: string): Promise<void> {
  await supabase.from('achievements').insert({ user_id: userId, achievement_key: achievementKey }).select().single();
}

export async function getCompletedSideQuests(userId: string, date: string): Promise<string[]> {
  const { data, error } = await supabase.from('side_quest_logs').select('quest_key').eq('user_id', userId).eq('date', date);
  if (error) return [];
  return (data || []).map((r: { quest_key: string }) => r.quest_key);
}

export async function completeSideQuest(userId: string, questKey: string, xp: number): Promise<void> {
  const today = new Date().toISOString().split('T')[0];
  await supabase.from('side_quest_logs').upsert({ user_id: userId, quest_key: questKey, date: today, xp_earned: xp }, { onConflict: 'user_id,date,quest_key' });
}
