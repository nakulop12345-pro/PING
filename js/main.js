import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {CARS,TRAFFIC} from './cars.js';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const CELL=120,RW=10,N=12,LIM=N*CELL;
const PRE={LOW:{pr:.6,sh:0,tr:8,rain:400,far:420},MEDIUM:{pr:.85,sh:1024,tr:14,rain:1000,far:700},HIGH:{pr:1,sh:2048,tr:24,rain:2000,far:1100}};
const S={gfx:localStorage.ngfx||'LOW',rain:false,tod:9,manual:false,vol:.6,paint:0xd1001c,rim:0,car:0,cam:0,mode:'free',playing:false};
const P=PRE[S.gfx];
// ---------- renderer / scene
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});
R.setPixelRatio(P.pr*Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=P.sh>0;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.3,P.far+300);
scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
scene.fog=new THREE.Fog(0x8ec5ff,60,P.far);
const hemi=new THREE.HemisphereLight(0xcfe3ff,0x333333,.8),sun=new THREE.DirectionalLight(0xfff0d0,2);scene.add(hemi,sun,sun.target);
if(P.sh){sun.castShadow=true;sun.shadow.mapSize.set(P.sh,P.sh);const c=sun.shadow.camera;c.left=c.bottom=-45;c.right=c.top=45;c.far=600}
const head=new THREE.SpotLight(0xfff2cc,0,90,.6,.5);scene.add(head,head.target);
function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
// ---------- world
function tex(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
const [rc,rg]=cv(512,512);rg.fillStyle='#4a4d4a';rg.fillRect(0,0,512,512);
const rw=512*2*RW/CELL,m=256;rg.fillStyle='#26272a';rg.fillRect(m-rw/2,0,rw,512);rg.fillRect(0,m-rw/2,512,rw);
rg.fillStyle='#d9a800';for(const[a,b]of[[0,m-rw/2],[m+rw/2,512]]){rg.fillRect(m-1,a,2,b-a);rg.fillRect(a,m-1,b-a,2)}
rg.fillStyle='#bbb';for(let i=0;i<512;i+=40){if(Math.abs(i-m)>rw/2+6){rg.fillRect(m-rw/4,i,3,18);rg.fillRect(m+rw/4,i,3,18);rg.fillRect(i,m-rw/4,18,3);rg.fillRect(i,m+rw/4,18,3)}}
const rt=tex(rc);rt.wrapS=rt.wrapT=THREE.RepeatWrapping;rt.repeat.set(2*N+1,2*N+1);rt.anisotropy=4;
const ground=new THREE.Mesh(new THREE.PlaneGeometry(CELL*(2*N+1),CELL*(2*N+1)).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:rt}));ground.receiveShadow=true;scene.add(ground);
const far=new THREE.Mesh(new THREE.PlaneGeometry(30000,30000).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x4a6b3a}));far.position.y=-.1;scene.add(far);
const hm=new THREE.MeshLambertMaterial({color:0x56604f,flatShading:true});
for(let i=0;i<40;i++){const a=i/40*Math.PI*2,r=rnd(2300,3000),h=rnd(250,700);const c=new THREE.Mesh(new THREE.ConeGeometry(rnd(250,450),h,6),hm);c.position.set(Math.cos(a)*r,h/2-5,Math.sin(a)*r);scene.add(c)}
// windows textures (day wall + lit mask)
const [wc,wg]=cv(64,128),[lc,lg]=cv(64,128);wg.fillStyle='#d8d8d8';wg.fillRect(0,0,64,128);lg.fillStyle='#000';lg.fillRect(0,0,64,128);
for(let y=4;y<124;y+=12)for(let x=4;x<60;x+=12){wg.fillStyle='#4b5a6b';wg.fillRect(x,y,7,8);if(Math.random()<.5){lg.fillStyle='#ffd98a';lg.fillRect(x,y,7,8)}}
const bm=new THREE.MeshLambertMaterial({map:tex(wc),emissiveMap:tex(lc),emissive:0xffffff,emissiveIntensity:0});
const box=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),chunks=[],CH=3,tmp=new THREE.Object3D(),col=new THREE.Color();
for(let cx=-N;cx<N;cx+=CH)for(let cz=-N;cz<N;cz+=CH){const L=[];
 for(let i=cx;i<Math.min(cx+CH,N);i++)for(let j=cz;j<Math.min(cz+CH,N);j++){const x0=i*CELL+CELL/2,z0=j*CELL+CELL/2,d=Math.hypot(x0,z0),dt=Math.max(0,1-d/1000);
  const zone=d>1000?'ind':d>450?'res':'dt';
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){if(Math.random()<.1)continue;const w=rnd(24,40),dp=rnd(24,40);
   let h=zone==='dt'?rnd(30,70)+Math.random()*Math.random()*220*dt:zone==='res'?rnd(10,26):rnd(8,14),ww=zone==='ind'?w+4:w;
   tmp.position.set(x0+(a?24:-24),0,z0+(b?24:-24));tmp.scale.set(ww>44?44:ww,h,dp);tmp.updateMatrix();L.push([tmp.matrix.clone(),zone==='ind'?0x777a7d:zone==='res'?col.setHSL(rnd(.05,.12),.25,rnd(.6,.8)).getHex():col.setHSL(.6,.1,rnd(.6,.9)).getHex()])}}
 const im=new THREE.InstancedMesh(box,bm,L.length);L.forEach(([mx,c],k)=>{im.setMatrixAt(k,mx);im.setColorAt(k,col.setHex(c))});im.computeBoundingSphere();im.receiveShadow=P.sh>0;
 im.userData.c=[(cx+CH/2)*CELL,(cz+CH/2)*CELL];chunks.push(im);scene.add(im)}
