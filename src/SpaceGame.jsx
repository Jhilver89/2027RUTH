import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function SpaceGame() {
  const canvasRef = useRef(null);
  const moveRef = useRef({x:0,y:0});
  const firingRef = useRef(false);
  const [score,setScore]=useState(0);
  const [lives,setLives]=useState(3);
  const [status,setStatus]=useState('playing');
  const [stick,setStick]=useState({x:0,y:0});

  useEffect(()=>{
    const canvas=canvasRef.current,ctx=canvas.getContext('2d');
    let width=0,height=0,raf=0,last=0,rockSpawn=0,enemySpawn=1.5,shotTimer=0;
    let scoreValue=0,livesValue=3,running=true,playerX=0,playerY=0;
    let rocks=[],playerShots=[],enemies=[],enemyShots=[];
    const keys=new Set();
    const stars=Array.from({length:115},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.6+.35,s:Math.random()*25+12}));

    const resize=()=>{
      const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
      width=rect.width;height=rect.height;
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      if(!playerX){playerX=width/2;playerY=height*.76;}
    };
    resize();const observer=new ResizeObserver(resize);observer.observe(canvas);

    const onKeyDown=e=>{
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','w','a','s','d','W','A','S','D'].includes(e.key))e.preventDefault();
      keys.add(e.key.toLowerCase());
    };
    const onKeyUp=e=>keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown',onKeyDown);window.addEventListener('keyup',onKeyUp);

    const drawPlayer=(x,y)=>{
      ctx.save();ctx.translate(x,y);ctx.shadowColor='#ff8ecb';ctx.shadowBlur=25;
      ctx.fillStyle='#f9d9ff';ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(20,20);ctx.lineTo(0,12);ctx.lineTo(-20,20);ctx.closePath();ctx.fill();
      ctx.shadowBlur=0;ctx.fillStyle='#9ddcff';ctx.beginPath();ctx.ellipse(0,-5,7,10,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#ff9acb';ctx.beginPath();ctx.moveTo(-10,19);ctx.lineTo(-5,34);ctx.lineTo(0,19);ctx.moveTo(0,19);ctx.lineTo(5,34);ctx.lineTo(10,19);ctx.fill();ctx.restore();
    };
    const drawRock=o=>{
      ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rot);ctx.shadowColor='#a88cff';ctx.shadowBlur=14;ctx.fillStyle='#77618f';
      ctx.beginPath();for(let i=0;i<9;i++){const a=i*Math.PI*2/9,r=o.r*(.78+(i%3)*.1),x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
      ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#d9b9ff';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
    };
    const drawEnemy=e=>{
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.PI);ctx.shadowColor='#ff596f';ctx.shadowBlur=22;
      ctx.fillStyle='#ff758b';ctx.beginPath();ctx.moveTo(0,-25);ctx.lineTo(24,15);ctx.lineTo(9,10);ctx.lineTo(0,20);ctx.lineTo(-9,10);ctx.lineTo(-24,15);ctx.closePath();ctx.fill();
      ctx.shadowBlur=0;ctx.fillStyle='#ffe1e9';ctx.beginPath();ctx.ellipse(0,-2,7,9,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#ffb2c0';ctx.fillRect(-22,15,44,3);ctx.restore();
    };
    const drawShot=(b,enemy=false)=>{
      ctx.save();ctx.shadowColor=enemy?'#ff536e':'#7deaff';ctx.shadowBlur=15;ctx.fillStyle=enemy?'#ff7189':'#c9f7ff';
      ctx.beginPath();ctx.roundRect(b.x-3,b.y-11,6,22,3);ctx.fill();ctx.restore();
    };
    const hit=(a,b,extra=0)=>Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r+extra;

    const render=now=>{
      if(!running)return;
      const dt=Math.min((now-last)/1000||0,.04);last=now;
      ctx.clearRect(0,0,width,height);
      const bg=ctx.createLinearGradient(0,0,0,height);bg.addColorStop(0,'#08091d');bg.addColorStop(1,'#21102d');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
      stars.forEach(st=>{st.y+=st.s*dt/height;if(st.y>1)st.y=0;ctx.globalAlpha=.35+st.r/3;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(st.x*width,st.y*height,st.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;

      const keyX=(keys.has('arrowleft')||keys.has('a')?-1:0)+(keys.has('arrowright')||keys.has('d')?1:0);
      const keyY=(keys.has('arrowup')||keys.has('w')?-1:0)+(keys.has('arrowdown')||keys.has('s')?1:0);
      const mx=Math.max(-1,Math.min(1,keyX+moveRef.current.x));
      const my=Math.max(-1,Math.min(1,keyY+moveRef.current.y));
      const magnitude=Math.hypot(mx,my)||1;
      playerX=Math.max(24,Math.min(width-24,playerX+(mx/magnitude)*350*dt));
      playerY=Math.max(95,Math.min(height-95,playerY+(my/magnitude)*350*dt));
      const player={x:playerX,y:playerY,r:17};

      shotTimer-=dt;
      if((keys.has(' ')||firingRef.current)&&shotTimer<=0){
        playerShots.push({x:playerX-7,y:playerY-28,r:5});playerShots.push({x:playerX+7,y:playerY-28,r:5});shotTimer=.16;
      }
      playerShots.forEach(b=>{b.y-=620*dt;drawShot(b);});
      playerShots=playerShots.filter(b=>b.y>-25);

      const difficulty=Math.min(scoreValue/300,1);
      rockSpawn+=dt;
      if(rockSpawn>.66-difficulty*.12){
        rockSpawn=0;const count=Math.random()<.42?2:1;
        for(let n=0;n<count;n++)rocks.push({x:25+Math.random()*(width-50),y:-35-n*34,r:14+Math.random()*14,rot:Math.random()*3,speed:125+Math.random()*48+difficulty*45});
      }
      enemySpawn+=dt;
      if(enemySpawn>4.2-difficulty*.55){
        enemySpawn=0;
        const x=45+Math.random()*(width-90);
        enemies.push({x,y:-45,r:23,hp:2,baseX:x,phase:Math.random()*6,speed:65+difficulty*20,fire:1.0+Math.random()*.7});
      }

      rocks.forEach(o=>{o.y+=o.speed*dt;o.rot+=dt*.7;drawRock(o);});
      enemies.forEach(e=>{
        e.y+=e.speed*dt;e.phase+=dt*1.25;e.x=e.baseX+Math.sin(e.phase)*Math.min(85,width*.12);
        e.fire-=dt;
        if(e.fire<=0){
          const dx=playerX-e.x,dy=playerY-e.y,len=Math.hypot(dx,dy)||1;
          enemyShots.push({x:e.x,y:e.y+18,vx:dx/len*145,vy:dy/len*145,r:6});
          e.fire=1.65+Math.random()*.55;
        }
        drawEnemy(e);
      });
      enemyShots.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;drawShot(b,true);});

      // Player lasers destroy asteroids for 1 point and enemy ships for 5 points.
      for(let bi=playerShots.length-1;bi>=0;bi--){
        const b=playerShots[bi];let removed=false;
        for(let i=rocks.length-1;i>=0;i--){
          const o=rocks[i];if(Math.hypot(o.x-b.x,o.y-b.y)<o.r+5){rocks.splice(i,1);scoreValue=Math.min(300,scoreValue+1);removed=true;break;}
        }
        if(!removed){
          for(let i=enemies.length-1;i>=0;i--){
            const e=enemies[i];if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+6){
              e.hp-=1;removed=true;
              if(e.hp<=0){enemies.splice(i,1);scoreValue=Math.min(300,scoreValue+5);}
              break;
            }
          }
        }
        if(removed){playerShots.splice(bi,1);setScore(scoreValue);if(scoreValue>=300){running=false;setStatus('won');}}
      }

      let damaged=false;
      for(let i=rocks.length-1;i>=0;i--)if(hit(player,rocks[i],0)){rocks.splice(i,1);damaged=true;break;}
      if(!damaged){
        for(let i=enemies.length-1;i>=0;i--)if(hit(player,enemies[i],0)){enemies.splice(i,1);damaged=true;break;}
      }
      if(!damaged){
        for(let i=enemyShots.length-1;i>=0;i--)if(hit(player,enemyShots[i],0)){enemyShots.splice(i,1);damaged=true;break;}
      }
      if(damaged){
        livesValue=Math.max(0,livesValue-1);setLives(livesValue);
        if(livesValue===0){running=false;setStatus('gameover');}
      }

      rocks=rocks.filter(o=>o.y<height+60);
      enemies=enemies.filter(e=>e.y<height+60);
      enemyShots=enemyShots.filter(b=>b.y<height+40&&b.x>-30&&b.x<width+30);
      drawPlayer(playerX,playerY);
      if(running)raf=requestAnimationFrame(render);
    };
    raf=requestAnimationFrame(render);
    return ()=>{running=false;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('keydown',onKeyDown);window.removeEventListener('keyup',onKeyUp);};
  },[]);

  const reset=()=>window.location.reload();
  const setJoystick=(e)=>{
    const rect=e.currentTarget.getBoundingClientRect();
    const dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2);
    const max=rect.width*.34,len=Math.hypot(dx,dy)||1,scale=Math.min(1,max/len);
    const x=dx*scale/max,y=dy*scale/max;
    moveRef.current={x,y};setStick({x,y});
  };
  const releaseJoystick=()=>{moveRef.current={x:0,y:0};setStick({x:0,y:0});};

  return <main className="space-game">
    <canvas ref={canvasRef} className="game-canvas"/>
    <header className="game-top">
      <Link to="/universo" className="game-back">← Volver al universo</Link>
      <div><span>UNA MISIÓN PARA RUTH</span><h1>Viaje entre estrellas</h1><small>Destruye asteroides y naves enemigas · 300 puntos</small></div>
      <div className="game-score"><small>PUNTOS</small><strong>{score} / 300</strong><small className="life-readout">VIDAS: {'♥'.repeat(lives)}{'♡'.repeat(3-lives)}</small></div>
    </header>

    <div className="mobile-game-controls">
      <div className="joystick-wrap">
        <span>MOVER</span>
        <div className="joystick-base" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setJoystick(e);}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))setJoystick(e);}} onPointerUp={releaseJoystick} onPointerCancel={releaseJoystick}>
          <div className="joystick-knob" style={{transform:`translate(calc(-50% + ${stick.x*34}px),calc(-50% + ${stick.y*34}px))`}}/>
        </div>
      </div>
      <div className="fire-wrap"><span>DISPARAR</span><button className="fire-control" onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);firingRef.current=true;}} onPointerUp={()=>firingRef.current=false} onPointerCancel={()=>firingRef.current=false} onLostPointerCapture={()=>firingRef.current=false}>✦ FUEGO</button></div>
    </div>

    {status==='gameover'&&<section className="game-modal"><span>FIN DE LA MISIÓN</span><h2>¡Se agotaron tus 3 vidas!</h2><p>Conseguiste {score} de 300 puntos. La cita en el cine te espera. ¡Vuelve a intentarlo!</p><button onClick={reset}>Reiniciar misión</button></section>}
    {status==='won'&&<section className="game-modal game-won"><span>¡MISIÓN CUMPLIDA!</span><h2>¡Te ganaste una cita en el cine! 🎬</h2><p>Ruth, esta recompensa es para compartir una película, muchas sonrisas y un momento bonito juntos.</p><strong>Con cariño, Jhilver ♥</strong><Link to="/universo" className="game-continue">Volver a nuestro universo</Link></section>}
  </main>;
}
