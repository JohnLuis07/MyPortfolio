"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

export type ScreenContent = { title: string; lines: string[]; accent: string; motif?: string; chips?: string[] };
type CameraView = "guided" | "display" | "keyboard";
type StageProps = { screen: ScreenContent; onActivate: () => void; onStep: (direction: number) => void };

export default function TerminalStage({screen,onActivate,onStep}: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const [view,setView] = useState<CameraView>("guided");
  const cameraView = useRef<CameraView>("guided");
  const step = useRef(onStep);
  useEffect(()=>{step.current=onStep;},[onStep]);
  const action = useRef(onActivate);
  useEffect(()=>{action.current=onActivate;},[onActivate]);
  const latest = useRef(screen);
  const repaint = useRef<(() => void) | null>(null);
  const reset = useRef<(() => void) | null>(null);
  const [status,setStatus] = useState("loading");
  useEffect(() => { latest.current = screen; repaint.current?.(); },[screen]);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const [T,{RoundedBoxGeometry},{RoomEnvironment}] = await Promise.all([
        import("three"),import("three/addons/geometries/RoundedBoxGeometry.js"),import("three/addons/environments/RoomEnvironment.js")
      ]);
      if (disposed) return;
      const mobile = matchMedia("(max-width: 760px)");
      const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      const renderer = new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
      node.appendChild(renderer.domElement);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      renderer.shadowMap.type = T.PCFShadowMap;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      const scene = new T.Scene(), camera = new T.PerspectiveCamera(33,1,.1,60);
      const pmrem = new T.PMREMGenerator(renderer), room = new RoomEnvironment(), env = pmrem.fromScene(room,.035);
      scene.environment = env.texture; room.dispose(); pmrem.dispose();
      const model = new T.Group(); scene.add(model);
      const metal = (color:number,metalness:number,roughness:number) => new T.MeshStandardMaterial({color,metalness,roughness});
      const enamel = metal(0xd5cbdc,.52,.28), edge=metal(0xc3bec6,.89,.22), charcoal=metal(0x211e2d,.48,.3), keys=metal(0x494453,.28,.38), accent=metal(0x937ac2,.52,.27);
      function block(w:number,h:number,d:number,r:number,x:number,y:number,z:number,mat:import("three").Material,parent=model) {
        const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),mat);
        mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
      }
      const tubes=(points:number[][],radius:number,mat:import("three").Material) => {
        const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p as [number,number,number])));
        const mesh=new T.Mesh(new T.TubeGeometry(curve,80,radius,8,false),mat); model.add(mesh);
      };
      // Die-cast desktop chassis, inset front seam, raised feet and machined side vents.
      block(3.9,.22,2.72,.09,0,.17,.12,charcoal);
      block(4,.45,2.8,.12,0,.43,.12,enamel);
      for(const x of [-1.65,1.65]) for(const z of [-.88,1.15]) block(.37,.13,.36,.04,x,.07,z,charcoal);
      block(3.46,2.32,1,.18,-.13,1.82,-.58,enamel);
      block(3.19,2.07,.13,.12,-.13,1.82,-.052,edge);
      block(3.08,1.96,.16,.11,-.13,1.82,.015,charcoal);
      const textures: import("three").Texture[]=[];
      function canvasMap(w:number,h:number) {
        const c=document.createElement("canvas"); c.width=w; c.height=h;
        const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
        return {ctx:c.getContext("2d")!,tex};
      }
      // A service bay slides out of the chassis for the skills chapter.
      const bay=new T.Group();model.add(bay);
      const board=metal(0x34464c,.44,.46), trace=metal(0xb99b6c,.76,.29);
      block(1.82,.13,1.68,.05,0,0,0,edge,bay);
      block(1.66,.06,1.52,.03,0,.09,0,board,bay);
      const plates=Array.from({length:3},(_,i)=>{
        const z=-.47+i*.48;
        block(.98,.08,.32,.025,0,.16,z,charcoal,bay);
        for(const side of [-1,1])for(let pin=0;pin<5;pin++){
          block(.21,.017,.023,.004,side*.58,.128,z+(pin-2)*.057,trace,bay);
        }
        const label=canvasMap(256,64);
        const surface=new T.Mesh(new T.PlaneGeometry(.86,.216),new T.MeshBasicMaterial({map:label.tex,toneMapped:false}));
        surface.rotation.x=-Math.PI/2;surface.position.set(0,.203,z);bay.add(surface);return label;
      });
      for(let i=0;i<7;i++)block(.015,.006,1.28,.002,-.76+i*.014,.124,0,trace,bay);
      bay.position.set(.9,.32,.04);bay.visible=false;
      const display=canvasMap(768,460);
      const glass=new T.MeshBasicMaterial({map:display.tex,toneMapped:false});
      const screenMesh=new T.Mesh(new T.PlaneGeometry(2.84,1.7),glass);
      screenMesh.position.set(-.13,1.82,.103);model.add(screenMesh);
      let dirty = true;
      let screenChange=0;
      const paint=()=>{
        dirty = true;
        const {title,lines,accent:ink,motif,chips}=latest.current, ctx=display.ctx;
        const wash=ctx.createLinearGradient(0,460,768,0);wash.addColorStop(0,"#1c192f");wash.addColorStop(1,ink);
        ctx.fillStyle=wash;ctx.fillRect(0,0,768,460);
        ctx.strokeStyle="#ffffff38";ctx.lineWidth=2;
        for(let i=0;i<24;i++){
          ctx.beginPath();ctx.moveTo(340,395+i*4);ctx.bezierCurveTo(480,390-i*8,525,95+i*4,820,65+i*7);ctx.stroke();
        }
        ctx.save();
        ctx.translate(605,202);ctx.strokeStyle="#fff9";ctx.fillStyle="#fff6";ctx.lineWidth=5;
        if(motif==="transport"){
          ctx.beginPath();ctx.moveTo(-95,75);ctx.lineTo(-45,75);ctx.lineTo(-45,-36);ctx.lineTo(60,-36);ctx.lineTo(60,-82);ctx.stroke();
          for(const [x,y] of [[-95,75],[-45,-36],[60,-82]]){ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();}
        }else if(motif==="attendance"){
          ctx.strokeRect(-80,-66,158,128);ctx.beginPath();ctx.arc(0,-18,27,0,Math.PI*2);ctx.stroke();ctx.fillRect(-70,25,140,5);
        }else if(motif==="game"){
          for(let i=0;i<8;i++) {ctx.fillRect(-92+i*23,75-(i%3)*22,22,12);ctx.fillRect(-70+i*19,-72+(i%4)*17,6,6);}
        }else if(motif==="productivity"){
          ctx.beginPath();ctx.arc(0,0,70,-1.5,4.1);ctx.stroke();ctx.font="30px monospace";ctx.fillText("25:00",-44,10);
        }else if(motif==="mobile"){
          ctx.strokeRect(-44,-85,88,170);ctx.fillRect(-24,-53,45,5);ctx.fillRect(-24,-35,32,5);ctx.fillRect(-15,65,30,4);
        }else if(motif==="cinema"){
          for(let i=0;i<3;i++){ctx.strokeRect(-84+i*53,-65+i%2*15,46,104);ctx.fillRect(-80+i*53,55,35,5);}
        }
        ctx.restore();
        if(chips)plates.forEach(({ctx,tex},i)=>{
          ctx.fillStyle="#282730";ctx.fillRect(0,0,256,64);
          ctx.fillStyle="#f4ece6";ctx.font="24px monospace";ctx.textAlign="center";
          ctx.fillText(chips[i] || title,128,40,228);tex.needsUpdate=true;
        });
        ctx.fillStyle="#faf4ff";ctx.font="20px monospace";ctx.fillText("DIGITAL REALITY",40,53);
        ctx.font="bold 68px sans-serif";ctx.fillText(title,37,209,motif?485:695);
        ctx.font="24px monospace";lines.slice(0,3).forEach((line,i)=>ctx.fillText(line,41,275+i*36,680));
        display.tex.needsUpdate=true;screenChange=performance.now();
      }; repaint.current=paint;paint();
      // A single keyed geometry is instanced across the keyboard.
      const keyGeometry=new RoundedBoxGeometry(.217,.09,.176,2,.022);
      const keycaps=new T.InstancedMesh(keyGeometry,keys,40), matrix=new T.Object3D();
      for(let i=0;i<40;i++){ matrix.position.set(-1.57+(i%10)*.254,.717,.38+Math.floor(i/10)*.238);matrix.updateMatrix();keycaps.setMatrixAt(i,matrix.matrix);}
      keycaps.castShadow=true;model.add(keycaps);
      block(1.37,.092,.17,.025,-.48,.717,1.33,keys);
      const legends=canvasMap(960,400);legends.ctx.font="29px monospace";legends.ctx.fillStyle="#eee5f3";
      ["1234567890","QWERTYUIOP","ASDFGHJKL;","ZXCVBNM,./"].forEach((row,y)=>[...row].forEach((letter,x)=>legends.ctx.fillText(letter,x*96+37,y*100+60)));
      const print=new T.Mesh(new T.PlaneGeometry(2.54,.952),new T.MeshBasicMaterial({map:legends.tex,transparent:true,depthWrite:false}));print.rotation.x=-Math.PI/2;print.position.set(-.427,.764,.737);model.add(print);
      const ventGeom=new T.BoxGeometry(.018,.055,.59),vents=new T.InstancedMesh(ventGeom,charcoal,18);
      for(let i=0;i<18;i++){matrix.position.set(1.604,1.33+i*.072,-.6);matrix.updateMatrix();vents.setMatrixAt(i,matrix.matrix);}model.add(vents);
      const controls = ["previous","open","next"] as const;
      const switches = controls.map((command,i)=>{
        const key=block(.46,.13,.23,.035,1.34,.74,.76+i*.28,i===1?accent:charcoal);
        key.userData.command=command;
        const glyph=canvasMap(128,64);
        glyph.ctx.fillStyle="#f8f3ff";glyph.ctx.font="bold 40px sans-serif";glyph.ctx.textAlign="center";
        glyph.ctx.fillText(["‹","↵","›"][i],64,46);
        const face=new T.Mesh(new T.PlaneGeometry(.4,.20),new T.MeshBasicMaterial({map:glyph.tex,transparent:true,depthWrite:false}));
        face.rotation.x=-Math.PI/2;face.position.y=.066;key.add(face);return key;
      });
      screenMesh.userData.command="open";
      const dial=new T.Group();dial.position.set(1.34,.76,.22);model.add(dial);
      const knob=new T.Mesh(new T.CylinderGeometry(.225,.245,.16,48),edge);dial.add(knob);
      dial.userData.command="dial";
      block(.035,.012,.155,.005,0,.086,-.06,charcoal,dial);
      const grooves=new T.InstancedMesh(new T.BoxGeometry(.008,.105,.012),charcoal,48);
      for(let i=0;i<48;i++){const angle=i*Math.PI/24;matrix.position.set(.232*Math.sin(angle),0,.232*Math.cos(angle));matrix.rotation.y=angle;matrix.updateMatrix();grooves.setMatrixAt(i,matrix.matrix);}
      dial.add(grooves);
      let dialAngle=0,pressedKey=-1,pressTime=0;
      for(const x of [-1.8,1.8])for(const z of [-1.07,1.32]) {
        const screw=new T.Mesh(new T.CylinderGeometry(.052,.052,.016,14),edge);screw.position.set(x,.66,z);model.add(screw);block(.06,.006,.011,.002,x,.672,z,charcoal);
      }
      tubes([[1.92,.32,-.65],[2.45,.28,-.68],[2.62,.08,-1.22],[2.18,.06,-1.85],[1.5,.06,-2.2],[.75,.05,-2.8]],.055,charcoal);
      const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.14}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
      scene.add(new T.HemisphereLight(0xfff7ff,0x524562,1.45));
      const key=new T.DirectionalLight(0xffecdb,4);key.position.set(-3,7,4);key.castShadow=true;key.shadow.mapSize.setScalar(mobile.matches?512:1024);key.shadow.normalBias=.025;scene.add(key);
      const rim=new T.DirectionalLight(0xb5acff,3);rim.position.set(4,3,-4);scene.add(rim);
      const shots=[
        [4.7,3.2,6.4,0,1.24,0],[-3.6,2.6,6.4,-.15,1.52,-.35],
        [3.9,3.8,3.4,1.45,.65,.25],[1.2,2.08,5.5,-.1,1.65,-.12],[4.5,2.85,6.3,0,1.15,0]
      ];
      let starts:number[]=[], frame=0,last=0,quality=1,slow=0,yaw=0,pitch=0,mx=0,my=0,drag=false,moved=0,px=0,py=0;
      const canvas=renderer.domElement, aim=new T.Vector3(),target=new T.Vector3(),pos=new T.Vector3(),up=new T.Vector3(0,1,0);
      const resize=()=>{dirty=true;const {width,height}=node.getBoundingClientRect();renderer.setPixelRatio(Math.min(devicePixelRatio,mobile.matches?1.25:1.65)*quality);renderer.setSize(width,height,false);camera.aspect=width/Math.max(height,1);camera.updateProjectionMatrix();starts=Array.from(document.querySelectorAll<HTMLElement>(".reel-scene")).map(el=>el.getBoundingClientRect().top+scrollY);};
      const observer=new ResizeObserver(resize);observer.observe(node);observer.observe(document.body);resize();
      const pointer=new T.Vector2(),ray=new T.Raycaster();
      const pick=(e:PointerEvent)=>{
        const r=canvas.getBoundingClientRect();
        pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
        ray.setFromCamera(pointer,camera);
        const first=ray.intersectObject(model,true).find(hit=>hit.object.visible && (!hit.object.parent || hit.object.parent.visible));
        let object=first?.object;
        while(object && !object.userData.command && object!==model) object=object.parent ?? undefined;
        return object?.userData.command as string | undefined;
      };
      let held:string|undefined,dialTravel=0;
      const turn=(direction:number)=>{dialAngle+=direction*Math.PI/5;step.current(direction);dirty=true;};
      const down=(e:PointerEvent)=>{
        if(!e.isPrimary || e.button!==0)return;
        held=pick(e);drag=true;moved=0;dialTravel=0;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId);
      };
      const move=(e:PointerEvent)=>{
        if(!e.isPrimary)return;
        const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;
        if(drag){
          moved+=Math.abs(dx)+Math.abs(dy);
          if(held==="dial"){
            dialTravel+=dx-dy;
            if(Math.abs(dialTravel)>=30){turn(Math.sign(dialTravel));dialTravel=0;}
          }else{yaw+=dx*.009;pitch=T.MathUtils.clamp(pitch+dy*.004,-.25,.35);}
        }else{
          mx=(px/innerWidth-.5)*.13;my=(py/innerHeight-.5)*.08;
          const command=pick(e);
          canvas.style.cursor=command?"pointer":"grab";
          canvas.title=command==="dial"?"Drag the dial to browse":command==="previous"?"Previous":command==="next"?"Next":command==="open"?latest.current.lines.at(-1) ?? "Open":"Drag to rotate";
        }
      };
      const end=(e:PointerEvent)=>{
        if(!e.isPrimary)return;
        if(drag && moved<6 && e.type==="pointerup" && held && held===pick(e)){
          pressedKey=controls.findIndex(value=>value===held);pressTime=performance.now();
          if(held==="open")action.current();else turn(held==="previous"?-1:1);
        }
        drag=false;held=undefined;
      };
      canvas.tabIndex=0;
      canvas.setAttribute("role","group");
      canvas.setAttribute("aria-label","3D terminal. Use left and right arrow keys to rotate, Home to reset, or Enter to activate the display.");
      canvas.onkeydown=e=>{
        if(["ArrowLeft","ArrowRight","Home","Enter"].includes(e.key)) e.preventDefault();
        if(e.key==="ArrowLeft")yaw-=.18;
        if(e.key==="ArrowRight")yaw+=.18;
        if(e.key==="Home")reset.current?.();
        if(e.key==="Enter")action.current();
      };
      canvas.onpointerdown=down;canvas.onpointermove=move;canvas.onpointerup=end;canvas.onpointercancel=end;
      reset.current=()=>{yaw=0;pitch=0;mx=0;my=0;};
      let previousShot=-1;const startTime=performance.now();
      const animate=(now:number)=>{
        frame=requestAnimationFrame(animate);if(document.hidden)return;
        const dt=last?now-last:16;last=now;
        if(dt>35&&dt<1500)slow++;else slow=Math.max(0,slow-1);
        if(slow>25&&quality>.6){quality=Math.max(.6,quality-.15);slow=0;resize();}
        const y=scrollY+innerHeight*(mobile.matches ? .49 : .12);let i=starts.findLastIndex(v=>v<=y);i=Math.max(0,i);
        const next=Math.min(i+1,4), t=reduced.matches?0:T.MathUtils.smoothstep((y-starts[i])/Math.max(1,starts[next]-starts[i]),.25,1);
        if(i!==previousShot){reset.current?.();previousShot=i;}
        const extension=i===1?t:i===2?1-t:0;
        const bayX=.9+extension*1.98;
        if(Math.abs(bay.position.x-bayX)>.001)dirty=true;
        bay.position.x=bayX;bay.visible=extension>.035;
        const detail=cameraView.current==="display"?[.7,2.1,4.65,-.13,1.78,0]:
          cameraView.current==="keyboard"?[2.35,3.55,3.3,.35,.72,.62]:null;
        const a=shots[i],b=shots[next],v=(k:number)=>detail?detail[k]:T.MathUtils.lerp(a[k],b[k],t);
        if(Math.abs(dial.rotation.y-dialAngle)>.001){
          dial.rotation.y=T.MathUtils.lerp(dial.rotation.y,dialAngle,reduced.matches?1:.26);dirty=true;
        }
        if(pressedKey>=0){
          const age=now-pressTime;
          switches[pressedKey].position.y=.74-(reduced.matches?0:.045*Math.max(0,1-age/170));
          dirty=true;if(age>=170)pressedKey=-1;
        }
        target.set(v(3),v(4),v(5));pos.set(v(0),v(1),v(2)).sub(target);
        const reveal=reduced.matches?0:Math.max(0,1-(now-startTime)/1500)**2;
        const settle = reduced.matches ? 0 : Math.max(0,1-(now-screenChange)/650)**2;
        pos.multiplyScalar(1+.045*settle);
        pos.applyAxisAngle(up,yaw+(reduced.matches?0:mx)+reveal*.32);pos.y+=pitch*3+(reduced.matches?0:my)+reveal*.8;
        pos.multiplyScalar(Math.max(1,1.36/camera.aspect)*(1+reveal*.15)).add(target);
        const blend=reduced.matches||now-startTime<60?1:1-Math.exp(-Math.min(dt,.1*1000)/105);
        if (dirty || camera.position.distanceToSquared(pos) > .0000002 || aim.distanceToSquared(target) > .0000002) {
          camera.position.lerp(pos,blend);aim.lerp(target,blend);camera.lookAt(aim);
          renderer.render(scene,camera);dirty=false;
        }
      };
      const lost=(e:Event)=>{e.preventDefault();setStatus("fallback");cancelAnimationFrame(frame);};
      canvas.addEventListener("webglcontextlost",lost);frame=requestAnimationFrame(animate);setStatus("ready");
      cleanup=()=>{cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener("webglcontextlost",lost);canvas.remove();repaint.current=null;reset.current=null;scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>m.dispose());}});textures.forEach(t=>t.dispose());env.dispose();renderer.dispose();};
    })().catch(()=>{if(!disposed)setStatus("fallback");});
    return ()=>{disposed=true;cleanup();};
  },[]);
  return <aside className="reel-stage" data-status={status} aria-label="Digital Reality studio">
    <div ref={host} className="reel-render"/>
    {status!=="ready" && <div className="terminal-poster" role="img" aria-label="Lavender desktop terminal with a machined keyboard and integrated display"/>}
    {status==="ready" && view==="keyboard" && <p className="reel-control-hint">Turn the dial to browse. Press ↵ to open.</p>}
    <div className="reel-stage-tools">{status==="ready" && <><label className="reel-lens"><span className="sr-only">Camera view</span>
        <select aria-label="Camera view" value={view} onChange={e=>{
          const next=e.target.value as CameraView;cameraView.current=next;setView(next);reset.current?.();
        }}><option value="guided">Guided camera</option><option value="display">Display detail</option><option value="keyboard">Keyboard detail</option></select>
      </label><button onClick={()=>{cameraView.current="guided";setView("guided");reset.current?.();}} aria-label="Reset camera"><RotateCcw size={16}/></button></>}
      <button onClick={onActivate}>{screen.lines.at(-1)}</button></div>
  </aside>;
}
