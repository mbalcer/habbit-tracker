import React, { useState, useEffect, useMemo } from 'react';
import { HabitEntry, StreakData } from './types';
import { calculateStreaks, getTodayISO, format, isSameDay, addMonths, subMonths, parseISO, isToday } from './utils/dateUtils';
import SummaryStats from './components/SummaryStats';
import CalendarView from './components/CalendarView';
import AddEntryModal from './components/AddEntryModal';
import ActivityList from './components/ActivityList';
import DataManagementModal from './components/DataManagementModal';
import ConfirmModal from './components/ConfirmModal';
import { Plus, ChevronLeft, ChevronRight, Trophy, Settings } from 'lucide-react';

const STORAGE_KEY = 'english-habit-tracker-v1';

const App: React.FC = () => {
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse entries", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage whenever entries change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }
  }, [entries, isLoaded]);

  // Logic
  const handleAddEntry = (description: string, durationMinutes: number, date: string, link?: string) => {
    const newEntry: HabitEntry = {
      id: crypto.randomUUID(),
      date: date,
      description,
      durationMinutes,
      timestamp: Date.now(),
      link: link || undefined,
    };
    setEntries(prev => [...prev, newEntry]);
    
    // Switch view to the date of the new entry so user sees it
    const entryDate = parseISO(date);
    setSelectedDate(entryDate);
    setCurrentDate(entryDate);
  };

  const initiateDeleteEntry = (id: string) => {
    setEntryToDelete(id);
  };

  const confirmDeleteEntry = () => {
    if (entryToDelete) {
      setEntries(prev => prev.filter(e => e.id !== entryToDelete));
      setEntryToDelete(null);
    }
  };

  const handleImportData = (importedEntries: HabitEntry[]) => {
    setEntries(prev => {
      // Create a map of existing IDs for faster lookup
      const existingIds = new Set(prev.map(e => e.id));
      
      // Filter out duplicates based on ID
      const newEntries = importedEntries.filter(e => !existingIds.has(e.id));
      
      return [...prev, ...newEntries];
    });
  };

  const streakData: StreakData = useMemo(() => calculateStreaks(entries), [entries]);

  const selectedDateEntries = useMemo(() => {
    return entries
      .filter(e => isSameDay(parseISO(e.date), selectedDate))
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [entries, selectedDate]);

  const toggleMonth = (dir: 'prev' | 'next') => {
    setCurrentDate(prev => dir === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
  };

  const todayEntries = entries.filter(e => e.date === getTodayISO());
  const isTodayComplete = todayEntries.length > 0;

  if (!isLoaded) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center items-start pt-4 sm:pt-8 pb-24 px-4 font-sans">
      <div className="w-full max-w-md space-y-6">
        
        {/* Header */}
        <header className="flex justify-between items-center py-2">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">English Habit</h1>
            <p className="text-slate-500 text-sm font-medium">Build a habit every day</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-yellow-100 text-yellow-800 px-3 py-1.5 rounded-full text-xs font-bold border border-yellow-200">
              <Trophy size={14} className="text-yellow-600" />
              <span>Best: {streakData.bestStreak}</span>
            </div>
            <button 
              onClick={() => setIsDataModalOpen(true)}
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Settings"
            >
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* Stats Summary */}
        <SummaryStats 
          entries={entries} 
          currentDate={currentDate} 
          currentStreak={streakData.currentStreak} 
        />

        {/* Calendar Navigation & View */}
        <div>
            <div className="flex items-center justify-between px-2 mb-2">
                 <button onClick={() => toggleMonth('prev')} className="p-2 hover:bg-gray-200 rounded-full text-slate-500 transition-colors">
                    <ChevronLeft size={20} />
                 </button>
                 <span className="text-sm font-semibold text-slate-500">
                    Select day
                 </span>
                 <button onClick={() => toggleMonth('next')} className="p-2 hover:bg-gray-200 rounded-full text-slate-500 transition-colors">
                    <ChevronRight size={20} />
                 </button>
            </div>
            <CalendarView 
            currentDate={currentDate}
            entries={entries}
            onSelectDate={(date) => {
                setSelectedDate(date);
                // If user selects a date in a different month, switch view
                if (date.getMonth() !== currentDate.getMonth()) {
                    setCurrentDate(date);
                }
            }}
            selectedDate={selectedDate}
            />
        </div>

        {/* Selected Day Details */}
        <div className="bg-slate-100/50 rounded-3xl p-5 border border-slate-200/60">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">
              {isToday(selectedDate) ? 'Today' : format(selectedDate, 'd MMMM')}
            </h3>
            <span className="text-xs font-medium text-slate-500 bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-sm">
                {selectedDateEntries.reduce((acc, curr) => acc + curr.durationMinutes, 0)} min total
            </span>
          </div>
          
          <ActivityList entries={selectedDateEntries} onDelete={initiateDeleteEntry} />
        </div>

      </div>

      {/* Sticky Bottom Action Button */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center px-4 pointer-events-none z-40">
        <button
          onClick={() => {
            setIsModalOpen(true);
          }}
          className={`
            pointer-events-auto flex items-center gap-3 px-8 py-4 rounded-full shadow-xl shadow-indigo-200 transition-all transform hover:scale-105 active:scale-95
            ${isTodayComplete 
                ? 'bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700'}
          `}
        >
          <Plus size={24} strokeWidth={3} />
          <span className="font-bold text-lg">
            Add activity
          </span>
        </button>
      </div>

      <AddEntryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddEntry}
        targetDate={selectedDate}
      />

      <DataManagementModal 
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        entries={entries}
        onImport={handleImportData}
      />

      <ConfirmModal
        isOpen={!!entryToDelete}
        onClose={() => setEntryToDelete(null)}
        onConfirm={confirmDeleteEntry}
        title="Delete Activity"
        message="Are you sure you want to delete this activity? This action cannot be undone."
      />
    </div>
  );
};

export default App;