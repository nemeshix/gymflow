
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Routine } from '@/app/lib/workout-data';
import { useWorkoutStore, LogEntry } from '@/app/lib/store';
import { ExerciseLogger } from './ExerciseLogger';
import { RestTimer } from './RestTimer';
import { Button } from '@/components/ui/button';
import { X, CheckCircle2, Timer as TimerIcon, ListFilter, Pause } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type Props = {
  routine: Routine;
  onCancel: () => void;
};

export function WorkoutFlow({ routine, onCancel }: Props) {
  const { addLog, getLastWeight, logs } = useWorkoutStore();
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [sessionLogs, setSessionLogs] = useState<LogEntry[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);

  const allExercises = routine.exercises;
  const currentExercise = allExercises[currentExerciseIdx];

  const totalExercises = allExercises.length;
  const progressPercent = (currentExerciseIdx / totalExercises) * 100;

  useEffect(() => {
    if (isPaused || isComplete || isResting) return;

    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isPaused, isComplete, isResting]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const goToNext = useCallback(() => {
    const isMobilityRoutine = routine.id === 'S';

    if (currentSet < currentExercise.sets) {
      setCurrentSet(prev => prev + 1);
      setIsResting(!isMobilityRoutine);
      if (isMobilityRoutine) setIsPaused(false); // In mobility, don't auto-pause if skipping rest
    } else {
      if (currentExerciseIdx < totalExercises - 1) {
        setCurrentExerciseIdx(prev => prev + 1);
        setCurrentSet(1);
        setIsResting(!isMobilityRoutine);
        if (isMobilityRoutine) setIsPaused(false); // In mobility, don't auto-pause if skipping rest
      } else {
        setIsComplete(true);
      }
    }
  }, [currentSet, currentExercise?.sets, currentExerciseIdx, totalExercises, routine.id]);

  const handleLogSet = useCallback((entry: Omit<LogEntry, 'date' | 'day'>) => {
    const fullEntry: LogEntry = {
      ...entry,
      date: new Date().toISOString(),
      day: routine.id,
    };
    addLog(fullEntry);
    setSessionLogs(prev => [...prev, fullEntry]);
    goToNext();
  }, [routine.id, addLog, goToNext]);

  const handleSkipSet = useCallback(() => {
    goToNext();
  }, [goToNext]);

  const handleJumpToExercise = (index: number) => {
    setCurrentExerciseIdx(index);
    setCurrentSet(1);
    setIsResting(false);
    setIsPaused(true);
    setShowExerciseSelector(false);
  };

  const handleRestComplete = useCallback(() => {
    setIsResting(false);
    setIsPaused(true); // Ensure session is paused when starting next set until manual start
  }, []);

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
        <RestTimer 
          paused={isPaused} 
          onComplete={handleRestComplete} 
          nextExerciseName={currentExercise.name}
          nextSet={currentSet}
          totalSets={currentExercise.sets}
        />
      )}

      <header className="p-6 pb-2 space-y-4">
        <div className="flex justify-between items-center gap-4">
          <Button 
            variant="secondary" 
            size="icon" 
            onClick={onCancel}
            className="rounded-full w-12 h-12 bg-secondary text-muted-foreground hover:bg-destructive hover:text-white transition-colors shrink-0"
          >
            <X className="w-6 h-6" />
          </Button>
          
          <div className="flex-grow flex justify-center">
            <div className="flex items-center gap-2 text-muted-foreground bg-secondary px-6 py-2 rounded-full text-lg font-bold tabular-nums">
              <TimerIcon className="w-5 h-5" /> {formatTime(elapsedTime)}
              {isPaused && <Pause className="w-4 h-4 text-accent animate-pulse" />}
            </div>
          </div>
          
          <Sheet open={showExerciseSelector} onOpenChange={setShowExerciseSelector}>
            <SheetTrigger asChild>
              <Button variant="secondary" size="sm" className="rounded-full h-12 bg-accent text-background font-bold px-6 shrink-0">
                <ListFilter className="w-5 h-5 mr-2" /> {currentExerciseIdx + 1}/{totalExercises}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-3xl h-[80vh] bg-background border-none p-6 overflow-y-auto">
              <SheetHeader className="mb-6">
                <SheetTitle className="text-2xl font-headline text-accent">Elegir Ejercicio</SheetTitle>
              </SheetHeader>
              <div className="grid gap-3">
                {allExercises.map((ex, idx) => (
                  <Button
                    key={ex.id}
                    variant={idx === currentExerciseIdx ? "default" : "secondary"}
                    className={`justify-start h-16 rounded-2xl px-4 text-lg ${idx === currentExerciseIdx ? 'bg-primary' : 'bg-secondary'}`}
                    onClick={() => handleJumpToExercise(idx)}
                  >
                    <span className="w-8 text-muted-foreground font-mono">{idx + 1}</span>
                    <div className="text-left overflow-hidden">
                      <p className="font-bold truncate">{ex.name}</p>
                      <p className="text-xs text-muted-foreground uppercase">{ex.block}</p>
                    </div>
                  </Button>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground uppercase tracking-widest font-bold">
            <span className="text-accent">{currentExercise?.block}</span>
            <span>{Math.round(progressPercent)}% completado</span>
          </div>
          <Progress value={progressPercent} className="h-1 bg-secondary" />
        </div>
      </header>

      <div className="flex-grow p-6 overflow-y-auto">
        <ExerciseLogger 
          exercise={currentExercise}
          currentSet={currentSet}
          lastWeight={getLastWeight(currentExercise?.name)}
          previousWeights={logs.filter(l => l.exercise === currentExercise?.name).map(l => l.weight_used)}
          onLog={handleLogSet}
          onSkip={handleSkipSet}
          isPaused={isPaused}
          setIsPaused={setIsPaused}
        />
      </div>
    </div>
  );
}
