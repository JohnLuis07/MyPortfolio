"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Code2, Compass, Database, Film, Gamepad2, GraduationCap, Layers, Menu, NotebookPen, Route, ScanFace, Smartphone, Sprout, Warehouse, X } from "lucide-react";
import TerminalStage from "@/components/portfolio/terminal-stage";
import ProjectDemo from "@/components/portfolio/project-demo";
import PortfolioSearch from "@/components/portfolio/portfolio-search";

const github = "https://github.com/JohnLuis07";
const linkedin = "https://ph.linkedin.com/in/john-luis-magtoto-872a74192";
const resume = "https://www.canva.com/design/DAHUhJiJHX8/hMYW1SOQ9iVpcg0Ue8SptQ/edit";

const experience = [
  { title: "Core mobile engineering", icon: Smartphone, tags: ["Android", "Java", "XML"], description: "Led full-stack Android development, implementing complex business logic in Java and designing responsive, high-performance interfaces in XML." },
  { title: "Full-stack web delivery", icon: Layers, tags: ["C# MVC", "HTML", "jQuery", "JavaScript"], description: "Moved between mobile and web teams during critical project phases. Delivered front-end views with HTML, jQuery, and JavaScript, alongside scalable server-side features in C# MVC." },
  { title: "Enterprise warehouse systems", icon: Warehouse, tags: ["WMS", "RBAC", "Oracle", "PostgreSQL"], description: "Architected and maintained mobile modules for receiving and inbound tracking, directed put-away, pallet and case handling, and outbound dispatch. Implemented role-based access for operators, supervisors, and administrators, backed by Oracle and PostgreSQL data operations." },
  { title: "Agriculture technology", icon: Sprout, tags: ["Crop lifecycle", "Mapping", "Analytics"], description: "Developed mobile features for agricultural platforms, giving farmers digital tools for crop lifecycle tracking, farm location mapping, activity logs, and expense and revenue analytics." },
  { title: "Data & cross-functional delivery", icon: Database, tags: ["Oracle", "PostgreSQL", "pgAdmin"], description: "Managed database schemas and integrations to support reliable workflows. Bridged mobile and web development teams to meet urgent delivery milestones." },
];

const toolkit = [
  { title: "Enterprise Android", note: "Professional experience", items: ["Java", "XML", "Android"] },
  { title: "Full-stack web", note: "Professional experience", items: ["C# MVC", "HTML", "jQuery", "JavaScript"] },
  { title: "Data & operations", note: "Professional experience", items: ["Oracle", "PostgreSQL", "pgAdmin", "RBAC"] },
  { title: "Academic foundation", note: "University of the Philippines", items: ["Python", "C", "C++", "Assembly", "React", "Node.js", "Express.js", "MongoDB"] },
  { title: "Selected projects", note: "Featured GitHub work", items: ["TypeScript", "JavaScript", "Java", "C#"] },
  { title: "Currently exploring", note: "Continuing development", items: ["Flutter", "Firebase"] },
];

const toolkitDetails = [
  "Native Android interfaces and business logic for enterprise workflows, built with Java and XML.",
  "Client-side views and server-side features, bringing HTML, JavaScript, jQuery, and C# MVC together.",
  "Database schemas, integrations, and role-based access for warehouse and operational systems.",
  "Computer Science foundations from the University of the Philippines, spanning systems programming and full-stack web development.",
  "Explore the selected web, mobile, and game projects below to see these languages in practice.",
  "Continuing to learn cross-platform mobile development and cloud services with Flutter and Firebase.",
];
const background = [
  { label: "In practice", icon: Code2, title: "Engineering that connects.", text: "From warehouse floors to farm operations, I build the mobile and web tools that help people get things done.", tags: ["Enterprise systems", "Android & web", "Data operations"] },
  { label: "Foundation", icon: GraduationCap, title: "Curiosity, backed by fundamentals.", text: "A Computer Science graduate from the University of the Philippines, with a foundation in systems programming, algorithms, and web development.", tags: ["University of the Philippines", "Computer Science"] },
  { label: "Up next", icon: Compass, title: "Always a little further.", text: "Exploring Flutter and Firebase while building on professional experience across mobile, web, and databases.", tags: ["Flutter", "Firebase", "Cross-platform"] },
];

