import { HistoryRecord, MediaItem } from '../types';

const STORAGE_KEY = 'qnap_prproj_collector_history';

// Initial sample history items so the user immediately sees past project tracking
const INITIAL_DEMO_HISTORY: HistoryRecord[] = [];

export function getProjectHistory(): HistoryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_HISTORY));
      return INITIAL_DEMO_HISTORY;
    }
    const parsed = JSON.parse(raw);
    // Filter out old demo items if any existed in user's localStorage
    if (Array.isArray(parsed)) {
      const clean = parsed.filter((item: HistoryRecord) => !item.id.startsWith('hist_demo_'));
      if (clean.length !== parsed.length) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      }
      return clean;
    }
    return INITIAL_DEMO_HISTORY;
  } catch (err) {
    console.error('Failed to parse history from localStorage', err);
    return INITIAL_DEMO_HISTORY;
  }
}

export function saveProjectToHistory(record: HistoryRecord): HistoryRecord[] {
  const current = getProjectHistory();
  // Check if project with same name already exists in history, update or prepend
  const existingIdx = current.findIndex(h => h.projectName === record.projectName);
  let updated: HistoryRecord[];
  if (existingIdx !== -1) {
    updated = [...current];
    updated[existingIdx] = record;
  } else {
    updated = [record, ...current];
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save history to localStorage', err);
  }
  return updated;
}

export function deleteProjectFromHistory(id: string): HistoryRecord[] {
  const current = getProjectHistory();
  const updated = current.filter(h => h.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to delete history item', err);
  }
  return updated;
}

export function clearAllHistory(): HistoryRecord[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear history', err);
  }
  return [];
}
