import React, { useState, useRef } from 'react';
import { X, Download, Upload, AlertCircle, CheckCircle, FileText } from 'lucide-react';
import { HabitEntry } from '../types';
import { generateCSV, parseCSV } from '../utils/csvUtils';

interface DataManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: HabitEntry[];
  onImport: (entries: HabitEntry[]) => void;
}

const DataManagementModal: React.FC<DataManagementModalProps> = ({ 
  isOpen, 
  onClose, 
  entries, 
  onImport 
}) => {
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    try {
      const csvContent = generateCSV(entries);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `english_habit_tracker_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setSuccessMsg('Data exported successfully!');
      setError(null);
    } catch (err) {
      setError('Error occurred during export.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setSuccessMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please select a CSV file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const importedEntries = parseCSV(text);
        onImport(importedEntries);
        setSuccessMsg(`Successfully imported ${importedEntries.length} entries.`);
        if (fileInputRef.current) fileInputRef.current.value = '';
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error during import.');
      }
    };
    reader.onerror = () => setError('File read error.');
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl transform transition-all animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-800">Data Management</h3>
          <button onClick={onClose} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-8">
          {/* Export Section */}
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-700 flex items-center gap-2">
              <Download size={18} /> Export
            </h4>
            <p className="text-sm text-slate-500">
              Download a copy of all your activities as a CSV file.
            </p>
            <button
              onClick={handleExport}
              className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium py-3 rounded-xl transition-colors border border-slate-200"
            >
              <FileText size={18} />
              Download CSV file
            </button>
          </div>

          <div className="h-px bg-slate-100 w-full" />

          {/* Import Section */}
          <div className="space-y-3">
             <h4 className="font-semibold text-slate-700 flex items-center gap-2">
              <Upload size={18} /> Import
            </h4>
            
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
              <p className="font-bold mb-1">Required CSV structure:</p>
              <p className="mb-2">File must contain headers: <code className="bg-blue-100 px-1 rounded">date</code>, <code className="bg-blue-100 px-1 rounded">description</code>, <code className="bg-blue-100 px-1 rounded">durationMinutes</code>.</p>
              <p>Date format: YYYY-MM-DD. Column separator must be a comma.</p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              id="csv-upload"
            />
            <label
              htmlFor="csv-upload"
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition-colors cursor-pointer shadow-md shadow-indigo-200"
            >
              <Upload size={18} />
              Select CSV file
            </label>
          </div>

          {/* Feedback Messages */}
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl flex items-start gap-3 text-sm animate-in fade-in slide-in-from-bottom-2">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-xl flex items-start gap-3 text-sm animate-in fade-in slide-in-from-bottom-2">
              <CheckCircle size={18} className="shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataManagementModal;