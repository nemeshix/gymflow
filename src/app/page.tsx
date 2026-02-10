
'use client';

import { useState } from 'react';
import { ROUTINES, Routine } from '@/app/lib/workout-data';
import { useWorkoutStore } from '@/app/lib/store';
import { WorkoutFlow } from '@/app/components/workout/WorkoutFlow';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Dumbbell, TrendingUp, History, Info, ChevronRight, Activity } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  const { isLoaded } = useWorkoutStore();
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null);

  if (!isLoaded) return <div className="min-h-svh flex items-center justify-center bg-background text-accent">Cargando...</div>;

  if (selectedRoutine) {
    return <WorkoutFlow routine={selectedRoutine} onCancel={() => setSelectedRoutine(null)} />;
  }

  return (
    <div className="min-h-svh flex flex-col p-6 max-w-lg mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="pt-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-headline font-bold text-accent leading-none">GymFlow AI</h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest mt-2">Smart Performance Tracking</p>
        </div>
        <div className="bg-secondary p-2 rounded-full">
          <Activity className="text-accent w-6 h-6" />
        </div>
      </header>

      <section className="relative h-48 rounded-3xl overflow-hidden group">
        <Image 
          src="https://picsum.photos/seed/gymhero/800/400" 
          fill 
          alt="Gym" 
          className="object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
          data-ai-hint="gym environment"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent flex flex-col justify-end p-6">
          <p className="text-white text-xl font-headline font-bold">Bienvenido, Guerrero.</p>
          <p className="text-muted-foreground text-sm">Escoge tu rutina para empezar.</p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-headline font-bold flex items-center gap-2">
          <Dumbbell className="w-5 h-5 text-accent" /> Rutinas de Hoy
        </h2>
        <div className="grid gap-4">
          {ROUTINES.map(routine => (
            <Card 
              key={routine.id} 
              className="bg-secondary border-none hover:bg-muted transition-all active:scale-95 cursor-pointer overflow-hidden group"
              onClick={() => setSelectedRoutine(routine)}
            >
              <div className="flex">
                <div className="w-2 bg-accent group-hover:w-4 transition-all" />
                <CardHeader className="flex-1 p-5">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-2xl font-headline">{routine.name}</CardTitle>
                    <ChevronRight className="text-accent" />
                  </div>
                  <CardDescription className="text-muted-foreground">{routine.description}</CardDescription>
                </CardHeader>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <Link href="/progress" className="col-span-1">
          <Button variant="secondary" className="w-full h-32 flex flex-col gap-2 rounded-3xl border-none shadow-sm hover:bg-muted">
            <TrendingUp className="w-8 h-8 text-accent" />
            <span className="font-headline">Progreso</span>
          </Button>
        </Link>
        <Link href="/history" className="col-span-1">
          <Button variant="secondary" className="w-full h-32 flex flex-col gap-2 rounded-3xl border-none shadow-sm hover:bg-muted">
            <History className="w-8 h-8 text-primary" />
            <span className="font-headline">Historial</span>
          </Button>
        </Link>
      </section>

      <footer className="pt-8 pb-12 text-center text-xs text-muted-foreground flex items-center justify-center gap-1 opacity-50">
        <Info className="w-3 h-3" /> Enfoque en Cifosis y Artrosis
      </footer>
    </div>
  );
}
