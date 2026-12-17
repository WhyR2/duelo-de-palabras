import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Trophy, Timer, Heart, Lightbulb, Play, RotateCcw, ChevronRight, Crown, Keyboard, Sparkles, Target, ArrowLeft, Check, X, Palette, Gift } from "lucide-react";
import { createClient } from "@app/sdk";
import { api, type RewardKind, type RoomPlayerState } from "./api";

const client = createClient(api);

type WordItem = { word: string; hint: string; category: string };
type Mode = "duelo" | "solo" | "sala" | "azar";
type Screen = "home" | "sala" | "game" | "results";

const WORDS: WordItem[] = [
  { word: "CEVICHE", hint: "Plato peruano con pescado y limón", category: "Comida" },
  { word: "LLAMA", hint: "Animal andino", category: "Animales" },
  { word: "MACHUPICCHU", hint: "Ciudadela inca en Cusco", category: "Lugares" },
  { word: "GUITARRA", hint: "Instrumento de cuerdas", category: "Objetos" },
  { word: "PELOTA", hint: "Se usa en fútbol", category: "Deportes" },
  { word: "JAGUAR", hint: "Felino de la selva", category: "Animales" },
  { word: "PIZZA", hint: "Comida italiana con queso", category: "Comida" },
  { word: "MONTAÑA", hint: "Elevación natural", category: "Lugares" },
  { word: "BIBLIOTECA", hint: "Lugar con muchos libros", category: "Lugares" },
  { word: "TROMPETA", hint: "Instrumento de viento", category: "Objetos" },
  { word: "AURORA", hint: "Luz del amanecer", category: "Lugares" },
  { word: "VOLCAN", hint: "Montaña que expulsa lava", category: "Lugares" },
  { word: "MARIPOSA", hint: "Insecto con alas de colores", category: "Animales" },
  { word: "CUSCO", hint: "Ciudad imperial del Perú", category: "Lugares" },
  { word: "CHOCOLATE", hint: "Dulce de cacao", category: "Comida" },
  { word: "TELEFONO", hint: "Sirve para llamar", category: "Objetos" },
  { word: "ESTRELLA", hint: "Brilla en el cielo", category: "Lugares" },
  { word: "CAMARON", hint: "Marisco pequeño", category: "Comida" },
  { word: "LAGUNA", hint: "Agua rodeada de tierra", category: "Lugares" },
  { word: "CONDOR", hint: "Ave andina gigante", category: "Animales" },
  { word: "PAPA", hint: "Tubérculo peruano", category: "Comida" },
  { word: "AJI", hint: "Pica en la comida peruana", category: "Comida" },
  { word: "LIMA", hint: "Capital del Perú", category: "Lugares" },
  { word: "AREQUIPA", hint: "Ciudad blanca del sur", category: "Lugares" },
  { word: "HUACA", hint: "Ruina prehispánica", category: "Lugares" },
  { word: "QUINUA", hint: "Grano andino nutritivo", category: "Comida" },
  { word: "ALPACA", hint: "Animal de lana suave", category: "Animales" },
  { word: "VICUÑA", hint: "Animal andino de fibra fina", category: "Animales" },
  { word: "SELVA", hint: "Bosque tropical", category: "Lugares" },
  { word: "DESIERTO", hint: "Lugar seco sin lluvia", category: "Lugares" },
  { word: "OCEANO", hint: "Gran masa de agua salada", category: "Lugares" },
  { word: "FUTBOL", hint: "Deporte con pelota", category: "Deportes" },
  { word: "TENIS", hint: "Deporte con raqueta", category: "Deportes" },
  { word: "NATACION", hint: "Deporte en piscina", category: "Deportes" },
  { word: "CICLISMO", hint: "Deporte en bicicleta", category: "Deportes" },
  { word: "BOXEO", hint: "Deporte con guantes", category: "Deportes" },
  { word: "ATLETISMO", hint: "Correr, saltar, lanzar", category: "Deportes" },
  { word: "BALONCESTO", hint: "Encestar en aro", category: "Deportes" },
  { word: "VOLEIBOL", hint: "Red y pelota", category: "Deportes" },
  { word: "SURF", hint: "Olas y tabla", category: "Deportes" },
  { word: "ESQUI", hint: "Nieve y bastones", category: "Deportes" },
  { word: "KARATE", hint: "Arte marcial japonesa", category: "Deportes" },
  { word: "COCO", hint: "Película sobre la familia y la música", category: "Películas" },
  { word: "TITANIC", hint: "Película de un barco famoso", category: "Películas" },
  { word: "SHREK", hint: "Película de un ogro verde", category: "Películas" },
  { word: "MOCHILA", hint: "La llevas a la espalda", category: "Objetos" },
  { word: "LINTERNA", hint: "Da luz en la oscuridad", category: "Objetos" },
  { word: "BRUJULA", hint: "Siempre apunta al norte", category: "Objetos" },
  { word: "TAMBOR", hint: "Se toca con baquetas", category: "Objetos" },
  { word: "ESPEJO", hint: "Te muestra tu reflejo", category: "Objetos" },
  { word: "RELOJ", hint: "Marca la hora", category: "Objetos" },
  { word: "AVION", hint: "Vuela por el cielo", category: "Lugares" },
  { word: "CABALLO", hint: "Animal que se monta", category: "Animales" },
  { word: "DELFIN", hint: "Animal inteligente del mar", category: "Animales" },
  { word: "PINGUINO", hint: "Ave que no vuela y ama el frío", category: "Animales" },
  { word: "TACO", hint: "Comida mexicana con tortilla", category: "Comida" },
  { word: "SUSHI", hint: "Comida japonesa con arroz", category: "Comida" },
  { word: "HELADO", hint: "Frío, dulce y de cono", category: "Comida" },
  { word: "PARQUE", hint: "Lugar con árboles y juegos", category: "Lugares" },
  { word: "MUSEO", hint: "Guarda arte e historia", category: "Lugares" },
  { word: "PLAYA", hint: "Arena, mar y sol", category: "Lugares" },
  { word: "TORTUGA", hint: "Animal lento con caparazón", category: "Animales" },
  { word: "ELEFANTE", hint: "Animal gigante con trompa", category: "Animales" },
  { word: "JIRAFA", hint: "Animal de cuello muy largo", category: "Animales" },
  { word: "PULPO", hint: "Animal marino con ocho brazos", category: "Animales" },
  { word: "ABEJA", hint: "Insecto que hace miel", category: "Animales" },
  { word: "GATO", hint: "Animal que ronronea en casa", category: "Animales" },
  { word: "PERRO", hint: "El mejor amigo de la casa", category: "Animales" },
  { word: "CONEJO", hint: "Animal de orejas largas", category: "Animales" },
  { word: "TIGRE", hint: "Felino rayado", category: "Animales" },
  { word: "LEON", hint: "Rey de la selva", category: "Animales" },
  { word: "MONO", hint: "Animal que vive en los árboles", category: "Animales" },
  { word: "SERPIENTE", hint: "Animal sin patas que se arrastra", category: "Animales" },
  { word: "AGUILA", hint: "Ave que vuela muy alto", category: "Animales" },
  { word: "BALLENA", hint: "El animal más grande del mar", category: "Animales" },
  { word: "CANGURO", hint: "Animal que salta en Australia", category: "Animales" },
  { word: "PINGUINO", hint: "Ave que no vuela y ama el frío", category: "Animales" },
  { word: "CEVICHE", hint: "Plato peruano con pescado y limón", category: "Comida" },
  { word: "LOMO", hint: "Plato peruano con carne salteada", category: "Comida" },
  { word: "CAUSA", hint: "Plato peruano de papa amarilla", category: "Comida" },
  { word: "PACHAMANCA", hint: "Comida cocida bajo tierra", category: "Comida" },
  { word: "TAMAL", hint: "Masa envuelta en hoja", category: "Comida" },
  { word: "ANTICUCHO", hint: "Brocheta peruana a la parrilla", category: "Comida" },
  { word: "PARIHUELA", hint: "Sopa peruana de mariscos", category: "Comida" },
  { word: "ROCOTO", hint: "Ají peruano que pica fuerte", category: "Comida" },
  { word: "LUCUMA", hint: "Fruta peruana dulce", category: "Comida" },
  { word: "CHIRIMOYA", hint: "Fruta dulce de pulpa blanca", category: "Comida" },
  { word: "MANGO", hint: "Fruta tropical amarilla", category: "Comida" },
  { word: "PALTA", hint: "Fruta verde y cremosa", category: "Comida" },
  { word: "EMPANADA", hint: "Masa rellena y horneada", category: "Comida" },
  { word: "SANDWICH", hint: "Pan con relleno en medio", category: "Comida" },
  { word: "ENSALADA", hint: "Plato con verduras frescas", category: "Comida" },
  { word: "SOPA", hint: "Caldo caliente en plato hondo", category: "Comida" },
  { word: "ARROZ", hint: "Grano blanco que acompaña casi todo", category: "Comida" },
  { word: "MAIZ", hint: "Grano amarillo de la choclo", category: "Comida" },
  { word: "PAN", hint: "Se hornea con harina y levadura", category: "Comida" },
  { word: "QUESO", hint: "Se hace con leche y se derrite", category: "Comida" },
  { word: "MANZANA", hint: "Fruta roja o verde", category: "Comida" },
  { word: "PLATANO", hint: "Fruta amarilla y curva", category: "Comida" },
  { word: "NARANJA", hint: "Fruta cítrica para jugo", category: "Comida" },
  { word: "UVA", hint: "Fruta pequeña en racimo", category: "Comida" },
  { word: "FRESA", hint: "Fruta roja con semillitas", category: "Comida" },
  { word: "HUANCAYO", hint: "Ciudad del centro del Perú", category: "Lugares" },
  { word: "TRUJILLO", hint: "Ciudad de la eterna primavera", category: "Lugares" },
  { word: "CHICLAYO", hint: "Ciudad del norte peruano", category: "Lugares" },
  { word: "IQUITOS", hint: "Ciudad en la selva peruana", category: "Lugares" },
  { word: "PUNO", hint: "Ciudad junto al lago Titicaca", category: "Lugares" },
  { word: "TACNA", hint: "Ciudad heroica del sur", category: "Lugares" },
  { word: "PIURA", hint: "Ciudad del norte con mucho sol", category: "Lugares" },
  { word: "HUARAZ", hint: "Ciudad entre montañas blancas", category: "Lugares" },
  { word: "CAJAMARCA", hint: "Ciudad del carnaval peruano", category: "Lugares" },
  { word: "AYACUCHO", hint: "Ciudad de las 33 iglesias", category: "Lugares" },
  { word: "TARAPOTO", hint: "Ciudad de las palmeras", category: "Lugares" },
  { word: "MANCORA", hint: "Playa del norte para surfear", category: "Lugares" },
  { word: "PARACAS", hint: "Reserva marina al sur de Lima", category: "Lugares" },
  { word: "NAZCA", hint: "Lugar de líneas gigantes en la tierra", category: "Lugares" },
  { word: "CHANCHAN", hint: "Ciudadela de barro en Trujillo", category: "Lugares" },
  { word: "OLLANTAYTAMBO", hint: "Pueblo inca en el Valle Sagrado", category: "Lugares" },
  { word: "COLCA", hint: "Cañón profundo en Arequipa", category: "Lugares" },
  { word: "TITICACA", hint: "El lago navegable más alto", category: "Lugares" },
  { word: "AMAZONAS", hint: "Región de selva y cataratas", category: "Lugares" },
  { word: "CORDILLERA", hint: "Cadena de montañas", category: "Lugares" },
  { word: "CASCADA", hint: "Agua que cae desde lo alto", category: "Lugares" },
  { word: "ISLA", hint: "Tierra rodeada de agua", category: "Lugares" },
  { word: "PUENTE", hint: "Cruza ríos y quebradas", category: "Lugares" },
  { word: "CASTILLO", hint: "Casa grande de reyes antiguos", category: "Lugares" },
  { word: "FARO", hint: "Torre que guía a los barcos", category: "Lugares" },
  { word: "MERCADO", hint: "Lugar para comprar comida fresca", category: "Lugares" },
  { word: "ESCUELA", hint: "Lugar donde se aprende", category: "Lugares" },
  { word: "HOSPITAL", hint: "Lugar donde curan a la gente", category: "Lugares" },
  { word: "TEATRO", hint: "Lugar para ver obras", category: "Lugares" },
  { word: "CINE", hint: "Lugar para ver películas", category: "Lugares" },
  { word: "LAPIZ", hint: "Sirve para escribir y dibujar", category: "Objetos" },
  { word: "CUADERNO", hint: "Tiene hojas para escribir", category: "Objetos" },
  { word: "MOCHILA", hint: "La llevas a la espalda", category: "Objetos" },
  { word: "TIJERA", hint: "Sirve para cortar papel", category: "Objetos" },
  { word: "REGLA", hint: "Mide y traza líneas rectas", category: "Objetos" },
  { word: "SILLA", hint: "Te sientas en ella", category: "Objetos" },
  { word: "MESA", hint: "Comes y escribes sobre ella", category: "Objetos" },
  { word: "CAMA", hint: "Duermes en ella", category: "Objetos" },
  { word: "PUERTA", hint: "Se abre para entrar", category: "Objetos" },
  { word: "VENTANA", hint: "Deja entrar luz y aire", category: "Objetos" },
  { word: "LLAVE", hint: "Abre puertas y candados", category: "Objetos" },
  { word: "ESPEJO", hint: "Te muestra tu reflejo", category: "Objetos" },
  { word: "PEINE", hint: "Ordena el cabello", category: "Objetos" },
  { word: "CEPILLO", hint: "Limpia los dientes", category: "Objetos" },
  { word: "TOALLA", hint: "Seca el cuerpo después del baño", category: "Objetos" },
  { word: "JABON", hint: "Hace espuma para lavarse", category: "Objetos" },
  { word: "PARAGUAS", hint: "Te protege de la lluvia", category: "Objetos" },
  { word: "GORRA", hint: "Se pone en la cabeza para el sol", category: "Objetos" },
  { word: "ZAPATO", hint: "Se pone en el pie", category: "Objetos" },
  { word: "CAMISA", hint: "Prenda con botones", category: "Objetos" },
  { word: "PANTALON", hint: "Prenda para las piernas", category: "Objetos" },
  { word: "SOMBRERO", hint: "Sombrero para la cabeza", category: "Objetos" },
  { word: "CARTERA", hint: "Guarda dinero y tarjetas", category: "Objetos" },
  { word: "CELULAR", hint: "Sirve para llamar y jugar", category: "Objetos" },
  { word: "COMPUTADORA", hint: "Máquina para trabajar y jugar", category: "Objetos" },
  { word: "AURICULARES", hint: "Se ponen en los oídos para escuchar", category: "Objetos" },
  { word: "CARGADOR", hint: "Da energía al celular", category: "Objetos" },
  { word: "LAMPARA", hint: "Da luz en la noche", category: "Objetos" },
  { word: "VELA", hint: "Da luz cuando no hay electricidad", category: "Objetos" },
  { word: "BALON", hint: "Pelota para jugar", category: "Deportes" },
  { word: "ARQUERO", hint: "Cuida el arco en el fútbol", category: "Deportes" },
  { word: "GOL", hint: "Punto en el fútbol", category: "Deportes" },
  { word: "CANCHA", hint: "Lugar donde se juega", category: "Deportes" },
  { word: "MEDALLA", hint: "Premio que se cuelga al cuello", category: "Deportes" },
  { word: "CARRERA", hint: "Competencia para ver quién llega primero", category: "Deportes" },
  { word: "SALTO", hint: "Impulso para llegar más alto", category: "Deportes" },
  { word: "NADO", hint: "Moverse en el agua", category: "Deportes" },
  { word: "ESCALADA", hint: "Subir montañas o paredes", category: "Deportes" },
  { word: "PATINAJE", hint: "Deslizarse sobre ruedas o hielo", category: "Deportes" },
  { word: "JUDO", hint: "Arte marcial de Japón", category: "Deportes" },
  { word: "AJEDREZ", hint: "Juego de estrategia con rey y reina", category: "Deportes" },
  { word: "MARATON", hint: "Carrera muy larga", category: "Deportes" },
  { word: "EQUIPO", hint: "Grupo que juega junto", category: "Deportes" },
  { word: "ENTRENADOR", hint: "La persona que te guía en el deporte", category: "Deportes" },
  { word: "ENCANTO", hint: "Película de una familia mágica en Colombia", category: "Películas" },
  { word: "UP", hint: "Película de una casa que vuela con globos", category: "Películas" },
  { word: "TOY", hint: "Película de juguetes que cobran vida", category: "Películas" },
  { word: "NEMO", hint: "Película de un pez payaso perdido", category: "Películas" },
  { word: "RATATOUILLE", hint: "Película de una rata cocinera en París", category: "Películas" },
  { word: "FROZEN", hint: "Película de dos hermanas y mucha nieve", category: "Películas" },
  { word: "MOANA", hint: "Película de una chica que navega el mar", category: "Películas" },
  { word: "MULAN", hint: "Película de una guerrera en China", category: "Películas" },
  { word: "ALADDIN", hint: "Película de una lámpara mágica", category: "Películas" },
  { word: "DUMBO", hint: "Película de un elefante que vuela", category: "Películas" },
  { word: "BAMBI", hint: "Película de un ciervo pequeño", category: "Películas" },
  { word: "PINOCHO", hint: "Película de un muñeco de madera", category: "Películas" },
  { word: "TANGLED", hint: "Película de una chica de cabello largo", category: "Películas" },
  { word: "ZOOTOPIA", hint: "Película de una ciudad de animales", category: "Películas" },
  { word: "MINIONS", hint: "Película de ayudantes amarillos", category: "Películas" },
  { word: "KUNG", hint: "Película de un panda que aprende kung fu", category: "Películas" },
].filter((w, i, a) => w.hint && a.findIndex(x => x.word === w.word) === i);

