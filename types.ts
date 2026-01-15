export interface HabitEntry {
  id: string;
  date: string; // ISO format YYYY-MM-DD
  description: string;
  durationMinutes: number;
  timestamp: number; // For sorting entries within the same day
  link?: string; // Optional URL for the activity
}

export interface MonthlyStats {
  totalDays: number;
  totalMinutes: number;
  averageMinutes: number;
  activePercentage: number;
  bestStreakInMonth: number;
}

export interface StreakData {
  currentStreak: number;
  bestStreak: number;
}