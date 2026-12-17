
import React, {useEffect, useRef, useState} from "react";
const WORDS=[{w:"CEVICHE",h:"Plato peruano con pescado y limon"},{w:"LLAMA",h:"Animal andino"},{w:"MACHUPICCHU",h:"Ciudadela inca en Cusco"},{w:"GUITARRA",h:"Instrumento de cuerdas"},{w:"JAGUAR",h:"Felino de la selva"},{w:"MARIPOSA",h:"Insecto con alas de colores"},{w:"CHOCOLATE",h:"Dulce de cacao"},{w:"CONDOR",h:"Ave andina gigante"},{w:"QUINUA",h:"Grano andino"},{w:"ALPACA",h:"Animal de lana suave"},{w:"FUTBOL",h:"Deporte con pelota"},{w:"BIBLIOTECA",h:"Lugar con muchos libros"}];
const MSGS=["Como vas hoy? Toma un sorbo de agua","Vas muy bien, sigue asi","Si te atascas, prueba con la E o la A","Recuerda parpadear y estirarte","No olvides de ver nuestros videos, DudaLab en YouTube :)","Como te sientes en esta ronda?","Respira, tu puedes","Ya casi la tienes, una letra mas","Toma agua, tu cerebro la necesita","Te reto a adivinar sin pista"];
const THEMES:any={
 noche:{bg:"#12100E",card:"#1E1B17",text:"#FFF6E5",muted:"#C9BBA6",accent:"#FFB020",on:"#111"},
 azul:{bg:"#0A1E3A",card:"#12294D",text:"#EAF4FF",muted:"#A9C6E8",accent:"#2A8CFF",on:"#fff"},
 amarillo:{bg:"#FFF3C4",card:"#FFFFFF",text:"#1A1400",muted:"#5A4A00",accent:"#FFB020",on:"#111"},
 rosa:{bg:"#2A0E1E",card:"#3D162C",text:"#FFF0F6",muted:"#E8A9C6",accent:"#FF6FAE",on:"#111"},
 rojo:{bg:"#1F0A0A",card:"#331414",text:"#FFF1F1",muted:"#E8A9A9",accent:"#FF3B30",on:"#fff"},
 bn:{bg:"#F2F2F0",card:"#FFFFFF",text:"#0A0A0A",muted:"#333333",accent:"#0A0A0A",on:"#fff"},
 verde:{bg:"#0A1F14",card:"#143324",text:"#EFFFF5",muted:"#A9E8C6",accent:"#2ECC71",on:"#111"},
};
function Trainer({msg,onPress}:{msg:string,onPress:()=>void}){
 const ref=useRef<HTMLDivElement>(null); const eyeRef=useRef<HTMLDivElement>(null); const target=useRef({x:0,y:0}); const pos=useRef({x:0,y:0}); const [tickle,setTickle]=useState(false);
 useEffect(()=>{
  const move=(e:MouseEvent)=>{const el=ref.current; if(!el) return; const r=el.getBoundingClientRect(); const cx=r.left+r.width/2, cy=r.top+r.height/2; const dx=e.clientX-cx, dy=e.clientY-cy; const d=Math.hypot(dx,dy)||1; target.current={x:Math.max(-9,Math.min(9,dx/d*9)),y:Math.max(-7,Math.min(7,dy/d*7))}};
  window.addEventListener("mousemove",move);
  let raf=0; const loop=()=>{pos.current.x+=(target.current.x-pos.current.x)*0.18; pos.current.y+=(target.current.y-pos.current.y)*0.18; if(eyeRef.current) eyeRef.current.style.transform=`translate(${pos.current.x}px,${pos.current.y}px)`; raf=requestAnimationFrame(loop)}; loop();
  return ()=>{window.removeEventListener("mousemove",move); cancelAnimationFrame(raf)}
 },[]);
 return <div style={{position:"fixed",top:16,right:16,zIndex:50,textAlign:"center"}}>
  {msg && <div style={{background:"#fff",color:"#111",padding:"10px 12px",borderRadius:14,maxWidth:220,fontSize:13,fontWeight:700,marginBottom:8,border:"2px solid #111"}}>{msg}</div>}
  <div ref={ref} onClick={()=>{setTickle(true); setTimeout(()=>setTickle(false),600); onPress()}} style={{width:84,height:84,borderRadius:"50%",background:"radial-gradient(circle at 32% 28%, #6EC1FF, #2A8CFF 45%, #1666D8)",border:"2px solid #0E4A9E",position:"relative",cursor:"pointer",transform:tickle?"scale(1.08,0.82) rotate(-4deg)":"scale(1,1)",transition:"transform .18s",marginLeft:"auto"}}>
   <div style={{position:"absolute",top:12,left:16,width:22,height:14,background:"rgba(255,255,255,.55)",borderRadius:"50%",transform:"rotate(-25deg)"}}/>
   <div ref={eyeRef} style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
    {tickle ? <span style={{color:"#fff",fontWeight:900,fontSize:20}}>{"> <"}</span> : <><span style={{width:12,height:26,background:"#fff",borderRadius:999,display:"block"}}/><span style={{width:12,height:26,background:"#fff",borderRadius:999,display:"block"}}/></>}
   </div>
  </div>
 </div>
}
export default function App(){
 const [theme,setTheme]=useState("noche"); const t=THEMES[theme];
 const [screen,setScreen]=useState<"home"|"game">("home"); const [mode,setMode]=useState("");
 const [word,setWord]=useState(WORDS[0]); const [guessed,setGuessed]=useState<Set<string>>(new Set()); const [lives,setLives]=useState(6); const [score,setScore]=useState(0); const [msg,setMsg]=useState(MSGS[4]); const [banner,setBanner]=useState(0);
 useEffect(()=>{const id=setInterval(()=>{setMsg(MSGS[Math.floor(Math.random()*MSGS.length)]); setBanner(b=>b+1)},12000); return ()=>clearInterval(id)},[]);
 const start=(m:string)=>{setMode(m); setWord(WORDS[Math.floor(Math.random()*WORDS.length)]); setGuessed(new Set()); setLives(6); setScore(0); setScreen("game")};
 const guess=(l:string)=>{if(guessed.has(l))return; const n=new Set(guessed); n.add(l); setGuessed(n); if(word.w.includes(l)){setScore(s=>s+10*word.w.split(l).length-10)}else setLives(v=>v-1)};
 const won=word.w.split("").every(c=>guessed.has(c));
 const reward=()=>{const last=Number(localStorage.getItem("reward")||0); const now=Date.now(); if(now-last>3600000){localStorage.setItem("reward",String(now)); setMsg("Cosquillas! Recompensa: +50 puntos"); setScore(s=>s+50)}else setMsg(`Cosquillas! Recompensa en ${Math.ceil((3600000-(now-last))/60000)} min`)};
 return <div style={{minHeight:"100vh",background:t.bg,color:t.text,padding:20,paddingTop:110}}>
  <Trainer msg={msg} onPress={reward}/>
  <div style={{position:"fixed",left:16,bottom:16,zIndex:50,background:t.card,border:`2px solid ${t.text}`,borderRadius:14,padding:10}}>
   <div style={{fontSize:11,fontWeight:900,letterSpacing:1}}>TEMA</div>
   <div style={{display:"flex",gap:6,marginTop:6,flexWrap:"wrap",maxWidth:220}}>{Object.keys(THEMES).map(k=><button key={k} onClick={()=>setTheme(k)} style={{padding:"6px 8px",borderRadius:999,border:`2px solid ${t.text}`,background:theme===k?t.accent:"transparent",color:theme===k?t.on:t.text,fontWeight:800,fontSize:12}}>{k}</button>)}</div>
  </div>
  {screen==="home" ? <main style={{maxWidth:860,margin:"0 auto"}}>
   <h1 style={{fontSize:52,lineHeight:.95,letterSpacing:-1}}>DUELO DE<br/>PALABRAS</h1>
   <p style={{color:t.muted,fontWeight:700}}>Adivina la palabra entera, letra por letra.</p>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14,marginTop:24}}>
    {[["duelo","VS","Duelo 1 vs 1","Mismo dispositivo, 5 rondas"],["solo","▲","Solo contra reloj","3 minutos, metas y EXP"],["sala","◎","Sala online","Crea codigo y juega con un amigo"],["azar","? ?","Rival al azar","Busca a alguien que tambien este buscando"]].map(([m,icon,title,desc])=>(
     <button key={m} onClick={()=>start(m)} style={{textAlign:"left",background:t.card,color:t.text,border:`2px solid ${t.text}`,borderRadius:20,padding:18}}>
      <div style={{fontSize:36,fontWeight:900,color:m==="duelo"?"#2A8CFF":t.accent}}>{icon}</div>
      <div style={{fontWeight:900,fontSize:20,marginTop:8}}>{title}</div><div style={{color:t.muted,fontSize:13,marginTop:4}}>{desc}</div>
     </button>))}
   </div>
   <div style={{marginTop:18,background:t.accent,color:t.on,border:`2px solid ${t.text}`,borderRadius:18,padding:16,fontWeight:900,display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
    <span>{banner%3===2?"Tip: prueba con las vocales primero":"No olvides de ver nuestros videos, DudaLab en YouTube :)"}</span>
    <a href="https://www.youtube.com/results?search_query=DudaLab" target="_blank" style={{color:t.on}}>Ver en YouTube</a>
   </div>
  </main> : <main style={{maxWidth:760,margin:"0 auto",background:t.card,border:`2px solid ${t.text}`,borderRadius:24,padding:22}}>
   <button onClick={()=>setScreen("home")} style={{background:"transparent",color:t.text,border:`2px solid ${t.text}`,borderRadius:999,padding:"8px 12px",fontWeight:900}}>← Inicio</button>
   <div style={{display:"flex",justifyContent:"space-between",marginTop:16,fontWeight:900}}><span>Modo: {mode}</span><span>Puntos: {score} · Vidas: {lives}</span></div>
   <p style={{color:t.muted}}>Pista: {word.h}</p>
   <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"18px 0"}}>{word.w.split("").map((c,i)=><span key={i} style={{width:44,height:58,display:"grid",placeItems:"center",border:`2px solid ${t.text}`,borderRadius:12,fontSize:28,fontWeight:900,background:guessed.has(c)?t.accent:"transparent",color:guessed.has(c)?t.on:"transparent"}}>{guessed.has(c)?c:"·"}</span>)}</div>
   {won||lives<=0 ? <div><h2>{won?"Correcto":"Ronda terminada"} · Era {word.w}</h2><button onClick={()=>start(mode)} style={{background:t.accent,color:t.on,border:"none",padding:"14px 18px",borderRadius:14,fontWeight:900}}>Siguiente palabra</button></div> :
   <div style={{display:"flex",flexWrap:"wrap",gap:6}}>{"ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("").map(l=><button key={l} disabled={guessed.has(l)} onClick={()=>guess(l)} style={{width:42,height:50,borderRadius:12,border:`2px solid ${t.text}`,background:guessed.has(l)?(word.w.includes(l)?t.accent:"#888"):"transparent",color:t.text,fontWeight:900}}>{l}</button>)}</div>}
  </main>}
 </div>
}