const lineD=v=>{const a=((v%CELL)+CELL)%CELL;return Math.min(a,CELL-a)};
const onRoad=(x,z)=>lineD(x)<RW||lineD(z)<RW;
// ---------- cars
const gl=new GLTFLoader(),wheelGeo=new THREE.CylinderGeometry(.34,.34,.28,14).rotateZ(Math.PI/2),
 tireMat=new THREE.MeshStandardMaterial({color:0x111111,roughness:.9}),rimMats=[0x888888,0x222222,0xdddddd].map(c=>new THREE.MeshStandardMaterial({color:c,metalness:.9,roughness:.25}));
const glass=new THREE.MeshStandardMaterial({color:0x0a0f14,metalness:.9,roughness:.05});
class Car{
 constructor(s,color,player){this.s=s;this.player=player;this.g=new THREE.Group();this.body=new THREE.Group();this.g.add(this.body);
  this.paint=new THREE.MeshStandardMaterial({color,metalness:.7,roughness:.22,envMapIntensity:1.2});
  this.tail=new THREE.MeshStandardMaterial({color:0x300000,emissive:0xff0000,emissiveIntensity:.5});this.lamp=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff0c0,emissiveIntensity:0});
  this.p=new THREE.Vector2();this.v=new THREE.Vector2();this.h=0;this.gear=1;this.rpm=900;this.in={t:0,b:0,s:0,hb:0};this.yaw=0;this.steer=0;this.ax=0;this.dist=0;this.vf=0;this.vr=0;this.shiftT=0;this.cp=0;this.skill=rnd(.75,.95);this.loaded=false;this.wheels=[];
  this.proc=new THREE.Group();this.body.add(this.proc);this.build();this.g.traverse(o=>{if(o.isMesh)o.castShadow=P.sh>0});scene.add(this.g)}
 build(){const s=this.s,L=s.len,W=s.w,h=s.h||1,pr=this.proc,mk=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);pr.add(o);return o};
  mk(new THREE.BoxGeometry(W,.5*h,L*.96),this.paint,0,.55,0);mk(new THREE.BoxGeometry(W*.82,.45*h,L*.42),glass,0,.55+.45*h*.9,-L*.06);
  mk(new THREE.BoxGeometry(W*.8,.1,.1),this.lamp,0,.62,L*.48);mk(new THREE.BoxGeometry(W*.8,.1,.08),this.tail,0,.68,-L*.48);
  for(const[sx,sz]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const piv=new THREE.Group();piv.position.set(sx*(W/2-.1),.34,sz*L*.32);const w=new THREE.Mesh(wheelGeo,tireMat);const r=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.3,10).rotateZ(Math.PI/2),rimMats[S.rim]);w.add(r);piv.add(w);pr.add(piv);this.wheels.push({piv,w,front:sz>0,rim:r})}
  if(this.player)this.tryGLB()}
 tryGLB(){gl.load(this.s.glb,gt=>{const m=gt.scene,b=new THREE.Box3().setFromObject(m),z=b.getSize(new THREE.Vector3());if(z.x>z.z){m.rotation.y=Math.PI/2;b.setFromObject(m)}b.getSize(z);m.scale.setScalar(this.s.len/z.z);b.setFromObject(m);const c=b.getCenter(new THREE.Vector3());m.position.set(-c.x,-b.min.y,-c.z);
   m.traverse(o=>{if(o.isMesh){o.castShadow=P.sh>0;const mt=o.material;if(mt&&/paint|body|carpaint/i.test(mt.name||''))mt.color.setHex(this.paint.color.getHex())}});this.body.add(m);this.proc.visible=false;this.loaded=true;this.glb=m;if(S.cam==3)this.body.visible=true;refreshStats()},undefined,()=>{})}
 setRim(i){this.wheels.forEach(w=>{w.rim.material=rimMats[i];w.w.scale.set(1,1+(i?.06:0),1+(i?.06:0))})}
 place(x,z,h){this.p.set(x,z);this.h=h;this.v.set(0,0);this.yaw=0;this.gear=1;this.dist=0;this.cp=0}
 step(dt,hit){const s=this.s,i=this.in,sn=Math.sin(this.h),cs=Math.cos(this.h),wr=.34;
  let vf=this.v.x*sn+this.v.y*cs,vr=this.v.x*cs-this.v.y*sn;const tot=g=>s.gears[g-1]*s.final;
  let rpm=Math.max(900,Math.abs(vf)/wr*tot(this.gear)*9.549);this.shiftT-=dt;
  if(!(this.player&&S.manual)&&this.shiftT<=0){if(rpm>s.red*.93&&this.gear<7){this.gear++;this.shiftT=.22;if(this.player)bump(4)}else if(rpm<s.red*.42&&this.gear>1){this.gear--;this.shiftT=.15}rpm=Math.max(900,Math.abs(vf)/wr*tot(this.gear)*9.549)}
  const lim=rpm>s.red,x=rpm/s.red,T=s.tq*Math.max(.25,1-2.2*(x-.62)**2),Fmax=s.grip*s.mass*9.81*.95,mass=s.mass,bmax=s.brake*mass*9.81;
  let Fd=0,Fb=0;
  if(i.t>0){if(vf<-1)Fb=i.t*bmax;else Fd=lim||this.shiftT>0?0:Math.min(T*tot(this.gear)*.88/wr,Fmax*1.4)*i.t}
  if(i.b>0){if(vf>1)Fb=i.b*bmax;else if(vf>-14)Fd=-i.b*mass*3.2}
  Fb+=i.hb*mass*4;
  const drag=.5*1.2*s.drag*2.2*vf*Math.abs(vf)+(Math.abs(vf)>.1?.015*mass*9.81*Math.sign(vf):0);
  const net=Fd-drag;this.ax=net/mass;vf+=net/mass*dt;const bd=Fb/mass*dt;if(Math.abs(vf)<=bd)vf=0;else vf-=Math.sign(vf)*bd;
  const sliding=Math.abs(vr)>4||i.hb>0;let gr=6*s.grip;if(i.hb>0)gr*=.22;else if(sliding)gr*=.55;if(Fd>Fmax*.95&&Math.abs(vf)<25)gr*=.6;
  vr*=Math.exp(-gr*dt);
  const ang=i.s*s.steer/(1+Math.abs(vf)*.035);this.steer+=(ang-this.steer)*Math.min(1,dt*8);
  const yt=vf*Math.tan(this.steer)/2.7;this.yaw+=(yt-this.yaw)*Math.min(1,dt*(sliding?3:10));this.h+=this.yaw*dt;
  this.v.set(vf*sn+vr*cs,vf*cs-vr*sn);this.vf=vf;this.vr=vr;this.rpm=lim?s.red*.97:rpm;
  const ox=this.p.x,oz=this.p.y;let nx=ox+this.v.x*dt,nz=oz+this.v.y*dt;
  if(!onRoad(nx,nz)||Math.abs(nx)>LIM||Math.abs(nz)>LIM){const sp=this.v.length();if(onRoad(nx,oz)&&Math.abs(nx)<=LIM){nz=oz;this.v.y*=-.3}else if(onRoad(ox,nz)&&Math.abs(nz)<=LIM){nx=ox;this.v.x*=-.3}else{nx=ox;nz=oz;this.v.multiplyScalar(-.3)}
   if(this.player&&sp>6&&hit)bump(sp)}
  this.p.set(nx,nz);this.dist+=Math.hypot(nx-ox,nz-oz);this.vis(dt)}
 vis(dt){this.g.position.set(this.p.x,0,this.p.y);this.g.rotation.y=this.h;this.body.rotation.x=clamp(-this.ax*.004,-.06,.06);this.body.rotation.z=clamp(this.yaw*this.vf*.003,-.07,.07);
  const sp=this.vf/.34*dt;for(const w of this.wheels){w.w.rotation.x+=sp;if(w.front)w.piv.rotation.y=this.steer}
  this.tail.emissiveIntensity=(this.in.b>0&&this.vf>1)||this.in.hb?3:.5}}
