import React, { useMemo } from 'react';
import { HabitEntry, MonthlyStats } from '../types';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO, formatDuration } from '../utils/dateUtils';
import { Clock, CalendarCheck, Flame, Percent } from 'lucide-react';

interface SummaryStatsProps {
  entries: HabitEntry[];
  currentDate: Date;
  currentStreak: number;
}

const SummaryStats: React.FC<SummaryStatsProps> = ({ entries, currentDate, currentStreak }) => {
  const stats: MonthlyStats = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    
    // Filter entries for current month
    const monthEntries = entries.filter(e => 
      isWithinInterval(parseISO(e.date), { start, end })
    );

    const uniqueDays = new Set(monthEntries.map(e => e.date)).size;
    const totalMinutes = monthEntries.reduce((acc, curr) => acc + curr.durationMinutes, 0);
    const daysInMonth = end.getDate(); // Approximate progress based on total days passed is strictly not asked, just stats
    
    return {
      totalDays: uniqueDays,
      totalMinutes,
      averageMinutes: uniqueDays > 0 ? Math.round(totalMinutes / uniqueDays) : 0,
      activePercentage: Math.round((uniqueDays / daysInMonth) * 100),
      bestStreakInMonth: 0, // Simplified for this view, using global streak usually preferred
    };
  }, [entries, currentDate]);

  return (
    <div className="grid grid-cols-2 gap-3 mb-6">
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
        <div className="bg-orange-100 p-2 rounded-full mb-2">
          <Flame className="w-5 h-5 text-orange-600" />
        </div>
        <span className="text-2xl font-bold text-slate-800">{currentStreak}</span>
        <span className="text-xs text-slate-500 font-medium">Current Streak</span>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
        <div className="bg-blue-100 p-2 rounded-full mb-2">
          <Clock className="w-5 h-5 text-blue-600" />
        </div>
        <span className="text-2xl font-bold text-slate-800">{formatDuration(stats.totalMinutes)}</span>
        <span className="text-xs text-slate-500 font-medium">Time this month</span>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
        <div className="bg-green-100 p-2 rounded-full mb-2">
          <CalendarCheck className="w-5 h-5 text-green-600" />
        </div>
        <span className="text-2xl font-bold text-slate-800">{stats.totalDays}</span>
        <span className="text-xs text-slate-500 font-medium">Active Days</span>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
        <div className="bg-purple-100 p-2 rounded-full mb-2">
          <Percent className="w-5 h-5 text-purple-600" />
        </div>
        <span className="text-2xl font-bold text-slate-800">{stats.activePercentage}%</span>
        <span className="text-xs text-slate-500 font-medium">Consistency</span>
      </div>
    </div>
  );
};

export default SummaryStats;