const ROWS = ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"];
function hashCode(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry(seed: number) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function pickWords(count: number, seed?: number) {
  const pool = [...WORDS];
  const rnd = seed !== undefined ? mulberry(seed) : Math.random;
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, count);
}
function genCode() { const chars = "ABCDEFGHJKMNPQRSTUVWXYZ"; let c = ""; for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)]; return c; }
function difficulty(w: string) { return w.length <= 5 ? "Fácil" : w.length <= 7 ? "Medio" : "Difícil"; }
function fmt(s: number) { const m = Math.floor(Math.max(0, s) / 60); const r = Math.max(0, s) % 60; return `${m}:${String(r).padStart(2, "0")}`; }

type Player = { name: string; score: number; solved: number };

type ThemeDef = { id: string; label: string; swatch: string; vars: Record<string, string> };
const THEMES: ThemeDef[] = [
  { id: "noche", label: "Noche", swatch: "#FFB020", vars: { "--bg": "#12100E", "--surface": "#1D1915", "--surface2": "#29221C", "--amber": "#FFB020", "--amber2": "#FF8A00", "--cream": "#FFF3D9", "--muted": "#C9BFAE", "--line": "#3A3128", "--red": "#FF4D3D", "--green": "#3ED598", "--on-accent": "#000000" } },
  { id: "azul", label: "Azul", swatch: "#38BDF8", vars: { "--bg": "#0A1E3A", "--surface": "#122A4D", "--surface2": "#1A3A66", "--amber": "#38BDF8", "--amber2": "#0EA5E9", "--cream": "#EAF6FF", "--muted": "#A8C3DE", "--line": "#24466E", "--red": "#FF4D3D", "--green": "#3ED598", "--on-accent": "#001A2E" } },
  { id: "amarillo", label: "Amarillo", swatch: "#FFC400", vars: { "--bg": "#FFF3C4", "--surface": "#FFF0A8", "--surface2": "#FFDF5A", "--amber": "#FFC400", "--amber2": "#E5A800", "--cream": "#1A1A00", "--muted": "#5A5200", "--line": "#E0C95A", "--red": "#D92D20", "--green": "#0E7A4A", "--on-accent": "#000000" } },
  { id: "rosa", label: "Rosa", swatch: "#FF6FAE", vars: { "--bg": "#2A0E1E", "--surface": "#3A122A", "--surface2": "#4A1836", "--amber": "#FF6FAE", "--amber2": "#FF3E96", "--cream": "#FFE8F2", "--muted": "#E3A9C6", "--line": "#55233F", "--red": "#FF4D3D", "--green": "#3ED598", "--on-accent": "#2A0E1E" } },
  { id: "rojo", label: "Rojo", swatch: "#FF3B30", vars: { "--bg": "#1F0A0A", "--surface": "#2E1212", "--surface2": "#3F1818", "--amber": "#FF3B30", "--amber2": "#E01A1A", "--cream": "#FFE9E6", "--muted": "#E3A9A3", "--line": "#552222", "--red": "#FF4D3D", "--green": "#3ED598", "--on-accent": "#FFFFFF" } },
  { id: "byn", label: "Blanco y negro", swatch: "#000000", vars: { "--bg": "#F2F2F0", "--surface": "#FFFFFF", "--surface2": "#FFFFFF", "--amber": "#000000", "--amber2": "#333333", "--cream": "#0A0A0A", "--muted": "#333333", "--line": "#0A0A0A", "--red": "#0A0A0A", "--green": "#0A0A0A", "--on-accent": "#FFFFFF" } },
  { id: "verde", label: "Verde", swatch: "#34D399", vars: { "--bg": "#0A1F14", "--surface": "#122E1E", "--surface2": "#1A3E2A", "--amber": "#34D399", "--amber2": "#10B981", "--cream": "#E9FFF2", "--muted": "#A8CDB5", "--line": "#244E34", "--red": "#FF4D3D", "--green": "#3ED598", "--on-accent": "#04120A" } },
];

const TRAINER_LINES = [
  "¿Cómo vas hoy? ¿Te sientes concentrado o distraído?",
  "¿Cuándo fue la última vez que tomaste agua? Ve por un sorbo.",
  "¿Cómo te sientes en esta ronda, con confianza o con duda?",
  "¿Qué letra crees que sigue? Yo apostaría por una vocal.",
  "Si te atascas, prueba con la E o la A, suelen aparecer mucho.",
  "Vas bien, no te rindas aunque falles una letra.",
  "¿Te gusta esta palabra? A mí me parece tramposa.",
  "¿Cuántas palabras llevas? Yo llevo la cuenta contigo.",
  "Respira hondo, estira los hombros y sigue.",
  "Estás jugando mejor que hace un rato, se nota.",
  "Te reto a adivinar la siguiente sin usar pista.",
  "¿Cómo va tu día? ¿Bien, regular o cansado?",
  "Si estás cansado, toma un descanso de 30 segundos.",
  "¿Te acuerdas de tomar agua? En serio, ve por agua.",
  "¿Qué palabra te ha costado más hasta ahora?",
  "Si fueras una letra, ¿cuál serías?",
  "Te doy un tip: las palabras cortas a veces son las más difíciles.",
  "Ojo, te queda poco tiempo, concéntrate en las vocales.",
  "Buena racha, no la cortes.",
  "Ya casi la tienes, una letra más.",
  "Esa letra estuvo cerca, la próxima sí sale.",
  "No pasa nada por fallar, así se aprende.",
  "Me gusta cómo piensas, sigue así.",
  "¿Qué tal si intentas adivinar la palabra completa?",
  "Tienes buena intuición, confía en ella.",
  "¿Cómo te sientes del 1 al 10 ahora mismo?",
  "Estás a una letra de lograrlo, no te distraigas.",
  "Si ganas esta ronda te mereces un descanso.",
  "Te hago una pregunta: ¿prefieres palabras de comida o de animales?",
  "¿Has probado el modo duelo con un amigo? Es más divertido.",
  "Recuerda parpadear, llevas rato mirando la pantalla.",
  "Toma agua, tu cerebro la necesita para adivinar.",
  "¿Qué música escuchas mientras juegas?",
  "Si te duele la vista, mira a lo lejos 20 segundos.",
  "Eres bueno en esto, de verdad.",
  "No te apures, pensar bien vale más que pensar rápido.",
  "¿Qué letra nunca falla? La A casi siempre ayuda.",
  "Te cuento un secreto: yo también me equivoco a veces.",
  "¿Cómo va tu energía? ¿Alta, media o baja?",
  "Si estás con sueño, una pausa corta ayuda mucho.",
  "Intenta decir la palabra en voz alta, a veces ayuda.",
  "Mira las letras que ya usaste, ahí está la pista.",
  "Te falta poco, tú puedes.",
  "¿Qué palabra te gustaría que saliera?",
  "Si adivinas esta, te doy un punto extra de orgullo.",
  "¿Estás concentrado o estás pensando en otra cosa?",
  "Toma un sorbo de agua y vuelve con todo.",
  "¿Qué tal tu día? ¿Hace calor o está fresco?",
  "Te apuesto a que la siguiente letra es una consonante.",
  "Vamos, tú puedes con esta, no es tan difícil como parece.",
  "Si fallas, no importa, yo sigo aquí apoyándote.",
  "¿Cómo te sientes? Cuéntame en tu mente, yo te escucho.",
  "¿Has comido algo hoy? No juegues con el estómago vacío.",
  "Estira las manos, que el teclado no te canse.",
  "¿Qué categoría te gusta más? La mía es comida.",
  "¿Te gusta jugar de noche o de día?",
  "Si te aburres, cambia de tema abajo a la izquierda.",
  "Yo siempre soy azul, tú puedes cambiar todo lo demás.",
  "Te reto a llegar a 5 palabras seguidas.",
  "¿Crees que esta palabra es de Perú o de otro lugar?",
  "Piensa en la pista, ahí está casi toda la respuesta.",
  "Vas a lograrlo, te lo aseguro.",
  "Toma agua otra vez, sí, otra vez.",
  "¿Cómo va tu racha? La mía va por ti.",
  "Si necesitas ayuda, pide la pista sin pena.",
  "Eres rápido con las vocales, me gusta.",
  "¿Qué haces después de jugar? ¿Descansas o sigues?",
  "No mires solo la palabra, mira el tiempo también.",
  "Una letra más y cantamos victoria.",
  "¿Te sientes feliz hoy?",
  "Si estás estresado, este juego es para despejarte.",
  "Vamos por la siguiente, que esta ya es tuya.",
  "¿Qué letra te da más suerte?",
  "Yo creo en ti, aunque no lo parezca.",
  "Toma un respiro, todo bien.",
  "¿Cómo va tu puntería con las letras?",
  "Si te equivocas, ríe y sigue, que para eso estoy yo.",
  "¿Te gusta más adivinar solo o en duelo?",
  "¿Ya tomaste agua? Te lo pregunto en serio.",
  "¿Qué palabra difícil te gustaría descifrar?",
  "Estás a punto de subir de nivel, se siente.",
  "No te olvides de sonreír, estás jugando bien.",
  "¿Qué tal si la próxima la adivinas sin fallar ninguna?",
  "Te acompaño hasta el final de la partida, lo prometo.",
  "¿Qué letra te falta? Dime una y la pensamos juntos.",
  "¿Estás jugando solo o con alguien al lado?",
  "¿Cuál fue tu mejor palabra de hoy?",
  "¿Prefieres palabras largas o cortas?",
  "Si la palabra fuera un animal, ¿cuál sería?",
  "¿Te animas a adivinar sin mirar el teclado?",
  "¿Qué haces para concentrarte cuando te distraes?",
  "¿Cuánto tiempo llevas jugando? ¿Un ratito o un montón?",
  "Si esta palabra te cuesta, la siguiente será más fácil.",
  "¿Qué pista te ayudaría más: la categoría o una letra?",
  "¿Te gusta más ganar por puntos o por velocidad?",
  "¿Qué palabra te hace reír solo de leerla?",
  "Estira el cuello un poquito, sin dejar de mirar la palabra.",
  "¿Cuál es tu letra favorita para empezar?",
  "¿Has pensado en alguna palabra que aún no salió?",
  "¿Qué harías si esta palabra fuera tu contraseña?",
  "¿Te distrajo algo hace un momento? A mí me pasa.",
  "¿Qué tan seguro estás de tu siguiente letra?",
  "Si tuvieras una pista gratis, ¿la usarías ahora?",
  "¿Qué palabra le pondrías a este juego si fuera tuyo?",
  "¿Te acuerdas de la primera palabra que adivinaste?",
  "¿Qué es más difícil: adivinar o esperar tu turno?",
  "¿Cuál es tu récord de palabras seguidas?",
  "¿Te gusta cuando la palabra es de un lugar que conoces?",
  "¿Qué letra crees que nadie va a elegir hoy?",
  "¿Estás sentado cómodo o ya te duele la espalda?",
  "¿Qué palabra te gustaría inventar si pudieras?",
  "¿Te pones nervioso cuando queda poco tiempo?",
  "¿Qué te ayuda más: respirar o tomar agua?",
  "¿Cuál es tu categoría menos favorita?",
  "¿Si ganas, a quién le cuentas primero?",
  "¿Qué palabra te sorprendió más hasta ahora?",
  "¿Te gusta pensar en voz alta o en silencio?",
  "¿Qué letra suena mejor cuando la dices?",
  "¿Estás listo para la siguiente palabra?",
  "¿Qué tal si esta ronda la juegas más despacio?",
  "¿Qué te parece si hoy rompes tu propio récord?",
  "¿Cuál es la palabra más larga que has adivinado?",
  "¿Te acuerdas de beber agua entre rondas?",
  "¿Qué palabra te gustaría que adivinara yo?",
  "¿Estás disfrutando la partida o solo quieres ganar?",
  "¿Qué haces cuando una letra no sale ni a la tercera?",
  "¿Te gusta más el suspenso del tiempo o la calma?",
  "¿Qué palabra te recuerda a tu casa?",
  "¿Si esta palabra fuera un color, cuál sería?",
  "¿Qué tan cerca estás de adivinarla, del 1 al 10?",
];
const SOLO_GOALS = [
  { count: 3, label: "Meta Bronce" },
  { count: 5, label: "Meta Plata" },
  { count: 8, label: "Meta Oro" },
  { count: 12, label: "Meta Leyenda" },
];
const DUDALAB_MESSAGE = "No olvides de ver nuestros videos, DudaLab en YouTube :)";
const HOME_TIPS = [
  "Acertar letras seguidas da bonus: +5 desde el segundo acierto.",
  "Completa la palabra para sumar +50 más el tiempo que te sobre.",
  "Si fallas la palabra completa, pierdes 1 vida.",
];
const REWARD_LABELS: Record<RewardKind, string> = {
  points: "+50 puntos",
  life: "+1 vida extra",
  time: "+15 segundos",
  hint: "Pista gratis",
};

