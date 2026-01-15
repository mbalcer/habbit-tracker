import { HabitEntry } from '../types';
import { isValid, parseISO } from './dateUtils';

export const generateCSV = (entries: HabitEntry[]): string => {
  const headers = ['id', 'date', 'description', 'durationMinutes', 'timestamp', 'link'];
  
  const rows = entries.map(entry => {
    // Escape quotes in description and wrap in quotes
    const safeDescription = `"${entry.description.replace(/"/g, '""')}"`;
    // Handle optional link
    const link = entry.link || '';
    
    return [
      entry.id,
      entry.date,
      safeDescription,
      entry.durationMinutes,
      entry.timestamp,
      link
    ].join(',');
  });

  // Add BOM for Excel compatibility with UTF-8
  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
};

export const parseCSV = (csvText: string): HabitEntry[] => {
  const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
  
  if (lines.length < 2) {
    throw new Error('File is empty or contains no data.');
  }

  const headers = lines[0].split(',').map(h => h.trim());
  
  // Required headers validation
  const requiredHeaders = ['date', 'description', 'durationMinutes'];
  const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
  
  if (missingHeaders.length > 0) {
    throw new Error(`Missing required columns: ${missingHeaders.join(', ')}`);
  }

  const entries: HabitEntry[] = [];
  const now = Date.now();

  // Helper to safely split CSV line considering quotes
  const splitCSVLine = (line: string) => {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  };

  for (let i = 1; i < lines.length; i++) {
    const values = splitCSVLine(lines[i]);
    
    if (values.length < requiredHeaders.length) {
      continue; // Skip malformed lines
    }

    const rowData: Record<string, string> = {};
    headers.forEach((header, index) => {
      rowData[header] = values[index]?.trim() || '';
    });

    // Validation
    if (!rowData['date'] || !rowData['description'] || !rowData['durationMinutes']) {
      throw new Error(`Row ${i + 1}: Missing required data.`);
    }

    const parsedDate = parseISO(rowData['date']);
    if (!isValid(parsedDate)) {
      throw new Error(`Row ${i + 1}: Invalid date format (expected YYYY-MM-DD).`);
    }

    const duration = parseInt(rowData['durationMinutes'], 10);
    if (isNaN(duration) || duration <= 0) {
      throw new Error(`Row ${i + 1}: Duration must be a positive number.`);
    }

    // Handle optional link
    const link = rowData['link'] ? rowData['link'].trim() : undefined;

    entries.push({
      id: rowData['id'] || crypto.randomUUID(),
      date: rowData['date'],
      description: rowData['description'].replace(/^"|"$/g, ''), // Remove surrounding quotes if somehow missed
      durationMinutes: duration,
      timestamp: rowData['timestamp'] ? parseInt(rowData['timestamp'], 10) : now + i,
      link: link
    });
  }

  return entries;
};