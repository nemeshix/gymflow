
export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  videoUrl: string;
  instructions: string;
  block: 'Warm-up' | 'Strength' | 'Core' | 'Stretch';
};

export type Routine = {
  id: 'A' | 'B' | 'C' | 'S';
  name: string;
  description: string;
  exercises: Exercise[];
};

export const STRETCHES: Exercise[] = [
  { id: 's1', name: 'Dead hang', sets: 1, reps: '45s', videoUrl: 'https://www.youtube.com/watch?v=X2mR_B9kF-M', instructions: 'Cuelga relajado de la barra.', block: 'Stretch' },
  { id: 's2', name: "Child's pose", sets: 1, reps: '45s', videoUrl: 'https://www.youtube.com/watch?v=qYvYfaN2weA', instructions: 'Relaja la espalda baja en el suelo.', block: 'Stretch' },
  { id: 's3', name: 'Hip flexor stretch', sets: 1, reps: '30s/lado', videoUrl: 'https://www.youtube.com/watch?v=YQMPoTMeSpM', instructions: 'Zancada con rodilla apoyada.', block: 'Stretch' },
  { id: 's4', name: 'Open books', sets: 1, reps: '10 reps/lado', videoUrl: 'https://www.youtube.com/watch?v=p4Uf-mB634c', instructions: 'Movilidad torácica lateral.', block: 'Stretch' },
  { id: 's5', name: 'Hamstring stretch', sets: 1, reps: '45s/lado', videoUrl: 'https://www.youtube.com/watch?v=S-itN_Y4eX0', instructions: 'Estiramiento isquios en suelo.', block: 'Stretch' },
];

export const ROUTINES: Routine[] = [
  {
    id: 'A',
    name: 'Día A – Tracción y cadena posterior',
    description: 'Enfoque en espalda, glúteos e isquios.',
    exercises: [
      { id: 'a1', name: 'Chest-Supported Dumbbell Row', sets: 3, reps: '10-12', videoUrl: 'https://www.youtube.com/watch?v=H75im9fAUMc', instructions: 'Pecho apoyado en banco inclinado, tracciona las mancuernas hacia la cadera.', block: 'Strength' },
      { id: 'a2', name: 'Prensa pies altos', sets: 3, reps: '12', videoUrl: 'https://www.youtube.com/watch?v=IZxyjW7MPJQ', instructions: 'Pies arriba para más glúteo.', block: 'Strength' },
      { id: 'a3', name: 'RDL', sets: 3, reps: '10', videoUrl: 'https://www.youtube.com/watch?v=JCX81uoosqM', instructions: 'Bisagra de cadera, espalda neutra.', block: 'Strength' },
      { id: 'a4', name: 'Face pull', sets: 3, reps: '15', videoUrl: 'https://www.youtube.com/watch?v=rep-qVOkqgk', instructions: 'Hacia la frente, abre codos.', block: 'Strength' },
      { id: 'a5', name: 'Dead bug', sets: 2, reps: '10/lado', videoUrl: 'https://www.youtube.com/watch?v=g_BYB0R-4Ws', instructions: 'Control lumbar total.', block: 'Core' },
    ]
  },
  {
    id: 'B',
    name: 'Día B – Empuje y estabilidad',
    description: 'Fuerza de empuje y control de rodilla/cadera.',
    exercises: [
      { id: 'b1', name: 'Spanish squat hold', sets: 3, reps: '40s', videoUrl: 'https://www.youtube.com/watch?v=mDshXpE9AEY', instructions: 'Tensión isométrica para rodillas.', block: 'Strength' },
      { id: 'b2', name: 'Landmine press', sets: 3, reps: '10', videoUrl: 'https://www.youtube.com/watch?v=0pLidXmB1p0', instructions: 'Empuje diagonal estable.', block: 'Strength' },
      { id: 'b3', name: 'Step-up bajo', sets: 3, reps: '8/lado', videoUrl: 'https://www.youtube.com/watch?v=vV9X68d1fJk', instructions: 'Control de bajada lento.', block: 'Strength' },
      { id: 'b4', name: 'Pájaro', sets: 3, reps: '12-15', videoUrl: 'https://www.youtube.com/watch?v=6yMdhi2DVao', instructions: 'Hombro posterior.', block: 'Strength' },
      { id: 'b5', name: 'Pallof press', sets: 3, reps: '12/lado', videoUrl: 'https://www.youtube.com/watch?v=52Kk7VfK840', instructions: 'Antirotación de tronco.', block: 'Core' },
    ]
  },
  {
    id: 'C',
    name: 'Día C – Integración y movilidad',
    description: 'Movimientos globales y postura.',
    exercises: [
      { id: 'c1', name: 'Goblet box squat', sets: 3, reps: '12', videoUrl: 'https://www.youtube.com/watch?v=mDshXpE9AEY', instructions: 'Sentadilla a cajón profunda.', block: 'Strength' },
      { id: 'c2', name: 'Remo mancuerna apoyado', sets: 3, reps: '10', videoUrl: 'https://www.youtube.com/watch?v=6yMdhi2DVao', instructions: 'Un solo brazo, banco estable.', block: 'Strength' },
      { id: 'c3', name: 'Abducción cadera', sets: 3, reps: '15', videoUrl: 'https://www.youtube.com/watch?v=YQMPoTMeSpM', instructions: 'Lateral cadera (glúteo medio).', block: 'Strength' },
      { id: 'c4', name: 'Wall angels', sets: 2, reps: '12', videoUrl: 'https://www.youtube.com/watch?v=rep-qVOkqgk', instructions: 'Postura, espalda contra pared.', block: 'Strength' },
      { id: 'c5', name: 'Plancha lateral', sets: 2, reps: '30s/lado', videoUrl: 'https://www.youtube.com/watch?v=g_BYB0R-4Ws', instructions: 'Core lateral.', block: 'Core' },
    ]
  }
];

export const STRETCH_ROUTINE: Routine = {
  id: 'S',
  name: 'Sesión de Estiramientos',
  description: 'Rutina de movilidad y relajación post-entrenamiento.',
  exercises: STRETCHES
};

export const WORKOUT_BLOCKS = [
  { name: 'Calentamiento', duration: 5 },
  { name: 'Fuerza', duration: 45 },
  { name: 'Core/Postura', duration: 5 },
  { name: 'Estiramientos', duration: 5 },
];
