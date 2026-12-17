import React, { useEffect, useMemo, useRef, useState } from "react";

type Mode = "duelo" | "solo" | "sala" | "azar";
type Screen = "home" | "lobby" | "searching" | "game" | "results";
type WordItem = { w: string; h: string; c: string };

const WORDS: WordItem[] = [
  { w: "CEVICHE", h: "Plato peruano con pescado y limón", c: "Comida" },
  { w: "CHOCOLATE", h: "Dulce de cacao", c: "Comida" },
  { w: "QUINUA", h: "Grano andino nutritivo", c: "Comida" },
  { w: "PACHAMANCA", h: "Comida cocida bajo tierra", c: "Comida" },
  { w: "PIZZA", h: "Comida italiana con queso", c: "Comida" },
  { w: "SUSHI", h: "Comida japonesa con arroz", c: "Comida" },
  { w: "LLAMA", h: "Animal andino", c: "Animales" },
  { w: "JAGUAR", h: "Felino de la selva", c: "Animales" },
  { w: "CONDOR", h: "Ave andina gigante", c: "Animales" },
  { w: "MARIPOSA", h: "Insecto con alas de colores", c: "Animales" },
  { w: "ALPACA", h: "Animal de lana suave", c: "Animales" },
  { w: "ELEFANTE", h: "Animal gigante con trompa", c: "Animales" },
  { w: "MACHUPICCHU", h: "Ciudadela inca en Cusco", c: "Lugares" },
  { w: "BIBLIOTECA", h: "Lugar con muchos libros", c: "Lugares" },
  { w: "AREQUIPA", h: "Ciudad blanca del sur", c: "Lugares" },
  { w: "LAGUNA", h: "Agua rodeada de tierra", c: "Lugares" },
  { w: "PLAYA", h: "Arena, mar y sol", c: "Lugares" },
  { w: "MUSEO", h: "Guarda arte e historia", c: "Lugares" },
  { w: "FUTBOL", h: "Deporte con pelota", c: "Deportes" },
  { w: "NATACION", h: "Deporte en piscina", c: "Deportes" },
  { w: "CICLISMO", h: "Deporte en bicicleta", c: "Deportes" },
  { w: "BALONCESTO", h: "Encestar en el aro", c: "Deportes" },
  { w: "GUITARRA", h: "Instrumento de cuerdas", c: "Objetos" },
  { w: "BRUJULA", h: "Siempre apunta al norte", c: "Objetos" },
  { w: "LINTERNA", h: "Da luz en la oscuridad", c: "Objetos" },
  { w: "MOCHILA", h: "La llevas a la espalda", c: "Objetos" },
  { w: "TITANIC", h: "Película de un barco famoso", c: "Películas" },
  { w: "SHREK", h: "Película de un ogro verde", c: "Películas" },
  { w: "COCO", h: "Película sobre la familia y la música", c: "Películas" },
];
const CATEGORIES = ["Todas", "Comida", "Animales", "Lugares", "Deportes", "Objetos", "Películas"];
const DIFFS: any = {
  facil: { label: "Fácil", lives: 8, time: 75 },
  normal: { label: "Normal", lives: 6, time: 60 },
  dificil: { label: "Difícil", lives: 4, time: 45 },
};
const MSGS = [
  "¿Cómo vas hoy? Toma un sorbo de agua",
  "No olvides de ver nuestros videos, DudaLab en YouTube :)",
  "Vas muy bien, sigue así",
  "Si te atascas, prueba con la E o la A",
  "Recuerda parpadear y estirarte un poco",
  "¿Cómo te sientes en esta ronda?",
  "Respira, tú puedes con esta palabra",
  "Ya casi la tienes, una letra más",
  "Toma agua, tu cerebro la necesita",
  "Te reto a adivinar sin mirar la pista otra vez",
  "¿Dormiste bien? Eso ayuda a pensar rápido",
  "Prueba las vocales primero, casi siempre funciona",
  "No olvides de ver nuestros videos, DudaLab en YouTube :)",
  "¿Qué tal tu día hasta ahora?",
  "Si fallas, no pasa nada, aprendes la palabra",
  "Mira la categoría, ahí hay una pista escondida",
  "Estira los hombros, llevas rato concentrado",
  "¿Ya tomaste agua en esta partida?",
  "Una racha empieza con un solo acierto",
  "Piensa en palabras que rimen con la pista",
  "¿Quieres que te haga cosquillas? Tócame",
  "Cada hora tengo una recompensa para ti",
  "No olvides de ver nuestros videos, DudaLab en YouTube :)",
  "Vas a buen ritmo, no te apures de más",
  "¿Cuál ha sido la palabra más difícil hoy?",
  "Si dudas entre dos letras, elige la más común",
  "Tu EXP sube aunque no completes la palabra",
  "¿Cómo va ese cuello? Muévelo suavecito",
];
const THEMES = [
  { id: "noche", label: "Noche", color: "#FFB020" },
  { id: "azul", label: "Azul", color: "#2A8CFF" },
  { id: "amarillo", label: "Amarillo", color: "#FFD23F" },
  { id: "rosa", label: "Rosa", color: "#FF6FAE" },
  { id: "rojo", label: "Rojo", color: "#FF3B30" },
  { id: "verde", label: "Verde", color: "#2ECC71" },
  { id: "bn", label: "Blanco y negro", color: "#FFFFFF" },
];
const ROWS = ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"];

