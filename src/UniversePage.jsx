import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useNavigate } from 'react-router-dom';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const DESTINATIONS = [
  { id:'sun', name:'Nuestro nuevo comienzo ☼', affection:'ILUSIÓN', text:'Que este 2027 nos encuentre con salud, calma y valentía para cumplir nuestros sueños. Deseo que tengas muchos motivos para sonreír, que cada día te acerque a lo que anhelas y que podamos compartir muchos recuerdos felices.', position:[0,0,0] },
  { id:'mercury', name:'Mercurio', affection:'ADMIRACIÓN', text:'Admiro tu forma de ser, tus detalles y esa manera tan tuya de hacer especial lo cotidiano.', position:[-4,0,0] },
  { id:'venus', name:'Venus', affection:'TERNURA', text:'Que nunca nos falten los gestos pequeños, las palabras bonitas y la ternura de cuidarnos.', position:[-6,0,0] },
  { id:'earth', name:'La Tierra', affection:'CONFIANZA', text:'Quiero que siempre podamos hablar, escucharnos y encontrar tranquilidad el uno en el otro.', position:[-8,0,0] },
  { id:'mars', name:'Marte', affection:'VALENTÍA', text:'Que tengamos fuerza para superar los días difíciles y celebrar juntos cada pequeño logro.', position:[-10,0,0] },
  { id:'jupiter', name:'Júpiter', affection:'GENEROSIDAD', text:'Que siempre tengamos un corazón generoso para celebrar los logros del otro, apoyarnos y compartir lo que nos hace felices.', position:[-22,0,0] },
  { id:'saturn', name:'Saturno', affection:'PARA SIEMPRE', text:'Que el tiempo nos regale historias bonitas, paciencia para crecer y razones para seguir eligiéndonos cada día.', position:[-31,0,0] },
  { id:'uranus', name:'Urano', affection:'ESPERANZA', text:'Que nunca perdamos la esperanza ni la ilusión de construir nuevos sueños y descubrir lugares juntos.', position:[-38,0,0] },
  { id:'neptune', name:'Neptuno', affection:'SUEÑOS', text:'Que nuestros sueños sigan viajando lejos y que siempre encontremos motivos para mirar hacia el futuro con ilusión.', position:[-44,0,0] },
  { id:'ruth', name:'Ruth · Cáncer ♋', affection:'DULZURA', text:'Ruth, naciste el 23 de junio de 1999 bajo el signo de Cáncer. Eres la más hermosa; tu luz, tu ternura y tu forma de ser hacen que este universo sea más bonito. Deseo que este año te traiga salud, paz, alegría y que todos tus sueños encuentren su camino. Nunca olvides lo especial que eres para mí.', position:[-48,13,-28] },
  { id:'jhilver', name:'Jhilver · Virgo ♍', affection:'LEALTAD', text:'Jhilver, naciste el 9 de septiembre de 1989 bajo el signo de Virgo. Te cuidaré siempre. Que este año me encuentre creciendo, aprendiendo y construyendo a tu lado momentos que valga la pena recordar.', position:[48,13,-28] },
  { id:'together', name:'Ruth y Jhilver · Nuestro cielo ♥', affection:'AMOR', text:'Siempre con confianza y transparencia llegaremos lejos. Te quiero un montón. Que este 2027 nos regale motivos para sonreír, sueños por cumplir y muchos recuerdos bonitos juntos.', position:[0,-22,-48] }
];

