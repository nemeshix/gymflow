'use client';

import { useState } from 'react';
import { ROUTINES, STRETCH_ROUTINE, Routine } from '@/app/lib/workout-data';
import { useWorkoutStore } from '@/app/lib/store';
import { WorkoutFlow } from '@/app/components/workout/WorkoutFlow';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dumbbell, TrendingUp, History, Activity, Sparkles, ChevronRight, LogOut, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

// LISTA BLANCA DE CORREOS (Debe coincidir con firestore.rules)
const ALLOWED_EMAILS = [
  'abrahammv@gmail.com',
  // 'otro-usuario@gmail.com'
];

export default function Home() {
  const { isLoaded, user } = useWorkoutStore();
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null);
  const auth = useAuth();

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Error signing in with Google", error);
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  if (!isLoaded) {
    return (
      <div className="min-h-svh flex items-center justify-center bg-background text-accent">
        <Activity className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  // Pantalla de Login si no hay usuario
  if (!user) {
    return (
      <div className="min-h-svh flex flex-col items-center justify-center p-6 bg-background space-y-8 animate-in fade-in duration-500">
        <div className="text-center space-y-4">
          <div className="bg-accent/10 p-6 rounded-full inline-block mb-4">
            <Activity className="text-accent w-16 h-16" />
          </div>
          <h1 className="text-5xl font-headline font-bold text-white leading-none">GymFlow AI</h1>
          <p className="text-muted-foreground text-lg">Tu asistente inteligente de entrenamiento</p>
        </div>

        <Card className="bg-secondary border-none p-8 max-w-sm w-full space-y-6 text-center">
          <div className="space-y-2">
            <h2 className="text-2xl font-headline font-bold">Privado y Seguro</h2>
            <p className="text-sm text-muted-foreground">Inicia sesión con tu cuenta autorizada.</p>
          </div>
          
          <Button 
            className="w-full h-14 bg-white text-black hover:bg-gray-200 font-bold rounded-2xl flex items-center justify-center gap-3"
            onClick={handleGoogleLogin}
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Entrar con Google
          </Button>
        </Card>
      </div>
    );
  }

  // Verificación de Lista Blanca
  const isAuthorized = user.email && ALLOWED_EMAILS.includes(user.email);

  if (!isAuthorized) {
    return (
      <div className="min-h-svh flex flex-col items-center justify-center p-6 bg-background text-center space-y-6">
        <div className="bg-destructive/10 p-6 rounded-full">
          <ShieldAlert className="w-16 h-16 text-destructive" />
        </div>
        <h1 className="text-3xl font-headline font-bold text-white">Acceso Denegado</h1>
        <p className="text-muted-foreground max-w-xs">Lo sentimos, el correo <strong>{user.email}</strong> no está en la lista de usuarios autorizados para esta aplicación.</p>
        <Button variant="secondary" onClick={handleLogout} className="rounded-xl">
          Cerrar Sesión
        </Button>
      </div>
    );
  }

  if (selectedRoutine) {
    return <WorkoutFlow routine={selectedRoutine} onCancel={() => setSelectedRoutine(null)} />;
  }

  return (
    <div className="min-h-svh flex flex-col p-6 max-w-lg mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="pt-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-headline font-bold text-accent leading-none">GymFlow AI</h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest mt-2">Hola, {user.displayName?.split(' ')[0]}</p>
        </div>
        <Button variant="ghost" size="icon" className="rounded-full bg-secondary text-muted-foreground" onClick={handleLogout}>
          <LogOut className="w-5 h-5" />
        </Button>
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
          <p className="text-white text-xl font-headline font-bold">¡A por ello!</p>
          <p className="text-muted-foreground text-sm">Tus entrenamientos están seguros en la nube.</p>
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

      <section className="space-y-4">
        <h2 className="text-xl font-headline font-bold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" /> Estiramientos
        </h2>
        <Card 
          className="bg-primary/10 border-dashed border-primary/30 hover:bg-primary/20 transition-all active:scale-95 cursor-pointer"
          onClick={() => setSelectedRoutine(STRETCH_ROUTINE)}
        >
          <CardHeader className="p-5">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-2xl font-headline text-white">Sesión de Movilidad</CardTitle>
                <CardDescription className="text-muted-foreground">Relajación y flexibilidad post-entreno.</CardDescription>
              </div>
              <ChevronRight className="text-accent" />
            </div>
          </CardHeader>
        </Card>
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
    </div>
  );
}