// ---------- audio
let AC,A={};
function initAudio(){if(AC){AC.resume();return}AC=new AudioContext();const m=AC.createGain();m.gain.value=S.vol;m.connect(AC.destination);A.m=m;
 const nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.nb=nb;
 const nz=(t,f)=>{const s=AC.createBufferSource();s.buffer=nb;s.loop=true;const fl=AC.createBiquadFilter();fl.type=t;fl.frequency.value=f;const g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(m);s.start();return g};
 A.tire=nz('bandpass',1800);A.wind=nz('lowpass',500);A.rain=nz('highpass',2500);A.city=nz('lowpass',180);
 const o1=AC.createOscillator(),o2=AC.createOscillator(),lp=AC.createBiquadFilter(),eg=AC.createGain();o1.type='sawtooth';o2.type='square';lp.type='lowpass';eg.gain.value=0;o1.connect(lp);o2.connect(lp);lp.connect(eg);eg.connect(m);o1.start();o2.start();Object.assign(A,{o1,o2,lp,eg})}
function bump(v){if(!AC)return;const s=AC.createBufferSource();s.buffer=A.nb;const g=AC.createGain(),f=AC.createBiquadFilter();g.gain.value=clamp(v/20,.1,.8);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.4);f.type='lowpass';f.frequency.value=700;s.connect(f);f.connect(g);g.connect(A.m);s.start();s.stop(AC.currentTime+.45)}
function audio(c){if(!AC)return;const t=AC.currentTime,k=.08,th=S.playing?c.in.t:0;A.o1.frequency.setTargetAtTime(c.rpm/15,t,k);A.o2.frequency.setTargetAtTime(c.rpm/30,t,k);A.lp.frequency.setTargetAtTime(350+th*1200+c.rpm/6,t,k);A.eg.gain.setTargetAtTime(S.playing?.05+th*.1:.02,t,k);
 A.tire.gain.setTargetAtTime(S.playing?clamp((Math.abs(c.vr)-3)/10,0,.5)+(c.in.hb&&Math.abs(c.vf)>5?.2:0):0,t,.05);A.wind.gain.setTargetAtTime(clamp(c.v.length()/80,0,.5),t,.2);A.rain.gain.setTargetAtTime(S.rain?.12:0,t,.5);A.city.gain.setTargetAtTime(.04,t,1);A.m.gain.setTargetAtTime(S.vol,t,.1)}