function VsIcon() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="w-[56px] h-[56px] shrink-0">
      <defs>
        <linearGradient id="vs-blue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A8CFF" />
          <stop offset="100%" stopColor="#1666D8" />
        </linearGradient>
      </defs>
      <path d="M82 4 L48 62 L66 62 L40 116 L96 46 L74 46 Z" fill="#2A8CFF" stroke="#0A1E3A" strokeWidth="4" strokeLinejoin="round" />
      <text x="8" y="84" fontFamily="'Archivo Black', sans-serif" fontSize="62" fontWeight="900" fill="url(#vs-blue)" stroke="#0A1E3A" strokeWidth="6" style={{ paintOrder: "stroke" }} strokeLinejoin="round">V</text>
      <text x="54" y="90" fontFamily="'Archivo Black', sans-serif" fontSize="62" fontWeight="900" fill="url(#vs-blue)" stroke="#0A1E3A" strokeWidth="6" style={{ paintOrder: "stroke" }} strokeLinejoin="round">S</text>
    </svg>
  );
}

function MountainIcon() {
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true" className="w-[56px] h-[56px] shrink-0">
      <polygon points="4,90 34,38 64,90" fill="var(--bg)" />
      <polygon points="68,90 94,42 118,90" fill="var(--bg)" />
      <polygon points="30,90 62,12 94,90" fill="var(--bg)" />
      <polyline points="28,50 34,42 40,50" fill="none" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="88,54 94,46 100,54" fill="none" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="52,32 57,22 62,28 67,22 72,32" fill="none" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="62" y="2" width="3" height="14" fill="var(--bg)" />
      <polygon points="65,2 84,7 65,13" fill="var(--bg)" />
    </svg>
  );
}

function GlobeControllerIcon() {
  return (
    <svg viewBox="0 0 120 122" aria-hidden="true" className="w-[56px] h-[56px] shrink-0">
      <circle cx="60" cy="34" r="28" fill="var(--bg)" />
      <ellipse cx="60" cy="34" rx="13" ry="28" fill="none" stroke="var(--green)" strokeWidth="2.5" />
      <path d="M35 22 Q60 28 85 22" fill="none" stroke="var(--green)" strokeWidth="2.5" />
      <line x1="32" y1="34" x2="88" y2="34" stroke="var(--green)" strokeWidth="2.5" />
      <path d="M35 46 Q60 40 85 46" fill="none" stroke="var(--green)" strokeWidth="2.5" />
      <g fill="var(--bg)">
        <ellipse cx="38" cy="78" rx="22" ry="12" />
        <ellipse cx="68" cy="72" rx="24" ry="14" />
        <ellipse cx="90" cy="80" rx="16" ry="10" />
        <rect x="16" y="78" width="90" height="10" rx="5" />
      </g>
      <rect x="20" y="90" width="80" height="28" rx="13" fill="var(--bg)" />
      <path d="M33 92 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 Z" fill="var(--green)" />
      <circle cx="76" cy="96" r="3" fill="var(--green)" />
      <circle cx="85" cy="101" r="3" fill="var(--green)" />
      <circle cx="85" cy="91" r="3" fill="var(--green)" />
      <circle cx="94" cy="96" r="3" fill="var(--green)" />
    </svg>
  );
}

function RandomRivalIcon() {
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true" className="w-[56px] h-[56px] shrink-0">
      <circle cx="28" cy="26" r="12" fill="var(--bg)" />
      <path d="M6 84 C6 62 15 52 28 52 C41 52 50 62 50 84 L6 84 Z" fill="var(--bg)" />
      <circle cx="92" cy="26" r="12" fill="var(--bg)" />
      <path d="M70 84 C70 62 79 52 92 52 C105 52 114 62 114 84 L114 84 L70 84 Z" fill="var(--bg)" />
      <path d="M48 44 L72 44 M72 44 L64 38 M72 44 L64 50" fill="none" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M72 62 L48 62 M48 62 L56 56 M48 62 L56 68" fill="none" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <text x="52" y="82" fontFamily="'Archivo Black', sans-serif" fontSize="30" fontWeight="900" fill="var(--bg)" stroke="var(--cream)" strokeWidth="2" style={{ paintOrder: "stroke" }} strokeLinejoin="round">?</text>
    </svg>
  );
}

function Trainer({ message, tickling, rewardReady, onPress }: { message: string | null; tickling: boolean; rewardReady: boolean; onPress: () => void }) {
  const blobRef = useRef<HTMLButtonElement>(null);
  const eyeGroupRef = useRef<HTMLDivElement>(null);
  const leftEyeRef = useRef<HTMLSpanElement>(null);
  const rightEyeRef = useRef<HTMLSpanElement>(null);
  const ticklingRef = useRef(tickling);
  ticklingRef.current = tickling;
  const mouseRef = useRef({ x: 0, y: 0, inside: false });
  const gazeRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => { mouseRef.current = { x: e.clientX, y: e.clientY, inside: true }; };
    const onTouch = (e: TouchEvent) => { const touch = e.touches[0]; if (touch) mouseRef.current = { x: touch.clientX, y: touch.clientY, inside: true }; };
    const onLeave = () => { mouseRef.current.inside = false; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);
    let raf = 0;
    let nextBlink = performance.now() + 2800 + Math.random() * 1800;
    let blinkStart = -1;
    const loop = (now: number) => {
      const t = now / 1000;
      const blob = blobRef.current;
      let overTrainer = false;
      if (blob) {
        const r = blob.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        let tx = 0;
        let ty = 0;
        if (mouseRef.current.inside) {
          const dx = mouseRef.current.x - cx;
          const dy = mouseRef.current.y - cy;
          overTrainer = Math.abs(dx) <= r.width / 2 + 4 && Math.abs(dy) <= r.height / 2 + 4;
          if (overTrainer) {
            tx = Math.max(-1, Math.min(1, dx / Math.max(1, r.width / 2))) * 9;
            ty = Math.max(-1, Math.min(1, dy / Math.max(1, r.height / 2))) * 7;
          } else {
            tx = Math.max(-1, Math.min(1, dx / 70)) * 9;
            ty = Math.max(-1, Math.min(1, dy / 70)) * 7;
          }
        }
        gazeRef.current.x += (tx - gazeRef.current.x) * 0.18;
        gazeRef.current.y += (ty - gazeRef.current.y) * 0.18;
        const leanX = (gazeRef.current.x / 9) * 3;
        const leanY = (gazeRef.current.y / 7) * 3;
        let transform = "";
        if (ticklingRef.current) {
          const wiggle = Math.sin(t * 26) * 6;
          const squash = Math.sin(t * 32) * 0.18;
          transform = `translate(${leanX + wiggle * 0.4}px, ${leanY + Math.sin(t * 28) * 3}px) rotate(${Math.sin(t * 26) * 7}deg) scale(${1 + Math.abs(squash) * 0.6}, ${1 - Math.abs(squash)})`;
        } else {
          const bob = Math.sin(t * 1.8) * 4;
          const breathe = Math.sin(t * 2.2) * 0.03;
          const squashX = overTrainer ? 1.03 : 1 + breathe;
          const squashY = overTrainer ? 0.96 : 1 - breathe;
          transform = `translate(${leanX}px, ${bob + leanY}px) scale(${squashX}, ${squashY})`;
        }
        blob.style.transform = transform;
        if (eyeGroupRef.current) eyeGroupRef.current.style.transform = `translate(${gazeRef.current.x}px, ${gazeRef.current.y}px)`;
      }
      if (now >= nextBlink && blinkStart < 0) blinkStart = now;
      let eyeScale = 1;
      if (blinkStart >= 0) {
        const el = now - blinkStart;
        if (el >= 160) { blinkStart = -1; nextBlink = now + 3000 + Math.random() * 2200; }
        else eyeScale = 1 - Math.sin((el / 160) * Math.PI) * 0.92;
      }
      if (ticklingRef.current) eyeScale = 1;
      const eyeT = `scaleY(${eyeScale})`;
      if (leftEyeRef.current) leftEyeRef.current.style.transform = eyeT;
      if (rightEyeRef.current) rightEyeRef.current.style.transform = eyeT;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onTouch);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="fixed z-50 right-3 sm:right-4" style={{ top: "calc(var(--safe-area-inset-top) + 10px)" }}>
      <div className="relative flex items-start">
        {message && (
          <div className="trainer-bubble anim-pop absolute right-full top-2 mr-2 w-[176px] sm:w-[210px] bg-white text-[#10243E] rounded-2xl rounded-tr-sm px-3 py-2.5 shadow-xl border border-black/10">
            <p className="text-[13px] leading-snug font-bold [overflow-wrap:anywhere]">{message}</p>
            <span className="absolute -right-1.5 top-4 w-3 h-3 bg-white border-r border-t border-black/10 rotate-45" />
          </div>
        )}
        <button
          ref={blobRef}
          onClick={onPress}
          aria-label="Entrenador azul. Tócalo para una recompensa."
          title="Toca a tu entrenador"
          className="trainer-blob relative w-[64px] h-[64px] sm:w-[84px] sm:h-[84px] rounded-full cursor-pointer p-0"
          style={{ borderRadius: "50%", border: "2px solid #0E4A9E", background: "radial-gradient(circle at 30% 28%, #3AA8FF 0%, #2A8CFF 48%, #1666D8 100%)" }}
        >
          <span className="absolute left-[18%] top-[13%] w-[30%] h-[17%] bg-white rounded-full rotate-[-18deg] pointer-events-none" style={{ opacity: 0.35 }} />
          <div ref={eyeGroupRef} className="absolute inset-0 pointer-events-none" style={{ willChange: "transform" }}>
            {tickling ? (
              <>
                <span className="absolute left-[26%] top-[34%] w-[14px] h-[26px] grid place-items-center text-white font-black text-[26px] leading-none select-none" aria-hidden="true">&gt;</span>
                <span className="absolute right-[26%] top-[34%] w-[14px] h-[26px] grid place-items-center text-white font-black text-[26px] leading-none select-none" aria-hidden="true">&lt;</span>
              </>
            ) : (
              <>
                <span ref={leftEyeRef} className="trainer-eye absolute left-[28%] top-[34%] w-[12px] h-[26px] sm:w-[14px] sm:h-[30px] bg-white rounded-full block" />
                <span ref={rightEyeRef} className="trainer-eye absolute right-[28%] top-[34%] w-[12px] h-[26px] sm:w-[14px] sm:h-[30px] bg-white rounded-full block" />
              </>
            )}
          </div>
          {rewardReady && <span className="absolute -right-1 -top-1 w-5 h-5 rounded-full bg-[#FFC400] border-2 border-white grid place-items-center text-[11px] font-black text-black">!</span>}
        </button>
      </div>
    </div>
  );
}