export default function UniversePage() {
  const mountRef = useRef(null);
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [fly, setFly] = useState(false);
  const [cometMessage, setCometMessage] = useState(false);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#030611');
    scene.fog = new THREE.FogExp2('#030611', .0035);
    const camera = new THREE.PerspectiveCamera(60, host.clientWidth/host.clientHeight, .1, 1200);
    camera.position.set(0, 15, 34);
    const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = .06;
    controls.minDistance = 7; controls.maxDistance = 150;
    controls.rotateSpeed = .55; controls.zoomSpeed = .8;
    controls.enablePan = true; controls.autoRotate = true; controls.autoRotateSpeed = .22;
    controls.touches.ONE = THREE.TOUCH.ROTATE;
    controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;

    scene.add(new THREE.AmbientLight(0x9aa7ff, .7));
    const sunLight = new THREE.PointLight(0xffc1a0, 160, 180, 1.5);
    sunLight.position.set(0,0,0); scene.add(sunLight);

    const starPositions = new Float32Array(9000);
    const starColors = new Float32Array(9000);
    const palette = [new THREE.Color('#ffffff'),new THREE.Color('#b9c9ff'),new THREE.Color('#ffd4ec'),new THREE.Color('#d9b5ff')];
    for(let i=0;i<3000;i++){
      const r=100+Math.random()*500, a=Math.random()*Math.PI*2, u=Math.random()*2-1, q=Math.sqrt(1-u*u);
      starPositions[i*3]=r*q*Math.cos(a); starPositions[i*3+1]=r*u; starPositions[i*3+2]=r*q*Math.sin(a);
      const c=palette[Math.floor(Math.random()*palette.length)];
      starColors[i*3]=c.r; starColors[i*3+1]=c.g; starColors[i*3+2]=c.b;
    }
    const starGeo=new THREE.BufferGeometry();
    starGeo.setAttribute('position',new THREE.BufferAttribute(starPositions,3));
    starGeo.setAttribute('color',new THREE.BufferAttribute(starColors,3));
    scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({size:.75,vertexColors:true,sizeAttenuation:true})));

    const sun = new THREE.Mesh(new THREE.SphereGeometry(2.6,48,48),new THREE.MeshBasicMaterial({color:'#ffd29b'}));
    sun.userData={id:'sun',name:'Nuestro nuevo comienzo'};
    scene.add(sun);
    const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture(),color:'#ff9c65',transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
    sunGlow.scale.set(18,18,1); sun.add(sunGlow);

    const planets = [];
    const makeLabelTexture=(word)=>{
      const c=document.createElement('canvas'); c.width=512; c.height=160;
      const ctx=c.getContext('2d');
      ctx.fillStyle='rgba(5,8,25,.78)'; ctx.beginPath(); ctx.roundRect(8,8,496,144,28); ctx.fill();
      ctx.strokeStyle='rgba(255,190,225,.65)'; ctx.lineWidth=3; ctx.stroke();
      ctx.textAlign='center'; ctx.fillStyle='#ffadd2'; ctx.font='bold 38px Arial'; ctx.fillText(word,256,94);
      const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace; return tex;
    };
    const addPlanet=(id,name,radius,distance,color,angle,speed)=>{
      const pivot=new THREE.Group(); scene.add(pivot);
      const mesh=new THREE.Mesh(new THREE.SphereGeometry(radius,40,40),new THREE.MeshStandardMaterial({color,roughness:.78,metalness:.05}));
      mesh.position.set(distance,0,0);
      const info=DESTINATIONS.find(d=>d.id===id);
      mesh.userData={id,name,info};
      pivot.add(mesh);
      if(info && !['ruth','jhilver','together'].includes(id)){
        const label=new THREE.Sprite(new THREE.SpriteMaterial({map:makeLabelTexture(info.affection),transparent:true,depthTest:false}));
        label.position.set(distance,radius+1.05,0); label.scale.set(4.3,1.25,1); pivot.add(label);
      }
      const orbit=new THREE.Mesh(new THREE.TorusGeometry(distance,.012,5,240),new THREE.MeshBasicMaterial({color:'#8b91b8',transparent:true,opacity:.25}));
      orbit.rotation.x=Math.PI/2; scene.add(orbit);
      pivot.rotation.y=angle; planets.push({pivot,mesh,speed});
      return mesh;
    };
    addPlanet('mercury','Mercurio',.25,4.3,'#a8a3a0',.4,.35);
    addPlanet('venus','Venus',.42,6.1,'#e5b78b',1.8,.22);
    addPlanet('earth','Tierra',.48,8.1,'#4f9be8',2.8,.18);
    addPlanet('mars','Marte',.36,10.2,'#d8795f',4.4,.13);
    addPlanet('jupiter','Júpiter',1.35,23,'#d6a77d',1.2,.045);
    addPlanet('saturn','Saturno',.75,31,'#d7c39b',2.1,.025);
    addPlanet('uranus','Urano',.58,38,'#83d7df',4.0,.018);
    addPlanet('neptune','Neptuno',.55,44,'#557be8',5.0,.014);
    const saturn=planets.find(p=>p.mesh.userData.id==='saturn').mesh;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.15,.16,8,80),new THREE.MeshStandardMaterial({color:'#e4cda5',roughness:.8}));
    ring.rotation.x=Math.PI/2.4; saturn.add(ring);

    // Cometa romántico: se activa desde el botón "Ver cometa".
    const comet = new THREE.Group();
    const cometHead = new THREE.Mesh(
      new THREE.SphereGeometry(.48,24,24),
      new THREE.MeshBasicMaterial({color:'#fff4d2'})
    );
    comet.add(cometHead);
    const cometGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map:glowTexture(), color:'#ffe4b5', transparent:true, opacity:1,
      blending:THREE.AdditiveBlending, depthWrite:false
    }));
    cometGlow.scale.set(5,5,1); comet.add(cometGlow);
    const tailGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-10,0,0),new THREE.Vector3(-7,.25,0),
      new THREE.Vector3(-4,.12,0),new THREE.Vector3(-1,0,0)
    ]);
    const cometTail = new THREE.Line(tailGeometry,new THREE.LineBasicMaterial({
      color:'#ffd5ec',transparent:true,opacity:.9
    }));
    comet.add(cometTail);
    comet.visible=false; scene.add(comet);
    let cometStartedAt=0, cometActive=false, cometFrom=new THREE.Vector3(), cometTo=new THREE.Vector3();

    // Constelaciones personales: los nombres viven en el cielo, no sobre los planetas.
    const makeSkyLabel=(title,subtitle,color)=>{
      const c=document.createElement('canvas'); c.width=768; c.height=220;
      const ctx=c.getContext('2d');
      ctx.fillStyle='rgba(5,8,25,.72)';ctx.beginPath();ctx.roundRect(8,8,752,204,32);ctx.fill();
      ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();
      ctx.textAlign='center';ctx.fillStyle='#fff5fb';ctx.font='bold 52px Georgia';ctx.fillText(title,384,95);
      ctx.fillStyle=color;ctx.font='bold 29px Arial';ctx.fillText(subtitle,384,155);
      const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex;
    };
    const constellationPickables=[];
    const addConstellation=(id,center,relativePoints,links,color,title,subtitle)=>{
      const info=DESTINATIONS.find(d=>d.id===id);
      const group=new THREE.Group();group.position.set(...center);scene.add(group);
      const points=relativePoints.map(p=>new THREE.Vector3(...p));
      const linePositions=[];
      links.forEach(([a,b])=>{linePositions.push(...points[a].toArray(),...points[b].toArray());});
      const lineGeo=new THREE.BufferGeometry();lineGeo.setAttribute('position',new THREE.Float32BufferAttribute(linePositions,3));
      const lines=new THREE.LineSegments(lineGeo,new THREE.LineBasicMaterial({color,transparent:true,opacity:.9}));
      group.add(lines);
      points.forEach((p,index)=>{
        const star=new THREE.Mesh(new THREE.SphereGeometry(index === 0 ? 0.34 : 0.22,18,18),new THREE.MeshBasicMaterial({color:0xfff3ff}));
        star.position.copy(p);star.userData={info};group.add(star);constellationPickables.push(star);
        const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture(),color,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));
        glow.position.copy(p);glow.scale.set(2.0,2.0,1);group.add(glow);
      });
      const label=new THREE.Sprite(new THREE.SpriteMaterial({map:makeSkyLabel(title,subtitle,color),transparent:true,depthTest:false}));
      label.position.set(0,5.0,0);label.scale.set(15,4.3,1);group.add(label);
      return group;
    };
    addConstellation('ruth',[-48,13,-28],
      [[-5,-1,0],[-3,2,0],[-1,0,0],[1,2.5,0],[3,1,0],[5,3,0],[6,-.5,0]],
      [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[2,4]],0xffa6d2,'RUTH · CÁNCER ♋','23 JUNIO 1999 · LA MÁS HERMOSA');
    addConstellation('jhilver',[48,13,-28],
      [[-5,2,0],[-3,0,0],[-1,3,0],[1,1,0],[3,3,0],[4,-.5,0],[1,-2,0],[-2,-2.5,0]],
      [[0,1],[1,2],[2,3],[3,4],[4,5],[3,6],[6,7],[7,1]],0xbab0ff,'JHILVER · VIRGO ♍','09 SEPTIEMBRE 1989 · TE CUIDARÉ SIEMPRE');
    addConstellation('together',[0,-22,-48],
      [[-5,0,0],[-3,2,0],[-1,0,0],[1,2,0],[3,0,0],[5,2,0],[0,-2,0]],
      [[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[3,6]],0xffc0df,'RUTH + JHILVER ♥','CONFIANZA · TRANSPARENCIA · AMOR');

    const pickables=[sun,...planets.map(p=>p.mesh),...constellationPickables];
    const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
    const onClick=(e)=>{
      const rect=renderer.domElement.getBoundingClientRect();
      pointer.x=((e.clientX-rect.left)/rect.width)*2-1;
      pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
      raycaster.setFromCamera(pointer,camera);
      const hit=raycaster.intersectObjects(pickables,false)[0];
      if(hit){
        const d=hit.object.userData.info || DESTINATIONS.find(x=>x.id===hit.object.userData.id) || DESTINATIONS[0];
        setSelected(d);
      }
    };
    renderer.domElement.addEventListener('click',onClick);

    let frame, flyTarget=null;
    const clock=new THREE.Clock();
    const animate=()=>{
      frame=requestAnimationFrame(animate);
      const t=clock.getElapsedTime();
      planets.forEach(p=>{p.pivot.rotation.y+=p.speed*.001; p.mesh.rotation.y+=.003;});
      sun.rotation.y=t*.04;
      if(cometActive){
        const progress=Math.min((t-cometStartedAt)/7,1);
        comet.position.lerpVectors(cometFrom,cometTo,progress);
        comet.position.y += Math.sin(progress*Math.PI)*4;
        comet.rotation.z=.08;
        cometGlow.material.opacity=.75+Math.sin(t*8)*.2;
        if(progress>=1){cometActive=false;comet.visible=false;}
      }
      if(flyTarget){
        camera.position.lerp(flyTarget.camera,.025);
        controls.target.lerp(flyTarget.target,.025);
        if(camera.position.distanceTo(flyTarget.camera)<.12) flyTarget=null;
      }
      controls.update(); renderer.render(scene,camera);
    };
    animate();

    const resize=()=>{
      const w=host.clientWidth,h=host.clientHeight;
      camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h);
    };
    const observer=new ResizeObserver(resize); observer.observe(host);
    host.__flyTo=(pos)=>{
      const target=new THREE.Vector3(...pos);
      const direction=new THREE.Vector3(0,5,18);
      flyTarget={camera:target.clone().add(direction),target};
    };
    host.__showComet=()=>{
      const forward=new THREE.Vector3(); camera.getWorldDirection(forward);
      const right=new THREE.Vector3().crossVectors(forward,camera.up).normalize();
      const up=new THREE.Vector3().crossVectors(right,forward).normalize();
      const center=controls.target.clone().add(forward.multiplyScalar(22));
      cometFrom=center.clone().addScaledVector(right,-34).addScaledVector(up,5);
      cometTo=center.clone().addScaledVector(right,34).addScaledVector(up,5);
      comet.position.copy(cometFrom); comet.visible=true;
      cometStartedAt=clock.getElapsedTime(); cometActive=true;
    };
    return ()=>{
      cancelAnimationFrame(frame); observer.disconnect(); controls.dispose();
      renderer.domElement.removeEventListener('click',onClick);
      scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const a=Array.isArray(o.material)?o.material:[o.material];a.forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});
      renderer.dispose(); if(renderer.domElement.parentNode===host)host.removeChild(renderer.domElement);
    };
  }, []);

  const travelTo=(id)=>{
    const d=DESTINATIONS.find(x=>x.id===id);
    if(d){setSelected(d); mountRef.current?.__flyTo?.(d.position);}
  };

  return <main className="universe-page">
    <div className="universe-render" ref={mountRef}/>
    <header className="universe-hud">
      <a className="hud-back" href="/">← Volver a nuestra historia</a>
      <div className="hud-title"><span>RUTH & JHILVER</span><strong>Nuestro universo</strong><small>Un viaje entre millones de estrellas</small></div>
      <div className="hud-help">ARRASTRA · GIRA · EXPLORA<br/>RUEDA O PELLIZCA PARA ACERCAR</div>
    </header>
    <nav className="destination-nav">
      <button onClick={()=>travelTo('sun')}>☼ Inicio</button>
      <button onClick={()=>travelTo('ruth')}>♋ Constelación de Ruth</button>
      <button onClick={()=>travelTo('jhilver')}>♍ Constelación de Jhilver</button>
      <button onClick={()=>travelTo('together')}>♡ Nuestro cielo</button>
      <button onClick={()=>{setSelected(null);setFly(v=>!v);}}> {fly?'✦ Exploración libre':'✧ Explorar'} </button>
      <button className="comet-button" onClick={()=>{setSelected(null);setCometMessage(true);mountRef.current?.__showComet?.();}}>☄ Ver cometa</button>
      <button className="game-launch-button" onClick={()=>navigate('/juego')}>🚀 Jugar misión</button>
    </nav>
    <div className="affection-guide">
      <span>PALABRAS EN NUESTROS PLANETAS</span>
      <b>Mercurio · Admiración</b><b>Venus · Ternura</b><b>Tierra · Confianza</b><b>Marte · Valentía</b><b>Saturno · Para siempre</b>
    </div>
    {selected && <aside className="planet-info"><button onClick={()=>setSelected(null)}>×</button><small>DESTINO DESCUBIERTO</small><h2>{selected.name}</h2><div className="planet-affection">{selected.affection}</div><p>{selected.text}</p></aside>}
    {cometMessage && <aside className="comet-love"><button aria-label="Cerrar mensaje" onClick={()=>setCometMessage(false)}>×</button><span>UN DESEO CRUZA NUESTRO CIELO</span><h2>¿Eres el amor de mi vida?</h2><p>Si pudiera pedir un deseo cada vez que pasa un cometa, pediría seguir compartiendo mi universo contigo.</p><strong>Te quiero un montón, Ruth. ♥</strong></aside>}
    <div className="universe-footer">HECHO PARA RUTH · 23.06.1999 &nbsp; ✦ &nbsp; JHILVER · 09.09.1989</div>
  </main>;
}

function glowTexture(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.2,'rgba(255,190,230,.65)');g.addColorStop(1,'rgba(120,80,180,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);
}