// ---------- player / traffic / race
let player,traffic=[],ai=[],nodes=[],mark,laps=1,racing=false,startT=0,tNow=0,best=+localStorage.nbest||0,drift=0,combo=1,driftT=0,timeLeft=0,over=false,tscore=0;
const loader2=new THREE.Object3D();
function mkPlayer(){if(player)scene.remove(player.g);player=new Car(CARS[S.car],S.paint,true);player.setRim(S.rim);player.place(-4,0,0);refreshStats()}
function trafficCar(){const t=TRAFFIC[Math.random()*TRAFFIC.length|0],c=new Car({...t,gears:[3,2,1.5,1.2],final:3.5,red:7000,tq:300,mass:1400,grip:1,drag:.35,brake:1,steer:.5},t.color,false);const o={c,axis:0,line:0,dir:1,t:0,sp:rnd(10,17)};respawn(o,true);return o}
function respawn(o,init){const pc=player?player.p:new THREE.Vector2();o.axis=Math.random()<.5?0:1;o.dir=Math.random()<.5?1:-1;const k=Math.round((o.axis?pc.x:pc.y)/CELL)+(Math.random()*7|0)-3;
 const off=o.axis===1?(o.dir>0?-4:4):(o.dir>0?4:-4);o.line=clamp(k,-N,N)*CELL+off;const al=o.axis?pc.y:pc.x;o.t=clamp(al+(Math.random()<.5?-1:1)*rnd(150,520),-LIM,LIM);o.sp=rnd(10,17)}
