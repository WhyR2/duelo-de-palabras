# Duelo de Palabras

Juego de adivinar palabras enteras por letras. Duelo 1 vs 1, Solo contra reloj, Sala online y Rival al azar. Con entrenador azul que sigue el puntero.

No olvides de ver nuestros videos, DudaLab en YouTube :)

## La forma mas simple de darle vida: GitHub + Netlify

### 1. Crea el repositorio en GitHub
1. Entra a github.com y crea una cuenta si no tienes.
2. Boton New repository.
3. Nombre: duelo-de-palabras
4. Publico, sin README (ya tienes uno).
5. Create repository.

### 2. Sube estos archivos
Opcion facil sin comandos:
1. En el repo vacio, clic en uploading an existing file.
2. Arrastra TODO el contenido de esta carpeta (no la carpeta, el contenido).
3. Commit changes.

Opcion con comandos:
git init
git add .
git commit -m "Primera version"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/duelo-de-palabras.git
git push -u origin main

### 3. Conecta Netlify (2 minutos)
1. Entra a netlify.com y crea cuenta con GitHub.
2. Add new site > Import an existing project > GitHub.
3. Elige duelo-de-palabras.
4. Build command: npm run build
5. Publish directory: dist
6. Deploy site.

Netlify te da una URL tipo duelo-de-palabras-123.netlify.app. Cada vez que subas cambios a GitHub, Netlify actualiza solo.

### 4. Lo online de verdad
GitHub Pages y Netlify solos no guardan salas. Para sala online y rival al azar con gente real necesitas base de datos gratis:
- Crea proyecto en supabase.com
- Crea tablas: online_rooms, room_players, matchmaking_queue, trainer_rewards
- Pega tus claves en Netlify: Site settings > Environment variables
  VITE_SUPABASE_URL
  VITE_SUPABASE_ANON_KEY

Sin Supabase, el juego funciona en Duelo 1 vs 1 y Solo, y Sala/Rival quedan en modo prueba.

## Reglas de diseno del proyecto
- Sin degradados morados
- Sin tipografia generica
- Sin emojis en la interfaz
- Sin botones todos iguales
- Sin textos de relleno
