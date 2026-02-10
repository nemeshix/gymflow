
'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { LogEntry } from "@/app/lib/store";
import { suggestWeight } from "@/ai/flows/ai-powered-weight-suggestion";
import { AlertTriangle, Lightbulb, Play, ChevronRight, MessageSquare, FastForward, Pause, RotateCcw, Timer } from "lucide-react";

type Props = {
  exercise: any;
  currentSet: number;
  lastWeight: number | null;
  onLog: (entry: Omit<LogEntry, 'date' | 'day'>) => void;
  onSkip: () => void;
  previousWeights: number[];
  isPaused: boolean;
  setIsPaused: (paused: boolean) => void;
};

export function ExerciseLogger({ exercise, currentSet, lastWeight, onLog, onSkip, previousWeights, isPaused, setIsPaused }: Props) {
  const [weight, setWeight] = useState(lastWeight?.toString() || '');
  const [reps, setReps] = useState('');
  const [effort, setEffort] = useState(3);
  const [pain, setPain] = useState(0);
  const [notes, setNotes] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState<{ weight: number, reasoning: string } | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Timer logic for timed exercises
  const timeMatch = exercise.reps.match(/(\d+)s/);
  const initialSeconds = timeMatch ? parseInt(timeMatch[1]) : 0;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setWeight(lastWeight?.toString() || '');
    setReps('');
    setEffort(3);
    setPain(0);
    setNotes('');
    setAiSuggestion(null);
    setSecondsLeft(initialSeconds);
    setTimerRunning(false);
  }, [currentSet, lastWeight, exercise.id, initialSeconds]);

  useEffect(() => {
    if (timerRunning && secondsLeft > 0 && !isPaused) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    if (secondsLeft === 0 && timerRunning) {
      setTimerRunning(false);
      playBeep();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning, secondsLeft, isPaused]);

  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  const handleGetSuggestion = async () => {
    if (!weight || !reps) return;
    setLoadingAi(true);
    try {
      const result = await suggestWeight({
        exercise: exercise.name,
        lastWeightUsed: Number(weight),
        repsDone: Number(reps),
        effort1To5: effort,
        pain0To5: pain,
        previousWeights: previousWeights,
      });
      setAiSuggestion({ weight: result.suggestedWeight, reasoning: result.reasoning });
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSubmit = () => {
    onLog({
      exercise: exercise.name,
      set: currentSet,
      target_reps: exercise.reps,
      weight_used: Number(weight),
      reps_done: Number(reps) || (initialSeconds > 0 ? initialSeconds : 0),
      effort_1_5: effort,
      pain_0_5: pain,
      notes: notes
    });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-headline font-bold text-white mb-2">{exercise.name}</h2>
          <p className="text-muted-foreground">{exercise.instructions}</p>
        </div>
        <a 
          href={exercise.videoUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-secondary p-3 rounded-full hover:bg-muted transition-colors"
        >
          <Play className="w-8 h-8 text-accent" />
        </a>
      </div>

      {initialSeconds > 0 && (
        <Card className="bg-accent/5 border-accent/20">
          <CardContent className="p-6 flex flex-col items-center justify-center space-y-4">
            <div className="text-6xl font-headline font-bold text-accent tabular-nums">
              {secondsLeft}s
            </div>
            <div className="flex gap-4">
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-full border-accent text-accent"
                onClick={() => setSecondsLeft(initialSeconds)}
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
              <Button 
                className="rounded-full w-24 bg-accent text-background font-bold"
                onClick={() => {
                  setTimerRunning(!timerRunning);
                  if (isPaused) setIsPaused(false);
                }}
              >
                {timerRunning ? <Pause className="mr-2 w-4 h-4" /> : <Play className="mr-2 w-4 h-4" />}
                {timerRunning ? 'Pausar' : 'Empezar'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-lg">Peso (kg)</Label>
          <Input 
            type="number" 
            inputMode="decimal"
            value={weight} 
            onChange={(e) => setWeight(e.target.value)}
            className="h-20 text-4xl font-bold text-center bg-secondary border-none"
            placeholder="0"
          />
          {lastWeight && <p className="text-xs text-muted-foreground text-center">Último: {lastWeight}kg</p>}
        </div>
        <div className="space-y-2">
          <Label className="text-lg">Reps</Label>
          <Input 
            type="number" 
            inputMode="numeric"
            value={reps} 
            onChange={(e) => setReps(e.target.value)}
            className="h-20 text-4xl font-bold text-center bg-secondary border-none"
            placeholder={exercise.reps}
          />
          <p className="text-xs text-muted-foreground text-center">Objetivo: {exercise.reps}</p>
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-lg block text-center">Esfuerzo (1-5)</Label>
        <div className="flex justify-between gap-2">
          {[1, 2, 3, 4, 5].map(v => (
            <button
              key={v}
              onClick={() => setEffort(v)}
              className={`flex-1 py-4 rounded-xl text-xl font-bold transition-all ${effort === v ? 'bg-primary text-white scale-105 shadow-lg' : 'bg-secondary text-muted-foreground'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-lg block text-center">Dolor (0-5)</Label>
        <div className="flex justify-between gap-2">
          {[0, 1, 2, 3, 4, 5].map(v => (
            <button
              key={v}
              onClick={() => setPain(v)}
              className={`flex-1 py-4 rounded-xl text-xl font-bold transition-all ${pain === v ? (v >= 4 ? 'bg-destructive text-white' : 'bg-accent text-background') : 'bg-secondary text-muted-foreground'}`}
            >
              {v}
            </button>
          ))}
        </div>
        {pain >= 4 && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-center gap-3 animate-pulse">
            <AlertTriangle className="text-destructive w-6 h-6 shrink-0" />
            <p className="text-destructive font-medium text-sm">Reduce peso o rango de movimiento inmediatamente.</p>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label className="text-lg flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Notas</Label>
        <Input 
          value={notes} 
          onChange={(e) => setNotes(e.target.value)} 
          className="bg-secondary border-none h-12"
          placeholder="Opcional..."
        />
      </div>

      {aiSuggestion && (
        <Card className="bg-primary/10 border-primary/20">
          <CardContent className="p-4 flex gap-3">
            <Lightbulb className="text-accent w-6 h-6 shrink-0" />
            <div>
              <p className="font-bold text-accent">Sugerencia: {aiSuggestion.weight}kg</p>
              <p className="text-sm text-muted-foreground leading-snug">{aiSuggestion.reasoning}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="pt-4 space-y-3">
        {!aiSuggestion && weight && (reps || initialSeconds > 0) && (
          <Button 
            variant="ghost" 
            className="w-full text-accent hover:bg-primary/10"
            onClick={handleGetSuggestion}
            disabled={loadingAi}
          >
            {loadingAi ? 'Analizando...' : '¿Qué peso uso ahora? (IA)'}
          </Button>
        )}
        <div className="flex gap-3">
          <Button 
            variant="secondary"
            className="h-20 w-16 rounded-2xl flex flex-col gap-1 text-[10px]"
            onClick={onSkip}
          >
            <FastForward className="w-5 h-5" />
            Saltar
          </Button>
          
          <Button 
            variant="secondary"
            className={`h-20 w-16 rounded-2xl flex flex-col gap-1 text-[10px] ${isPaused ? 'bg-accent text-background' : ''}`}
            onClick={() => setIsPaused(!isPaused)}
          >
            {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
            {isPaused ? 'Seguir' : 'Pausa'}
          </Button>

          <Button 
            className="flex-1 h-20 text-xl font-headline font-bold rounded-2xl bg-accent text-background hover:bg-accent/90 shadow-xl active:scale-[0.98] transition-transform"
            onClick={handleSubmit}
            disabled={!weight || (!reps && initialSeconds === 0)}
          >
            Serie Hecha <ChevronRight className="ml-2 w-6 h-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
