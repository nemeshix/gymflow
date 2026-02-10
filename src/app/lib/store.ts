
'use client';

import { useState, useEffect } from 'react';

export type LogEntry = {
  date: string;
  day: 'A' | 'B' | 'C' | 'S';
  exercise: string;
  set: number;
  target_reps: string;
  weight_used: number;
  reps_done: number;
  effort_1_5: number;
  pain_0_5: number;
  notes: string;
};

const STORAGE_KEY = 'gymflow_logs';

export function useWorkoutStore() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setLogs(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load logs", e);
      }
    }
    setIsLoaded(true);
  }, []);

  const saveLogs = (newLogs: LogEntry[]) => {
    setLogs(newLogs);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newLogs));
  };

  const addLog = (entry: LogEntry) => {
    const updated = [...logs, entry];
    saveLogs(updated);
  };

  const getLastWeight = (exerciseName: string): number | null => {
    const exerciseLogs = logs.filter(l => l.exercise === exerciseName);
    if (exerciseLogs.length === 0) return null;
    return exerciseLogs[exerciseLogs.length - 1].weight_used;
  };

  const getExerciseHistory = (exerciseName: string) => {
    return logs.filter(l => l.exercise === exerciseName).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const clearLogs = () => {
    saveLogs([]);
  };

  return {
    logs,
    isLoaded,
    addLog,
    getLastWeight,
    getExerciseHistory,
    clearLogs
  };
}
