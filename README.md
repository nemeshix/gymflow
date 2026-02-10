# GymFlow AI - Asistente de Entrenamiento Inteligente

Esta es una aplicación de seguimiento de entrenamiento personalizada con sugerencias de peso asistidas por IA y rutinas optimizadas.

## Características
- **Privacidad Total**: Autenticación con Google y base de datos privada en la nube.
- **Lista Blanca**: Control estricto de quién puede acceder a la aplicación.
- **Rutinas Inteligentes**: Día A (Tracción), B (Empuje) y C (Integración).
- **Movilidad**: Sección dedicada de estiramientos sin tiempos de descanso.
- **IA Gym Coach**: Sugerencias de peso basadas en esfuerzo y dolor (Gemini 2.5 Flash).
- **Temporizadores**: Alertas sonoras para ejercicios y descansos.
- **Análisis**: Gráficas de evolución de peso, esfuerzo y dolor.

## Control de Acceso (Añadir usuarios)
Para permitir que otras personas usen la aplicación, debes añadir su correo electrónico en **dos lugares**:

1.  **En las Reglas de Firestore (`firestore.rules`)**:
    - Busca la función `isAuthorizedUser()`.
    - Añade el correo en la condición `request.auth.token.email == "correo@ejemplo.com"`.
    - Esto asegura el acceso a nivel de base de datos.

2.  **En la Aplicación (`src/app/page.tsx`)**:
    - Busca la constante `ALLOWED_EMAILS`.
    - Añade el correo al array: `['abrahammv@gmail.com', 'nuevo-usuario@gmail.com']`.
    - Esto permite que la interfaz de usuario les deje pasar.

## Cómo subir a GitHub
Si quieres mantener tu propio control de versiones o compartir el código, sigue estos pasos:

1. Crea un repositorio vacío en [GitHub](https://github.com/new).
2. Abre la terminal en este entorno y ejecuta:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/tu-usuario/nombre-del-repo.git
   git push -u origin main
   ```

## Desarrollo local
Para ejecutar el proyecto localmente después de clonarlo:
1. Instala las dependencias: `npm install`
2. Ejecuta el servidor de desarrollo: `npm run dev`
3. Abre [http://localhost:9002](http://localhost:9002) en tu navegador.
