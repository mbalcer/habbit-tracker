import React from 'react';
import { HabitEntry } from '../types';
import { formatDuration } from '../utils/dateUtils';
import { Trash2, ExternalLink } from 'lucide-react';

interface ActivityListProps {
  entries: HabitEntry[];
  onDelete: (id: string) => void;
}

const ActivityList: React.FC<ActivityListProps> = ({ entries, onDelete }) => {
  if (entries.length === 0) {
    return (
      <div className="text-center py-8 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200">
        <p className="text-slate-400 font-medium text-sm">No activity on this day</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <div 
          key={entry.id} 
          className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-start group relative"
        >
          <div className="flex-1 pr-8">
            <p className="text-slate-800 font-medium text-base mb-1.5">{entry.description}</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700">
                {formatDuration(entry.durationMinutes)}
              </span>
              
              {entry.link && (
                <a 
                  href={entry.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline transition-colors bg-indigo-50/50 px-2 py-0.5 rounded-md"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink size={12} />
                  Open Link
                </a>
              )}
            </div>
          </div>
          <button
            onClick={() => onDelete(entry.id)}
            className="absolute top-4 right-4 text-slate-300 hover:text-red-500 p-2 -mr-2 -mt-2 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
            aria-label="Delete entry"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ActivityList;