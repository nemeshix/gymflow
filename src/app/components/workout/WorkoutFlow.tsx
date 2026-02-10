'use client';

import { useState, useEffect, useCallback } from 'react';
import { Routine, STRETCHES } from '@/app/lib/workout-data';
import { useWorkoutStore, LogEntry } from '@/app/lib/store';
import { ExerciseLogger } from './ExerciseLogger';
import { RestTimer } from './RestTimer';
import { Button } from '@/components/ui/button';
import { X, CheckCircle2, ChevronLeft, Timer as TimerIcon, ListFilter, Pause, Play } from 'lucide-react';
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
  const [isPaused, setIsPaused] = useState(false);
  const [sessionLogs, setSessionLogs] = useState<LogEntry[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);

  const allExercises = [...routine.exercises, ...STRETCHES];
  const currentExercise = allExercises[currentExerciseIdx];

  const totalExercises = allExercises.length;
  const progressPercent = (currentExerciseIdx / totalExercises) * 100;

  useEffect(() => {
    if (isPaused || isComplete) return;

    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isPaused, isComplete]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const goToNext = useCallback(() => {
    if (currentSet < currentExercise.sets) {
      setCurrentSet(prev => prev + 1);
      setIsResting(true);
    } else {
      if (currentExerciseIdx < totalExercises - 1) {
        setCurrentExerciseIdx(prev => prev + 1);
        setCurrentSet(1);
        setIsResting(true);
      } else {
        setIsComplete(true);
      }
    }
  }, [currentSet, currentExercise.sets, currentExerciseIdx, totalExercises]);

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
    setShowExerciseSelector(false);
  };

  const handleRestComplete = useCallback(() => {
    setIsResting(false);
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

      {isPaused && (
        <div className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
          <div className="bg-accent/20 p-8 rounded-full mb-6">
            <Pause className="w-16 h-16 text-accent animate-pulse" />
          </div>
          <h2 className="text-4xl font-headline font-bold text-white mb-2 uppercase tracking-tighter">Entreno en Pausa</h2>
          <p className="text-muted-foreground mb-12 max-w-xs">El tiempo se ha detenido. Tómate el descanso que necesites.</p>
          <Button 
            size="lg" 
            className="w-full max-w-xs h-20 text-2xl font-headline font-bold bg-accent text-background rounded-2xl shadow-2xl hover:bg-accent/90"
            onClick={() => setIsPaused(false)}
          >
            <Play className="mr-2 h-8 w-8 fill-current" /> Continuar
          </Button>
        </div>
      )}

      <header className="p-6 pb-2 space-y-4">
        <div className="flex justify-between items-center">
          <Button variant="ghost" size="icon" onClick={onCancel}>
            <X className="w-8 h-8" />
          </Button>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-muted-foreground bg-secondary px-4 py-1 rounded-full text-sm font-medium">
              <TimerIcon className="w-4 h-4" /> {formatTime(elapsedTime)}
            </div>
            <Button 
              variant="secondary" 
              size="icon" 
              className="rounded-full w-8 h-8 bg-secondary"
              onClick={() => setIsPaused(true)}
            >
              <Pause className="w-4 h-4" />
            </Button>
          </div>
          
          <Sheet open={showExerciseSelector} onOpenChange={setShowExerciseSelector}>
            <SheetTrigger asChild>
              <Button variant="secondary" size="sm" className="rounded-full bg-accent text-background font-bold px-4">
                <ListFilter className="w-4 h-4 mr-2" /> {currentExerciseIdx + 1}/{totalExercises}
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
            <span className="text-accent">{currentExercise.block}</span>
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
          onSkip={handleSkipSet}
        />
      </div>
    </div>
  );
}
