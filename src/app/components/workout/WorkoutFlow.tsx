
'use client';

import { useState, useEffect } from 'react';
import { Routine, STRETCHES, WORKOUT_BLOCKS } from '@/app/lib/workout-data';
import { useWorkoutStore, LogEntry } from '@/app/lib/store';
import { ExerciseLogger } from './ExerciseLogger';
import { RestTimer } from './RestTimer';
import { Button } from '@/components/ui/button';
import { X, CheckCircle2, ChevronLeft, Timer as TimerIcon } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

type Props = {
  routine: Routine;
  onCancel: () => void;
};

export function WorkoutFlow({ routine, onCancel }: Props) {
  const { addLog, getLastWeight, logs } = useWorkoutStore();
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [sessionLogs, setSessionLogs] = useState<LogEntry[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const isStretchBlock = currentExerciseIdx >= routine.exercises.length;
  const currentExercise = isStretchBlock 
    ? STRETCHES[currentExerciseIdx - routine.exercises.length]
    : routine.exercises[currentExerciseIdx];

  const totalExercises = routine.exercises.length + STRETCHES.length;
  const progressPercent = (currentExerciseIdx / totalExercises) * 100;

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLogSet = (entry: Omit<LogEntry, 'date' | 'day'>) => {
    const fullEntry: LogEntry = {
      ...entry,
      date: new Date().toISOString(),
      day: routine.id,
    };
    addLog(fullEntry);
    setSessionLogs([...sessionLogs, fullEntry]);

    if (currentSet < currentExercise.sets) {
      setCurrentSet(currentSet + 1);
      setIsResting(true);
    } else {
      if (currentExerciseIdx < totalExercises - 1) {
        setCurrentExerciseIdx(currentExerciseIdx + 1);
        setCurrentSet(1);
        setIsResting(true);
      } else {
        setIsComplete(true);
      }
    }
  };

  if (isComplete) {
    return (
      <div className="min-h-svh bg-background flex flex-col items-center justify-center p-8 text-center animate-in zoom-in-95 duration-500">
        <div className="bg-accent/10 p-6 rounded-full mb-8">
          <CheckCircle2 className="w-24 h-24 text-accent" />
        </div>
        <h1 className="text-5xl font-headline font-bold text-white mb-4">¡ENTRENO LISTO!</h1>
        <p className="text-muted-foreground text-xl mb-8">Has completado el {routine.name}</p>
        
        <div className="grid grid-cols-2 gap-4 w-full mb-12">
          <div className="bg-secondary p-6 rounded-3xl">
            <p className="text-muted-foreground text-sm uppercase">Tiempo</p>
            <p className="text-3xl font-headline text-white">{formatTime(elapsedTime)}</p>
          </div>
          <div className="bg-secondary p-6 rounded-3xl">
            <p className="text-muted-foreground text-sm uppercase">Series</p>
            <p className="text-3xl font-headline text-white">{sessionLogs.length}</p>
          </div>
        </div>

        <Button 
          className="w-full py-10 text-2xl font-headline bg-accent text-background rounded-2xl"
          onClick={onCancel}
        >
          Finalizar Sesión
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-svh flex flex-col bg-background">
      {isResting && (
        <RestTimer onComplete={() => setIsResting(false)} />
      )}

      <header className="p-6 pb-2 space-y-4">
        <div className="flex justify-between items-center">
          <Button variant="ghost" size="icon" onClick={onCancel}>
            <X className="w-8 h-8" />
          </Button>
          <div className="flex items-center gap-2 text-muted-foreground bg-secondary px-4 py-1 rounded-full text-sm font-medium">
            <TimerIcon className="w-4 h-4" /> {formatTime(elapsedTime)}
          </div>
          <div className="text-accent font-headline font-bold">SET {currentSet}/{currentExercise.sets}</div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground uppercase tracking-widest font-bold">
            <span>{currentExercise.block}</span>
            <span>{Math.round(progressPercent)}% completado</span>
          </div>
          <Progress value={progressPercent} className="h-1 bg-secondary" />
        </div>
      </header>

      <div className="flex-grow p-6 overflow-y-auto">
        <ExerciseLogger 
          exercise={currentExercise}
          currentSet={currentSet}
          lastWeight={getLastWeight(currentExercise.name)}
          previousWeights={logs.filter(l => l.exercise === currentExercise.name).map(l => l.weight_used)}
          onLog={handleLogSet}
        />
      </div>
    </div>
  );
}