function updTraffic(dt){for(const o of traffic){o.t+=o.dir*o.sp*dt;const c=o.c;c.h=o.axis?(o.dir>0?0:Math.PI):(o.dir>0?Math.PI/2:-Math.PI/2);if(o.axis)c.p.set(o.line,o.t);else c.p.set(o.t,o.line);c.vf=o.sp;c.in.b=0;c.vis(dt);
  const dx=c.p.x-player.p.x,dz=c.p.y-player.p.y,d=Math.hypot(dx,dz);if(d<3.2){const sp=player.v.length();if(sp>3){player.v.multiplyScalar(.5);bump(sp*1.5)}player.p.x-=dx/d*.3;player.p.y-=dz/d*.3}
  if(d>650||Math.abs(o.t)>=LIM)respawn(o)}}
function loopNodes(h){const a=[];for(let x=-h;x<h;x+=CELL)a.push(new THREE.Vector2(x,-h));for(let z=-h;z<h;z+=CELL)a.push(new THREE.Vector2(h,z));for(let x=h;x>-h;x-=CELL)a.push(new THREE.Vector2(x,h));for(let z=h;z>-h;z-=CELL)a.push(new THREE.Vector2(-h,z));return a}
const MODES={free:{},traffic:{tr:2},drift:{drift:1},street:{loop:360,laps:1,ai:3,race:1},circuit:{loop:120,laps:3,ai:3,race:1},trial:{loop:120,laps:2,ai:0,race:1},challenge:{loop:360,laps:1,ai:0,race:1,timer:50}};
function startMode(id){const M=MODES[id];S.mode=id;S.playing=true;over=false;$('menu').classList.add('hide');$('hud').classList.remove('hide');initAudio();
 ai.forEach(a=>scene.remove(a.g));ai=[];traffic.forEach(o=>scene.remove(o.c.g));traffic=[];if(mark){scene.remove(mark);mark=null}
 nodes=M.loop?loopNodes(M.loop):[];laps=M.laps||1;racing=!!M.race;drift=0;combo=1;tscore=0;timeLeft=M.timer||0;
 if(nodes.length){const a=nodes[0],b=nodes[1],h=Math.atan2(b.x-a.x,b.y-a.y),f=new THREE.Vector2(Math.sin(h),Math.cos(h)),l=new THREE.Vector2(Math.cos(h),-Math.sin(h));
  player.place(a.x-f.x*10+l.x*-3,a.y-f.y*10+l.y*-3,h);player.cp=1;
  for(let k=0;k<(M.ai||0);k++){const c=new Car({...CARS[(S.car+k+1)%CARS.length]},CARS[(S.car+k+1)%CARS.length].color,false);c.place(a.x-f.x*(18+k*9)+l.x*(k%2?3:-3)*-1,a.y-f.y*(18+k*9)+l.y*(k%2?3:-3)*-1,h);c.cp=1;ai.push(c)}
  mark=new THREE.Mesh(new THREE.CylinderGeometry(7,7,40,16,1,true),new THREE.MeshBasicMaterial({color:0xff1a30,transparent:true,opacity:.35,side:2,fog:false}));scene.add(mark)}
 else player.place(-4,0,0);
 const nt=Math.round((M.tr?P.tr*2:M.race?P.tr/2:P.tr));for(let i=0;i<nt;i++)traffic.push(trafficCar());
 startT=performance.now()/1000;countdown=3}
let countdown=0;
function aiIn(c){const w=nodes[c.cp%nodes.length],dx=w.x-c.p.x,dz=w.y-c.p.y;let e=Math.atan2(dx,dz)-c.h;e=Math.atan2(Math.sin(e),Math.cos(e));const d=Math.hypot(dx,dz),sp=c.v.length();
 let tg=(Math.abs(e)>.5||d<45?11:40*c.skill);c.in.s=clamp(e*2.5,-1,1);c.in.t=sp<tg?1:0;c.in.b=sp>tg+4?1:0;c.in.hb=0;if(countdown>0){c.in.t=0;c.in.b=0}if(d<24)c.cp++}
const prog=c=>c.cp-Math.hypot(nodes[c.cp%nodes.length].x-c.p.x,nodes[c.cp%nodes.length].y-c.p.y)/CELL;
// ---------- input
const K={};addEventListener('keydown',e=>{K[e.code]=1;if(e.code==='Space')e.preventDefault();
 if(!S.playing)return;if(e.code==='KeyC')S.cam=(S.cam+1)%5;if(e.code==='KeyR'){player.place(Math.round(player.p.x/CELL)*CELL-4,Math.round(player.p.y/CELL)*CELL,player.h)}
 if(e.code==='KeyE'&&S.manual&&player.gear<7){player.gear++;bump(4)}if(e.code==='KeyQ'&&S.manual&&player.gear>1)player.gear--;
 if(e.code==='Escape'){S.playing=false;$('menu').classList.remove('hide');$('hud').classList.add('hide');show('main')}});
addEventListener('keyup',e=>K[e.code]=0);
// ---------- camera
const cp=new THREE.Vector3();let camH=0;
function updCam(dt){const c=player,sn=Math.sin(c.h),cs=Math.cos(c.h),px=c.p.x,pz=c.p.y;let m=S.cam;
 if(!S.playing){const a=performance.now()/4000;cp.set(px+Math.cos(a)*8,2.2,pz+Math.sin(a)*8);cam.position.copy(cp);cam.lookAt(px,.8,pz);cam.fov=45;cam.updateProjectionMatrix();c.body.visible=true;return}
 camH+=(Math.atan2(Math.sin(c.h-camH),Math.cos(c.h-camH)))*Math.min(1,dt*4);const k=1-Math.exp(-7*dt),spd=c.v.length();
 c.body.visible=true;let tx,ty,tz,lx,ly,lz,rigid=false;
 if(m===0||m===1){const d=m?5.8:9,hh=m?1.7:3.4,bs=Math.sin(camH),bc=Math.cos(camH);tx=px-bs*d;ty=hh;tz=pz-bc*d;lx=px+sn*6;ly=1.2;lz=pz+cs*6}
 else if(m===2){rigid=true;tx=px+sn*c.s.len*.2;ty=1.15;tz=pz+cs*c.s.len*.2;lx=px+sn*30;ly=1;lz=pz+cs*30}
 else if(m===3){rigid=true;const lt=.34;tx=px+sn*.1+cs*lt;ty=1.18;tz=pz+cs*.1-sn*lt;lx=px+sn*30+cs*lt;ly=1.1;lz=pz+cs*30-sn*lt;if(c.loaded)c.body.visible=true}
 else{const a=performance.now()/3000;tx=px+Math.cos(a)*11+sn*4;ty=2+Math.sin(a*.7);tz=pz+Math.sin(a)*11+cs*4;lx=px;ly=.9;lz=pz}
 if(rigid)cp.set(tx,ty,tz);else cp.lerp(new THREE.Vector3(tx,ty,tz),k);cam.position.copy(cp);cam.lookAt(lx,ly,lz);
 const f=clamp(60+spd*.28,60,88);if(Math.abs(cam.fov-f)>.2){cam.fov+=(f-cam.fov)*.1;cam.updateProjectionMatrix()}}
// ---------- sky / weather
const sky=new THREE.Color(),dayC=new THREE.Color(0x8ec5ff),nightC=new THREE.Color(0x04060c),duskC=new THREE.Color(0xff8a50);
const rainN=P.rain,rg2=new Float32Array(rainN*6),rainGeo=new THREE.BufferGeometry();for(let i=0;i<rainN;i++){const x=rnd(-30,30),y=rnd(0,30),z=rnd(-30,30);rg2.set([x,y,z,x,y-.9,z],i*6)}
rainGeo.setAttribute('position',new THREE.BufferAttribute(rg2,3));const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0x9ab,transparent:true,opacity:.5}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
function updSky(dt){S.tod=(S.tod+dt*.02)%24;const an=(S.tod-6)/12*Math.PI,el=Math.sin(an),day=clamp(el*1.5+.2,0,1),dusk=clamp(1-Math.abs(el)*4,0,1)*.6;
 sky.copy(nightC).lerp(dayC,day).lerp(duskC,dusk);if(S.rain)sky.multiplyScalar(.6).lerp(new THREE.Color(.4,.42,.45),.3*day);scene.background=sky;scene.fog.color.copy(sky);scene.fog.far=S.rain?P.far*.5:P.far;
 const pp=player.g.position;sun.position.set(pp.x+Math.cos(an)*200,Math.max(20,el*300),pp.z+100);sun.target.position.copy(pp);sun.intensity=day*(S.rain?1:2.2);hemi.intensity=.12+.7*day;bm.emissiveIntensity=(1-day)*1.3;
 const night=day<.45||S.rain;player.lamp.emissiveIntensity=night?4:0;head.intensity=night?60:0;const sn=Math.sin(player.h),cs=Math.cos(player.h);head.position.set(pp.x+sn*2,.8,pp.z+cs*2);head.target.position.set(pp.x+sn*30,0,pp.z+cs*30);
 rain.visible=S.rain;if(S.rain){const a=rainGeo.attributes.position;for(let i=0;i<rainN;i++){for(let v=0;v<2;v++){const j=i*6+v*3+1;a.array[j]-=40*dt}if(a.array[i*6+1]<-1){const x=rnd(-30,30),z=rnd(-30,30);a.array.set([x,30,z,x,29.1,z],i*6)}}a.needsUpdate=true;rain.position.copy(cam.position)}}
// ---------- HUD / minimap
function mini(cv2,full){const g=cv2.getContext('2d'),w=cv2.width,sc=full?w/(LIM*2+200):.28,c=player;g.clearRect(0,0,w,w);g.save();if(!full){g.beginPath();g.arc(w/2,w/2,w/2,0,7);g.clip()}g.fillStyle='#0008';g.fillRect(0,0,w,w);
 const sn=Math.sin(c.h),cs=Math.cos(c.h),T=(x,z)=>{const dx=x-c.p.x,dz=z-c.p.y;return full?[w/2+x*sc,w/2-z*sc]:[w/2-(dx*cs-dz*sn)*sc,w/2-(dx*sn+dz*cs)*sc]};
 g.strokeStyle='#666';g.lineWidth=full?2:4*sc*3;g.beginPath();const r=full?N:3,kx=Math.round(c.p.x/CELL),kz=Math.round(c.p.y/CELL);
 for(let k=full?-N:-3;k<=(full?N:3);k++){const a=full?k:kx+k,b=full?k:kz+k;let p=T(a*CELL,-LIM),q=T(a*CELL,LIM);g.moveTo(...p);g.lineTo(...q);p=T(-LIM,b*CELL);q=T(LIM,b*CELL);g.moveTo(...p);g.lineTo(...q)}g.stroke();
 if(nodes.length){g.strokeStyle='#d1001c';g.lineWidth=full?3:4;g.beginPath();nodes.forEach((n,i)=>{const p=T(n.x,n.y);i?g.lineTo(...p):g.moveTo(...p)});g.closePath();g.stroke()}
 g.fillStyle='#fff';ai.forEach(a=>{const p=T(a.p.x,a.p.y);g.fillRect(p[0]-3,p[1]-3,6,6)});
 g.fillStyle='#ff1a30';const q=full?T(c.p.x,c.p.y):[w/2,w/2];g.beginPath();g.arc(q[0],q[1],5,0,7);g.fill();g.restore()}
let hudT=0;
function hud(){const c=player;$('kmh').textContent=Math.round(c.v.length()*3.6);$('gear').textContent=c.vf<-1?'R':(S.manual?'M':'D')+c.gear;$('rpmi').style.width=clamp(c.rpm/c.s.red*100,0,100)+'%';
 $('dst').textContent=(c.dist/1000).toFixed(2)+' km';$('drf').textContent=S.mode==='drift'||drift>0?'DRIFT '+(drift|0)+' ×'+combo.toFixed(1):S.mode==='traffic'?'SCORE '+(tscore|0):'';
 if(racing){const all=[c,...ai].sort((a,b)=>prog(b)-prog(a));$('pos').textContent='POS '+(all.indexOf(c)+1)+'/'+all.length;$('cpi').textContent='CP '+((c.cp%nodes.length)+1)+'/'+nodes.length+'  LAP '+Math.min(laps,Math.floor(c.cp/nodes.length)+1)+'/'+laps;
  $('tm').textContent=timeLeft?'TIME '+Math.max(0,timeLeft).toFixed(1):'TIME '+tNow.toFixed(2)+(best?'  BEST '+best.toFixed(2):'')}else{$('pos').textContent='';$('cpi').textContent='';$('tm').textContent=S.mode.toUpperCase()}
 if(++hudT%3===0)mini($('mini'),false)}
