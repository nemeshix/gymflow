'use client';

import { useMemo } from 'react';
import { 
  useUser, 
  useFirestore, 
  useCollection, 
  useMemoFirebase,
  addDocumentNonBlocking
} from '@/firebase';
import { collection, query, orderBy, where, CollectionReference } from 'firebase/firestore';

export type LogEntry = {
  id?: string;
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

export function useWorkoutStore() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  // Memoize the collection reference for the current user
  const logsCollection = useMemoFirebase(() => {
    if (!db || !user) return null;
    return collection(db, 'users', user.uid, 'logs') as CollectionReference<LogEntry>;
  }, [db, user]);

  // Memoize the query for all logs ordered by date
  const logsQuery = useMemoFirebase(() => {
    if (!logsCollection) return null;
    return query(logsCollection, orderBy('date', 'desc'));
  }, [logsCollection]);

  const { data: logs, isLoading: isLogsLoading } = useCollection<LogEntry>(logsQuery);

  const addLog = (entry: LogEntry) => {
    if (!logsCollection) return;
    addDocumentNonBlocking(logsCollection, entry);
  };

  const getLastWeight = (exerciseName: string): number | null => {
    if (!logs) return null;
    // Since logs are ordered by date DESC, the first one found for this exercise is the latest
    const lastLog = logs.find(l => l.exercise === exerciseName);
    return lastLog ? lastLog.weight_used : null;
  };

  const getExerciseHistory = (exerciseName: string) => {
    if (!logs) return [];
    return logs
      .filter(l => l.exercise === exerciseName)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  return {
    logs: logs || [],
    isLoaded: !isUserLoading && !isLogsLoading,
    addLog,
    getLastWeight,
    getExerciseHistory,
    user
  };
}
