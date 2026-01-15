import React, { useState, useEffect } from 'react';
import { X, Clock, Type, Calendar, Link as LinkIcon } from 'lucide-react';
import { format, parseISO, isValid } from '../utils/dateUtils';

interface AddEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (description: string, duration: number, date: string, link?: string) => void;
  targetDate: Date;
}

const AddEntryModal: React.FC<AddEntryModalProps> = ({ isOpen, onClose, onSave, targetDate }) => {
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState<string>('15');
  const [dateStr, setDateStr] = useState('');
  const [link, setLink] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDateStr(format(targetDate, 'yyyy-MM-dd'));
      setDescription('');
      setDuration('15');
      setLink('');
    }
  }, [isOpen, targetDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const durationNum = parseInt(duration, 10);
    if (description.trim() && durationNum > 0 && dateStr) {
      onSave(description, durationNum, dateStr, link.trim() || undefined);
      onClose();
    }
  };

  const formattedDateDisplay = () => {
    if (!dateStr) return '';
    const date = parseISO(dateStr);
    if (!isValid(date)) return '';
    return format(date, 'EEEE, d MMMM');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl transform transition-all animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-0 sm:zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-800">New Activity</h3>
            <p className="text-sm text-slate-500 capitalize">
              {formattedDateDisplay()}
            </p>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <Calendar size={16} />
              Date
            </label>
            <input
              type="date"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <Type size={16} />
              What did you do?
            </label>
            <textarea
              autoFocus
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
              rows={3}
              placeholder="E.g. listened to a podcast while commuting..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div>
             <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <LinkIcon size={16} />
              Link (Optional)
            </label>
            <input
              type="url"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              placeholder="https://example.com/article"
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <Clock size={16} />
              Duration (minutes)
            </label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {[5, 10, 15, 30].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setDuration(val.toString())}
                  className={`py-2 px-1 text-sm font-medium rounded-xl transition-colors ${
                    duration === val.toString() 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {val}m
                </button>
              ))}
            </div>
            <input
              type="number"
              min="1"
              max="1440"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-200 transition-all transform active:scale-[0.98] mt-4"
          >
            Save Activity
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddEntryModal;