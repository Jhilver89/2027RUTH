import React from 'react';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,220,245,1)');
  g.addColorStop(.12, 'rgba(255,150,220,.8)');
  g.addColorStop(.38, 'rgba(170,90,230,.25)');
  g.addColorStop(1, 'rgba(70,40,150,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function addConstellation(scene, points, color) {
  const group = new THREE.Group();
  const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: .85 });
  const geometry = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p)));
  group.add(new THREE.Line(geometry, material));
  points.forEach(([x,y,z]) => {
    const star = new THREE.Mesh(
      new THREE.SphereGeometry(.075, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffe9ff })
    );
    star.position.set(x,y,z); group.add(star);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeGlowTexture(), color, transparent: true, blending: THREE.AdditiveBlending }));
    glow.position.set(x,y,z); glow.scale.set(.65,.65,1); group.add(glow);
  });
  scene.add(group);
  return group;
}

export default function SpaceScene() {
  const mountRef = useRef(null);
  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050713);
    scene.fog = new THREE.FogExp2(0x050713, .009);
    const camera = new THREE.PerspectiveCamera(58, host.clientWidth / host.clientHeight, .1, 1200);
    camera.position.set(0, 1.5, 16);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = .045;
    controls.rotateSpeed = .48; controls.zoomSpeed = .7;
    controls.minDistance = 7; controls.maxDistance = 34;
    controls.enablePan = true; controls.autoRotate = true; controls.autoRotateSpeed = .28;
    controls.touches.ONE = THREE.TOUCH.ROTATE;
    controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;

    const starCount = 2600;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [new THREE.Color('#ffffff'), new THREE.Color('#ffc4e5'), new THREE.Color('#a9baff'), new THREE.Color('#d6a5ff')];
    for (let i=0;i<starCount;i++) {
      const r = 35 + Math.random()*150, theta = Math.random()*Math.PI*2, phi = Math.acos(2*Math.random()-1);
      positions[i*3] = r*Math.sin(phi)*Math.cos(theta);
      positions[i*3+1] = r*Math.sin(phi)*Math.sin(theta);
      positions[i*3+2] = r*Math.cos(phi);
      const c = palette[Math.floor(Math.random()*palette.length)];
      colors[i*3]=c.r; colors[i*3+1]=c.g; colors[i*3+2]=c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions,3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors,3));
    const starField = new THREE.Points(starGeo, new THREE.PointsMaterial({size:.16, vertexColors:true, transparent:true, opacity:.95, sizeAttenuation:true}));
    scene.add(starField);

    const glowTexture = makeGlowTexture();
    const nebula = new THREE.Group();
    for(let i=0;i<22;i++){
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture, color: i%2 ? 0xa65bff : 0xff5cae, transparent:true, opacity:.12+Math.random()*.14, blending:THREE.AdditiveBlending, depthWrite:false}));
      sprite.position.set((Math.random()-.5)*35,(Math.random()-.5)*22,-8-Math.random()*28);
      const s=7+Math.random()*13; sprite.scale.set(s,s,1); nebula.add(sprite);
    }
    scene.add(nebula);

    const heart = new THREE.Group();
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -.5); heartShape.bezierCurveTo(-1.5, .55, -1.25, 1.55, -.35, 1.35);
    heartShape.bezierCurveTo(.0,1.28,.18,1.05,.3,.88);
    heartShape.bezierCurveTo(1.35,1.8,2.0,.7,1.15,-.12);
    heartShape.bezierCurveTo(.7,-.55,.25,-.95,0,-1.2);
    const heartGeo = new THREE.ShapeGeometry(heartShape, 24);
    const heartMesh = new THREE.Mesh(heartGeo, new THREE.MeshBasicMaterial({color:0xff78bd, transparent:true, opacity:.86, side:THREE.DoubleSide}));
    heartMesh.scale.set(.7,.7,.7); heart.add(heartMesh);
    const heartGlow = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:0xff4ca8,transparent:true,opacity:.8,blending:THREE.AdditiveBlending}));
    heartGlow.scale.set(5,5,1); heart.add(heartGlow); heart.position.set(0,0,1); scene.add(heart);

    const cancer = addConstellation(scene, [[-7,3,-2],[-5.5,4.5,-2],[-4,3.2,-2],[-2.8,4.8,-2],[-1.4,3.7,-2]], 0xffa9d4);
    const virgo = addConstellation(scene, [[2,-3,-3],[3.5,-1.8,-3],[5,-3.5,-3],[6.2,-1.5,-3],[8,-2.7,-3],[9,-4,-3]], 0xb9b5ff);

    const clock = new THREE.Clock();
    let frame;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      heart.scale.setScalar(1 + Math.sin(t*2)*.035);
      heart.rotation.z = Math.sin(t*.25)*.08;
      starField.rotation.y = t*.006;
      nebula.rotation.z = Math.sin(t*.025)*.025;
      controls.update();
      renderer.render(scene,camera);
    };
    animate();

    const resize = () => {
      const w=host.clientWidth, h=host.clientHeight;
      camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h);
    };
    const observer = new ResizeObserver(resize); observer.observe(host);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); controls.dispose();
      scene.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material) { const ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(m=>{ if(m.map) m.map.dispose(); m.dispose(); }); } });
      renderer.dispose(); if(renderer.domElement.parentNode===host) host.removeChild(renderer.domElement);
    };
  }, []);
  return <div className="space-canvas" ref={mountRef} aria-label="Espacio interactivo: arrastra para mirar alrededor y usa dos dedos para acercar o alejar." />;
}
