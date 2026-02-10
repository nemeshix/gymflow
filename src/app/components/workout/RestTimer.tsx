
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Timer, SkipForward } from "lucide-react";

export function RestTimer({ duration = 60, paused = false, onComplete }: { duration?: number, paused?: boolean, onComplete: () => void }) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    if (paused) return;
    
    if (timeLeft <= 0) {
      onComplete();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onComplete, paused]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm p-6">
      <div className="text-center space-y-8 animate-in zoom-in-95 duration-300">
        <h2 className="text-4xl font-headline text-accent uppercase tracking-widest">Descanso</h2>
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
          className="w-full text-xl py-8 border-accent text-accent hover:bg-accent hover:text-background"
          onClick={onComplete}
        >
          <SkipForward className="mr-2 h-6 w-6" /> Saltar Descanso
        </Button>
      </div>
    </div>
  );
}