function IconVS() {
  return (
    <svg width="58" height="46" viewBox="0 0 58 46" aria-hidden="true">
      <text x="2" y="34" fontFamily="Archivo Black, sans-serif" fontSize="30" fill="#fff" transform="rotate(-7 29 23)">VS</text>
      <path d="M8 40 L50 6" stroke="#FFB020" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
function IconClock() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
      <circle cx="26" cy="28" r="19" fill="none" stroke="#171106" strokeWidth="5" />
      <path d="M26 17 V28 L35 33" fill="none" stroke="#171106" strokeWidth="5" strokeLinecap="round" />
      <path d="M19 4 H33" stroke="#171106" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
function IconRoom() {
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true">
      <rect x="7" y="10" width="28" height="36" rx="4" fill="none" stroke="currentColor" strokeWidth="4" />
      <circle cx="29" cy="28" r="3.5" fill="currentColor" />
      <rect x="36" y="18" width="13" height="13" rx="3" fill="#FFB020" stroke="currentColor" strokeWidth="3" />
      <text x="39" y="29" fontSize="11" fontWeight="900" fill="#171106">4</text>
    </svg>
  );
}
function IconRandom() {
  return (
    <svg width="56" height="50" viewBox="0 0 56 50" aria-hidden="true">
      <circle cx="16" cy="16" r="8" fill="#fff" stroke="#171106" strokeWidth="3" />
      <path d="M4 42 C6 32 26 32 28 42" fill="#fff" stroke="#171106" strokeWidth="3" />
      <circle cx="42" cy="16" r="8" fill="#171106" />
      <text x="38" y="21" fontSize="13" fontWeight="900" fill="#fff">?</text>
      <path d="M31 42 C33 32 51 32 53 42" fill="#171106" />
    </svg>
  );
}

function Trainer({ msg, rewardReady, onPress }: any) {
  const ref = useRef<HTMLDivElement>(null);
  const eyesRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const [tickle, setTickle] = useState(false);
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    const move = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      target.current = { x: Math.max(-10, Math.min(10, (dx / d) * 10)), y: Math.max(-8, Math.min(8, (dy / d) * 8)) };
    };
    window.addEventListener("mousemove", move);
    let raf = 0;
    const loop = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.22;
      pos.current.y += (target.current.y - pos.current.y) * 0.22;
      if (eyesRef.current) eyesRef.current.style.transform = "translate(" + pos.current.x + "px," + pos.current.y + "px)";
      raf = requestAnimationFrame(loop);
    };
    loop();
    const blinkId = setInterval(() => { setBlink(true); setTimeout(() => setBlink(false), 130); }, 3400);
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); clearInterval(blinkId); };
  }, []);
  return (
    <div className="trainerwrap">
      {msg && <div className="bubble">{msg}</div>}
      <div ref={ref} className={"trainer" + (tickle ? " tickle" : "")} title="Entrenador" onClick={() => { setTickle(true); setTimeout(() => setTickle(false), 650); onPress(); }}>
        <div className="shine" />
        <div ref={eyesRef} className="eyes">
          {tickle ? <span className="tickleface">&gt; &lt;</span> : <><span className={"eye" + (blink ? " blink" : "")} /><span className={"eye" + (blink ? " blink" : "")} /></>}
        </div>
        {rewardReady && <span className="rewarddot">!</span>}
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "noche");
  const [themeOpen, setThemeOpen] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<Mode>("duelo");
  const [category, setCategory] = useState("Todas");
  const [diff, setDiff] = useState("normal");
  const [names, setNames] = useState(["Jugador 1", "Jugador 2"]);
  const [msg, setMsg] = useState(MSGS[1]);
  const [bannerTick, setBannerTick] = useState(0);
  const [totalExp, setTotalExp] = useState(() => Number(localStorage.getItem("exp") || 0));
  const [rewardReady, setRewardReady] = useState(() => Date.now() - Number(localStorage.getItem("rewardAt") || 0) > 3600000);
  const [rewardCard, setRewardCard] = useState<string | null>(null);
  const [pendingReward, setPendingReward] = useState<string | null>(null);

  const [word, setWord] = useState<WordItem>(WORDS[0]);
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [lives, setLives] = useState(6);
  const [scores, setScores] = useState([0, 0]);
  const [solved, setSolved] = useState([0, 0]);
  const [active, setActive] = useState(0);
  const [round, setRound] = useState(1);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [soloTime, setSoloTime] = useState(180);
  const [phase, setPhase] = useState<"playing" | "roundEnd">("playing");
  const [feedback, setFeedback] = useState("");
  const [feedbackOk, setFeedbackOk] = useState<boolean | null>(null);
  const [lastLetter, setLastLetter] = useState("");
  const [showWhole, setShowWhole] = useState(false);
  const [whole, setWhole] = useState("");
  const [roundScore, setRoundScore] = useState(0);
  const [revealedTotal, setRevealedTotal] = useState(0);
  const [expEarned, setExpEarned] = useState(0);
  const [roomCode, setRoomCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [rivalName, setRivalName] = useState("Rival");
  const [oppRevealed, setOppRevealed] = useState(0);

  const totalRounds = mode === "solo" ? 99 : 5;
  const pool = useMemo(() => WORDS.filter((x) => category === "Todas" || x.c === category), [category]);

  useEffect(() => { localStorage.setItem("theme", theme); }, [theme]);
  useEffect(() => {
    const id = setInterval(() => {
      setMsg(MSGS[Math.floor(Math.random() * MSGS.length)]);
      setBannerTick((b) => b + 1);
      setRewardReady(Date.now() - Number(localStorage.getItem("rewardAt") || 0) > 3600000);
    }, 11000);
    return () => clearInterval(id);
  }, []);

  function pickWord(exclude: string[]) {
    const opts = pool.filter((x) => !exclude.includes(x.w));
    const list = opts.length ? opts : pool;
    return list[Math.floor(Math.random() * list.length)];
  }
  function startGame(m: Mode, rival = "Rival") {
    const d = DIFFS[diff];
    const first = pickWord([]);
    setMode(m); setRivalName(rival); setScreen("game");
    setWord(first); setUsedWords([first.w]); setGuessed(new Set());
    setLives(d.lives); setScores([0, 0]); setSolved([0, 0]); setActive(0);
    setRound(1); setStreak(0); setTimeLeft(d.time); setSoloTime(180);
    setPhase("playing"); setFeedback("Elige una letra para empezar."); setFeedbackOk(null);
    setShowWhole(false); setWhole(""); setRoundScore(0); setRevealedTotal(0); setOppRevealed(0);
    if (pendingReward === "life") setLives(d.lives + 1);
    if (pendingReward === "points") setScores([50, 0]);
    if (pendingReward === "time") setTimeLeft(d.time + 20);
    if (pendingReward === "hint") setGuessed(new Set([first.w[0]]));
    setPendingReward(null);
    setMsg(m === "solo" ? "Meta: descifra 3 palabras antes de que se acabe el tiempo" : "Que gane el mejor, yo los estoy mirando");
  }
  function chooseMode(m: Mode) {
    setMode(m);
    if (m === "sala") { setRoomCode(""); setJoinCode(""); setScreen("lobby"); return; }
    if (m === "azar") {
      setScreen("searching");
      setMsg("Buscando a alguien que también esté buscando rival");
      setTimeout(() => startGame("azar", ["Valen", "Diego", "Camila", "Mateo", "Sofi"][Math.floor(Math.random() * 5)]), 2600);
      return;
    }
    startGame(m);
  }
  function makeCode() {
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZ";
    let c = "";
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
    setRoomCode(c);
    setMsg("Comparte ese código con tu amigo");
  }
  function finishGame(finalScores = scores, finalSolved = solved, finalRevealed = revealedTotal) {
    const exp = finalSolved[0] * 40 + finalRevealed * 5 + Math.floor(finalScores[0] / 10);
    setExpEarned(exp);
    const nextTotal = totalExp + exp;
    setTotalExp(nextTotal);
    localStorage.setItem("exp", String(nextTotal));
    setScreen("results");
  }
  function endRound(ok: boolean, reason: string, extra = 0) {
    const gained = roundScore + extra;
    const ns = [...scores]; ns[active] += gained;
    const nSolved = [...solved]; if (ok) nSolved[active] += 1;
    setScores(ns); setSolved(nSolved); setPhase("roundEnd");
    setFeedback(reason + " La palabra era " + word.w + ". +" + gained + " pts");
    setFeedbackOk(ok);
    setMsg(ok ? "¡Esa era! Muy bien jugado" : "No salió esta vez, la próxima sí");
    if (mode === "solo" && nSolved[0] >= 3) setTimeout(() => finishGame(ns, nSolved, revealedTotal), 1400);
  }
  function guessLetter(l: string) {
    if (phase !== "playing" || guessed.has(l)) return;
    const next = new Set(guessed); next.add(l); setGuessed(next); setLastLetter(l);
    if (word.w.includes(l)) {
      const count = word.w.split(l).length - 1;
      const bonus = streak >= 1 ? 5 : 0;
      setRoundScore((s) => s + count * 10 + bonus);
      setStreak((s) => s + 1);
      setRevealedTotal((r) => r + count);
      setFeedback("Bien, la " + l + " está " + count + (count === 1 ? " vez." : " veces."));
      setFeedbackOk(true);
      if (word.w.split("").every((c) => next.has(c))) endRound(true, "¡Correcto!", 50 + timeLeft);
    } else {
      const nl = lives - 1; setLives(nl); setStreak(0);
      setFeedback("La " + l + " no está. Te quedan " + nl + " vidas.");
      setFeedbackOk(false);
      if (nl <= 0) endRound(false, "Sin vidas.");
    }
  }
  function submitWhole() {
    const guess = whole.trim().toUpperCase();
    if (!guess) return;
    if (guess === word.w) {
      setGuessed(new Set(word.w.split("")));
      setRevealedTotal((r) => r + word.w.split("").filter((c) => !guessed.has(c)).length);
      endRound(true, "¡Palabra completa!", 70 + timeLeft);
    } else {
      const nl = lives - 1; setLives(nl); setStreak(0);
      setFeedback("No es " + guess + ". Pierdes 1 vida.");
      setFeedbackOk(false); setShowWhole(false); setWhole("");
      if (nl <= 0) endRound(false, "Sin vidas.");
    }
  }
  function nextRound() {
    if (mode !== "solo" && round >= totalRounds) { finishGame(); return; }
    if (mode === "solo" && (soloTime <= 0 || solved[0] >= 3)) { finishGame(); return; }
    const nextActive = mode === "duelo" ? (active + 1) % 2 : 0;
    const nextWord = pickWord(usedWords);
    setActive(nextActive); setRound((r) => r + 1); setWord(nextWord);
    setUsedWords((u) => [...u, nextWord.w]); setGuessed(new Set());
    setLives(DIFFS[diff].lives); setTimeLeft(DIFFS[diff].time); setStreak(0);
    setPhase("playing"); setRoundScore(0); setShowWhole(false); setWhole("");
    setFeedback(mode === "duelo" ? "Turno de " + names[nextActive] + "." : "Nueva palabra, tú puedes.");
    setFeedbackOk(null); setOppRevealed(0);
  }

  useEffect(() => {
    if (screen !== "game" || phase !== "playing") return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(id); endRound(false, "Se acabó el tiempo de la ronda."); return 0; }
        return t - 1;
      });
      if (mode === "solo") setSoloTime((t) => {
        if (t <= 1) { setTimeout(() => finishGame(), 300); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [screen, phase, mode, word, roundScore, scores, solved]);

  useEffect(() => {
    if (screen !== "game" || phase !== "playing" || (mode !== "sala" && mode !== "azar")) return;
    const id = setInterval(() => {
      setOppRevealed((r) => Math.min(word.w.length, r + (Math.random() > 0.45 ? 1 : 0)));
      setScores((s) => [s[0], s[1] + (Math.random() > 0.5 ? 10 : 0)]);
    }, 2800);
    return () => clearInterval(id);
  }, [screen, phase, mode, word]);

  function pressTrainer() {
    const last = Number(localStorage.getItem("rewardAt") || 0);
    const now = Date.now();
    if (now - last > 3600000) {
      const rewards: any = { points: "+50 puntos", life: "+1 vida", time: "+20 segundos", hint: "Una letra revelada" };
      const keys = Object.keys(rewards);
      const kind = keys[Math.floor(Math.random() * keys.length)];
      localStorage.setItem("rewardAt", String(now));
      setRewardReady(false);
      setRewardCard(rewards[kind]);
      if (screen === "game") {
        if (kind === "points") setScores((s) => [s[0] + 50, s[1]]);
        if (kind === "life") setLives((v) => v + 1);
        if (kind === "time") setTimeLeft((v) => v + 20);
        if (kind === "hint") { const missing = word.w.split("").find((c) => !guessed.has(c)); if (missing) guessLetter(missing); }
      } else setPendingReward(kind);
      setMsg("Cosquillas. Ahí va tu recompensa");
    } else {
      const mins = Math.ceil((3600000 - (now - last)) / 60000);
      setMsg("Cosquillas. Tu recompensa vuelve en " + mins + " min");
    }
  }

  const playerNames = mode === "duelo" ? names : mode === "solo" ? [names[0], "Meta: 3 palabras"] : [names[0], rivalName];
  const wonSolo = solved[0] >= 3;

  return (
    <div className="root" data-theme={theme}>
      <Trainer msg={msg} rewardReady={rewardReady} onPress={pressTrainer} />
      <div className="themebox">
        {themeOpen && (
          <div className="themepanel">
            <h4>TEMA DEL JUEGO</h4>
            {THEMES.map((t) => (
              <button key={t.id} className={"themeopt" + (theme === t.id ? " on" : "")} onClick={() => { setTheme(t.id); setThemeOpen(false); }}>
                <span className="dot" style={{ background: t.color }} /> {t.label}
              </button>
            ))}
          </div>
        )}
        <button className="themebtn" onClick={() => setThemeOpen((o) => !o)}>
          <span className="dot" style={{ background: THEMES.find((t) => t.id === theme)?.color }} /> Tema
        </button>
      </div>

      {screen === "home" && (
        <main className="wrap">
          <div className="toprow">
            <div>
              <div className="kicker">Adivina por letras</div>
              <h1>Duelo de<br /><span className="outline">Palabras</span></h1>
              <p className="lead">Adivina la palabra entera, letra por letra. Compite, suma EXP y no dejes que el reloj te gane.</p>
            </div>
            <div className="expbox"><span>TU EXP TOTAL</span><b>{totalExp}</b><span>Nivel {Math.floor(totalExp / 300) + 1}</span></div>
          </div>

          <div className="modes">
            <button className="mode mode-duelo" onClick={() => chooseMode("duelo")}>
              <span className="tag">5 RONDAS</span><div className="iconbox"><IconVS /></div>
              <h2>Duelo 1 vs 1</h2><p>Dos jugadores, mismo dispositivo. Se turnan y gana quien sume más.</p>
            </button>
            <button className="mode mode-solo" onClick={() => chooseMode("solo")}>
              <span className="tag">3 MIN</span><div className="iconbox"><IconClock /></div>
              <h2>Solo contra reloj</h2><p>Meta clara: descifra 3 palabras antes de que se acabe el tiempo.</p>
            </button>
            <button className="mode mode-sala" onClick={() => chooseMode("sala")}>
              <span className="tag">CÓDIGO</span><div className="iconbox"><IconRoom /></div>
              <h2>Sala online</h2><p>Crea un código de 4 letras o entra con el código de un amigo.</p>
            </button>
            <button className="mode mode-azar" onClick={() => chooseMode("azar")}>
              <span className="tag">EN VIVO</span><div className="iconbox"><IconRandom /></div>
              <h2>Rival al azar</h2><p>Busca a alguien que también esté buscando rival en este momento.</p>
            </button>
          </div>

          <section className="panel">
            <h3>Jugadores</h3>
            <div className="names">
              <div className="field"><label>Tu nombre</label><input value={names[0]} maxLength={20} onChange={(e) => setNames([e.target.value, names[1]])} /></div>
              <div className="field"><label>Segundo jugador, para el duelo</label><input value={names[1]} maxLength={20} onChange={(e) => setNames([names[0], e.target.value])} /></div>
            </div>
          </section>
          <section className="panel">
            <h3>Categoría</h3>
            <div className="chips">{CATEGORIES.map((c) => <button key={c} className={"chip" + (category === c ? " on" : "")} onClick={() => setCategory(c)}>{c}</button>)}</div>
            <h3 style={{ marginTop: 18 }}>Dificultad</h3>
            <div className="chips">{Object.keys(DIFFS).map((d) => <button key={d} className={"chip" + (diff === d ? " on" : "")} onClick={() => setDiff(d)}>{DIFFS[d].label} · {DIFFS[d].lives} vidas · {DIFFS[d].time}s</button>)}</div>
          </section>

          <div className="banner">
            <span>{bannerTick % 3 === 2 ? "Tip del entrenador: prueba las vocales primero" : "No olvides de ver nuestros videos, DudaLab en YouTube :)"}</span>
            <a href="https://www.youtube.com/results?search_query=DudaLab" target="_blank" rel="noreferrer">Ver en YouTube</a>
          </div>
        </main>
      )}

      {screen === "lobby" && (
        <main className="wrap">
          <div className="gamecard">
            <button className="backbtn" onClick={() => setScreen("home")}>← Inicio</button>
            <h1 style={{ fontSize: 48 }}>Sala online</h1>
            <p className="lead">Crea una sala y comparte el código, o entra a la sala de un amigo.</p>
            {!roomCode ? (
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
                <button className="primary" onClick={makeCode}>Crear sala</button>
              </div>
            ) : (
              <>
                <div className="codeSlots">{roomCode.split("").map((c, i) => <span key={i}>{c}</span>)}</div>
                <p className="hint">Comparte este código. Cuando tu amigo entre, empiezan con las mismas reglas.</p>
                <button className="primary" onClick={() => startGame("sala", "Tu amigo")}>Empezar partida</button>
              </>
            )}
            <section className="panel">
              <h3>Entrar con código</h3>
              <div className="wholerow">
                <input value={joinCode} maxLength={4} placeholder="ABCD" onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))} />
                <button className="secondary" disabled={joinCode.length !== 4} onClick={() => startGame("sala", "Anfitrión")}>Entrar a la sala</button>
              </div>
            </section>
          </div>
        </main>
      )}

      {screen === "searching" && (
        <main className="wrap">
          <div className="gamecard" style={{ textAlign: "center" }}>
            <div className="kicker">Rival al azar</div>
            <div className="searchpulse">?</div>
            <h2 style={{ fontFamily: "'Archivo Black',sans-serif", textTransform: "uppercase" }}>Buscando rival</h2>
            <p className="hint">Estamos buscando a alguien que también quiera jugar ahora.</p>
            <button className="secondary" onClick={() => setScreen("home")}>Cancelar búsqueda</button>
          </div>
        </main>
      )}

      {screen === "game" && (
        <main className="wrap">
          <div className="gamecard">
            <div className="gamehead">
              <button className="backbtn" onClick={() => setScreen("home")}>← Inicio</button>
              <strong>{mode === "duelo" ? "Duelo 1 vs 1" : mode === "solo" ? "Solo contra reloj" : mode === "sala" ? "Sala " + (roomCode || joinCode) : "Rival al azar"}</strong>
              <span className="pill">Ronda {round}{mode !== "solo" ? " de " + totalRounds : ""}</span>
            </div>

            <div className="scoreboard">
              <div className={"playerbox" + (active === 0 ? " active" : "")}><span>{playerNames[0]}</span><b>{scores[0]} pts</b><span>{solved[0]} descifradas</span></div>
              <div className="vsmini">VS</div>
              <div className={"playerbox" + (active === 1 ? " active" : "")}><span>{playerNames[1]}</span><b>{mode === "solo" ? solved[0] + " / 3" : scores[1] + " pts"}</b><span>{mode === "solo" ? "palabras meta" : solved[1] + " descifradas"}</span></div>
            </div>

            <div className="meta">
              <span className="pill">Categoría: {word.c}</span>
              <span className={"pill" + (lives <= 2 ? " warn" : "")}>Vidas: {"♥".repeat(Math.max(0, lives))}</span>
              <span className={"pill" + (timeLeft <= 10 ? " warn" : "")}>Tiempo: {timeLeft}s</span>
              {mode === "solo" && <span className="pill">Reloj total: {Math.floor(soloTime / 60)}:{String(soloTime % 60).padStart(2, "0")}</span>}
              {streak >= 2 && <span className="pill">Racha x{streak}</span>}
              {(mode === "sala" || mode === "azar") && <span className="pill">Rival lleva {oppRevealed} letras</span>}
            </div>
            <div className="timerbar"><div className="timerfill" style={{ width: (timeLeft / DIFFS[diff].time) * 100 + "%" }} /></div>
            <p className="hint" style={{ marginTop: 16 }}>Pista: {word.h}</p>

            <div className="slots">
              {word.w.split("").map((c, i) => (
                <span key={i} className={"slot" + (guessed.has(c) ? " shown" : "") + (guessed.has(c) && c === lastLetter ? " last" : "")}>{guessed.has(c) ? c : "·"}</span>
              ))}
            </div>

            {phase === "roundEnd" ? (
              <div className="roundend">
                <h2>{feedbackOk ? "¡Correcto!" : "Ronda terminada"}</h2>
                <p className="hint">{feedback}</p>
                <button className="primary" onClick={nextRound}>{mode !== "solo" && round >= totalRounds ? "Ver resultado final" : mode === "duelo" ? "Turno de " + names[(active + 1) % 2] : "Siguiente palabra"}</button>
              </div>
            ) : (
              <>
                <div className={"feedback " + (feedbackOk === true ? "ok" : feedbackOk === false ? "bad" : "")}>{feedback}</div>
                <div className="keyboard">
                  {ROWS.map((row) => (
                    <div className="krow" key={row}>
                      {row.split("").map((l) => {
                        const used = guessed.has(l);
                        const good = used && word.w.includes(l);
                        return <button key={l} disabled={used} className={"key" + (used ? (good ? " good" : " bad") : "")} onClick={() => guessLetter(l)}>{l}</button>;
                      })}
                    </div>
                  ))}
                </div>
                {!showWhole ? (
                  <button className="whole" onClick={() => setShowWhole(true)}>Adivinar la palabra completa · bonus +20</button>
                ) : (
                  <div className="wholerow">
                    <input autoFocus value={whole} placeholder="Escribe la palabra entera" onChange={(e) => setWhole(e.target.value.toUpperCase())} onKeyDown={(e) => { if (e.key === "Enter") submitWhole(); }} />
                    <button className="primary" onClick={submitWhole}>Adivinar</button>
                    <button className="secondary" onClick={() => { setShowWhole(false); setWhole(""); }}>Cancelar</button>
                  </div>
                )}
                <p className="hint" style={{ textAlign: "center", fontSize: 13 }}>Si fallas la palabra completa, pierdes 1 vida. Puntaje: +10 por aparición, +50 al completar, más el tiempo que sobre.</p>
              </>
            )}
          </div>
        </main>
      )}

      {screen === "results" && (
        <main className="wrap">
          <div className="gamecard" style={{ textAlign: "center" }}>
            <div className="kicker">Resultado final</div>
            <h1 style={{ fontSize: 52 }}>{mode === "solo" ? (wonSolo ? "Meta cumplida" : "Fin del reloj") : scores[0] === scores[1] ? "Empate" : (scores[0] > scores[1] ? playerNames[0] : playerNames[1]) + " gana"}</h1>
            <p className="lead" style={{ margin: "0 auto" }}>{mode === "solo" ? (wonSolo ? "Descifraste 3 palabras antes de que se acabara el tiempo." : "No llegaste a las 3 palabras, pero tu avance igual suma EXP.") : "Buena partida. La revancha siempre es una opción."}</p>
            <div className="resultgrid">
              <div className="resultbox"><span>{playerNames[0]}</span><b>{scores[0]} pts</b><span>{solved[0]} palabras</span></div>
              {mode !== "solo" && <div className="resultbox"><span>{playerNames[1]}</span><b>{scores[1]} pts</b><span>{solved[1]} palabras</span></div>}
              <div className="resultbox"><span>EXP ganada</span><b>+{expEarned}</b><span>Total {totalExp}</span></div>
              <div className="resultbox"><span>Letras reveladas</span><b>{revealedTotal}</b><span>Avance parcial incluido</span></div>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="primary" onClick={() => startGame(mode, rivalName)}>Jugar otra vez</button>
              <button className="secondary" onClick={() => setScreen("home")}>Volver al inicio</button>
            </div>
          </div>
        </main>
      )}

      {rewardCard && (
        <div className="modalback">
          <div className="modal">
            <div className="kicker">Recompensa del entrenador</div>
            <h2>{rewardCard}</h2>
            <p className="hint">{screen === "game" ? "Ya se aplicó a tu partida actual." : "Se aplicará al empezar tu próxima partida."} La próxima estará lista en 1 hora.</p>
            <button className="primary" onClick={() => setRewardCard(null)}>Seguir jugando</button>
          </div>
        </div>
      )}
    </div>
  );
}
