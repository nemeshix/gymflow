
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SkipForward } from "lucide-react";

type Props = {
  duration?: number;
  paused?: boolean;
  onComplete: () => void;
  nextExerciseName: string;
  nextSet: number;
  totalSets: number;
};

export function RestTimer({ duration = 60, paused = false, onComplete, nextExerciseName, nextSet, totalSets }: Props) {
  const [timeLeft, setTimeLeft] = useState(duration);

  const playBeep = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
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
  }, []);

  useEffect(() => {
    if (paused || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && !paused) {
      playBeep();
      onComplete();
    }
  }, [timeLeft, onComplete, paused, playBeep]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md p-6">
      <div className="text-center w-full max-w-sm space-y-8 animate-in zoom-in-95 duration-300">
        
        <Card className="bg-secondary/50 border-accent/20 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="text-left overflow-hidden">
              <p className="text-xs text-accent font-bold uppercase tracking-widest mb-1">Próximo</p>
              <p className="text-xl font-headline font-bold text-white truncate pr-2">{nextExerciseName}</p>
            </div>
            <div className="text-right shrink-0 border-l border-white/10 pl-4">
              <p className="text-xs text-muted-foreground uppercase">Serie</p>
              <p className="text-xl font-headline font-bold text-accent">{nextSet}/{totalSets}</p>
            </div>
          </CardContent>
        </Card>

        <h2 className="text-3xl font-headline text-white uppercase tracking-widest">Descanso</h2>
        
        <div className="relative flex items-center justify-center">
          <svg className="w-64 h-64 -rotate-90">
            <circle
              cx="128"
              cy="128"
              r="120"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-secondary"
            />
            <circle
              cx="128"
              cy="128"
              r="120"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 120}
              strokeDashoffset={2 * Math.PI * 120 * (1 - timeLeft / duration)}
              className="text-accent transition-all duration-1000 ease-linear"
            />
          </svg>
          <span className="absolute text-7xl font-headline font-bold text-white tabular-nums">
            {timeLeft}s
          </span>
        </div>

        <Button 
          variant="outline" 
          size="lg" 
          className="w-full text-xl py-8 border-accent text-accent hover:bg-accent hover:text-background rounded-2xl"
          onClick={onComplete}
        >
          <SkipForward className="mr-2 h-6 w-6" /> Saltar Descanso
        </Button>
      </div>
    </div>
  );
}
