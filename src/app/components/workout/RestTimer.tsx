'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Timer, SkipForward, ArrowRight } from "lucide-react";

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

  useEffect(() => {
    // Si está en pausa o ya terminó, no iniciamos el intervalo
    if (paused || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, duration]); // Solo reinicia si cambia la pausa o la duración inicial

  // Efecto separado para manejar la finalización y evitar loops de renderizado
  useEffect(() => {
    if (timeLeft === 0 && !paused) {
      onComplete();
    }
  }, [timeLeft, onComplete, paused]);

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
