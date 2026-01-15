import { HabitEntry, StreakData } from '../types';

export const isValid = (date: any): boolean => {
  return date instanceof Date && !isNaN(date.getTime());
};

export const parseISO = (dateString: string): Date => {
  if (!dateString) return new Date(NaN);
  const parts = dateString.split('-');
  if (parts.length === 3) {
      return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  }
  return new Date(dateString);
};

export const format = (date: Date, formatStr: string): string => {
    if (!isValid(date)) return '';
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    const y = date.getFullYear();
    const m = date.getMonth();
    const d = date.getDate();
    const day = date.getDay();
    
    let str = formatStr;
    str = str.replace(/yyyy/g, String(y));
    str = str.replace(/LLLL/g, months[m]);
    str = str.replace(/MMMM/g, months[m]);
    str = str.replace(/MM/g, String(m + 1).padStart(2, '0'));
    str = str.replace(/EEEE/g, days[day]);
    str = str.replace(/dd/g, String(d).padStart(2, '0'));
    str = str.replace(/\bd\b/g, String(d));
    return str;
};

export const startOfMonth = (date: Date): Date => {
    return new Date(date.getFullYear(), date.getMonth(), 1);
};

export const endOfMonth = (date: Date): Date => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0);
};

export const startOfWeek = (date: Date): Date => {
    const d = new Date(date);
    const day = d.getDay(); 
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
};

export const endOfWeek = (date: Date): Date => {
    const d = startOfWeek(date);
    d.setDate(d.getDate() + 6);
    return d;
};

export const eachDayOfInterval = ({ start, end }: { start: Date, end: Date }): Date[] => {
    const days: Date[] = [];
    const current = new Date(start);
    current.setHours(0,0,0,0);
    const endDate = new Date(end);
    endDate.setHours(0,0,0,0);
    
    while (current <= endDate) {
        days.push(new Date(current));
        current.setDate(current.getDate() + 1);
    }
    return days;
};

export const isSameDay = (d1: Date, d2: Date): boolean => {
    return d1.getFullYear() === d2.getFullYear() && 
           d1.getMonth() === d2.getMonth() && 
           d1.getDate() === d2.getDate();
};

export const isSameMonth = (d1: Date, d2: Date): boolean => {
    return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth();
};

export const isToday = (date: Date): boolean => {
    return isSameDay(date, new Date());
};

export const startOfDay = (date: Date): Date => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const subDays = (date: Date, amount: number): Date => {
    const d = new Date(date);
    d.setDate(d.getDate() - amount);
    return d;
};

export const addMonths = (date: Date, amount: number): Date => {
    const d = new Date(date);
    const originalDay = d.getDate();
    d.setMonth(d.getMonth() + amount);
    if (d.getDate() !== originalDay) {
        d.setDate(0);
    }
    return d;
};

export const subMonths = (date: Date, amount: number): Date => {
    const d = new Date(date);
    const originalDay = d.getDate();
    d.setMonth(d.getMonth() - amount);
    if (d.getDate() !== originalDay) {
        d.setDate(0);
    }
    return d;
};

export const differenceInCalendarDays = (d1: Date, d2: Date): number => {
    const date1 = new Date(d1);
    date1.setHours(0,0,0,0);
    const date2 = new Date(d2);
    date2.setHours(0,0,0,0);
    const diffTime = date1.getTime() - date2.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
};

export const isWithinInterval = (date: Date, { start, end }: { start: Date, end: Date }): boolean => {
    const t = date.getTime();
    return t >= start.getTime() && t <= end.getTime();
};

export const getTodayISO = (): string => format(new Date(), 'yyyy-MM-dd');

export const getDaysInMonth = (date: Date) => {
  return eachDayOfInterval({
    start: startOfMonth(date),
    end: endOfMonth(date),
  });
};

export const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

export const calculateStreaks = (entries: HabitEntry[]): StreakData => {
  if (entries.length === 0) return { currentStreak: 0, bestStreak: 0 };
  const uniqueDates = Array.from(new Set(entries.map(e => e.date))).sort();
  if (uniqueDates.length === 0) return { currentStreak: 0, bestStreak: 0 };

  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 0;

  for (let i = 0; i < uniqueDates.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const prevDate = parseISO(uniqueDates[i - 1]);
      const currDate = parseISO(uniqueDates[i]);
      const diff = differenceInCalendarDays(currDate, prevDate);
      if (diff === 1) tempStreak++;
      else tempStreak = 1;
    }
    if (tempStreak > bestStreak) bestStreak = tempStreak;
  }

  const today = startOfDay(new Date());
  const lastEntryDateStr = uniqueDates[uniqueDates.length - 1];
  const lastEntryDate = parseISO(lastEntryDateStr);
  const diffFromToday = differenceInCalendarDays(today, lastEntryDate);

  if (diffFromToday <= 1) {
    currentStreak = 1; 
    for (let i = uniqueDates.length - 1; i > 0; i--) {
      const currDate = parseISO(uniqueDates[i]);
      const prevDate = parseISO(uniqueDates[i - 1]);
      const diff = differenceInCalendarDays(currDate, prevDate);
      if (diff === 1) currentStreak++;
      else break;
    }
  } else {
    currentStreak = 0;
  }
  return { currentStreak, bestStreak };
};