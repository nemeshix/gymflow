'use client';

import { useWorkoutStore } from '@/app/lib/store';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { ChevronLeft, Printer, TrendingUp, AlertCircle, Zap } from 'lucide-react';
import Link from 'next/link';

const chartConfig = {
  weight: {
    label: "Peso (kg)",
    color: "hsl(var(--primary))",
  },
  effort: {
    label: "Esfuerzo",
    color: "hsl(var(--accent))",
  },
  pain: {
    label: "Dolor",
    color: "hsl(var(--destructive))",
  },
} satisfies ChartConfig;

export default function ProgressPage() {
  const { logs, isLoaded } = useWorkoutStore();

  if (!isLoaded) return null;

  const exercisesLogged = Array.from(new Set(logs.map(l => l.exercise)));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-svh p-6 max-w-4xl mx-auto space-y-8 no-print animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary">
            <ChevronLeft className="w-8 h-8" />
          </Button>
        </Link>
        <h1 className="text-3xl font-headline font-bold text-accent">Evolución</h1>
        <Button variant="outline" size="icon" className="rounded-full border-accent text-accent" onClick={handlePrint}>
          <Printer className="w-5 h-5" />
        </Button>
      </header>

      {logs.length === 0 ? (
        <div className="text-center py-20 bg-secondary rounded-3xl">
          <TrendingUp className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-xl text-muted-foreground">Aún no hay datos para mostrar.</p>
          <Link href="/"><Button className="mt-4 bg-accent text-background font-headline">Empezar a entrenar</Button></Link>
        </div>
      ) : (
        <div className="space-y-12">
          {exercisesLogged.map(exercise => {
            const data = logs
              .filter(l => l.exercise === exercise)
              .map(l => ({
                date: new Date(l.date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }),
                weight: l.weight_used,
                effort: l.effort_1_5,
                pain: l.pain_0_5
              }));

            return (
              <section key={exercise} className="space-y-4">
                <div className="flex justify-between items-end border-b border-secondary pb-2">
                  <h2 className="text-2xl font-headline font-bold text-white">{exercise}</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-secondary border-none">
                    <CardHeader className="p-4">
                      <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <Zap className="w-4 h-4 text-accent" /> Evolución Peso (kg)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="h-48 p-2">
                      <ChartContainer config={chartConfig}>
                        <LineChart data={data}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                          <XAxis dataKey="date" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Line 
                            type="monotone" 
                            dataKey="weight" 
                            stroke="var(--color-weight)" 
                            strokeWidth={3} 
                            dot={{ fill: 'var(--color-weight)' }} 
                            activeDot={{ r: 6 }}
                          />
                        </LineChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>

                  <Card className="bg-secondary border-none">
                    <CardHeader className="p-4">
                      <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-destructive" /> Dolor y Esfuerzo
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="h-48 p-2">
                      <ChartContainer config={chartConfig}>
                        <LineChart data={data}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                          <XAxis dataKey="date" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="#666" fontSize={10} domain={[0, 5]} tickLine={false} axisLine={false} />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Legend verticalAlign="top" height={36}/>
                          <Line 
                            type="monotone" 
                            name="Esfuerzo" 
                            dataKey="effort" 
                            stroke="var(--color-effort)" 
                            strokeWidth={2} 
                            dot={false} 
                          />
                          <Line 
                            type="monotone" 
                            name="Dolor" 
                            dataKey="pain" 
                            stroke="var(--color-pain)" 
                            strokeWidth={2} 
                            dot={false} 
                          />
                        </LineChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Vista oculta para impresión */}
      <div className="hidden print-only p-8 bg-white text-black space-y-6">
        <h1 className="text-4xl font-bold border-b-2 border-black pb-4">Informe de Progreso GymFlow AI</h1>
        <p className="text-sm text-gray-500">Generado el {new Date().toLocaleDateString()}</p>
        <div className="space-y-8">
          {exercisesLogged.map(ex => {
            const entries = logs.filter(l => l.exercise === ex);
            return (
              <div key={ex} className="space-y-2">
                <h2 className="text-2xl font-bold uppercase">{ex}</h2>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="py-2">Fecha</th>
                      <th>Peso</th>
                      <th>Reps</th>
                      <th>Esfuerzo</th>
                      <th>Dolor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry, idx) => (
                      <tr key={idx} className="border-b border-gray-100">
                        <td className="py-2">{new Date(entry.date).toLocaleDateString()}</td>
                        <td>{entry.weight_used}kg</td>
                        <td>{entry.reps_done}</td>
                        <td>{entry.effort_1_5}/5</td>
                        <td>{entry.pain_0_5}/5</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
