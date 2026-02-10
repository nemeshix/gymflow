
'use client';

import { useWorkoutStore } from '@/app/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, Calendar as CalendarIcon, History } from 'lucide-react';
import Link from 'next/link';

export default function HistoryPage() {
  const { logs, isLoaded, clearLogs } = useWorkoutStore();

  if (!isLoaded) return null;

  // Group by date
  const grouped = logs.reduce((acc, log) => {
    const date = new Date(log.date).toLocaleDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(log);
    return acc;
  }, {} as Record<string, typeof logs>);

  const dates = Object.keys(grouped).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  return (
    <div className="min-h-svh p-6 max-w-lg mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary">
            <ChevronLeft className="w-8 h-8" />
          </Button>
        </Link>
        <h1 className="text-3xl font-headline font-bold text-accent">Historial</h1>
        <div className="w-8" />
      </header>

      {logs.length === 0 ? (
        <div className="text-center py-20 bg-secondary rounded-3xl opacity-50">
          <History className="w-16 h-16 mx-auto mb-4" />
          <p className="text-muted-foreground">No hay registros pasados.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {dates.map(date => (
            <div key={date} className="space-y-4">
              <div className="flex items-center gap-2 text-muted-foreground font-bold text-sm border-b border-secondary pb-2 uppercase tracking-widest">
                <CalendarIcon className="w-4 h-4" /> {date}
              </div>
              <div className="space-y-2">
                {grouped[date].map((log, i) => (
                  <Card key={i} className="bg-secondary border-none">
                    <CardContent className="p-4 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-white">{log.exercise}</p>
                        <p className="text-xs text-muted-foreground">Serie {log.set} • {log.reps_done} reps</p>
                      </div>
                      <div className="text-right">
                        <p className="text-accent font-headline font-bold">{log.weight_used}kg</p>
                        {log.pain_0_5 > 0 && <span className="text-[10px] text-destructive uppercase font-bold">Dolor: {log.pain_0_5}</span>}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}

          <Button 
            variant="destructive" 
            className="w-full mt-12 opacity-50 hover:opacity-100" 
            onClick={() => {
              if (confirm("¿Estás seguro de borrar todo el historial?")) clearLogs();
            }}
          >
            Borrar Historial
          </Button>
        </div>
      )}
    </div>
  );
}