function ThemeSwitcher({ themeId, onChange }: { themeId: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const current = THEMES.find(t => t.id === themeId) || THEMES[0];
  return (
    <div className="fixed z-50 left-3 bottom-3 sm:left-4 sm:bottom-4">
      {open && (
        <div className="anim-pop mb-2 w-[248px] bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-3 shadow-2xl">
          <p className="text-xs font-black tracking-widest text-[var(--muted)] px-1 pb-2">TEMA DE TODO EL JUEGO</p>
          <div className="grid grid-cols-2 gap-2">
            {THEMES.map(t => (
              <button key={t.id} onClick={() => { onChange(t.id); setOpen(false); }} className={`flex items-center gap-2 rounded-xl px-2 py-2 text-left border-2 ${t.id === themeId ? "border-[var(--amber)]" : "border-[var(--line)]"}`} style={{ background: "var(--surface2)" }}>
                <span className="w-6 h-6 rounded-full shrink-0 border border-black/20" style={{ background: t.swatch }} />
                <span className="text-[13px] font-bold leading-tight [overflow-wrap:anywhere]">{t.label}</span>
                {t.id === themeId && <Check size={15} className="ml-auto shrink-0 text-[var(--amber)]" />}
              </button>
            ))}
          </div>
        </div>
      )}
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="flex items-center gap-2 bg-[var(--surface)] border-2 border-[var(--line)] text-[var(--cream)] rounded-full pl-3 pr-4 py-2.5 shadow-lg font-black text-sm">
        <span className="w-6 h-6 rounded-full border border-black/20 shrink-0" style={{ background: current.swatch }} />
        <Palette size={17} />
        TEMA · {current.label.toUpperCase()}
      </button>
    </div>
  );
}

function Shell({ children, themeVars, themeId }: { children: React.ReactNode; themeVars: Record<string, string>; themeId: string }) {
  return <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100vh", background: "var(--bg)", ...(themeVars as React.CSSProperties) }} className={`overflow-x-clip ${themeId === "byn" ? "theme-byn" : ""}`}>{children}</div>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<Mode>("duelo");
  const [name1, setName1] = useState("Jugador 1");
  const [name2, setName2] = useState("Jugador 2");
  const [soloName, setSoloName] = useState("Tú");
  const [roomCode, setRoomCode] = useState("");
  const [roomInput, setRoomInput] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [words, setWords] = useState<WordItem[]>([]);
  const [round, setRound] = useState(0);
  const [activePlayer, setActivePlayer] = useState(0);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [lives, setLives] = useState(6);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [soloTime, setSoloTime] = useState(180);
  const [roundScore, setRoundScore] = useState(0);
  const [phase, setPhase] = useState<"playing" | "roundEnd" | "gameEnd">("playing");
  const [roundResult, setRoundResult] = useState<{ ok: boolean; reason: string } | null>(null);
  const [lastGuess, setLastGuess] = useState<{ letter: string; ok: boolean } | null>(null);
  const [showGuessWord, setShowGuessWord] = useState(false);
  const [guessWord, setGuessWord] = useState("");
  const [message, setMessage] = useState("");
  const [rivalName, setRivalName] = useState("");
  const [rivalScore, setRivalScore] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchElapsed, setSearchElapsed] = useState(0);
  const [searchError, setSearchError] = useState("");
  const [isGhostRival, setIsGhostRival] = useState(false);
  const [ghostScore, setGhostScore] = useState(0);
  const [roomOpponent, setRoomOpponent] = useState<RoomPlayerState | null>(null);
  const [roomError, setRoomError] = useState("");
  const [roomBusy, setRoomBusy] = useState(false);
  const searchStartRef = useRef(0);
  const [history, setHistory] = useState<{ word: string; player: string; ok: boolean; points: number }[]>([]);
  const [themeId, setThemeId] = useState("noche");
  const [trainerMsg, setTrainerMsg] = useState<string | null>(null);
  const [tickling, setTickling] = useState(false);
  const [rewardStatus, setRewardStatus] = useState<{ available: boolean; nextAvailableAt: string | null } | null>(null);
  const [sessionNext, setSessionNext] = useState<string | null>(null);
  const [rewardCard, setRewardCard] = useState<RewardKind | null>(null);
  const [pendingReward, setPendingReward] = useState<RewardKind | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [soloHearts, setSoloHearts] = useState(3);
  const [soloLetters, setSoloLetters] = useState(0);
  const [soloWordsSolved, setSoloWordsSolved] = useState(0);
  const [soloExp, setSoloExp] = useState(0);
  const [soloAttempts, setSoloAttempts] = useState(0);
  const [soloHits, setSoloHits] = useState(0);
  const [nowTick, setNowTick] = useState(Date.now());
  const timerRef = useRef<number | null>(null);
  const trainerTimeoutRef = useRef<number | null>(null);
  const trainerQueueRef = useRef<string[]>([]);
  const lastTrainerMsgRef = useRef<string | null>(null);
  const trainerMessageCountRef = useRef(0);
  const screenRef = useRef<Screen>("home");
  screenRef.current = screen;
  const [bannerStep, setBannerStep] = useState(0);

  const current = words[round];
  const solved = current ? current.word.split("").every(c => guessed.has(c)) : false;
  const theme = THEMES.find(t => t.id === themeId) || THEMES[0];
  const effectiveNext = rewardStatus?.nextAvailableAt || sessionNext;
  const rewardAvailable = effectiveNext ? Date.now() >= new Date(effectiveNext).getTime() : (rewardStatus?.available ?? true);
  const minutesLeft = effectiveNext ? Math.max(1, Math.ceil((new Date(effectiveNext).getTime() - nowTick) / 60000)) : 0;

  const showTrainerMessage = useCallback((text?: string) => {
    let next = text;
    if (!next) {
      trainerMessageCountRef.current += 1;
      if (screenRef.current === "home" && trainerMessageCountRef.current % 3 === 0) {
        next = DUDALAB_MESSAGE;
      }
    }
    if (!next) {
      if (trainerQueueRef.current.length === 0) {
        const shuffled = [...TRAINER_LINES];
        for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
        trainerQueueRef.current = shuffled;
      }
      next = trainerQueueRef.current.shift() || TRAINER_LINES[0];
      if (next === lastTrainerMsgRef.current && trainerQueueRef.current.length > 0) next = trainerQueueRef.current.shift() || next;
    }
    lastTrainerMsgRef.current = next;
    setTrainerMsg(next);
    if (trainerTimeoutRef.current) window.clearTimeout(trainerTimeoutRef.current);
    trainerTimeoutRef.current = window.setTimeout(() => setTrainerMsg(null), 5000);
  }, []);

  useEffect(() => {
    let alive = true;
    let t = 0;
    const schedule = () => {
      t = window.setTimeout(() => {
        if (!alive) return;
        showTrainerMessage();
        schedule();
      }, 20000 + Math.random() * 15000);
    };
    schedule();
    return () => { alive = false; window.clearTimeout(t); };
  }, [showTrainerMessage]);

  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 10000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (screen !== "home") return;
    const id = window.setInterval(() => setBannerStep(s => s + 1), 8000);
    return () => window.clearInterval(id);
  }, [screen]);

  useEffect(() => {
    client.getRewardStatus().then(s => setRewardStatus({ available: s.available, nextAvailableAt: s.nextAvailableAt })).catch(() => setRewardStatus({ available: true, nextAvailableAt: null }));
  }, []);

  const applyReward = useCallback((kind: RewardKind) => {
    if (screen === "game" && phase === "playing" && current) {
      if (kind === "points") {
        setRoundScore(s => s + 50);
        setPlayers(ps => ps.map((p, i) => i === activePlayer ? { ...p, score: p.score + 50 } : p));
        setMessage("Recompensa del entrenador: +50 puntos.");
      } else if (kind === "life") {
        setLives(l => Math.min(9, l + 1));
        setMessage("Recompensa del entrenador: +1 vida.");
      } else if (kind === "time") {
        setTimeLeft(t => t + 15);
        setSoloTime(t => t + 15);
        setMessage("Recompensa del entrenador: +15 segundos.");
      } else {
        const hidden = current.word.split("").find(c => !guessed.has(c));
        if (hidden) {
          setGuessed(prev => new Set([...prev, hidden]));
          setMessage(`Pista gratis del entrenador: la letra ${hidden}.`);
        } else setMessage("Pista gratis: ya tienes todas las letras.");
      }
    } else {
      setPendingReward(kind);
    }
  }, [screen, phase, current, activePlayer, guessed]);

  const onTrainerPress = async () => {
    setTickling(true);
    window.setTimeout(() => setTickling(false), 900);
    if (claiming) return;
    if (!rewardAvailable) {
      showTrainerMessage(`Cosquillas. Tu recompensa estará lista en ${minutesLeft} min.`);
      return;
    }
    setClaiming(true);
    try {
      const res = await client.claimReward({});
      setRewardStatus({ available: false, nextAvailableAt: res.nextAvailableAt });
      setSessionNext(null);
      setRewardCard(res.reward);
      applyReward(res.reward);
      showTrainerMessage("¡Cosquillas! Mira tu recompensa.");
    } catch (e: unknown) {
      const code = (e as { code?: string }).code;
      if (code === "conflict") {
        try { const s = await client.getRewardStatus(); setRewardStatus({ available: s.available, nextAvailableAt: s.nextAvailableAt }); } catch { /* keep current */ }
        showTrainerMessage("Cosquillas. Aún no toca la recompensa.");
      } else {
        const kinds: RewardKind[] = ["points", "life", "time", "hint"];
        const kind = kinds[Math.floor(Math.random() * kinds.length)];
        setSessionNext(new Date(Date.now() + 3600 * 1000).toISOString());
        setRewardCard(kind);
        applyReward(kind);
        showTrainerMessage("¡Cosquillas! Mira tu recompensa.");
      }
    } finally { setClaiming(false); }
  };

  const startGame = (m: Mode, code?: string) => {
    const seed = code ? hashCode(code.toUpperCase()) : undefined;
    const selected = m === "solo" ? pickWords(30) : pickWords(5, seed);
    const pending = pendingReward;
    const initialScore = pending === "points" ? 50 : 0;
    const pls: Player[] = m === "duelo"
      ? [{ name: name1.trim() || "Jugador 1", score: initialScore, solved: 0 }, { name: name2.trim() || "Jugador 2", score: 0, solved: 0 }]
      : [{ name: (soloName.trim() || "Tú"), score: initialScore, solved: 0 }];
    const initialGuessed = pending === "hint" && selected[0] ? new Set([selected[0].word[0]]) : new Set<string>();
    setPlayers(pls); setWords(selected); setRound(0); setActivePlayer(0);
    setSoloHearts(3); setSoloLetters(0); setSoloWordsSolved(0); setSoloExp(0); setSoloAttempts(0); setSoloHits(0);
    setGuessed(initialGuessed); setLives(pending === "life" ? 7 : 6); setStreak(0); setBestStreak(0); setTimeLeft(pending === "time" ? 75 : 60); setSoloTime(pending === "time" ? 195 : 180);
    setRoundScore(initialScore); setPhase("playing"); setRoundResult(null); setShowGuessWord(false); setGuessWord(""); setMessage(pending ? `Recompensa aplicada: ${REWARD_LABELS[pending]}.` : ""); setHistory([]); setScreen("game");
    if (pending) setPendingReward(null);
  };

  const startGameRef = useRef(startGame);
  startGameRef.current = startGame;
  const startGhostMatch = useCallback(async () => {
    const names = ["Alex", "Mia", "Leo", "Sofi", "Max", "Luna", "Nico", "Vale"];
    const ghost = names[Math.floor(Math.random() * names.length)];
    setIsGhostRival(true);
    setRoomCode("");
    setRoomOpponent(null);
    setGhostScore(220 + Math.floor(Math.random() * 480));
    setRivalName(ghost);
    setRivalScore("");
    setSearching(false);
    try { await client.leaveRandomQueue({}); } catch { /* ya salimos de la cola */ }
    startGameRef.current("azar", genCode());
  }, []);

  const searchRandomRival = async () => {
    setSearchError("");
    setIsGhostRival(false);
    setGhostScore(0);
    setRivalName("");
    setRivalScore("");
    setSearching(true);
    setSearchElapsed(0);
    searchStartRef.current = Date.now();
    try {
      const res = await client.joinRandomQueue({ name: soloName.trim() || "Tú" });
      if (res.status === "matched" && res.code) {
        setSearching(false);
        setRivalName(res.rivalName || "Rival");
        setRoomCode(res.code);
        setRoomOpponent(null);
        startGame("azar", res.code);
      }
    } catch {
      setSearching(false);
      setSearchError("No pudimos buscar un rival ahora. Juega con un rival fantasma o inténtalo de nuevo.");
    }
  };

  const cancelSearch = async () => {
    setSearching(false);
    try { await client.leaveRandomQueue({}); } catch { /* sin cola que dejar */ }
  };

  const roomErrorText = (e: unknown) => {
    const msg = (e as { message?: string }).message;
    return msg && msg.length > 3 ? msg : "No pudimos conectar con la sala. Inténtalo de nuevo.";
  };

  const createOnlineRoom = async () => {
    setRoomError("");
    setRoomBusy(true);
    setRoomOpponent(null);
    try {
      const res = await client.createRoom({ name: soloName.trim() || "Tú" });
      setRoomCode(res.code);
      setRoomOpponent(res.opponent);
    } catch (e) {
      setRoomCode("");
      setRoomError(roomErrorText(e));
    } finally { setRoomBusy(false); }
  };

  const joinOnlineRoom = async () => {
    if (roomInput.length !== 4) return;
    setRoomError("");
    setRoomBusy(true);
    try {
      const res = await client.joinRoom({ code: roomInput, name: soloName.trim() || "Tú" });
      setRoomCode(res.code);
      setRoomOpponent(res.opponent);
      if (res.opponent) setRivalName(res.opponent.name);
      setIsGhostRival(false);
      startGame("sala", res.code);
    } catch (e) {
      setRoomError(roomErrorText(e));
    } finally { setRoomBusy(false); }
  };

  const isOnlineRoom = (mode === "sala" || mode === "azar") && !isGhostRival && roomCode.length === 4;

  // Sala online y rival al azar usan el mismo sistema: cada jugador guarda su
  // avance en el servidor y el otro lo consulta cada 2 segundos.
  useEffect(() => {
    if (!isOnlineRoom) return;
    if (screen !== "sala" && screen !== "game") return;
    let alive = true;
    const poll = async () => {
      try {
        const res = await client.pollRoom({ code: roomCode });
        if (!alive) return;
        setRoomOpponent(res.opponent);
        if (res.opponent) setRivalName(res.opponent.name);
      } catch { /* seguimos intentando en el siguiente ciclo */ }
    };
    poll();
    const id = window.setInterval(poll, 2000);
    return () => { alive = false; window.clearInterval(id); };
  }, [isOnlineRoom, roomCode, screen]);

  useEffect(() => {
    if (!isOnlineRoom || screen !== "game" || players.length === 0) return;
    const me = players[0];
    const revealed = current ? current.word.split("").filter(c => guessed.has(c)).length : 0;
    client.updateRoomProgress({
      code: roomCode,
      score: me.score,
      solved: Math.min(5, me.solved),
      round: phase === "gameEnd" ? 5 : Math.min(4, round),
      lives: Math.max(0, Math.min(9, lives)),
      revealed,
      finished: phase === "gameEnd",
    }).then(res => { setRoomOpponent(res.opponent); if (res.opponent) setRivalName(res.opponent.name); }).catch(() => { /* el poll de 2 s reintenta la lectura */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnlineRoom, roomCode, screen, players, round, lives, guessed, phase]);

  useEffect(() => {
    if (!searching) return;
    const id = window.setInterval(async () => {
      const elapsed = Math.floor((Date.now() - searchStartRef.current) / 1000);
      setSearchElapsed(elapsed);
      if (elapsed >= 30) {
        window.clearInterval(id);
        await startGhostMatch();
        return;
      }
      try {
        const res = await client.pollRandomMatch({});
        if (res.status === "matched" && res.code) {
          window.clearInterval(id);
          setSearching(false);
          setRivalName(res.rivalName || "Rival");
          setRoomCode(res.code);
          setRoomOpponent(null);
          startGame("azar", res.code);
        }
      } catch { /* seguimos buscando hasta los 30 segundos */ }
    }, 2000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching, startGhostMatch]);

  const endRound = useCallback((ok: boolean, reason: string, finalScore: number, finalPlayers?: Player[]) => {
    setRoundResult({ ok, reason });
    setPhase("roundEnd");
    if (current) setHistory(h => [...h, { word: current.word, player: (finalPlayers || players)[activePlayer]?.name || "", ok, points: finalScore }]);
  }, [current, players, activePlayer]);

  const loseSoloHeart = (reason: string) => {
    const remaining = soloHearts - 1;
    setSoloHearts(remaining);
    if (current) setHistory(h => [...h, { word: current.word, player: players[activePlayer]?.name || "", ok: false, points: 0 }]);
    if (remaining <= 0) {
      setRoundResult({ ok: false, reason: `${reason} · Sin corazones` });
      setPhase("gameEnd");
    } else {
      setRoundResult({ ok: false, reason: `${reason} · Pierdes 1 corazón. Te quedan ${remaining}.` });
      setPhase("roundEnd");
    }
  };

  useEffect(() => {
    if (screen !== "game" || phase !== "playing" || !current) return;
    timerRef.current = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { window.clearInterval(timerRef.current!); return 0; }
        return t - 1;
      });
      if (mode === "solo") setSoloTime(t => Math.max(0, t - 1));
    }, 1000);
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [screen, phase, round, mode, current]);

  useEffect(() => {
    if (screen === "game" && phase === "playing" && timeLeft === 0 && current) {
      if (mode === "solo") loseSoloHeart("Se acabó el tiempo de la palabra");
      else endRound(false, "Se acabó el tiempo", roundScore, players);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, screen, phase, current, endRound, roundScore, players, mode, soloHearts]);

  useEffect(() => {
    if (screen === "game" && mode === "solo" && phase === "playing" && soloTime === 0) setPhase("gameEnd");
  }, [soloTime, screen, mode, phase]);

  useEffect(() => {
    if (screen === "game" && phase === "playing" && solved && current) {
      showTrainerMessage("¡Palabra completa! Buen trabajo.");
      if (mode === "solo") {
        setSoloWordsSolved(w => w + 1);
        setSoloExp(e => e + 100 + lives * 20 + (streak >= 2 ? (streak - 1) * 5 : 0));
      }
      endRound(true, "Palabra completada", roundScore, players);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved, screen, phase, current, endRound, roundScore, players, showTrainerMessage, mode]);

  useEffect(() => {
    if (phase === "roundEnd" && mode === "solo" && soloTime === 0) setPhase("gameEnd");
  }, [phase, mode, soloTime]);

  const addScore = (pts: number) => {
    setRoundScore(s => s + pts);
    setPlayers(ps => ps.map((p, i) => i === activePlayer ? { ...p, score: p.score + pts } : p));
  };

  const guessLetter = (letter: string) => {
    if (phase !== "playing" || !current || guessed.has(letter)) return;
    const next = new Set(guessed); next.add(letter); setGuessed(next);
    const word = current.word;
    if (word.includes(letter)) {
      const occ = word.split("").filter(c => c === letter).length;
      if (mode === "solo") { setSoloAttempts(a => a + 1); setSoloHits(h => h + 1); setSoloLetters(l => l + occ); setSoloExp(e => e + occ * 10); }
      const newStreak = streak + 1;
      setStreak(newStreak); setBestStreak(b => Math.max(b, newStreak));
      const streakBonus = newStreak >= 2 ? (newStreak - 1) * 5 : 0;
      const pts = occ * 10 + streakBonus;
      setLastGuess({ letter, ok: true });
      setMessage(`¡Bien! +${pts} puntos${streakBonus ? ` · racha x${newStreak} (+${streakBonus})` : ""}`);
      if (newStreak >= 3) showTrainerMessage("Buena racha, no la cortes.");
      const willComplete = word.split("").every(c => c === letter || guessed.has(c));
      if (willComplete) {
        const bonus = 50 + timeLeft;
        setRoundScore(s => s + pts + bonus);
        setPlayers(ps => ps.map((p, i) => i === activePlayer ? { ...p, score: p.score + pts + bonus, solved: p.solved + 1 } : p));
        setMessage(`¡Palabra completa! +${pts} + ${bonus} de bonus`);
      } else addScore(pts);
    } else {
      setStreak(0); setLastGuess({ letter, ok: false });
      setMessage(`La ${letter} no está. Pierdes 1 vida.`);
      showTrainerMessage("Esa letra estuvo cerca. Respira y prueba otra.");
      if (mode === "solo") setSoloAttempts(a => a + 1);
      const nl = lives - 1; setLives(nl);
      if (nl <= 0) {
        if (mode === "solo") loseSoloHeart("Te quedaste sin vidas en esta palabra");
        else endRound(false, "Te quedaste sin vidas", roundScore, players);
      }
    }
  };

  const submitWholeWord = () => {
    if (!current) return;
    const g = guessWord.trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const target = current.word.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (!g) return;
    setShowGuessWord(false); setGuessWord("");
    if (g === target) {
      const unrevealed = current.word.split("").filter(c => !guessed.has(c)).length;
      if (mode === "solo") { setSoloAttempts(a => a + 1); setSoloHits(h => h + 1); setSoloLetters(l => l + unrevealed); setSoloWordsSolved(w => w + 1); setSoloExp(e => e + unrevealed * 10 + 100 + lives * 20 + (streak >= 2 ? (streak - 1) * 5 : 0)); }
      const pts = 20 + 50 + timeLeft + unrevealed * 10;
      setGuessed(new Set(current.word.split("")));
      setRoundScore(s => s + pts);
      setPlayers(ps => ps.map((p, i) => i === activePlayer ? { ...p, score: p.score + pts, solved: p.solved + 1 } : p));
      setMessage(`¡Adivinaste la palabra! +${pts} puntos`);
      setRoundResult({ ok: true, reason: "Adivinaste la palabra completa" });
      setPhase("roundEnd");
      setHistory(h => [...h, { word: current.word, player: players[activePlayer]?.name || "", ok: true, points: pts }]);
    } else {
      const nl = lives - 1; setLives(nl); setStreak(0); setMessage("Esa no es la palabra. Pierdes 1 vida.");
      if (mode === "solo") setSoloAttempts(a => a + 1);
      if (nl <= 0) {
        if (mode === "solo") loseSoloHeart("Te quedaste sin vidas en esta palabra");
        else endRound(false, "Te quedaste sin vidas", roundScore, players);
      }
    }
  };

  const nextRound = () => {
    if (mode === "solo") {
      if (soloTime <= 0 || soloHearts <= 0 || round + 1 >= words.length) { setPhase("gameEnd"); return; }
      setRound(r => r + 1); setGuessed(new Set()); setLives(6); setStreak(0); setTimeLeft(60); setRoundScore(0); setPhase("playing"); setRoundResult(null); setLastGuess(null); setMessage("");
      return;
    }
    if (round + 1 >= 5) { setPhase("gameEnd"); return; }
    setRound(r => r + 1);
    setActivePlayer(a => mode === "duelo" ? (a + 1) % 2 : a);
    setGuessed(new Set()); setLives(6); setStreak(0); setTimeLeft(60); setRoundScore(0); setPhase("playing"); setRoundResult(null); setLastGuess(null); setMessage("");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screen !== "game" || phase !== "playing") return;
      if (showGuessWord) return;
      const k = e.key.toUpperCase();
      if (k === "Ñ" || (k >= "A" && k <= "Z" && k.length === 1)) guessLetter(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, phase, showGuessWord, guessed, lives, streak, current, roundScore, players, activePlayer, timeLeft]);

  const ranked = useMemo(() => [...players].map((p, i) => ({ ...p, idx: i })).sort((a, b) => b.score - a.score), [players]);
  const winner = ranked[0];
  const isBW = themeId === "byn";
  const soloNextGoal = SOLO_GOALS.find(g => soloWordsSolved < g.count) || null;
  const soloGoalBase = soloNextGoal ? (SOLO_GOALS[SOLO_GOALS.indexOf(soloNextGoal) - 1]?.count || 0) : 12;
  const soloGoalProgress = soloNextGoal ? Math.min(100, Math.round(((soloWordsSolved - soloGoalBase) / (soloNextGoal.count - soloGoalBase)) * 100)) : 100;
  const soloPrecision = soloAttempts > 0 ? Math.round((soloHits / soloAttempts) * 100) : 0;
  const soloAchieved = SOLO_GOALS.filter(g => soloWordsSolved >= g.count);
  const goHome = () => { setScreen("home"); setPhase("playing"); setRivalScore(""); setRivalName(""); setSearching(false); };
  const bannerIsDuda = bannerStep % 3 !== 1;
  const bannerTip = HOME_TIPS[Math.floor(bannerStep / 3) % HOME_TIPS.length];

  return (
    <Shell themeVars={theme.vars} themeId={themeId}>
      {screen === "home" && (
        <div className="max-w-[1080px] mx-auto px-4 sm:px-6 pb-24">
          <header className="flex items-center justify-between py-5 pr-[72px] sm:pr-[96px]">
            <div className="flex items-center gap-2"><span className="font-display text-[15px] tracking-tight">DUELO <span className="text-[var(--amber)]">DE PALABRAS</span></span></div>

          </header>

          <h1 className="font-display leading-[0.92] text-[clamp(3rem,9vw,6.2rem)] mt-2">ADIVINA<br /><span className="text-[var(--amber)]">LETRA POR</span><br />LETRA. <span className="text-[var(--muted)] text-[clamp(1.4rem,3.5vw,2.4rem)] align-middle">Gana quien piense más rápido.</span></h1>

          <div className="grid md:grid-cols-[1.15fr_.85fr] gap-4 mt-7">
            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-5 sm:p-6">
              <p className="text-sm font-bold text-[var(--amber)] tracking-widest">ELIGE TU DUELO</p>
              <div className="mt-4 grid sm:grid-cols-2 gap-3">
                <button onClick={() => { setMode("duelo"); }} className={`w-full text-left rounded-2xl border p-4 flex gap-3 transition ${mode === "duelo" ? "border-[var(--amber)] bg-[var(--surface2)]" : "border-[var(--line)] bg-[var(--surface2)]"}`}>
                  <span className="w-[72px] h-[72px] shrink-0 rounded-2xl bg-[var(--amber)] grid place-items-center"><VsIcon /></span>
                  <span className="min-w-0"><span className="flex items-center gap-2 font-black text-lg">Duelo 1 vs 1 <span className="text-[11px] bg-black/10 rounded-full px-2 py-0.5">MISMO DISPOSITIVO</span></span><span className="block text-sm text-[var(--muted)] mt-0.5 [overflow-wrap:anywhere]">5 rondas, turnos alternados. Cada letra correcta suma, cada error quita una vida.</span></span>
                  <span className={`ml-auto w-5 h-5 rounded-full border-2 shrink-0 mt-1 ${mode === "duelo" ? "bg-[var(--amber)] border-[var(--amber)]" : "border-[var(--muted)]"}`} />
                </button>
                <button onClick={() => setMode("solo")} className={`w-full text-left rounded-2xl border p-4 flex gap-3 transition ${mode === "solo" ? "border-[var(--amber)] bg-[var(--surface2)]" : "border-[var(--line)] bg-[var(--surface2)]"}`}>
                  <span className="w-[72px] h-[72px] shrink-0 rounded-2xl bg-[var(--cream)] grid place-items-center"><MountainIcon /></span>
                  <span className="min-w-0"><span className="font-black text-lg flex gap-2 items-center">Solo contra reloj <span className="text-[11px] bg-black/10 rounded-full px-2 py-0.5">3 MINUTOS</span></span><span className="block text-sm text-[var(--muted)] mt-0.5 [overflow-wrap:anywhere]">Cuantas palabras puedas en 3 minutos. Cada palabra tiene 60 segundos.</span></span>
                  <span className={`ml-auto w-5 h-5 rounded-full border-2 shrink-0 mt-1 ${mode === "solo" ? "bg-[var(--amber)] border-[var(--amber)]" : "border-[var(--muted)]"}`} />
                </button>
                <button onClick={() => setMode("sala")} className={`w-full text-left rounded-2xl border p-4 flex gap-3 transition ${mode === "sala" ? "border-[var(--amber)] bg-[var(--surface2)]" : "border-[var(--line)] bg-[var(--surface2)]"}`}>
                  <span className="w-[72px] h-[72px] shrink-0 rounded-2xl bg-[var(--green)] grid place-items-center"><GlobeControllerIcon /></span>
                  <span className="min-w-0"><span className="font-black text-lg flex gap-2 items-center">Sala online <span className="text-[11px] bg-black/10 rounded-full px-2 py-0.5">POR CÓDIGO</span></span><span className="block text-sm text-[var(--muted)] mt-0.5 [overflow-wrap:anywhere]">En vivo por código: ves el puntaje, la ronda y las vidas de tu rival. Se actualiza cada 2 segundos.</span></span>
                  <span className={`ml-auto w-5 h-5 rounded-full border-2 shrink-0 mt-1 ${mode === "sala" ? "bg-[var(--amber)] border-[var(--amber)]" : "border-[var(--muted)]"}`} />
                </button>
                <button onClick={() => setMode("azar")} className={`w-full text-left rounded-2xl border p-4 flex gap-3 transition ${mode === "azar" ? "border-[var(--amber)] bg-[var(--surface2)]" : "border-[var(--line)] bg-[var(--surface2)]"}`}>
                  <span className="w-[72px] h-[72px] shrink-0 rounded-2xl bg-[var(--surface)] grid place-items-center border border-[var(--line)]"><RandomRivalIcon /></span>
                  <span className="min-w-0"><span className="font-black text-lg flex gap-2 items-center">Rival al azar <span className="text-[11px] bg-black/10 rounded-full px-2 py-0.5">BUSCA GENTE</span></span><span className="block text-sm text-[var(--muted)] mt-0.5 [overflow-wrap:anywhere]">Busca a alguien que también esté buscando. Si nadie aparece en 30 s, juegas contra un rival fantasma.</span></span>
                  <span className={`ml-auto w-5 h-5 rounded-full border-2 shrink-0 mt-1 ${mode === "azar" ? "bg-[var(--amber)] border-[var(--amber)]" : "border-[var(--muted)]"}`} />
                </button>
              </div>

              {mode === "duelo" && (
                <div className="grid sm:grid-cols-2 gap-3 mt-4 anim-pop">
                  <label className="block"><span className="text-xs font-bold text-[var(--muted)]">JUGADOR 1</span><input value={name1} onChange={e => setName1(e.target.value)} maxLength={20} className="mt-1 w-full bg-black/10 border border-[var(--line)] rounded-xl px-3 py-2.5 font-bold outline-none focus:border-[var(--amber)]" /></label>
                  <label className="block"><span className="text-xs font-bold text-[var(--muted)]">JUGADOR 2</span><input value={name2} onChange={e => setName2(e.target.value)} maxLength={20} className="mt-1 w-full bg-black/10 border border-[var(--line)] rounded-xl px-3 py-2.5 font-bold outline-none focus:border-[var(--amber)]" /></label>
                </div>
              )}
              {mode !== "duelo" && (
                <label className="block mt-4 anim-pop"><span className="text-xs font-bold text-[var(--muted)]">TU NOMBRE</span><input value={soloName} onChange={e => setSoloName(e.target.value)} maxLength={20} className="mt-1 w-full bg-black/10 border border-[var(--line)] rounded-xl px-3 py-2.5 font-bold outline-none focus:border-[var(--amber)]" /></label>
              )}

              <div className="flex flex-col sm:flex-row gap-3 mt-5">
                {mode === "sala" ? (
                  <button onClick={() => setScreen("sala")} className="flex-1 bg-[var(--amber)] text-[var(--on-accent)] font-black text-lg rounded-2xl py-4 flex items-center justify-center gap-2 border-4 border-black/20 shadow-[5px_5px_0_0_rgba(0,0,0,0.25)]">Crear o entrar a una sala <ChevronRight /></button>
                ) : mode === "azar" ? (
                  searching ? (
                    <div className="flex-1 bg-[var(--surface2)] border-2 border-[var(--amber)] rounded-2xl px-4 py-4">
                      <p className="font-black text-center anim-pop">Buscando rival… {searchElapsed}s / 30s</p>
                      <p className="text-sm text-[var(--muted)] text-center mt-1">Si nadie aparece, juegas contra un rival fantasma.</p>
                      <div className="flex gap-2 mt-3">
                        <button onClick={cancelSearch} className="flex-1 border-2 border-[var(--line)] rounded-xl py-2.5 font-black">Cancelar</button>
                        <button onClick={startGhostMatch} className="flex-1 bg-[var(--amber)] text-[var(--on-accent)] rounded-xl py-2.5 font-black">Jugar contra fantasma ya</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={searchRandomRival} className="flex-1 bg-[var(--amber)] text-[var(--on-accent)] font-black text-lg rounded-2xl py-4 flex items-center justify-center gap-2 border-4 border-black/20 shadow-[5px_5px_0_0_rgba(0,0,0,0.25)]">Buscar rival al azar <ChevronRight /></button>
                  )
                ) : (
                  <button onClick={() => startGame(mode)} className="flex-1 bg-[var(--amber)] text-[var(--on-accent)] font-black text-lg rounded-2xl py-4 flex items-center justify-center gap-2 border-4 border-black/20 shadow-[5px_5px_0_0_rgba(0,0,0,0.25)]">¡A JUGAR! <Play fill="currentColor" /></button>
                )}
              </div>
              {mode === "azar" && searchError && <p className="mt-3 text-sm font-bold text-[var(--red)] [overflow-wrap:anywhere]">{searchError}</p>}
              {mode === "azar" && !searching && <button onClick={startGhostMatch} className="mt-3 w-full text-sm font-bold text-[var(--muted)] underline underline-offset-4">O jugar directo contra un rival fantasma</button>}
              <div className="mt-5 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3" style={bannerIsDuda ? { background: "#E62117", color: "#FFFFFF" } : { background: "var(--surface2)", color: "var(--cream)" }} aria-live="polite">
                <p className="flex-1 font-black text-[15px] leading-snug [overflow-wrap:anywhere]">{bannerIsDuda ? DUDALAB_MESSAGE : bannerTip}</p>
                {bannerIsDuda && (
                  <a href="https://www.youtube.com/results?search_query=DudaLab" target="_blank" rel="noopener noreferrer" className="shrink-0 bg-white text-black font-black text-sm rounded-xl px-4 py-2.5 text-center">Ver en YouTube</a>
                )}
              </div>
              <p className="text-xs text-[var(--muted)] mt-3 flex items-center gap-1.5"><Keyboard size={14} /> También puedes usar tu teclado físico para adivinar letras.</p>
            </div>

            <aside className="space-y-4">
              <div className="bg-[var(--amber)] text-[var(--on-accent)] rounded-[24px] p-5">
                <p className="font-display text-xl leading-tight">CÓMO SE JUEGA</p>
                <ul className="mt-3 space-y-2.5 text-sm font-semibold">
                  <li className="flex gap-2"><span className="w-6 h-6 rounded-full bg-black text-white grid place-items-center text-xs shrink-0 font-black">1</span><span className="[overflow-wrap:anywhere]">Lee la pista y adivina letras.</span></li>
                  <li className="flex gap-2"><span className="w-6 h-6 rounded-full bg-black text-white grid place-items-center text-xs shrink-0 font-black">2</span><span className="[overflow-wrap:anywhere]">Acierto: +10 por cada vez que aparece la letra.</span></li>
                  <li className="flex gap-2"><span className="w-6 h-6 rounded-full bg-black text-white grid place-items-center text-xs shrink-0 font-black">3</span><span className="[overflow-wrap:anywhere]">Completa la palabra: +50 + tiempo que sobre.</span></li>
                  <li className="flex gap-2"><span className="w-6 h-6 rounded-full bg-black text-white grid place-items-center text-xs shrink-0 font-black">4</span><span className="[overflow-wrap:anywhere]">Error: pierdes 1 de 6 vidas. Adivina la palabra entera y suma +20.</span></li>
                </ul>
              </div>
              <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-5">
                <p className="flex items-center gap-2 font-black"><Sparkles size={18} className="text-[var(--amber)]" /> Categorías</p>
                <div className="flex flex-wrap gap-2 mt-3">{["Animales", "Comida", "Lugares", "Objetos", "Deportes", "Películas"].map(c => <span key={c} className="text-xs font-bold border border-[var(--line)] rounded-full px-3 py-1.5 bg-[var(--surface2)]">{c}</span>)}</div>
                <p className="text-sm text-[var(--muted)] mt-4 [overflow-wrap:anywhere]">Dificultad por largo: <b className="text-[var(--cream)]">Fácil 4–5</b> · <b className="text-[var(--cream)]">Medio 6–7</b> · <b className="text-[var(--cream)]">Difícil 8+</b> letras.</p>
                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="bg-black/10 rounded-xl py-3"><p className="font-display text-2xl">6</p><p className="text-[11px] text-[var(--muted)] font-bold">VIDAS</p></div>
                  <div className="bg-black/10 rounded-xl py-3"><p className="font-display text-2xl">60s</p><p className="text-[11px] text-[var(--muted)] font-bold">POR PALABRA</p></div>
                  <div className="bg-black/10 rounded-xl py-3"><p className="font-display text-2xl">5</p><p className="text-[11px] text-[var(--muted)] font-bold">RONDAS DUELO</p></div>
                </div>
              </div>
            </aside>
          </div>
          {pendingReward && <p className="mt-4 text-sm font-bold text-[var(--amber)]">Recompensa guardada: {REWARD_LABELS[pendingReward]}. Se aplicará al empezar la próxima partida.</p>}
        </div>
      )}

      {screen === "sala" && (
        <div className="max-w-[720px] mx-auto px-4 py-5 pb-28 pr-[76px] sm:pr-4">
          <button onClick={() => setScreen("home")} className="flex items-center gap-1 text-sm font-bold text-[var(--muted)]"><ArrowLeft size={16} /> Volver</button>
          <h1 className="font-display text-[clamp(2.2rem,7vw,3.5rem)] leading-none mt-4">SALA <span className="text-[var(--amber)]">ONLINE</span></h1>
          <p className="text-[var(--muted)] mt-2 [overflow-wrap:anywhere]">Ahora sí es online, con el mismo sistema del rival al azar: tu avance se guarda en el servidor y tu rival lo ve actualizado cada 2 segundos. No es instantáneo como un socket, pero ves su puntaje, ronda, vidas y letras reveladas casi en vivo. El mismo código da las mismas 5 palabras a los dos.</p>
          {roomError && <p className="mt-3 text-sm font-bold text-[var(--red)] [overflow-wrap:anywhere]">{roomError}</p>}
          <div className="grid sm:grid-cols-2 gap-4 mt-6">
            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-5">
              <p className="font-black text-lg">Crear sala</p>
              <p className="text-sm text-[var(--muted)] mt-1">Crea la sala en el servidor y comparte el código con tu rival.</p>
              {roomCode ? (
                <div className="mt-4 text-center bg-black/10 rounded-2xl py-4"><p className="text-xs tracking-widest text-[var(--muted)] font-bold">TU CÓDIGO</p><p className="font-display text-5xl tracking-[0.25em] text-[var(--amber)] mt-1">{roomCode}</p>
                <p className="text-sm font-bold mt-2 px-3 [overflow-wrap:anywhere]">{roomOpponent ? `¡Rival conectado: ${roomOpponent.name}!` : "Esperando rival… comparte el código. Actualiza cada 2 segundos."}</p></div>
              ) : (
                <button disabled={roomBusy} onClick={createOnlineRoom} className="mt-4 w-full border-2 border-dashed border-[var(--line)] rounded-2xl py-4 font-bold hover:border-[var(--amber)] disabled:opacity-40">{roomBusy ? "Creando sala…" : "Crear sala online"}</button>
              )}
              <button disabled={!roomCode} onClick={() => { setIsGhostRival(false); startGame("sala", roomCode); }} className="mt-3 w-full bg-[var(--amber)] text-[var(--on-accent)] font-black rounded-xl py-3 disabled:opacity-40 flex items-center justify-center gap-2"><Play size={18} /> {roomOpponent ? "¡A jugar contra tu rival!" : "Empezar y esperar en la partida"}</button>
              {roomCode && <button disabled={roomBusy} onClick={createOnlineRoom} className="mt-2 w-full text-sm font-bold text-[var(--muted)] underline underline-offset-4 disabled:opacity-40">Crear otra sala con código nuevo</button>}
            </div>
            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-5">
              <p className="font-black text-lg">Entrar a una sala</p>
              <p className="text-sm text-[var(--muted)] mt-1">Escribe el código de 4 letras que te pasaron.</p>
              <input value={roomInput} onChange={e => setRoomInput(e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4))} placeholder="ABCD" className="mt-4 w-full bg-black/10 border border-[var(--line)] rounded-xl px-4 py-3 font-display text-2xl tracking-[0.3em] text-center outline-none focus:border-[var(--amber)] uppercase" />
              <button disabled={roomInput.length !== 4 || roomBusy} onClick={joinOnlineRoom} className="mt-3 w-full bg-[var(--cream)] text-[var(--bg)] font-black rounded-xl py-3 disabled:opacity-40">{roomBusy ? "Conectando…" : "Entrar y jugar"}</button>

            </div>
          </div>
          <div className="mt-4 bg-[var(--surface2)] border border-[var(--amber)]/40 rounded-2xl p-4 flex gap-3"><Target className="text-[var(--amber)] shrink-0" /><p className="text-sm [overflow-wrap:anywhere]"><b>¿Por qué antes no se podía?</b> El rival al azar solo necesitaba emparejar una vez. Ver al rival en vivo pide guardar y consultar su avance todo el rato: eso es lo que hace ahora la sala, cada 2 segundos, igual que el emparejamiento.</p></div>
        </div>
      )}

      {screen === "game" && phase === "gameEnd" && (
        <div className="max-w-[860px] mx-auto px-4 py-6 pb-28">
          <h1 className="font-display text-[clamp(2.4rem,7vw,4rem)] leading-none text-center pr-[72px] sm:pr-0">RESULTADO <span className="text-[var(--amber)]">FINAL</span></h1>
          {mode === "sala" && <p className="text-center mt-2 text-[var(--muted)]">Sala online <b className="text-[var(--amber)] tracking-[0.2em]">{roomCode || "—"}</b> · Avance del rival actualizado cada 2 segundos</p>}
          {mode === "azar" && <p className="text-center mt-2 text-[var(--muted)]">Rival al azar{roomCode ? <> · Código <b className="text-[var(--amber)] tracking-[0.2em]">{roomCode}</b></> : ""} · {isGhostRival ? `Rival fantasma: ${rivalName}` : `Rival: ${rivalName || "—"} · avance actualizado cada 2 segundos`}</p>}
          {mode === "solo" && (
            <div className="mt-6 space-y-4">
              <div className="bg-[var(--surface)] border-2 border-[var(--line)] rounded-[24px] p-5 text-center">
                <p className="text-xs font-black tracking-widest text-[var(--muted)]">EXP GANADA</p>
                <p className="font-display text-5xl mt-1">+{soloExp} <span className="text-2xl">EXP</span></p>
                <p className="text-sm text-[var(--muted)] mt-2 [overflow-wrap:anywhere]">+10 EXP por cada letra revelada, +100 EXP por palabra completada, +20 EXP por cada vida que te sobró al completarla, más bonus por racha.</p>
                {soloAchieved.length > 0 && <p className="mt-3 font-black">Metas logradas: {soloAchieved.map(g => g.label).join(" · ")}</p>}
                {soloAchieved.length === 0 && <p className="mt-3 font-bold text-[var(--muted)]">Te faltaron {3 - soloWordsSolved} palabras para la Meta Bronce.</p>}
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-[var(--surface)] border-2 border-[var(--line)] rounded-2xl p-4"><p className="font-display text-3xl">{soloWordsSolved}</p><p className="text-[11px] font-bold text-[var(--muted)]">PALABRAS DESCIFRADAS</p></div>
                <div className="bg-[var(--surface)] border-2 border-[var(--line)] rounded-2xl p-4"><p className="font-display text-3xl">{soloLetters}</p><p className="text-[11px] font-bold text-[var(--muted)]">LETRAS REVELADAS</p></div>
                <div className="bg-[var(--surface)] border-2 border-[var(--line)] rounded-2xl p-4"><p className="font-display text-3xl">{soloPrecision}%</p><p className="text-[11px] font-bold text-[var(--muted)]">PRECISIÓN</p></div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={goHome} className="flex-1 bg-[var(--amber)] text-[var(--on-accent)] font-black text-lg rounded-2xl py-4 border-4 border-black/20 shadow-[5px_5px_0_0_rgba(0,0,0,0.25)]">Volver al inicio</button>
                <button onClick={() => startGame("solo")} className="flex-1 bg-transparent border-2 border-[var(--cream)] text-[var(--cream)] font-black rounded-2xl py-4 flex items-center justify-center gap-2">Jugar de nuevo <RotateCcw /></button>
              </div>
            </div>
          )}
          <div className="mt-8 flex items-end justify-center gap-3 sm:gap-5">
            {ranked[1] && (
              <div className="w-[30%] max-w-[220px] text-center anim-rise">
                <div className="bg-[var(--surface)] border border-[var(--line)] rounded-t-2xl pt-4 pb-3 px-2"><p className="font-display text-2xl text-gray-400">2º</p><p className="font-bold truncate [overflow-wrap:anywhere]">{ranked[1].name}</p><p className="text-[var(--amber)] font-black">{ranked[1].score} pts</p><p className="text-xs text-[var(--muted)]">{ranked[1].solved} palabras</p></div>
                <div className="h-[90px] bg-[var(--surface2)] rounded-b-2xl grid place-items-center font-display text-[var(--muted)]">PLATA</div>
              </div>
            )}
            <div className="w-[38%] max-w-[260px] text-center anim-pop relative">
              <Crown className="mx-auto text-[var(--amber)] mb-2" size={36} />
              <div className="bg-[var(--amber)] text-[var(--on-accent)] rounded-t-2xl pt-4 pb-4 px-2"><p className="font-display text-3xl">1º</p><p className="font-black truncate [overflow-wrap:anywhere]">{winner?.name}</p><p className="font-display text-2xl">{winner?.score} pts</p><p className="text-xs font-bold opacity-70">{winner?.solved} palabras resueltas</p></div>
              <div className="h-[130px] bg-[var(--amber2)] rounded-b-2xl grid place-items-center font-display text-[var(--on-accent)]/50">ORO</div>
            </div>
            {ranked.length === 1 && mode !== "sala" && (
              <div className="w-[30%] max-w-[220px] text-center"><div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-4"><p className="text-xs text-[var(--muted)] font-bold">MEJOR RACHA</p><p className="font-display text-3xl">{bestStreak}</p><p className="text-xs text-[var(--muted)]">aciertos seguidos</p></div></div>
            )}
            {ranked.length === 1 && mode === "sala" && (
              <div className="w-[30%] max-w-[220px] text-center"><div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-4"><p className="text-xs text-[var(--muted)] font-bold">TU MARCADOR</p><p className="font-display text-3xl">{players[0]?.score || 0}</p><p className="text-xs text-[var(--muted)]">pts · {players[0]?.solved} palabras</p></div></div>
            )}
          </div>
          {(mode === "sala" || mode === "azar") && (
            <div className="mt-6 bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-5">
              <p className="font-black">Comparar con tu rival</p>
              <p className="text-sm text-[var(--muted)] mt-1">{mode === "azar" && isGhostRival ? `Tu rival fantasma ${rivalName} terminó con ${ghostScore} puntos.` : roomOpponent ? (roomOpponent.finished ? `${roomOpponent.name} ya terminó con ${roomOpponent.score} puntos.` : `${roomOpponent.name} sigue jugando: va en la ronda ${Math.min(roomOpponent.round + 1, 5)} / 5 con ${roomOpponent.score} puntos. Actualiza cada 2 segundos.`) : "Esperando a que tu rival entre a la sala. Actualiza cada 2 segundos."}</p>
              {mode === "azar" && isGhostRival && <p className="mt-3 font-black text-lg anim-pop">{ghostScore > (players[0]?.score || 0) ? `Gana ${rivalName} por ${ghostScore - (players[0]?.score || 0)} puntos.` : ghostScore === (players[0]?.score || 0) ? "¡Empate! Revancha obligatoria." : `¡Ganas tú por ${(players[0]?.score || 0) - ghostScore} puntos!`}</p>}
              {roomOpponent && !isGhostRival && roomOpponent.finished && <p className="mt-3 font-black text-lg anim-pop">{roomOpponent.score > (players[0]?.score || 0) ? `Gana ${roomOpponent.name} por ${roomOpponent.score - (players[0]?.score || 0)} puntos.` : roomOpponent.score === (players[0]?.score || 0) ? "¡Empate! Revancha obligatoria." : `¡Ganas tú por ${(players[0]?.score || 0) - roomOpponent.score} puntos!`}</p>}
              {!(mode === "azar" && isGhostRival) && !roomOpponent && (
              <div className="grid sm:grid-cols-[1fr_140px_auto] gap-2 mt-3">
                <input value={rivalName} onChange={e => setRivalName(e.target.value)} placeholder="Nombre del rival" className="bg-black/10 border border-[var(--line)] rounded-xl px-3 py-2.5 font-bold outline-none focus:border-[var(--amber)]" />
                <input value={rivalScore} onChange={e => setRivalScore(e.target.value.replace(/[^0-9]/g, ""))} placeholder="Su puntaje" inputMode="numeric" className="bg-black/10 border border-[var(--line)] rounded-xl px-3 py-2.5 font-bold outline-none focus:border-[var(--amber)]" />
                <span className="bg-black/5 border border-[var(--line)] rounded-xl px-3 py-2.5 font-bold text-center">Tú: {players[0]?.score || 0}</span>
              </div>
              )}
              {(mode === "sala" || (mode === "azar" && !isGhostRival)) && !roomOpponent && rivalName.trim() && rivalScore.trim() && !isNaN(parseInt(rivalScore, 10)) && (
                <p className="mt-3 font-black text-lg anim-pop">{parseInt(rivalScore, 10) > (players[0]?.score || 0) ? `Gana ${rivalName} por ${parseInt(rivalScore, 10) - (players[0]?.score || 0)} puntos.` : parseInt(rivalScore, 10) === (players[0]?.score || 0) ? "¡Empate! Revancha obligatoria." : `¡Ganas tú por ${(players[0]?.score || 0) - parseInt(rivalScore, 10)} puntos!`}</p>
              )}
            </div>
          )}
          <div className="mt-6 bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-5">
            <p className="font-black">Historial de rondas</p>
            <div className="mt-3 space-y-2">{history.length === 0 && <p className="text-sm text-[var(--muted)]">Sin rondas registradas.</p>}{history.map((h, i) => (
              <div key={i} className="flex items-center gap-3 bg-black/10 rounded-xl px-3 py-2.5 text-sm"><span className={`w-6 h-6 rounded-full grid place-items-center shrink-0 ${h.ok ? "bg-[var(--green)] text-black" : "bg-[var(--red)] text-white"}`}>{h.ok ? <Check size={14} /> : <X size={14} />}</span><span className="font-black tracking-wide [overflow-wrap:anywhere]">{h.word}</span><span className="text-[var(--muted)] ml-auto hidden sm:inline">{h.player}</span><span className="font-bold text-[var(--amber)]">+{h.points}</span></div>
            ))}</div>
          </div>
          {mode !== "solo" && (
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <button onClick={() => mode === "azar" ? goHome() : mode === "sala" ? startGame("sala", roomCode) : startGame(mode)} className="flex-1 bg-[var(--amber)] text-[var(--on-accent)] font-black rounded-2xl py-4 flex items-center justify-center gap-2 border-4 border-black/20 shadow-[5px_5px_0_0_rgba(0,0,0,0.25)]">{mode === "azar" ? "Buscar otro rival" : "¡Revancha!"} <RotateCcw /></button>
            <button onClick={goHome} className="flex-1 bg-transparent border-2 border-[var(--cream)] text-[var(--cream)] font-black rounded-2xl py-3">Ir al inicio</button>
          </div>
          )}
        </div>
      )}

      {screen === "game" && phase !== "gameEnd" && (
        <div className="max-w-[920px] mx-auto px-4 pb-28">
          <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-20 bg-[var(--bg)]/95 backdrop-blur py-3">
            <div className="flex items-center justify-between gap-2 flex-wrap pr-[72px] sm:pr-[96px]">
              <button onClick={goHome} className="flex items-center gap-1 text-sm font-black text-[var(--cream)] border-2 border-[var(--line)] rounded-full px-3 py-1.5 bg-transparent"><ArrowLeft size={16} /> Salir</button>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black bg-[var(--amber)] text-[var(--on-accent)] rounded-full px-2.5 py-1">{mode === "duelo" ? "DUELO 1 VS 1" : mode === "solo" ? "SOLO · CONTRARELOJ" : mode === "azar" ? `RIVAL AL AZAR ${roomCode}` : `SALA ${roomCode}`}</span>
                <span className="text-[11px] font-black bg-black/10 rounded-full px-2.5 py-1">{mode === "solo" ? `PALABRA ${round + 1}` : `RONDA ${Math.min(round + 1, 5)} / 5`}</span>
              </div>
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              {players.map((p, i) => (
                <div key={i} className={`flex-1 min-w-[140px] rounded-2xl border px-3 py-2 ${i === activePlayer ? "border-[var(--amber)] bg-[var(--surface2)]" : "border-[var(--line)] bg-[var(--surface)] opacity-70"}`}>
                  <div className="flex justify-between items-center gap-2"><span className="font-bold truncate [overflow-wrap:anywhere]">{p.name}{i === activePlayer ? " · juega" : ""}</span><span className="font-display text-[var(--amber)]">{p.score}</span></div>
                  <div className="text-[11px] text-[var(--muted)] font-bold">{p.solved} palabras · Racha {i === activePlayer ? streak : "—"}</div>
                </div>
              ))}
              <div className={`rounded-2xl border px-3 py-2 min-w-[110px] ${timeLeft <= 10 ? "border-[var(--red)] timer-danger" : "border-[var(--line)] bg-[var(--surface)]"}`}>
                <div className="flex items-center gap-1 font-display text-xl"><Timer size={18} className="text-[var(--amber)]" /> {mode === "solo" ? fmt(soloTime) : fmt(timeLeft)}</div>
                <div className="text-[11px] text-[var(--muted)] font-bold">{mode === "solo" ? "TIEMPO TOTAL · 60s / palabra" : "TIEMPO DE LA PALABRA"}</div>
              </div>
            </div>
          </header>

          <h1 className="sr-only">Partida de Duelo de Palabras</h1>
          {isOnlineRoom && (
            <div className="mt-2 bg-[var(--surface)] border-2 border-[var(--amber)] rounded-[20px] p-4" aria-live="polite">
              {roomOpponent ? (
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <p className="text-[11px] font-black tracking-widest text-[var(--muted)]">TU RIVAL EN VIVO · ACTUALIZA CADA 2 SEGUNDOS</p>
                    <p className="font-black text-lg truncate [overflow-wrap:anywhere]">{roomOpponent.name}{roomOpponent.finished ? " · ya terminó" : ` · ronda ${Math.min(roomOpponent.round + 1, 5)} / 5`}</p>
                    <p className="text-sm text-[var(--muted)] font-bold">{roomOpponent.solved} palabras · {roomOpponent.lives} vidas · {roomOpponent.revealed} letras reveladas en su palabra</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-3xl text-[var(--amber)]">{roomOpponent.score}</p>
                    <p className="text-[11px] font-bold text-[var(--muted)]">PTS · TÚ: {players[0]?.score || 0}</p>
                  </div>
                </div>
              ) : (
                <p className="font-bold [overflow-wrap:anywhere]">Esperando rival… código <span className="text-[var(--amber)] tracking-[0.2em] font-black">{roomCode}</span>. Cuando entre, verás su avance aquí. Actualiza cada 2 segundos.</p>
              )}
            </div>
          )}
          {mode === "solo" && phase !== "gameEnd" && (
            <div className="mt-2 bg-[var(--surface)] border-2 border-[var(--line)] rounded-[20px] p-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="font-black flex items-center gap-1.5">Corazones de partida: <span className="flex gap-1" aria-label={`${soloHearts} corazones`}>{Array.from({ length: 3 }).map((_, i) => <Heart key={i} size={20} className={i < soloHearts ? "fill-[var(--red)] text-[var(--red)]" : "text-[var(--muted)] opacity-40"} />)}</span></p>
                <p className="text-sm font-bold text-[var(--muted)]">{soloWordsSolved} palabras · {soloExp} EXP</p>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">{SOLO_GOALS.map(g => <span key={g.count} className={`text-[11px] font-black rounded-full px-2.5 py-1 border-2 ${soloWordsSolved >= g.count ? "bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)]" : "border-[var(--line)] text-[var(--muted)]"}`}>{g.count} · {g.label}</span>)}</div>
              <div className="mt-3"><p className="text-xs font-bold text-[var(--muted)]">{soloNextGoal ? `Siguiente meta: ${soloNextGoal.label} con ${soloNextGoal.count} palabras · te faltan ${soloNextGoal.count - soloWordsSolved}` : "Meta Leyenda lograda"}</p><div className="h-2.5 bg-black/10 rounded-full overflow-hidden mt-1.5"><div className="h-full bg-[var(--amber)] transition-all" style={{ width: `${soloGoalProgress}%` }} /></div></div>
            </div>
          )}

          {current && (
            <main className="mt-2">
              <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-4 sm:p-6">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black tracking-widest bg-black/10 rounded-full px-3 py-1.5">{current.category.toUpperCase()} · {difficulty(current.word).toUpperCase()} · {current.word.length} LETRAS</span>
                  <div className="flex gap-1" aria-label={`${lives} vidas`}>{Array.from({ length: 6 }).map((_, i) => <Heart key={i} size={20} className={i < lives ? "fill-[var(--red)] text-[var(--red)]" : "text-[var(--muted)] opacity-40"} />)}</div>
                </div>
                <div className="flex items-start gap-3 mt-5 bg-black/10 rounded-2xl p-4"><Lightbulb className="text-[var(--amber)] shrink-0 mt-0.5" /><div><p className="text-[11px] font-black tracking-widest text-[var(--muted)]">PISTA</p><p className="text-lg sm:text-xl font-bold leading-snug [overflow-wrap:anywhere]">{current.hint}</p></div></div>
                <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mt-6" aria-label="Palabra oculta">
                  {current.word.split("").map((c, i) => {
                    const shown = guessed.has(c);
                    const isLast = lastGuess?.letter === c;
                    return <span key={i} className={`w-[38px] h-[52px] sm:w-[52px] sm:h-[68px] rounded-xl border-2 grid place-items-center font-display text-2xl sm:text-4xl ${shown ? (isLast ? "bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)] anim-pop" : "bg-[var(--cream)] text-[var(--bg)] border-[var(--cream)]") : "bg-black/10 border-[var(--line)] text-transparent"}`}>{shown ? c : "·"}</span>;
                  })}
                </div>
                <div className="mt-4 h-2 bg-black/10 rounded-full overflow-hidden"><div className="h-full bg-[var(--amber)] transition-all" style={{ width: `${(timeLeft / 60) * 100}%` }} /></div>
                <div className="flex justify-between text-xs font-bold text-[var(--muted)] mt-1.5"><span>+{roundScore} pts en esta ronda</span><span>{streak >= 2 ? `RACHA x${streak} · BONUS ACTIVO` : "Acertar seguido da bonus"}</span></div>
                {phase === "roundEnd" && roundResult ? (
                  <div className="mt-5 bg-black/10 border border-[var(--line)] rounded-2xl p-5 text-center anim-pop">
                    <p className={`font-display text-2xl ${roundResult.ok ? "text-[var(--green)]" : "text-[var(--red)]"}`}>{roundResult.ok ? "¡CORRECTO!" : "RONDA TERMINADA"}</p>
                    <p className="mt-1 text-[var(--muted)] [overflow-wrap:anywhere]">{roundResult.reason} · La palabra era <b className="text-[var(--cream)] tracking-widest">{current.word}</b> · +{roundScore} pts</p>
                    <button onClick={nextRound} className="mt-4 bg-[var(--amber)] text-[var(--on-accent)] font-black rounded-xl px-6 py-3 inline-flex items-center gap-2">{mode === "solo" ? "Siguiente palabra" : round + 1 >= 5 ? "Ver resultado final" : mode === "duelo" ? `Turno de ${players[(activePlayer + 1) % 2]?.name}` : "Siguiente ronda"} <ChevronRight /></button>
                  </div>
                ) : (
                  <>
                    <div className="mt-5 min-h-[28px] text-center font-bold text-sm"><span className={lastGuess?.ok ? "text-[var(--green)]" : lastGuess ? "text-[var(--red)]" : "text-[var(--muted)]"}>{message || "Elige una letra para empezar."}</span></div>
                    <div className="mt-2 space-y-1.5">
                      {ROWS.map((row, ri) => (
                        <div key={ri} className="flex justify-center gap-1 sm:gap-1.5 flex-wrap">
                          {row.split("").map(l => {
                            const used = guessed.has(l);
                            const correct = used && current.word.includes(l);
                            return <button key={l} disabled={used} onClick={() => guessLetter(l)} className={`w-[34px] h-[48px] sm:w-[44px] sm:h-[54px] rounded-xl font-black text-base sm:text-lg transition ${used ? (correct ? (isBW ? "bg-black text-white" : "bg-[var(--green)] text-black opacity-90") : (isBW ? "bg-[#D9D9D9] text-black line-through" : "bg-black/10 text-[var(--muted)] line-through")) : (isBW ? "bg-white border-2 border-black text-black hover:bg-black hover:text-white" : "bg-[var(--surface2)] border border-[var(--line)] hover:bg-[var(--amber)] hover:text-[var(--on-accent)] hover:border-[var(--amber)]")}`}>{l}</button>;
                          })}
                        </div>
                      ))}
                    </div>
                    {!showGuessWord ? (
                      <button onClick={() => setShowGuessWord(true)} className="mt-4 w-full bg-transparent border-2 border-[var(--cream)] text-[var(--cream)] font-black rounded-2xl py-3 flex items-center justify-center gap-2"><Trophy size={18} /> Adivinar la palabra completa · +20</button>
                    ) : (
                      <div className="mt-4 bg-black/10 border border-[var(--amber)]/50 rounded-2xl p-3 flex flex-col sm:flex-row gap-2 anim-pop">
                        <input autoFocus value={guessWord} onChange={e => setGuessWord(e.target.value.toUpperCase())} onKeyDown={e => { if (e.key === "Enter") submitWholeWord(); }} placeholder="ESCRIBE LA PALABRA ENTERA" className="flex-1 bg-transparent border border-[var(--line)] rounded-xl px-3 py-3 font-black tracking-wider outline-none focus:border-[var(--amber)] [overflow-wrap:anywhere]" />
                        <div className="flex gap-2"><button onClick={submitWholeWord} className="flex-1 sm:flex-none bg-[var(--amber)] text-[var(--on-accent)] font-black rounded-xl px-5 py-3 border-2 border-black/20">Adivinar</button><button onClick={() => { setShowGuessWord(false); setGuessWord(""); }} className="px-4 py-3 rounded-xl bg-transparent border-2 border-[var(--red)] text-[var(--red)] font-black">Cancelar</button></div>
                      </div>
                    )}
                    <p className="text-center text-xs text-[var(--muted)] mt-3">Si fallas la palabra completa, pierdes 1 vida.</p>
                  </>
                )}
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs font-bold text-[var(--muted)]"><span className="w-2 h-2 rounded-full bg-[var(--amber)]" /> Puntaje: +10 por aparición · +50 al completar · +tiempo sobrante · racha: +5 por acierto seguido desde el segundo.</div>
            </main>
          )}
        </div>
      )}

      <Trainer message={trainerMsg} tickling={tickling} rewardReady={rewardAvailable} onPress={onTrainerPress} />
      <ThemeSwitcher themeId={themeId} onChange={setThemeId} />

      {rewardCard && (
        <div className="fixed inset-0 z-[60] overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center px-4">
            <div className="anim-pop w-full max-w-[420px] bg-[var(--surface)] border-2 border-[var(--amber)] rounded-[24px] p-6 text-center shadow-2xl">
              <span className="mx-auto w-14 h-14 rounded-full bg-[var(--amber)] text-[var(--on-accent)] grid place-items-center"><Gift size={28} /></span>
              <p className="font-display text-2xl mt-4">RECOMPENSA DEL ENTRENADOR</p>
              <p className="font-black text-[var(--amber)] text-xl mt-2">{REWARD_LABELS[rewardCard]}</p>
              <p className="text-sm text-[var(--muted)] mt-2 [overflow-wrap:anywhere]">{screen !== "game" ? "Se aplicará al empezar tu próxima partida." : "Ya se aplicó a tu partida actual."} La próxima recompensa estará lista en 1 hora.</p>
              <button onClick={() => setRewardCard(null)} className="mt-5 w-full bg-[var(--amber)] text-[var(--on-accent)] font-black rounded-xl py-3">Seguir jugando</button>
              <button onClick={() => setRewardCard(null)} className="mt-2 text-sm font-bold text-[var(--muted)] inline-flex items-center gap-1"><X size={14} /> Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
