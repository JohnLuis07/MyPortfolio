"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Check, CreditCard, Flag, Sparkles } from "lucide-react";

function Timer() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [end, setEnd] = useState<number | null>(null);
  useEffect(() => {
    if (end === null) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) setEnd(null);
    };
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [end]);
  return <>
    <div className="demo-clock"><small>Focus session</small><strong>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</strong></div>
    <div className="demo-actions"><button onClick={() => {
      if (end) { setEnd(null); return; }
      const duration = seconds || 1500;
      setSeconds(duration);
      setEnd(Date.now() + duration * 1000);
    }}>{end ? "Pause" : "Start focus"}</button><button onClick={() => { setEnd(null); setSeconds(1500); }}>Reset</button></div>
  </>;
}

function Tasks() {
  const tasks = ["Plan the session", "Review notes", "Finish a draft"];
  const [checked, setChecked] = useState<string[]>([]);
  return <div className="demo-sheet"><strong>Today’s tasks</strong><small aria-live="polite">{checked.length} of 3 complete</small>
    {tasks.map(task => <label key={task}><input type="checkbox" checked={checked.includes(task)} onChange={e => setChecked(e.target.checked ? [...checked, task] : checked.filter(t => t !== task))}/>{task}</label>)}
  </div>;
}

function RoutePreview() {
  const [stop, setStop] = useState(0);
  const stops = ["Terminal", "Market", "Campus"];
  return <div className="demo-route"><strong>Explore the route</strong><div className="route-stops">
    {stops.map((name, i) => <button key={name} aria-pressed={i === stop} onClick={() => setStop(i)}><i/>{name}</button>)}
    </div><small role="status">Stop {stop + 1} of 3 · {stops[stop]}</small></div>;
}

function Attendance() {
  const [recorded, setRecorded] = useState(false);
  return <><div className="demo-pass"><CreditCard size={28}/><strong>Campus pass</strong><small>Sample student · 024</small><i/></div>
    <button aria-pressed={recorded} onClick={() => setRecorded(!recorded)}>{recorded ? <><Check size={16}/> Checked in · Reset</> : "Tap pass to check in"}</button></>;
}

function StarGame() {
  const [score, setScore] = useState(0);
  const spots = [[15,58],[65,18],[36,46],[74,64],[20,15]];
  const [left, top] = spots[score % spots.length];
  return <div className="demo-game"><div><strong>Star hunt</strong><small role="status">{score} / 5</small></div>
    {score === 5 ? <button className="demo-replay" onClick={() => setScore(0)}><Flag size={18}/>Play again</button> :
    <button className="demo-star" aria-label="Collect star" style={{left:left+"%",top:top+"%"}} onClick={() => setScore(score+1)}><Sparkles/></button>}
  </div>;
}

function Cinema() {
  const [frame, setFrame] = useState(0);
  return <div className="demo-film" style={{"--frame": frame} as CSSProperties}>
    <div className="film-still"><i/><b/><em/></div><label>Scrub the scene <output>{String(frame).padStart(2,"0")} s</output>
    <input aria-label="Scene time in seconds" type="range" min="0" max="30" value={frame} onChange={e => setFrame(Number(e.target.value))}/></label></div>;
}

const demos = { productivity: Timer, mobile: Tasks, transport: RoutePreview, attendance: Attendance, game: StarGame, cinema: Cinema };
export default function ProjectDemo({kind, name}: {kind: string; name: string}) {
  const Demo = demos[kind as keyof typeof demos];
  return <section className={`project-demo showcase-art demo-${kind}`} aria-label={`${name} interactive concept preview`}>
    <span className="demo-caption">Interactive concept preview</span><Demo/>
  </section>;
}