const projects = [
  { name: "Magsasakay", language: "JavaScript", category: "Web", number: "01", description: "Explore the Magsasakay project, its code, and implementation in the shared GitHub repository.", visual: "transport", repo: "KristianLyle/Magsasakay", label: "MAGSASAKAY", tagline: "The journey starts here.", icon: Route },
  { name: "UP-Tap", language: "JavaScript", category: "Web", number: "02", description: "An attendance management system built for the UP System, using facial recognition and RFID scanning for efficient attendance recording.", visual: "attendance", repo: "HelloCigar/UP-Tap", label: "UP / TAP", tagline: "Scan. Tap. Recorded.", icon: ScanFace },
  { name: "Italian Brainrot 2D", language: "C#", category: "Games", number: "03", description: "A 2D game project written in C#. Explore the game’s source code in the shared repository.", visual: "game", repo: "kanon0930/Italian-Brainrot-2D", label: "ITALIAN BRAINROT", tagline: "Enter the pixelverse.", icon: Gamepad2 },
  { name: "Stride", language: "TypeScript", category: "Web", number: "04", description: "A productivity web app connecting academic study and professional workflows through structured notes, Pomodoro timers, and task batching.", visual: "productivity", repo: "JohnLuis07/Stride", label: "stride.", tagline: "Make room for deep work.", icon: NotebookPen },
  { name: "Stride Android", language: "Java", category: "Mobile", number: "05", description: "The Android version of Stride, written in Java. Explore the mobile application and its implementation on GitHub.", visual: "mobile", repo: "JohnLuis07/Stride-Android", label: "stride / android", tagline: "Your next step. Anywhere.", icon: Smartphone },
  { name: "CINESTREAM", language: "TypeScript", category: "Web", number: "06", description: "A TypeScript movie-streaming project. Browse the repository to explore its interface and implementation.", visual: "cinema", repo: "JohnLuis07/CINESTREAM", label: "CINESTREAM", tagline: "A cinematic interface.", icon: Film },
];

const chapters = [
  {id:"home",label:"Introduction"}, {id:"about",label:"Background"}, {id:"stack",label:"Skills"},
  {id:"projects",label:"Projects"}, {id:"contact",label:"Contact"}
];
const colors = ["#276b64","#926545","#67488c","#755b7d","#356d81","#985644"];
const entries = [
  ...chapters.map(ch => ({title:ch.label,detail:"Chapter",keywords:ch.id,href:"#"+ch.id})),
  ...projects.map(p => ({title:p.name,detail:"Project",keywords:p.language+" "+p.description,href:"#projects",repo:p.repo})),
  ...experience.map((item,i)=>({title:item.title,detail:"Experience",keywords:item.tags.join(" "),href:"#experience-"+i}))
];