function say(t,ms=2500){$('msg').textContent=t;setTimeout(()=>{if($('msg').textContent===t)$('msg').textContent=''},ms)}
// ---------- main loop
let last=performance.now(),fr=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;fr++;
 if(S.playing){const c=player;c.in.t=K.KeyW||K.ArrowUp?1:0;c.in.b=K.KeyS||K.ArrowDown?1:0;c.in.s=(K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0);c.in.hb=K.Space?1:0;
  if(countdown>0){countdown-=dt;c.in.t=c.in.b=0;$('msg').textContent=countdown>0?Math.ceil(countdown):'GO!';if(countdown<=0){startT=now/1000;setTimeout(()=>$('msg').textContent='',700)}}
  if(!over){c.step(dt/2,1);c.step(dt/2,0);ai.forEach(a=>{aiIn(a);a.step(dt,0)});updTraffic(dt)}
  if(racing&&countdown<=0&&!over){tNow=now/1000-startT;if(timeLeft){timeLeft-=dt;if(timeLeft<=0){over=true;say('TIME UP — '+(c.cp-1)+' CHECKPOINTS',6000)}}
   const w=nodes[c.cp%nodes.length];mark.position.set(w.x,20,w.y);if(Math.hypot(w.x-c.p.x,w.y-c.p.y)<22){c.cp++;if(timeLeft)timeLeft+=8;bump(6)}
   if(c.cp>=laps*nodes.length+1){over=true;const all=[c,...ai].sort((a,b)=>prog(b)-prog(a));const place=all.indexOf(c)+1;say(S.mode==='trial'?'TIME '+tNow.toFixed(2):'FINISHED P'+place,6000);if(S.mode==='trial'||S.mode==='circuit'){if(!best||tNow<best){best=tNow;localStorage.nbest=best}}}}
  if(S.mode==='drift'||S.mode==='free'){if(Math.abs(c.vr)>2.5&&Math.abs(c.vf)>8){driftT=1.5;combo=Math.min(8,combo+dt*.8);drift+=Math.abs(c.vr)*Math.abs(c.vf)*dt*.1*combo}else{driftT-=dt;if(driftT<=0){if(S.mode==='free'&&drift>0)drift=0;combo=1}}}
  if(S.mode==='traffic'&&c.v.length()>25)tscore+=c.v.length()*dt*.2;
  audio(c);hud()}
 else{audio(player)}
 updCam(dt);updSky(dt);
 if(fr%20===0)for(const ch of chunks)ch.visible=Math.hypot(ch.userData.c[0]-player.p.x,ch.userData.c[1]-player.p.y)<P.far+300;
 R.render(scene,cam)}
// ---------- menu
function show(id){document.querySelectorAll('.panel').forEach(p=>p.classList.add('hide'));$('p-'+id).classList.remove('hide');if(id==='map'){mini($('bigmap'),true)}if(id==='garage')garage()}
function refreshStats(){const s=CARS[S.car],el=$('stats');if(!el)return;const b=(n,v,mx,u)=>`${n}: ${v}${u}<div class=bar><i style="width:${clamp(v/mx*100,0,100)}%"></i></div>`;
 el.innerHTML=`<b>${s.name}</b>${player&&player.loaded?'':' <i>(placeholder body — add GLB)</i>'}<br>`+b('POWER',s.hp,1100,' hp')+b('TORQUE',s.tq,900,' Nm')+b('WEIGHT',s.mass,2000,' kg')+b('TOP SPEED (nominal)',s.top,370,' km/h')+b('0–100 (nominal)',(5-s.acc)*40,200,'')+`0–100 ≈ ${s.acc}s`}
function garage(){const L=$('carlist');L.innerHTML='';CARS.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.name;b.className=i===S.car?'on':'';b.onclick=()=>{S.car=i;mkPlayer();garage()};L.appendChild(b)});
 const p=$('paint');p.innerHTML='';[0xd1001c,0xff7a00,0xf2c200,0x1c6bd1,0x1a1a1a,0xeeeeee,0x9aa0a6,0x1f8f4a].forEach(c=>{const i=document.createElement('i');i.style.background='#'+c.toString(16).padStart(6,'0');i.onclick=()=>{S.paint=c;player.paint.color.setHex(c)};p.appendChild(i)});refreshStats()}
document.addEventListener('click',e=>{const t=e.target;if(t.dataset.go)show(t.dataset.go);if(t.dataset.mode)startMode(t.dataset.mode);if(t.dataset.rim!=null){S.rim=+t.dataset.rim;player.setRim(S.rim)}
 if(t.dataset.gfx){localStorage.ngfx=t.dataset.gfx;location.reload()}});
$('t-rain').onclick=e=>{S.rain=!S.rain;e.target.textContent='RAIN: '+(S.rain?'ON':'OFF')};$('t-man').onclick=e=>{S.manual=!S.manual;e.target.textContent='TRANSMISSION: '+(S.manual?'MANUAL':'AUTO')};
$('t-time').onclick=()=>{S.tod=(S.tod+3)%24};$('vol').oninput=e=>{S.vol=+e.target.value};
document.querySelectorAll('[data-gfx]').forEach(b=>{if(b.dataset.gfx===S.gfx)b.classList.add('on')});
mkPlayer();requestAnimationFrame(loop);
