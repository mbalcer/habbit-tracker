import React from 'react';
import { 
  format, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  parseISO,
  isToday,
  getDaysInMonth
} from '../utils/dateUtils';
import { HabitEntry } from '../types';

interface CalendarViewProps {
  currentDate: Date;
  entries: HabitEntry[];
  onSelectDate: (date: Date) => void;
  selectedDate: Date | null;
}

const CalendarView: React.FC<CalendarViewProps> = ({ 
  currentDate, 
  entries, 
  onSelectDate,
  selectedDate 
}) => {
  const daysInMonth = getDaysInMonth(currentDate);
  // Default locale is en-US
  const startDate = startOfWeek(daysInMonth[0]);
  const endDate = endOfWeek(daysInMonth[daysInMonth.length - 1]);
  
  const calendarGrid = eachDayOfInterval({ start: startDate, end: endDate });

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getEntryForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return entries.some(e => e.date === dateStr);
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-slate-800 capitalize">
          {format(currentDate, 'LLLL yyyy')}
        </h2>
      </div>
      
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs text-slate-400 font-medium py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarGrid.map((day, idx) => {
          const isCurrentMonth = isSameMonth(day, currentDate);
          const hasEntry = getEntryForDay(day);
          const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
          const isTodayDate = isToday(day);

          let buttonClass = "aspect-square rounded-xl flex items-center justify-center relative transition-all duration-200 ";
          
          if (!isCurrentMonth) buttonClass += "opacity-30 ";

          if (isSelected) {
            // Selected styles - solid distinct backgrounds instead of ring
            if (hasEntry) {
                // Selected & Has Entry: Darker Indigo, slightly larger, no shadow
                buttonClass += "bg-indigo-900 text-white scale-105 font-semibold z-10";
            } else {
                // Selected & No Entry: Dark Slate (Blackish), slightly larger, no shadow
                buttonClass += "bg-slate-800 text-white scale-105 font-semibold z-10";
            }
          } else {
            // Unselected styles
            if (hasEntry) {
                buttonClass += "bg-indigo-600 text-white shadow-md shadow-indigo-200";
            } else {
                buttonClass += "bg-slate-50 text-slate-600 hover:bg-slate-100";
            }
          }

          return (
            <button
              key={idx}
              onClick={() => onSelectDate(day)}
              disabled={!isCurrentMonth && !hasEntry}
              className={buttonClass}
            >
              <span className="text-sm">
                {format(day, 'd')}
              </span>
              {isTodayDate && !hasEntry && (
                <span className={`absolute bottom-1 w-1 h-1 rounded-full ${isSelected ? 'bg-white/50' : 'bg-red-400'}`}></span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;