export default function Home() {
  const [chapter,setChapter]=useState(0);
  const [skill,setSkill]=useState(0);
  const [project,setProject]=useState(3);
  const [menu,setMenu]=useState(false);
  const [selection,setSelection]=useState<number|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const selected=projects[project], group=toolkit[skill];
  const screens=[
    {title:"Digital Reality",lines:["John Luis Magtoto","Android & full-stack","Explore background"],accent:"#65567c"},
    {title:"Field notes",lines:["University of the Philippines","Nabas, Aklan","Explore skills"],accent:"#626d76"},
    {title:group.title,lines:[group.items.join(" / "),"Next skill group"],accent:"#596e78",chips:group.items},
    {title:selected.name,lines:[selected.language,selected.category,"Open project"],accent:colors[project],motif:selected.visual},
    {title:"Connect",lines:["John Luis Magtoto","Open LinkedIn"],accent:"#7a626b"}
  ];
  useEffect(()=>{
    const scenes=chapters.map(ch=>document.getElementById(ch.id)!);
    const update=()=>{let next=0;scenes.forEach((el,i)=>{if(el.getBoundingClientRect().top<=innerHeight*.48)next=i;});setChapter(next);};
    update();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
    return ()=>{window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
  },[]);
  useEffect(()=>{
    const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")setMenu(false);};
    document.addEventListener("keydown",onKey);return ()=>document.removeEventListener("keydown",onKey);
  },[]);
  const hasSelection=selection!==null;
  useEffect(()=>{if(hasSelection && !dialog.current?.open)dialog.current?.showModal();},[hasSelection]);
  const open=(index:number)=>setSelection(index);
  const stepExhibit=(direction:number)=>{
    if(chapter===2)setSkill(current=>(current+direction+toolkit.length)%toolkit.length);
    else if(chapter===3)setProject(current=>(current+direction+projects.length)%projects.length);
    else location.hash=chapters[(chapter+direction+chapters.length)%chapters.length].id;
  };
  const activate=()=>{
    if(chapter===2)setSkill((skill+1)%toolkit.length);
    else if(chapter===3)open(project);
    else if(chapter===4)window.open(linkedin,"_blank","noopener,noreferrer");
    else location.hash=chapters[chapter+1].id;
  };
  const view=selection===null?null:projects[selection];
  return <div className="digital-reality">
    <a href="#main-content" className="skip-link">Skip to content</a>
    <header className="reel-header">
      <a href="#home" className="reel-brand" aria-label="John Luis Magtoto home"><span>jl.</span> Digital Reality</a>
      <nav id="reel-nav" className={menu?"is-open":""} aria-label="Chapters">
        {chapters.slice(1).map((ch,i)=><a key={ch.id} href={"#"+ch.id} aria-current={chapter===i+1?"location":undefined} onClick={()=>setMenu(false)}>{ch.label}</a>)}
      </nav>
      <PortfolioSearch entries={entries} onProject={repo=>{const i=projects.findIndex(p=>p.repo===repo);if(i>=0){setProject(i);open(i);}}}/>
      <button className="reel-menu" aria-label="Toggle chapters" aria-expanded={menu} aria-controls="reel-nav" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
    </header>
    <TerminalStage screen={screens[chapter]} onActivate={activate} onStep={stepExhibit}/>
    <main id="main-content" tabIndex={-1}>
      <section id="home" className="reel-scene reel-hero">
        <div className="reel-copy">
          <p className="reel-label">Android & full-stack developer</p>
          <h1>John Luis<br/><em>Magtoto.</em></h1>
          <p className="reel-intro">I build Android apps and full-stack web tools that make complex workflows easier to use.</p>
          <div className="reel-actions"><a className="reel-primary" href="#projects">Explore projects <ArrowDown size={16}/></a><a href={resume} target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={15}/></a></div>
          <small className="reel-location">Nabas, Aklan · Philippines</small>
        </div>
      </section>
      <section id="about" className="reel-scene"><div className="reel-copy">
        <p className="reel-label">Background & experience</p><h2>Behind the <em>work.</em></h2>
        {background.map(item=><p key={item.label}>{item.text}</p>)}
        <div className="reel-index">{experience.map((item,i)=><details key={item.title} id={"experience-"+i}><summary>{item.title}</summary><p>{item.description}</p><small>{item.tags.join(" · ")}</small></details>)}</div>
        <a className="reel-link" href={linkedin} target="_blank" rel="noreferrer">Experience on LinkedIn <ArrowUpRight size={15}/></a>
      </div></section>
      <section id="stack" className="reel-scene"><div className="reel-copy">
        <p className="reel-label">Skills & technologies</p><h2>The <em>toolkit.</em></h2>
        <div className="reel-tabs" role="group" aria-label="Skill categories">{toolkit.map((item,i)=><button key={item.title} aria-pressed={skill===i} onClick={()=>setSkill(i)}>{item.title}</button>)}</div>
        <div className="reel-feature" aria-live="polite"><small>{group.note}</small><h3>{group.items.join(" · ")}</h3><p>{toolkitDetails[skill]}</p></div>
      </div></section>
      <section id="projects" className="reel-scene"><div className="reel-copy">
        <p className="reel-label">Selected projects</p><h2>On <em>display.</em></h2>
        <div className="reel-projects" role="group" aria-label="Select a project">{projects.map((p,i)=><button key={p.repo} aria-pressed={project===i} onClick={()=>setProject(i)}>{p.name}<small>{p.category}</small></button>)}</div>
        <div className="reel-feature" key={selected.repo}><small>{selected.language}</small><h3>{selected.name}</h3><p>{selected.description}</p><button className="reel-primary" onClick={()=>open(project)}>Explore project <ArrowUpRight size={15}/></button></div>
      </div></section>
      <section id="contact" className="reel-scene"><div className="reel-copy">
        <p className="reel-label">Contact</p><h2>Let’s <em>connect.</em></h2><p>Have a project in mind? Get in touch about an idea, a collaboration, or an opportunity.</p>
        <div className="reel-actions"><a className="reel-primary" href={linkedin} target="_blank" rel="noreferrer">Open LinkedIn <ArrowUpRight size={16}/></a><a href={github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15}/></a><a href={resume} target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={15}/></a></div>
      </div></section>
    </main>
    <div className="reel-progress" aria-label="Exhibition chapters">{chapters.map((ch,i)=><a key={ch.id} href={"#"+ch.id} aria-label={ch.label} aria-current={chapter===i?"location":undefined}/>)}</div>
    <dialog ref={dialog} className="project-dialog" aria-labelledby="project-dialog-title" onClick={e=>{if(e.target===dialog.current)dialog.current.close();}} onClose={()=>setSelection(null)}>
      {view&&<div className="dialog-body"><button className="dialog-close" aria-label="Close project details" onClick={()=>dialog.current?.close()}><X/></button>
        <div className="dialog-cover" key={view.repo}><ProjectDemo kind={view.visual} name={view.name}/></div>
        <div className="dialog-story"><small>{view.category} · {view.language}</small><h2 id="project-dialog-title">{view.name}</h2><p>{view.description}</p><a className="reel-primary" href={"https://github.com/"+view.repo} target="_blank" rel="noreferrer">Explore on GitHub <ArrowUpRight size={15}/></a></div>
        <div className="dialog-pagination"><button onClick={()=>setSelection(((selection??0)+projects.length-1)%projects.length)}><ChevronLeft/>Previous</button><span>{(selection??0)+1} / {projects.length}</span><button onClick={()=>setSelection(((selection??0)+1)%projects.length)}>Next<ChevronRight/></button></div>
      </div>}
    </dialog>
  </div>;
}
