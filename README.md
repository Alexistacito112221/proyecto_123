# The Memory Machine

Experiencia interactiva móvil de aniversario construida con React, TypeScript, SVG 3D estilizado, física en tiempo real y síntesis de audio Web Audio API.

## Cómo ejecutarla localmente

```bash
npm install
npm run dev
```

Para abrirla desde un celular en la misma red Wi-Fi, Vite expone automáticamente la URL de red (`host: true`).

## Cómo agregar tus propios recuerdos

No hace falta tocar la lógica del juego. Solo edita `src/data/memories.ts`:

1. Coloca tus fotos o videos dentro de `public/memories/` (por ejemplo `public/memories/viaje.jpg` o `public/memories/risa.mp4`).
2. Agrega un objeto nuevo al arreglo `MEMORIES` con un `id` único y `type`:
   - `'photo'` (`imageUrl`, `caption`, `date`)
   - `'video'` (`videoUrl`, `posterUrl`, `caption`, `date`)
   - `'conversation'` (`messages: [{ sender: 'me' | 'you', author, text, time }]`)
   - `'anecdote'` (`body`, `date`)
   - `'funny'` (`body`, `punchline`, `date`)
   - `'romantic'` (`body`, `signature`, `date`)
3. Para personalizar el mensaje de la última cápsula dorada, edita `FINAL_SURPRISE` en el mismo archivo `src/data/memories.ts`.

## Reiniciar el progreso durante pruebas

El progreso se guarda automáticamente en `localStorage` para resistir cierres o recargas accidentales sin repetir recuerdos.
Para empezar una prueba limpia, abre la app agregando `?reset=1` al final de la URL (por ejemplo `http://localhost:5173/?reset=1`).
