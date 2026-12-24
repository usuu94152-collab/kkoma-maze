/* ============================================================
   꼬마 미로 3D · 놀이
   ============================================================ */
{
const $=id=>document.getElementById(id),app=$('app'),gl=$('gl');
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
// 노치나 홈 막대가 가리는 폭
const safe=()=>{const o={l:0,t:0,r:0,b:0};try{const c=getComputedStyle(app);for(const k in o)o[k]=parseFloat(c.getPropertyValue('--s'+k))||0}catch(e){}return o};
/* ---------- 놀이 내용 ---------- */
let P=PLACES.forest,CAST=P.cast;const PL=Object.keys(PLACES).map(k=>PLACES[k]),setPlace=id=>{P=PLACES[id]||PLACES.forest;CAST=P.cast;st.place=P.id};
const SCARF={rabbit:'#d8412a',bear:'#2f7fb5',cat:'#3fa0a0',dog:'#cf3f3a',monkey:'#efb02c',penguin:'#d8412a',mouse:'#efb02c',pig:'#4a9650',elephant:'#e0573f',chick:'#3f86bd',otter:'#ee5548',seal:'#ffd24a',octopus:'#ffd24a',gull:'#2f8fc4',polar:'#d8412a',fox:'#3f9b86',deer:'#c8322a',owl:'#7a5aa8'};
// sz 가로x세로 칸, len 가게까지의 거리, fk 정답 길 위 갈림길 수, st 별
const LEVELS=[
 {sz:[[4,3],[4,3],[5,3],[5,4],[5,4]],len:[5,6,7,8,10],fk:[1,1,2,2,2],st:3},
 {sz:[[6,4],[6,4],[6,5],[7,5],[7,5]],len:[11,12,14,16,18],fk:[3,3,3,4,4],st:5},
 {sz:[[7,5],[8,5],[8,6],[8,6],[9,6]],len:[18,20,22,24,27],fk:[4,4,5,5,6],st:6},
 {sz:[[9,6],[9,6],[10,6],[10,7],[10,7]],len:[27,30,33,36,40],fk:[6,6,7,7,8],st:8},
],LV=LEVELS.map((l,i)=>i),TOP=LEVELS.length-1;
const ROUNDS=5,COUNT=['하나!','둘!','셋!','넷!','다섯!','여섯!','일곱!','여덟!'];
const D=[[-1,0,1,4],[0,1,2,8],[1,0,4,1],[0,-1,8,2]],N=6;
const bat=s=>{const c=s.charCodeAt(s.length-1)-0xAC00;return c>=0&&c<11172&&c%28!==0},ga=s=>s+(bat(s)?'이':'가'),eul=s=>s+(bat(s)?'을':'를');

/* ---------- 저장 ---------- */
let st={wins:0,sound:true,voice:true,auto:true,level:0,prog:[],done:[],q:-1,place:'forest',vil:{}};
// 숲속 마을의 기록은 st에, 다른 마을은 vil에 따로 둔다
const rec=()=>{if(P.id==='forest')return st;const v=st.vil[P.id]||(st.vil[P.id]={});v.prog=v.prog||[];v.done=v.done||[];return v};
try{Object.assign(st,JSON.parse(localStorage.getItem('kidmaze3d')||'{}'))}catch(e){}
const fixSt=()=>{if(!st.vil||typeof st.vil!=='object')st.vil={};const now=PLACES[st.place]?st.place:'forest';for(const p of PL){setPlace(p.id);const v=rec();for(const i of LV){const p=v.prog[i];if(!p||!Array.isArray(p.riders)||p.riders.length>=ROUNDS)v.prog[i]={riders:[]}}}setPlace(now)};fixSt();
const save=()=>{try{localStorage.setItem('kidmaze3d',JSON.stringify(st))}catch(e){}};

/* ---------- 미로 ---------- */
let R=2,C=3,maze=[],start={r:0,c:0},goal={r:1,c:2},nubs=[],ends=[],stars=[],nodes=new Map(),goalNode=0;
let mode='boot',cast=CAST[0],level=0,round=0,T=0,lastAct=0,hintUntil=-1,winT=0,parT=-1,jobs=[],moved=false,got=0,wide=true,rect={l:0,t:0,r:1,b:1};
let car={n:0,x:0,y:0,q:[],a:0,ta:0,v:0},trail=[],seen=new Map();
const later=(s,f)=>jobs.push({t:T+s,f});
// st8 곧게 뻗는 정도, br 새 갈림길을 내는 정도
function carve(R,C,s,st8,br){let pv=null;const m=Array.from({length:R},()=>new Array(C).fill(0)),v=new Set([s.r*C+s.c]),k=[[s.r,s.c]];while(k.length){const ix=br&&Math.random()<br?Math.random()*k.length|0:k.length-1,[r,c]=k[ix],o=D.filter(([a,b])=>r+a>=0&&r+a<R&&c+b>=0&&c+b<C&&!v.has((r+a)*C+c+b));if(!o.length){k.splice(ix,1);continue}if(ix<k.length-1)pv=null;const go=st8&&pv&&Math.random()<st8&&o.find(q=>q===pv)||any(o),[a,b,p,q]=go;pv=go;m[r][c]|=p;m[r+a][c+b]|=q;v.add((r+a)*C+c+b);k.push([r+a,c+b])}return m}
function dist(m,s,R,C){const d=Array.from({length:R},()=>new Array(C).fill(-1)),q=[s];d[s.r][s.c]=0;while(q.length){const u=q.shift();for(const [a,b,p] of D)if(m[u.r][u.c]&p&&d[u.r+a][u.c+b]<0){d[u.r+a][u.c+b]=d[u.r][u.c]+1;q.push({r:u.r+a,c:u.c+b})}}return d}
const deg=v=>(v&1)+(v>>1&1)+(v>>2&1)+(v>>3&1);
function makeMaze(){
 const L=LEVELS[level],want=Math.min(L.len[round],Math.floor(R*C*.62)),F=L.fk[round],P4=[[8,-1,0],[2,1,0]];let best=null;
 for(let i=0;i<260;i++){
  const s={r:any([0,R-1]),c:any([0,C-1])},m=carve(R,C,s,P.maze==='long'?.62:0,any([0,.06,.14,.24])),d=dist(m,s,R,C),leaf=[];
  for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(deg(m[r][c])===1&&!(r===s.r&&c===s.c))leaf.push({r,c,d:d[r][c]});
  for(const g of leaf){let sc=Math.abs(g.d-want);if(sc>4||best&&sc>=best.sc)continue;
   // 정답 길을 거슬러 가며 갈림길을 센다
   const on=new Set();let r=g.r,c=g.c,f=0;while(true){on.add(r*C+c);const v=deg(m[r][c]);if(v>2||v===2&&r===s.r&&c===s.c)f++;if(!d[r][c])break;for(const [a,b,p] of D)if(m[r][c]&p&&d[r+a][c+b]===d[r][c]-1){r+=a;c+=b;break}}
   // 막다른 길이 얼마나 깊은지. 깊을수록 고민하게 된다
   let deep=0,sum=0;for(const l of leaf){if(l===g)continue;let r=l.r,c=l.c,n=0;while(!on.has(r*C+c)){n++;for(const [a,b,p] of D)if(m[r][c]&p&&d[r+a][c+b]===d[r][c]-1){r+=a;c+=b;break}}l.n=n;sum+=n;if(n>1)deep++}
   sc+=1.4*Math.max(0,F-f)+.9*Math.max(0,Math.min(F,4)-deep)-.02*Math.min(sum,30);
   if(!best||sc<best.sc)best={sc,m,s,g,f,deep,leaf:leaf.map(l=>Object.assign({},l))}}
 }
 maze=best.m;start=best.s;goal={r:best.g.r,c:best.g.c};
 if(P.maze==='loop'){ // 바닷가: 막힌 벽 몇 개를 터서 빙 돌아가는 길을 만든다. 지름길은 만들지 않는다
  const w=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++){if(c<C-1&&!(maze[r][c]&2))w.push([r,c,r,c+1,2,8]);if(r<R-1&&!(maze[r][c]&4))w.push([r,c,r+1,c,4,1])}w.sort(()=>Math.random()-.5);
  const isG=(r,c)=>r===goal.r&&c===goal.c,ends=()=>{let n=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(deg(maze[r][c])===1&&!isG(r,c)&&!(r===start.r&&c===start.c))n++;return n};let k=[1,2,3,4][level],d0=best.g.d;
  for(const [r,c,u,v,p,q] of w){if(!k)break;if(isG(r,c)||isG(u,v))continue;maze[r][c]|=p;maze[u][v]|=q;if(dist(maze,start,R,C)[goal.r][goal.c]<Math.min(d0,want-(level?1:0))||ends()<[1,3,4,6][level]){maze[r][c]&=~p;maze[u][v]&=~q}else k--}
  best.leaf=best.leaf.filter(l=>deg(maze[l.r][l.c])===1);
 }
 const bag=P.ends.slice().sort(()=>Math.random()-.5);
 {const l=best.leaf.filter(l=>l.r!==goal.r||l.c!==goal.c).sort((a,b)=>(b.n||0)-(a.n||0));nubs=l.slice(7);best.leaf=l.slice(0,7)} // 친구는 깊은 막다른 길 일곱 곳까지만
 ends=best.leaf.map((l,i)=>({r:l.r,c:l.c,s:bag[i%bag.length],n:-1,t:-9}));
 build();
 const way=cellsOnWay(),busy=new Set([start.r*C+start.c,goal.r*C+goal.c].concat(ends.map(e=>e.r*C+e.c))),on=way.filter(k=>!busy.has(k)),off=[];
 for(let k=0;k<R*C;k++)if(!busy.has(k)&&!on.includes(k))off.push(k);off.sort(()=>Math.random()-.5);
 const want2=L.st,take=[],nOn=Math.min(on.length,Math.max(Math.ceil(want2*.55),want2-off.length));
 for(let i=0;i<nOn;i++)take.push(on[Math.floor((i+.5)*on.length/nOn)]);while(take.length<want2&&off.length)take.push(off.pop());
 stars=take.map(k=>({r:k/C|0,c:k%C,n:key((k%C)*N,(k/C|0)*N),got:-1}));
}
const FW=100,key=(x,y)=>y*FW+x,nx=n=>n%FW/N,ny=n=>(n/FW|0)/N,isCell=n=>n%FW%N===0&&(n/FW|0)%N===0;
function build(){
 nodes=new Map();const link=(a,b)=>{if(!nodes.has(a))nodes.set(a,[]);if(!nodes.has(b))nodes.set(b,[]);nodes.get(a).push(b);nodes.get(b).push(a)};
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){if(maze[r][c]&2)for(let i=0;i<N;i++)link(key(c*N+i,r*N),key(c*N+i+1,r*N));if(maze[r][c]&4)for(let i=0;i<N;i++)link(key(c*N,r*N+i),key(c*N,r*N+i+1))}
 const trim=(p,k)=>{let n=key(p.c*N,p.r*N);for(let i=0;i<k;i++){const m=nodes.get(n)[0];nodes.delete(n);nodes.set(m,nodes.get(m).filter(k=>k!==n));n=m}return n};
 goalNode=trim(goal,3);for(const e of ends)e.n=trim(e,2);
}
function bfs(from,max){const pr=new Map([[from,-1]]),dp=new Map([[from,0]]),q=[from];for(let i=0;i<q.length;i++){const u=q[i];if(dp.get(u)>=max)continue;for(const v of nodes.get(u))if(!pr.has(v)){pr.set(v,u);dp.set(v,dp.get(u)+1);q.push(v)}}return{pr,dp,q}}
const back=(pr,n)=>{const p=[];while(n!==-1){p.push(n);n=pr.get(n)}return p.reverse()};
const wayFrom=n=>back(bfs(n,1e9).pr,goalNode),cellsOnWay=()=>wayFrom(key(start.c*N,start.r*N)).filter(isCell).map(n=>(n/FW|0)/N*C+n%FW/N);
const wx=c=>c-(C-1)/2,wz=r=>r-(R-1)/2;

/* ---------- 소리 ---------- */
let ac=null,out=null,utt=null,nb=null;
function unlock(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();out.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}}if(ac&&ac.state!=='running'){const p=ac.resume();if(p&&p.catch)p.catch(()=>{})}}
function tone(f,dur,type,vol,when,to){if(!st.sound||!ac)return;const t=ac.currentTime+(when||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.14,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05)}
function hiss(f,q,dur,vol,when,to){if(!st.sound||!ac)return;const t=ac.currentTime+(when||0),s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+dur);b.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
const SCALE=[523,587,659,784,880,1047,1175,1319];
const fanfare=()=>[523,659,784,1047,0,784,1047,1319].forEach((f,i)=>{if(f){tone(f,.26,'triangle',.18,i*.12);tone(f/2,.3,'sine',.1,i*.12)}});
const toot=()=>{for(const w of[0,.36])for(const f of[415,523,622]){tone(f,w?.62:.26,'triangle',.07,w,f*.985)}hiss(2400,1,.26,.03);hiss(2400,1,.6,.03,.36)};
const horn=()=>{for(const w of[0,.22])tone(370,.16,'square',.05,w)},ding=i=>{tone(SCALE[i%8]*1.5,.16,'triangle',.15);tone(SCALE[i%8]*2,.4,'sine',.12,.08)};
const toot2=()=>{for(const f of[262,330])tone(f,.5,'triangle',.08,0,f*.98)},jingle=()=>[1568,1976,1568,2093].forEach((f,i)=>{tone(f,.22,'sine',.07,i*.11);tone(f*1.5,.12,'sine',.025,i*.11)});
const chuff=v=>{hiss(320,.8,.2,.16*v);hiss(1500,.7,.12,.035*v)},boom=()=>{hiss(180,.6,.7,.3,0,60);hiss(3000,.8,.6,.03,.12)},splash=()=>{hiss(900,.8,.4,.1,0,2600);tone(500,.16,'sine',.1,0,1100)};
function say(text){if(!st.voice||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();utt=new SpeechSynthesisUtterance(text);utt.lang='ko-KR';utt.rate=.95;utt.pitch=1.2;const v=speechSynthesis.getVoices().find(v=>/^ko/i.test(v.lang||''));if(v)utt.voice=v;speechSynthesis.speak(utt)}catch(e){}}
const missionTalk=()=>ga(cast.an)+' '+eul(cast.tn)+' 찾으러 가요. 길을 따라가 볼까?';

/* ---------- 움직이는 모형들 ---------- */
const S={};           // ride, item, crit[], star[], train...
const RS=.262;        // 탈것 크기
let puff,spark,paper,trainX=0,trainV=0,playPose=null,smokeFor=0,chuffAt=0,popKid=null,num=null,hiT=-9,hiP=null;
const model=(f,o)=>{const b=new Batch();f(b);return b.done(o)};
function basics(){
 puff=new Pts(340,TEX.puff,false);spark=new Pts([1200,2200,3400][Q],TEX.glow,true);paper=new Paper(420);
 // 지나온 길 띠
 const m=fx(new THREE.MeshStandardMaterial({roughness:.6,transparent:true,opacity:.94,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{key:'ribbon',col:'diffuseColor.rgb*=.86+.24*texture2D(uN,vW.xz*2.4).g;diffuseColor.a*=.75+.5*texture2D(uN,vW.xz*5.).b;'});
 S.rib=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),m,900);S.dot=new THREE.InstancedMesh(new THREE.CircleGeometry(.5,20).rotateX(-Math.PI/2),m,200);
 for(const k of['rib','dot']){S[k].instanceColor=new THREE.InstancedBufferAttribute(new Float32Array((k==='rib'?900:200)*3),3);S[k].count=0;S[k].frustumCulled=false;S[k].receiveShadow=true;scene.add(S[k])}
 // 탈것 밑 그늘
 S.blob=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:TEX.blob,color:'#000000',transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));scene.add(S.blob);
 S.ring=new THREE.Mesh(new THREE.RingGeometry(.86,1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.25,.5),transparent:true,depthWrite:false}));scene.add(S.ring);
 S.seat=new THREE.Group();S.seat.add(model(b=>b.tor('glowy','#ffe08a',0,0,0,.3,.035,{rx:Math.PI/2}),{cast:false}));scene.add(S.seat);
 S.hint=[];const ar=k=>s=>{const P=[[1.15,0],[.1,.95],[.1,.42],[-1.05,.42],[-1.05,-.42],[.1,-.42],[.1,-.95]];P.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0]*k,p[1]*k))};for(let i=0;i<14;i++){const g=model(b=>{b.ext('glowy','#fffaf0','arw',ar(1),.1,.3,0,-.12,0,1,{rx:-Math.PI/2});b.ext('glowy','#e8361a','arr',ar(1),.2,.06,0,.2,0,1,{rx:-Math.PI/2})});g.visible=false;mover(g);scene.add(g);S.hint.push(g)}
 S.star=[];for(let i=0;i<8;i++){const g=model(THING3.star);g.visible=false;mover(g);scene.add(g);S.star.push(g)}
 // 전조등 불빛
 S.beam=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:TEX.glow,color:new THREE.Color(1.1,.8,.42),transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));scene.add(S.beam);
 // 내리는 눈: 자리는 셰이더가 정한다
 {const n=[420,900,1500][Q],g=new THREE.BufferGeometry(),p=new Float32Array(n*3),k=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random()*2-1;p[i*3+1]=Math.random();p[i*3+2]=Math.random()*2-1;k[i]=Math.random()}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('r',new THREE.BufferAttribute(k,1));
  S.snow=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},H:{value:400},k:{value:1},m:{value:TEX.glow}},vertexShader:'attribute float r;uniform float t,H;varying float a;void main(){vec3 p=vec3(position.x*6.5,mod(position.y*4.5-t*(.22+.2*r),4.5),position.z*5.);p.x+=sin(t*.7+r*40.)*.16;p.z+=cos(t*.55+r*70.)*.12;a=smoothstep(0.,.3,p.y)*smoothstep(4.5,3.6,p.y)*(.55+.45*r);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min((.035+.05*r)*H*projectionMatrix[1][1]/-q.z,26.);}',fragmentShader:'varying float a;uniform float k;uniform sampler2D m;void main(){float d=texture2D(m,gl_PointCoord).a;gl_FragColor=vec4(vec3(1.1)*k,a*min(1.,d*1.7));}'}));S.snow.frustumCulled=false;S.snow.renderOrder=7;S.snow.visible=false;scene.add(S.snow);pts.push({m:S.snow})}
 // 새 세 마리
 S.birds=[];for(let i=0;i<4;i++){const g=new THREE.Group(),b=model(b=>b.ball('clay','#fffaf0',0,0,0,.05,.018,.018)),w=[-1,1].map(k=>{const q=model(b=>b.box('clay','#fffaf0',0,0,k*.04,.03,.004,.08));g.add(q);return q});g.add(b);g.userData.w=w;mover(g);scene.add(g);S.birds.push(g)}
}
function setTrain(){ // 기차와 탄 친구들
 wipe(S.train);S.train=new THREE.Group();S.eng=makeEngine(P);S.wag=(P.wag||WAGC).map((c,i)=>makeWagon(c,i,P));const ts=town.ts;
 S.eng.position.x=WAGL*ROUNDS+ENGL/2-.1;S.train.add(S.eng);S.wag.forEach((w,i)=>{w.position.x=WAGL*(ROUNDS-i-.5);S.train.add(w)});S.pass=[];
 (mode==='home'?P.ride:riders()).forEach((a,i)=>seatIn(a,i));
 S.train.scale.setScalar(ts);S.train.position.set(0,town.rail,town.zt);mover(S.train);scene.add(S.train);
}
const trainL=()=>(WAGL*ROUNDS+ENGL)*town.ts;
function seatIn(a,i){const m=CAST.find(q=>q.a===a),g=animal(a,SCARF[a]);g.scale.setScalar(.36);g.position.set(-.1,.4,0);g.userData.head.rotation.x=-.3;mover(g);S.wag[i].add(g);const t=mover(model(THING3[m.t]));t.scale.setScalar(.15);t.position.set(.36,.66,.12);S.wag[i].add(t);S.pass[i]=g}
const wagPos=i=>new V3(S.train.position.x+WAGL*(ROUNDS-i-.5)*town.ts,town.rail+.75*town.ts,town.zt);

let town=null;window.town=null;
function raise(home){ // 마을을 새로 짓고 모형을 세운다
 if(town)town.free();for(const g of(S.crit||[]))wipe(g);S.crit=[];wipe(S.ride);wipe(S.item);S.ride=S.item=null;
 town=buildTown({R,C,maze,goal:home?null:goal,start,ends:home?[]:ends,nubs:home?[]:nubs,seed:Math.random()*1e9|0,q:Q,cast,home,place:P.id},ren);town.splash=(x,y,z,n)=>{drops(x,y,z,n)};globalThis.town=town;scene.add(town.g);
 U.uBend.value.set(-R/2-.5,town.zt+.6*town.ts,home?.045:.03,C/2+(home?1.5:1.1));
 if(!home){
  S.ride=makeRide(cast.v,cast.c,cast.a,SCARF[cast.a]);S.ride.scale.setScalar(RS);const rd=S.ride.userData.rider;rd.scale.multiplyScalar(1.24);mover(S.ride);scene.add(S.ride);
  S.item=model(THING3[cast.t]);S.item.scale.setScalar(.15);mover(S.item);scene.add(S.item);
  ends.forEach(e=>{const g=model(CRIT[e.s.k]);g.position.set(wx(e.c),.002,wz(e.r));g.scale.setScalar(.225);mover(g);scene.add(g);S.crit.push(g)});
 }
 setTime(home?2:round,home?6.5:Math.max(C/2+1.5,R/2+1.9),P);
 if(S.glow){scene.remove(S.glow);S.glow.geometry.dispose();S.glow=null}
 {const n=town.bulbs.length,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(town.bulbs.flat(),3));if(!S.gm){S.gm=new THREE.PointsMaterial({map:TEX.glow,size:.34,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:new THREE.Color(1.5,.8,.3),toneMapped:true})}S.glow=new THREE.Points(g,S.gm);S.glow.frustumCulled=false;S.glow.visible=tod.night>.2;S.gm.opacity=tod.night*.85;scene.add(S.glow)}
 setTrain();
 S.star.forEach((g,i)=>{const s=stars[i];g.visible=!home&&!!s;if(s)g.position.set(wx(s.c),.17,wz(s.r))});
 S.rib.count=S.dot.count=0;
}
function fitCam(jump){
 const b=app.getBoundingClientRect();Wd=Math.max(200,b.width);Ht=Math.max(200,b.height);wide=Wd>Ht*1.08;app.className=wide?'wide':'tall';const pw=clamp(112,Wd*.18,196);app.style.setProperty('--pw',pw+'px');
 resizeView(Wd,Ht);const sa=safe(),top=sa.t+(wide?Ht*.025:clamp(92,Ht*.13,126));rect={l:sa.l+(wide?pw+34:10),t:top+4,r:Wd-sa.r-(wide?16:10),b:Ht-Math.max(Ht*.018,sa.b)};
 if(!town)return;const ts=town.ts,hx=C/2+.02,z0=-R/2-.02,zt=town.zt,tl=trainL()/2;
 const P=[];for(const k of[-1,1])P.push(new V3(k*hx,.02,z0),new V3(k*hx*.8,.3,z0),new V3(k*hx,0,R/2),new V3(k*tl,0,zt+.4*ts),new V3(k*tl,.9*ts,zt));
 playPose=fitPose(P,rect,wide?.985:1.02,26);{const d=playPose.p.distanceTo(playPose.t);scene.fog.near=Math.max(14,d+3);scene.fog.far=scene.fog.near+20}
 if(mode==='home')camTo(homePose(T),0,T);else if(jump||mode==='play')camTo(playPose,0,T);
}
function homePose(t){const a=.32*Math.sin(t*.11)-.12,d=(wide?6.9:9.4),el=wide?.43:.52;return pose(new V3(Math.sin(a)*Math.cos(el)*d,Math.sin(el)*d+.1,Math.cos(a)*Math.cos(el)*d+town.zt*.35),new V3(0,wide?.32:.1,town.zt*.35),wide?30:34)}
function ribbon(){
 let i=0,j=0;const c1=lin(cast.c),c2=new THREE.Color().copy(c1).lerp(new THREE.Color(.62,.5,.36),.55),on=new Set();
 const put=(a,b,c,w,y)=>{if(i>=900)return;const x0=wx(nx(a)),z0=wz(ny(a)),x1=wx(nx(b)),z1=wz(ny(b));_m.compose(_p.set((x0+x1)/2,y,(z0+z1)/2),_q.setFromEuler(_e.set(0,Math.abs(x1-x0)>.01?0:Math.PI/2,0)),_s.set(1/N,1,w));S.rib.setMatrixAt(i,_m);S.rib.setColorAt(i++,c)};
 const dot=(n,c,w,y)=>{if(j>=200)return;_m.compose(_p.set(wx(nx(n)),y,wz(ny(n))),_q.identity(),_s.set(w,1,w));S.dot.setMatrixAt(j,_m);S.dot.setColorAt(j++,c)};
 for(let k=1;k<trail.length;k++)on.add(Math.min(trail[k-1],trail[k])+'_'+Math.max(trail[k-1],trail[k]));
 for(const [k,[a,b]] of seen)if(!on.has(k))put(a,b,c2,.055,.006);
 for(let k=1;k<trail.length;k++)put(trail[k-1],trail[k],c1,.105,.008);
 trail.forEach((n,k)=>{if(k===0||isCell(n))dot(n,c1,k?.105:.15,.0085)});
 S.rib.count=i;S.dot.count=j;S.rib.instanceMatrix.needsUpdate=S.dot.instanceMatrix.needsUpdate=S.rib.instanceColor.needsUpdate=S.dot.instanceColor.needsUpdate=true;
}

/* ---------- 놀이 진행 ---------- */
const riders=()=>rec().prog[level].riders;
function choose(){const r=riders(),left=CAST.filter(m=>r.indexOf(m.a)<0&&m!==cast);return any(left.length?left:CAST)}
let busy=false;
function veil(f){ // 구름으로 가리고 마을을 바꾼다
 if(busy)return;busy=true;$('vb').parentNode.hidden=true;$('vt').hidden=true;$('veil').classList.remove('off');setTimeout(()=>{try{f()}finally{drawView();setTimeout(()=>{$('veil').classList.add('off');busy=false},60)}},RM?30:430)}
function begin(lv){veil(()=>{level=clamp(0,lv,TOP);st.level=level;save();$('home').hidden=true;$('hud').hidden=false;parT=-1;newRound(true)})}
function dims(){const [a,b]=LEVELS[level].sz[round],w=app.getBoundingClientRect(),sa=safe(),land=w.width>w.height*1.08,W=w.width-sa.l-sa.r,H=w.height-sa.t-Math.max(0,sa.b-w.height*.018);if(land){C=a;R=b}else{C=b;R=a}
 // 휴대폰에서도 길이 손가락보다 너무 가늘어지지 않게: 한 칸이 58점보다 작아지면 짧은 쪽을 줄이고 긴 쪽을 늘린다
 const m=58,cm=Math.max(3,Math.floor((land?W-clamp(112,W*.18,196)-50:W-20)/m-.2)),rm=Math.max(3,Math.floor((H*.98-(land?6:clamp(92,H*.13,126)+4))/m/.86-1.5)),n=R*C;
 if(R>rm){R=rm;C=Math.min(cm,Math.ceil(n/R))}if(C>cm){C=cm;R=Math.min(rm,Math.ceil(n/C))}}
function reset(){const n=key(start.c*N,start.r*N),f=nodes.get(n)[0];car={n,x:start.c,y:start.r,q:[],a:0,ta:0,v:0,roll:0};car.a=car.ta=Math.atan2(ny(f)-car.y,nx(f)-car.x);trail=[n];seen=new Map();moved=false;got=0}
function newRound(first){
 mode='play';round=Math.min(riders().length,ROUNDS-1);cast=choose();jobs=[];hintUntil=-1;parT=-1;$('next').hidden=true;$('hand').hidden=true;
 dims();makeMaze();reset();raise(false);trainX=RM?0:-trainL()-1;trainV=1;fitCam(true);
 $('cap').textContent=ga(cast.an)+' '+eul(cast.tn)+'\n찾으러 가요';badge();lastAct=T+.6;chuffAt=T;
 if(!RM){const p=pose(new V3(CM.cur.p.x*.4+wx(start.c)*.7,CM.cur.p.y*.42,CM.cur.p.z*.62+wz(start.r)*.5),new V3(wx(start.c)*.8,0,wz(start.r)*.8),26);camTo(p,0,T);camTo(playPose,1.9,T)}
 if(P.id==='sea')hiss(520,.5,1.6,.05,.3,1500);if(P.snow)later(.15,jingle);
 later(.5,()=>say(missionTalk()));snap();
}
function goHome(pick){
 const go=()=>{mode='home';jobs=[];parT=-1;for(const i of['hud','next','set','hand','num','hi'])$(i).hidden=true;
  const w=app.getBoundingClientRect();if(w.width>w.height*1.08){C=6;R=4}else{C=5;R=5}level=2;round=0;start={r:0,c:0};maze=carve(R,C,start);ends=[];stars=[];build2();raise(true);trainX=-7;trainV=1;fitCam(true);cards(pick);$('home').hidden=false;level=clamp(0,st.level|0,TOP);snap()};
 mode==='boot'?go():veil(go)}
function build2(){nodes=new Map([[0,[]]]);goalNode=0;car={n:0,x:0,y:0,q:[],a:0,ta:0,v:0}}
function badge(){const a=animal(cast.a,SCARF[cast.a]);a.userData.head.rotation.x=.05;portrait(a,$('who'),{rx:.12});portrait(model(THING3[cast.t]),$('what'),{rx:.2,ry:-.2});size2()}
function size2(){const pw=parseFloat(getComputedStyle2('--pw'))||150,s=wide?Math.min(86,(pw-36)/2):Ht<460?46:62;for(const i of['who','what']){$(i).style.width=$(i).style.height=(i==='who'?s:s*.86)+'px'}}
const getComputedStyle2=k=>app.style.getPropertyValue?app.style.getPropertyValue(k):app.style[k];
const STARS='<svg width="62" height="62" viewBox="0 0 62 62"><path d="M31 5l8 16 18 3-13 13 3 18-16-9-16 9 3-18L5 24l18-3z" fill="#FFC83D" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>';
const pics={};
function placePic(p){ // 마을 고르기 그림: 접시 위의 작은 마을
 const k=document.createElement('canvas');k.width=520;k.height=410;HS=p.house||null;TS=p.tree||null;LQ=1.15;reseed(7);const b=new Batch();p.card(b);HS=TS=null;portrait(b.done(),k,{rx:.46,ry:-.18,l:.72});return crop(k)}
function ridePics(p){return p.show.map(([v,c,a])=>{const k=document.createElement('canvas');k.width=360;k.height=280;const g=makeRide(v,c,a,SCARF[a]);g.userData.rider.rotation.y=.42;g.userData.rider.scale.multiplyScalar(1.15);portrait(g,k,{rx:.34,ry:-.62});return crop(k)})}
// 처음에는 마을 세 곳을, 마을을 고르면 단계 세 가지를 보여 준다
function cards(lv){
 if(!pics.pl)pics.pl=PL.map(placePic);if(!pics[P.id])pics[P.id]=ridePics(P);
 $('places').hidden=!!lv;$('levels').hidden=$('back').hidden=!lv;
 $('places').innerHTML=PL.map((p,i)=>{const n=((p.id==='forest'?st:st.vil[p.id]||{}).done||[]).filter(Boolean).length;return'<button id="pl'+i+'" style="background:'+p.bg+'" aria-label="'+p.name+' 가기"><canvas id="pc'+i+'" width="520" height="410"></canvas><span>'+p.name+'</span>'+(n?'<i>'+STARS.repeat(n)+'</i>':'')+'</button>'}).join('');
 PL.forEach((p,i)=>{$('pc'+i).getContext('2d').drawImage(pics.pl[i],0,0);$('pl'+i).onclick=()=>{if(busy)return;unlock();tone(523,.12,'triangle',.14);tone(784,.2,'triangle',.14,.1);say(p.name+'!');if(p.id===P.id){cards(true);return}setPlace(p.id);save();goHome(true)}});
 const done=rec().done,nxt=LV.find(i=>!done[i]);
 $('levels').innerHTML=LV.map(i=>'<button id="card'+i+'" class="'+(i===nxt?'now':'')+'" aria-label="'+(i+1)+'단계 시작"><canvas id="cc'+i+'" width="360" height="280"></canvas><span>'+(i+1)+'단계</span>'+(done[i]?'<i>'+STARS+'</i>':'')+'</button>').join('');
 LV.forEach(i=>{$('cc'+i).getContext('2d').drawImage(pics[P.id][i],0,0);$('card'+i).onclick=()=>{unlock();tone(659,.12,'triangle',.14);tone(880,.2,'triangle',.14,.1);begin(i)}});
}
const PAPER=['#e2553a','#ffc83d','#3f93c4','#6fb050','#ee7f9c','#fff8e8'];
function reach(n){
 car.n=n;const L=trail.length;
 if(L>1&&trail[L-2]===n)trail.pop();else if(trail[L-1]!==n){const p=trail[L-1],o=trail.indexOf(n);seen.set(Math.min(p,n)+'_'+Math.max(p,n),[p,n]);if(o>=0)trail.length=o+1;else trail.push(n)}
 ribbon();
 const i=stars.findIndex(s=>s.n===n&&s.got<0);
 if(i>=0){const s=stars[i];s.got=T;num={v:got+1,x:wx(s.c),z:wz(s.r),t:T};$('num').textContent=got+1;ding(got);say(COUNT[got]);got++;for(let k=0;k<26;k++){const a=Math.random()*TAU,v=.4+Math.random()*.7;spark.add({x:wx(s.c),y:.2,z:wz(s.r),vx:Math.cos(a)*v,vy:.3+Math.random()*.9,vz:Math.sin(a)*v,s0:.075,s1:.02,l:.5+Math.random()*.4,c:lin(any(['#ffd24a','#fff1b8','#ffb52e'])),b:1.6,a:1,g:1.6,dr:.95})}}
 else if(isCell(n)&&n!==key(start.c*N,start.r*N))tone(SCALE[(trail.length/N|0)%8],.15,'sine',.1);
 const e=ends.findIndex(e=>e.n===n);if(e>=0&&T-ends[e].t>2.5)meet(e);
 if(n===goalNode&&mode==='play')win();
}
function meet(i){const e=ends[i];e.t=T;say(e.s.say);if(e.s.k==='cone')[0,.18,.36].forEach(w=>{tone(240,.08,'square',.05,w);hiss(1800,2,.05,.08,w)});else tone(620,.18,'sine',.12,0,880);if(['duck','frog','fountain','whale','hole'].includes(e.s.k)){splash();drops(wx(e.c),.06,wz(e.r),18)}if(e.s.k==='chest')twinkle(wx(e.c),.2,wz(e.r),24,['#ffd24a','#fff1b8']);if(e.s.k==='fire')twinkle(wx(e.c),.16,wz(e.r),26,['#ff8a2a','#ffd24a']);if(e.s.k==='snowman'||e.s.k==='igloo')flurry(wx(e.c),.3,wz(e.r),20)}
const twinkle=(x,y,z,n,cs)=>{for(let k=0;k<n;k++){const a=Math.random()*TAU,v=.2+Math.random()*.5;spark.add({x,y,z,vx:Math.cos(a)*v,vy:.4+Math.random()*.7,vz:Math.sin(a)*v,s0:.07,s1:.02,l:.6+Math.random()*.4,c:lin(any(cs)),b:1.6,a:1,g:1.2,dr:.96})}},flurry=(x,y,z,n)=>{for(let k=0;k<n;k++){const a=Math.random()*TAU,v=.1+Math.random()*.35;puff.add({x:x+Math.cos(a)*.1,y:y+Math.random()*.1,z:z+Math.sin(a)*.1,vx:Math.cos(a)*v,vy:.15+Math.random()*.35,vz:Math.sin(a)*v,s0:.05,s1:.03,l:.7+Math.random()*.5,c:lin('#ffffff'),a:.95,g:1.5,dr:.96})}};
function drops(x,y,z,n){for(let k=0;k<n;k++){const a=Math.random()*TAU,v=.12+Math.random()*.3;spark.add({x,y,z,vx:Math.cos(a)*v,vy:.6+Math.random()*.6,vz:Math.sin(a)*v,s0:.03,s1:.02,l:.7,c:lin('#d8f3ff'),a:.9,g:2.6,fl:0})}}
function win(){
 mode='win';winT=T;car.q=[];hintUntil=-1;$('hand').hidden=true;riders().push(cast.a);st.wins++;const last=riders().length>=ROUNDS;if(last)rec().done[level]=1;save();
 const gx=wx(goal.c),gz=wz(goal.r),mx=(gx+wx(car.x))/2,mz=(gz+wz(car.y))/2;
 fanfare();paper.burst(gx-.2,.4,gz,60,PAPER,.75,.036);paper.burst(gx+.2,.4,gz,60,PAPER,.75,.036);
 for(let k=0;k<40;k++){const a=k/40*TAU;spark.add({x:gx,y:.5,z:gz,vx:Math.cos(a)*.8,vy:.3+Math.random()*.4,vz:Math.sin(a)*.8,s0:.09,s1:.02,l:.7,c:lin('#ffe08a'),b:1.7,a:1,g:.6,dr:.95})}
 $('cap').textContent=got>1?'별은 몇 개였을까?':'참 잘했어요!';
 // 가게 앞으로 다가가는 카메라
 const f=.62;camTo(pose(new V3(mx,2.1+.2*(R+C)*.2,mz+2.35),new V3(mx,.18,mz-.02),wide?26:34),.95,T);
 later(.75,()=>say('와! '+ga(cast.an)+' '+eul(cast.tn)+' 찾았어요!'));
 later(2.9,()=>{const i=riders().length-1,w=wagPos(i);camTo(wagPose(w,town.rail,town.ts,wide?{l:rect.l,t:Ht*.09,r:Wd-16,b:Ht*.84}:{l:Wd*.1,t:rect.t+Ht*.05,r:Wd*.9,b:Ht*.78},wide?27:36),1.25,T)});
 later(3.2,()=>tone(420,.75,'sine',.12,0,1250));
 later(4.2,()=>{const i=riders().length-1,w=wagPos(i);seatIn(cast.a,i);S.wag[i].userData.sq=T;toot();smokeFor=1.3;tone(180,.2,'sine',.2,0,90);paper.burst(w.x,w.y,w.z,36,PAPER,.5,.028);S.ride.userData.rider.visible=false});
 if(last)later(6.1,parade);else{later(5.6,()=>camTo(playPose,1.3,T));later(6.5,()=>{$('next').hidden=false})}
 snap();
}
let shot=0;
function parade(){
 parT=T;mode='parade';shot=1;$('hud').hidden=true;toot();fanfare();smokeFor=9;say('다섯 친구가 모두 탔어요! 기차가 출발합니다. 칙칙폭폭!');
 for(let t=1;t<9.8;t+=t<3.4?.9:.42)later(t,()=>firework());
 later(3.5,()=>{shot=2});
 later(5.2,()=>say('안녕! 잘 가!'));
 later(10.6,()=>{rec().prog[level]={riders:[]};save();goHome()});
}
function firework(){const x=rr2(-C/2-.4,C/2+.4),z=-R/2-1.6-Math.random()*1.4,y=2.0+Math.random()*1.3,c=any([['#ff6a4a','#ffd24a'],['#5ac8ff','#e8fbff'],['#ff7ac0','#ffe0f0'],['#8df06a','#f6ffb0'],['#ffc83d','#fff6d0']]);
 spark.add({x,y:.4,z,vx:0,vy:(y-.4)/.6,vz:0,s0:.14,s1:.08,l:.6,c:lin('#fff1c0'),b:2,a:1});later(.6,()=>{boom();const n=[70,130,190][Q],V=1.7+Math.random()*1.1;for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*TAU,m=Math.sqrt(1-u*u),v=V*(.86+Math.random()*.2);spark.add({x,y,z,vx:m*Math.cos(a)*v,vy:u*v+.2,vz:m*Math.sin(a)*v,s0:.12,s1:.03,l:1.2+Math.random()*.8,c:lin(any(c)),b:2.2,a:1,g:.55,dr:.955})}})}
const rr2=(a,b)=>a+(b-a)*Math.random();

/* ---------- 매 순간 ---------- */
const HOP=(t,h)=>RM?0:Math.abs(Math.sin(t))*h;
function yawTo(h){let y=Math.atan2(Math.cos(h),Math.sin(h));return clamp(-1.15,y,1.15)*.62}
function animate(dt){
 const w=T-winT;
 // 탈것
 if(S.ride){
  const g=S.ride,go=car.v>.05&&mode==='play',x=wx(car.x),z=wz(car.y);let hop=0;if(mode==='win'&&w<2.6)hop=HOP(w*7.5,.055);
  g.position.set(x,hop+(go&&!RM?Math.sin(T*34)*.0016:0),z);g.rotation.set(0,-car.a,0);const br=clamp(-1,car.v*.02,.05);g.rotation.z=go&&!RM?Math.sin(T*17)*.012+br*.3:0;
  for(const [m,r] of g.userData.w)m.rotation.z-=car.v*dt/(r*RS);
  const rd=g.userData.rider,y=yawTo(car.a);S.yaw=S.yaw===undefined?y:S.yaw+(y-S.yaw)*Math.min(1,dt*7);rd.rotation.y=S.yaw+car.a;const hd=rd.userData.head;hd.rotation.y=-S.yaw*.45;hd.rotation.x=-.42+(go&&!RM?Math.sin(T*9)*.05:Math.sin(T*2)*.03);hd.rotation.z=RM?0:Math.sin(T*(mode==='win'?8:1.7))*(mode==='win'?.14:.05);
  S.blob.position.set(x,.011,z);S.blob.scale.set(RS*2.9,1,RS*1.9);S.blob.rotation.y=-car.a;S.blob.material.opacity=.62-hop*4;S.blob.visible=true;
  S.beam.visible=tod.night>.2;S.beam.position.set(x+Math.cos(car.a)*.5,.012,z+Math.sin(car.a)*.5);S.beam.scale.set(.75,1,.46);S.beam.rotation.y=-car.a;S.beam.material.opacity=tod.night*.75;
  // 태어난 자리 고리
  const k=T*.85%1;S.ring.visible=mode==='play'&&!moved;S.ring.position.set(x,.014,z);S.ring.scale.setScalar(.2+.2*k);S.ring.material.opacity=(1-k)*.9;
  // 물건
  const it=S.item,gx=wx(goal.c),gz=wz(goal.r),gy=.52;
  if(mode==='play'){it.position.set(gx,gy+(RM?0:Math.sin(T*2.4)*.018),gz+.01);it.rotation.set(-.38,RM?0:Math.sin(T*1.1)*.45,0);it.scale.setScalar(.155);it.visible=true}
  else if(mode==='win'){const k=ease((w-.75)/.85),up=w<.75?Math.sin(w/.75*Math.PI)*.16:0,o=rd.getWorldPosition(_s),tx=o.x+.075,ty=o.y+.1,tz=o.z+.115;it.position.set(lerp(gx,tx,k),lerp(gy,ty,k)+up+Math.sin(k*Math.PI)*.28,lerp(gz,tz,k));it.rotation.set(-.38,RM?0:w<1.6?w*8:0,0);it.scale.setScalar(.155*(1+.5*Math.sin(clamp(0,w/1.6,1)*Math.PI)-k*.42));it.visible=w<3.1;
   // 기차로 풀쩍
   if(w>3.1&&w<4.25){const i=riders().length-1,p=wagPos(i),k=ease((w-3.15)/1.02),s=lerp(RS*rd.scale.x,.36*town.ts,k)/RS;if(!S.fly){S.fly=mover(animal(cast.a,SCARF[cast.a]));scene.add(S.fly);rd.visible=false;S.f0=new V3(x,.13,z)}
    S.fly.visible=true;S.fly.position.set(lerp(S.f0.x,p.x-.1*town.ts,k),lerp(S.f0.y,p.y-.35*town.ts,k)+Math.sin(k*Math.PI)*(.3+.05*R),lerp(S.f0.z,p.z,k));S.fly.scale.setScalar(s*RS*(1+Math.sin(k*Math.PI)*.1));S.fly.rotation.set(-.3,RM?0:k*TAU,0);if(!RM&&Math.random()<.7)spark.add({x:S.fly.position.x,y:S.fly.position.y+.05,z:S.fly.position.z,vx:0,vy:0,vz:0,s0:.09,s1:.01,l:.5,c:lin(any(['#ffd24a','#fff1b8'])),b:1.4,a:1})}
   else if(S.fly){wipe(S.fly);S.fly=null}
  }else it.visible=false;
 }else{S.blob.visible=S.beam.visible=S.ring.visible=false}
 if(mode!=='win'&&S.fly){wipe(S.fly);S.fly=null}
 // 별
 stars.forEach((s,i)=>{const g=S.star[i],d=T-s.got;if(s.got<0){g.position.y=.165+(RM?0:Math.sin(T*2.2+i)*.016);g.rotation.set(-.62,RM?0:Math.sin(T*1.5+i*1.3)*.55,0);g.scale.setScalar(.098)}else if(d<.55){g.position.y=.165+d*.9;g.rotation.y=d*16;g.scale.setScalar(.098*(1+d)*(1-ease(d/.55)))}else g.visible=false});
 // 막다른 길 친구
 S.crit.forEach((g,i)=>{const e=ends[i],d=T-e.t,j=d<1.2&&!RM?Math.abs(Math.sin(d*8))*(1.2-d):0;if(!['fountain','cone','fire','castle','chest','igloo'].includes(e.s.k)){g.position.y=.002;g.scale.set(.225*(1+j*.07),.225*(1+(RM?0:Math.sin(T*2.2+i)*.018)+j*.28),.225*(1+j*.07))}
  if(e.s.k==='fire'&&!RM&&Math.random()<dt*16)spark.add({x:g.position.x+rr2(-.04,.04),y:.12,z:g.position.z+rr2(-.03,.03),vx:rr2(-.05,.05),vy:.28+Math.random()*.2,vz:rr2(-.04,.04),s0:.07,s1:.015,l:.75,c:lin(any(['#ff8a2a','#ffc23a'])),b:1.5,a:.9});
  if(e.s.k==='whale'&&!RM&&(T+i*1.7)%3<.9&&Math.random()<dt*50){const a=Math.random()*TAU;spark.add({x:g.position.x,y:.19,z:g.position.z,vx:Math.cos(a)*.1,vy:.55+Math.random()*.15,vz:Math.sin(a)*.1,s0:.03,s1:.03,l:.7,c:lin('#dff6ff'),a:.85,g:1.8,fl:.03})}
  if(e.s.k==='fountain'&&!RM){for(let k=0;k<(Q?2:1);k++){const a=Math.random()*TAU,v=.12+Math.random()*.05+j*.1;spark.add({x:g.position.x,y:.24,z:g.position.z,vx:Math.cos(a)*v,vy:.52+Math.random()*.12+j*.5,vz:Math.sin(a)*v,s0:.022,s1:.028,l:.9,c:lin('#cdeeff'),b:tod.night?.7:1,a:.75,g:1.7,fl:.045})}}});
 // 힌트 화살표
 const idle=st.auto&&T-lastAct>9,on=mode==='play'&&(idle||T<hintUntil);let used=0;
 if(on){const p=wayFrom(car.n);const cp=toScreen(1,0,0)[0]-toScreen(0,0,0)[0],hs=clamp(1,96/cp,1.7);for(let i=1;i<=7+level*2;i++){const k=i*3;if(k>=p.length)break;const g=S.hint[used++],a=Math.atan2(ny(p[k])-ny(p[k-1]),nx(p[k])-nx(p[k-1])),b=Math.max(0,Math.sin(T*5-i*.9));g.visible=true;g.position.set(wx(nx(p[k])),.07+b*.05,wz(ny(p[k])));g.rotation.y=-a;g.scale.setScalar((.052+.028*b)*hs)}}
 for(;used<14;used++)S.hint[used].visible=false;
 // 손가락 시범
 const h=$('hand'),ti=T-lastAct-.9;if(mode==='play'&&!moved&&ti>0&&T-lastAct<9){const p=wayFrom(car.n),k=ti%2.3/2.3,m=Math.min(p.length-1,N),f=ease(k*1.5)*m,i=Math.min(m-1,f|0),q=f-i,s=toScreen(wx(lerp(nx(p[i]),nx(p[i+1]),q)),.05,wz(lerp(ny(p[i]),ny(p[i+1]),q)));h.hidden=false;h.style.opacity=k>.82?(1-k)/.18:Math.min(1,k*8);h.style.transform='translate('+(s[0]-24)+'px,'+(s[1]-2)+'px)'}else h.hidden=true;
 // 숫자
 const nu=$('num');if(num&&T-num.t<1.15&&mode!=='home'){const d=T-num.t,s=toScreen(num.x,.3+d*.12,num.z),k=(.5+Math.min(.5,d*5)+(d<.3?Math.sin(d/.3*Math.PI)*.25:0))*clamp(.55,Wd/1024,1.1);nu.hidden=false;nu.style.opacity=Math.min(1,(1.15-d)*4);nu.style.transform='translate('+s[0]+'px,'+s[1]+'px) translate(-50%,-100%) scale('+k+')'}else nu.hidden=true;
 trains(dt);
 for(const d of town.dyn)d.f(RM?1:T,dt);
 if(S.snow){S.snow.visible=!!P.snow;S.snow.material.uniforms.t.value=RM?3:T;S.snow.material.uniforms.k.value=tod.night>.6?.8:1}
 if(P.snow&&!RM&&mode==='play'&&car.v>.6&&Math.random()<dt*46)puff.add({x:wx(car.x)-Math.cos(car.a)*.2+rr2(-.05,.05),y:.03,z:wz(car.y)-Math.sin(car.a)*.2+rr2(-.05,.05),vx:-Math.cos(car.a)*.2+rr2(-.1,.1),vy:.12+Math.random()*.16,vz:-Math.sin(car.a)*.2+rr2(-.1,.1),s0:.05,s1:.13,l:.55,c:lin('#ffffff'),a:.75,g:.5,dr:.95});
 // 굴뚝 연기, 풍차, 새
 if(!RM)for(const p of town.smoke)if(Math.random()<dt*2.2)puff.add({x:p.x,y:p.y,z:p.z,vx:.02+Math.random()*.03,vy:.1+Math.random()*.05,vz:-.01,s0:.035,s1:.17,l:2.6,c:lin(tod.night>.6?'#8d97b8':'#ffffff'),a:.34,dr:.99});
 if(town.mill)town.mill.rotation.z+=RM?0:dt*.7;
 S.birds.forEach((g,i)=>{const t=T*.16+i*.09,r=C*.8+1.4,q=t%TAU;g.visible=mode==='home';g.position.set(Math.cos(q)*r+i*.12,1.35+.12*Math.sin(t*3+i),Math.sin(q)*(R*.55+.8)-(i%2)*.16);g.rotation.y=-q-Math.PI/2;const f=RM?.2:Math.sin(T*9+i)*.7*(Math.sin(T*.7+i)>-.2?1:.15);g.userData.w[0].rotation.x=f;g.userData.w[1].rotation.x=-f});
 // 반딧불
 if(tod.night>.6&&!RM&&!P.snow&&Math.random()<dt*9){spark.add({x:rr2(-C/2-.6,C/2+.6),y:.08+Math.random()*.25,z:rr2(-R/2-.5,R/2+.2),vx:rr2(-.06,.06),vy:rr2(-.01,.05),vz:rr2(-.05,.05),s0:.03,s1:.04,l:2.4,c:lin('#d8ff7a'),b:1.6,a:1})}
 // 집에서 나오는 이웃
 if(popKid){const d=T-popKid.t,k=d<1.7?Math.min(1,d*6)*(d>1.4?(1.7-d)/.3:1):0;if(k<=0){wipe(popKid.g);popKid=null;$('hi').hidden=true}else{const y=popKid.h+(RM?0:HOP(d*7,.02));popKid.g.position.set(popKid.x,y-.05+.05*k,popKid.z);popKid.g.scale.setScalar(.105*k);popKid.g.userData.head.rotation.z=RM?0:Math.sin(d*9)*.12;const s=toScreen(popKid.x,y+.36,popKid.z);$('hi').hidden=false;$('hi').style.transform='translate('+s[0]+'px,'+s[1]+'px) translate(-50%,-100%) scale('+k+')'}}
 puff.step(dt);spark.step(dt);paper.step(dt);
}
function trains(dt){
 const L=trainL(),run=parT>=0;let v=0;
 if(mode==='home'){v=1.15;trainX+=v*dt;if(trainX>8+L/2)trainX=-8-L*1.2}
 else if(run){const t=T-parT-.9;v=t>0?Math.min(2.2,t*.36):0;trainX+=v*dt}
 else if(trainX<0){v=Math.max(.05,-trainX*1.75);trainX=Math.min(0,trainX+v*dt);if(trainX>-.01){trainX=0;toot();smokeFor=.7}}
 S.train.position.x=trainX-L/2;const ts=town.ts,moving=v>.02;
 for(const g of[S.eng,...S.wag])for(const [m,r] of g.userData.w)m.rotation.z-=v*dt/(r*ts);
 const a=S.eng.userData.w[0][0].rotation.z;for(const m of S.eng.userData.rods)m.position.set(-.56+Math.cos(a)*.11,.23+Math.sin(a)*.11,m.position.z);
 S.wag.forEach((w,i)=>{w.position.y=moving&&!RM?Math.sin(T*19+i*2)*.007:0;const q=T-(w.userData.sq||-9),s=q<.7?1+Math.sin(q*18)*.13*(1-q/.7):1;w.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));const p=S.pass[i];if(p){p.rotation.y=RM?0:Math.sin(T*1.3+i)*.16;p.position.y=.4+(run||mode==='home'&&i===2?HOP(T*5+i,.09):0);p.userData.head.rotation.z=RM?0:Math.sin(T*1.9+i*1.4)*.08}});
 S.eng.position.y=moving&&!RM?Math.sin(T*23)*.006:0;
 if(smokeFor>0)smokeFor-=dt;
 const ex=S.train.position.x+(S.eng.position.x+.74)*ts,ey=town.rail+1.46*ts;
 if(!RM&&(moving||smokeFor>0||Math.random()<.12)&&Math.random()<dt*(moving||smokeFor>0?26:14))puff.add({x:ex,y:ey,z:town.zt,vx:-v*.12+rr2(-.05,.05),vy:.42*ts+Math.random()*.25,vz:rr2(-.05,.02),s0:.13*ts,s1:(.5+Math.random()*.35)*ts,l:1.5+Math.random()*.9,c:lin(tod.night>.6?'#aab4d6':'#ffffff'),a:.72,dr:.985});
 if(moving&&Math.abs(trainX)<7&&T>chuffAt){chuffAt=T+clamp(.13,.34/Math.max(.4,v),.55);if(mode!=='home')chuff(clamp(.3,1-Math.abs(trainX)/8,1))}
 // 다음 자리 표시
 const r=riders?riders():[];S.seat.visible=mode==='play'&&trainX>-.02;if(S.seat.visible){const p=wagPos(Math.min(r.length,ROUNDS-1));S.seat.position.set(p.x,p.y+.12*ts+(RM?0:Math.sin(T*3)*.025),p.z);S.seat.scale.setScalar(ts*(1+(RM?0:Math.sin(T*3)*.06)))}
 // 떠나는 기차를 따라가는 카메라
 if(run){const t=T-parT,x=S.train.position.x;if(shot===1){const fx=Math.min(x+L*.86,C/2+.5),p=pose(new V3(Math.min(L*.5+1.0,C/2+1.1),.34+.03*t,town.zt+(wide?1.75:2.4)),new V3(fx-L*.1,.42*ts+.1,town.zt-.1),wide?36:48);if(t<1.6){if(!CM.b||CM.b.tag!==1){camTo(p,1.6,T);CM.b.tag=1}else{CM.b.p.copy(p.p);CM.b.t.copy(p.t)}}else{CM.a=null;CM.cur=p}}
  else if(shot===2){const q=T-parT-3.5,p=pose(new V3(-.5+q*.12,1.05+q*.1,town.zt+(wide?4.0:5.2)),new V3(.15,1.15,-1),wide?38:52);if(CM.b&&CM.b.tag!==2){camTo(p,1.5,T);CM.b.tag=2}else if(!CM.a)CM.cur=p}}
}
function step(dt){
 T+=dt;U.uT.value=T;
 for(const j of jobs.slice())if(T>=j.t){const i=jobs.indexOf(j);if(i>=0){jobs.splice(i,1);j.f()}}
 if(mode==='play'&&car.q.length){let rem=car.q.length/N;car.v+=(clamp(1.4,rem*3.2,(P.snow?5:4.2)+level*.5)-car.v)*Math.min(1,dt*9);let left=car.v*dt;
  while(left>0&&car.q.length){const n=car.q[0],dx=nx(n)-car.x,dy=ny(n)-car.y,d=Math.hypot(dx,dy);if(d>.001)car.ta=Math.atan2(dy,dx);if(d<=left){car.x=nx(n);car.y=ny(n);left-=d;car.q.shift();reach(n)}else{car.x+=dx/d*left;car.y+=dy/d*left;left=0}}}
 else car.v*=Math.pow(.0001,dt);
 let da=car.ta-car.a;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;car.a+=da*Math.min(1,dt*13);
 if(mode==='home'){CM.a=null;CM.cur=homePose(RM?0:T)}
 animate(dt);camStep(T);
 // 초점: 놀 때는 미로 위쪽 먼 곳만 흐리게, 장면을 보여 줄 때는 위아래를 흐리게
 if(mode==='play'||mode==='win'&&!CM.a&&T-winT>6.5){const s=toScreen(0,0,-R/2-.55),y=1-s[1]/Ht;FOC.set(clamp(.5,y,1.2),clamp(.5,y,1.2)+.22,.985,1.25)}else if(mode==='home')FOC.set(.74,1.05,.84,1.14);else if(mode==='parade')FOC.set(2,3,.86,1.15);else FOC.set(.72,1.02,.78,1.08);
}
/* ---------- 화질: 처음에 재 보고 느리면 낮춘다 ---------- */
let last=0,fc=0,fs2=0,slow=0;
function tick(t){
 requestAnimationFrame(tick);if(document.hidden){last=0;return}const raw=last?(t-last)/1000:.016;last=t;step(Math.min(.05,raw));drawView();
 if(st.q<0&&!busy&&raw<.25){fc++;fs2+=raw;if(fc>=70){const avg=fs2/fc;fc=fs2=0;if(avg>.026)slow++;else slow=Math.max(0,slow-1);if(slow>=2&&Q>0){slow=0;if(Q===1&&RSC>.75){RSC-=.14;resizeView(Wd,Ht)}else{RSC=1;setQ(Q-1)}}}}
}
function setQ(q){setQuality(q);resizeView(Wd,Ht);if(town)setTime(mode==='home'?2:round,sun.shadow.camera.right,P)}

/* ---------- 손가락 ---------- */
function steer(px,py,cells){
 const g=toGround(px,py,.03),fx=g[0]+(C-1)/2,fy=g[1]+(R-1)/2,{pr,dp,q}=bfs(car.n,cells*N);
 let b=car.n,bs=1e9;for(const n of q){const s=Math.hypot(nx(n)-fx,ny(n)-fy)+dp.get(n)/N*.07;if(s<bs){bs=s;b=n}}
 if(pr.has(goalNode)&&b!==car.n&&Math.hypot(nx(b)-nx(goalNode),ny(b)-ny(goalNode))<.51&&Math.abs(dp.get(goalNode)-dp.get(b))<=N/2)b=goalNode;
 const p=back(pr,b).slice(1),was=car.q[0],off=Math.hypot(nx(car.n)-car.x,ny(car.n)-car.y)>.001;if(off&&p[0]!==was)p.unshift(car.n);car.q=p;if(p.length)moved=true;
}
const roadGap=(px,py)=>{const g=toGround(px,py,.03),fx=g[0]+(C-1)/2,fy=g[1]+(R-1)/2;let b=9;for(const n of nodes.keys())b=Math.min(b,Math.hypot(nx(n)-fx,ny(n)-fy));return b};
const onTrain=(px,py)=>{const g=toGround(px,py,town.rail+.4*town.ts);return Math.abs(g[1]-town.zt)<.62*town.ts&&g[0]>S.train.position.x&&g[0]<S.train.position.x+trainL()?g:null};
const fingers=new Map(),xy=e=>{const b=gl.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
function poke(x,y){
 const g=onTrain(x,y);
 if(g){const i=ROUNDS-1-Math.floor((g[0]-S.train.position.x)/(WAGL*town.ts)),m=i>=0&&CAST.find(q=>q.a===(mode==='home'?null:riders()[i]));if(i>=0&&S.wag[i])S.wag[i].userData.sq=T;if(m){say(m.an+'! '+m.cry);tone(700,.12,'sine',.1)}else{toot();smokeFor=1.2}return}
 if(mode!=='home'){const s=toScreen(wx(goal.c),.25,wz(goal.r)),q=toScreen(wx(goal.c)+.45,.25,wz(goal.r));if(Math.hypot(x-s[0],y-s[1])<Math.abs(q[0]-s[0])){say(cast.tn+' 가게예요!');tone(784,.14,'triangle',.12);U.uPoke.value.set(wx(goal.c),wz(goal.r),T,1);return}
  const e=ends.findIndex(e=>{const p=toScreen(wx(e.c),.08,wz(e.r)),k=toScreen(wx(e.c)+.28,.08,wz(e.r));return Math.hypot(x-p[0],y-p[1])<Math.abs(k[0]-p[0])});if(e>=0){meet(e);return}}
 let h=null,hd=1e9;for(const q of town.hits){const p=toScreen(q.x,LAND+q.h*.45,q.z),k=toScreen(q.x+q.r,LAND+q.h*.45,q.z),d=Math.hypot(p[0]-x,p[1]-y)/Math.max(8,Math.abs(k[0]-p[0]));if(d<1.05&&d<hd){hd=d;h=q}}
 if(!h&&town.dolphin&&town.dolphin.go<0){const g=toGround(x,y,0);if(g[1]<-R/2-.55&&g[1]>-R/2-6){town.dolphin.jump(T,g[0],g[1]);splash();say('돌고래다!');return}}
 if(!h||T-h.t<.7)return;h.t=T;U.uPoke.value.set(h.x,h.z,T,RM?0:1);
 if(h.k==='house'){if(popKid)wipe(popKid.g);const g=mover(animal(any(['kid1','kid2','kid3'])));scene.add(g);popKid={g,x:h.x,z:h.z+.06,h:LAND+h.h+.09,t:T};say('안녕!');tone(880,.12,'sine',.12);tone(1175,.16,'sine',.12,.1)}
 else if(h.k==='car')horn();
 else if(h.k==='sea'||h.k==='boat'){splash();drops(h.x,.04,h.z,20);if(h.k==='boat')toot2()}
 else if(h.k==='light'){toot2();twinkle(h.x,LAND+h.h,h.z,30,['#fff1b8','#ffd24a']);say('등대가 반짝!')}
 else if(h.k==='xtree'){jingle();twinkle(h.x,LAND+h.h*.6,h.z,36,['#ff5a4a','#ffd24a','#5ab8ff','#7ce07a','#ff8ad0'])}
 else if(h.k==='man'||h.k==='pine'||h.k==='ice'){flurry(h.x,LAND+h.h*.8,h.z,26);if(h.k==='man')say('눈사람이다!');tone(880,.14,'sine',.09,0,520);hiss(5200,.8,.3,.03)}
 else if(h.k==='pond'){splash();drops(h.x,.06,h.z,22)}
 else{paper.burst(h.x,LAND+h.h*.7,h.z,14,h.k==='tree'||h.k==='palm'?['#7fae45','#93bf52','#6b9c3e']:['#ee6f8d','#f6c23c','#fff3ea'],.3,.03);tone(420,.1,'triangle',.1);tone(560,.12,'triangle',.1,.07);hiss(4200,.8,.25,.04)}
}
gl.addEventListener('pointerdown',e=>{e.preventDefault();unlock();const [x,y]=xy(e);fingers.set(e.pointerId,{x,y,t:T,m:0,tr:town&&!!onTrain(x,y)});try{gl.setPointerCapture(e.pointerId)}catch(_){}
 if(mode==='play'&&!CM.a&&!onTrain(x,y)&&roadGap(x,y)<Math.max(.32,20/(toScreen(1,0,0)[0]-toScreen(0,0,0)[0]))){lastAct=T;steer(x,y,3)}});
gl.addEventListener('pointermove',e=>{const f=fingers.get(e.pointerId);if(!f)return;const [x,y]=xy(e);f.m=Math.max(f.m,Math.hypot(x-f.x,y-f.y));if(mode==='play'&&!CM.a&&f.m>8&&!f.tr){lastAct=T;steer(x,y,2.5+level*.4)}});
const lift=e=>{const f=fingers.get(e.pointerId);if(!f)return;fingers.delete(e.pointerId);if(e.type==='pointerup'&&f.m<14&&T-f.t<.6&&!busy&&(mode==='play'||mode==='home')&&(mode!=='play'||f.tr||roadGap(f.x,f.y)>=.24))poke(f.x,f.y)};
gl.addEventListener('pointerup',lift);gl.addEventListener('pointercancel',lift);
document.addEventListener('touchmove',e=>{if(e.cancelable&&!(e.target.closest&&e.target.closest('#set')))e.preventDefault()},{passive:false});
for(const t of['gesturestart','contextmenu','dblclick'])document.addEventListener(t,e=>e.preventDefault());
addEventListener('keydown',e=>{const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(i<0||mode!=='play'||!$('set').hidden)return;e.preventDefault();unlock();
 const [dr,dc]=D[i],p=[];let n=car.q.length?car.q[0]:car.n;if(car.q.length)p.push(n);for(let k=0;k<N;k++){const m=n+dc+dr*FW;if((nodes.get(n)||[]).indexOf(m)<0)break;p.push(m);n=m;if(isCell(n))break}if(p.length){car.q=p;moved=true;lastAct=T}});

/* ---------- 단추 ---------- */
$('mission').onclick=()=>{unlock();if(mode==='play'){say(missionTalk());S.item.scale.setScalar(.2);U.uPoke.value.set(wx(goal.c),wz(goal.r),T,1)}};
$('hint').onclick=()=>{unlock();if(mode!=='play')return;hintUntil=T+5+level*2.5;moved=true;lastAct=T;say('이쪽으로 가 보자!');tone(988,.12,'sine',.12);tone(1319,.18,'sine',.12,.1)};
$('next').onclick=()=>{unlock();$('next').hidden=true;veil(()=>newRound())};
const flag=(id,v)=>$(id).setAttribute('aria-pressed',String(!!v));
$('back').onclick=()=>{unlock();tone(587,.12,'triangle',.12);cards(false)};
function menu(){PL.forEach((p,i)=>flag('vl'+i,p===P));LV.forEach(i=>flag('lv'+i,i===level));flag('snd',st.sound);flag('voice',st.voice);flag('auto',st.auto);flag('qa',st.q<0);flag('q2',st.q===2);flag('q0',st.q===0);$('info').textContent=P.name+'이에요. 지금까지 '+st.wins+'번 도착했어요. 단계가 오를수록 갈림길이 많아져요. 한 단계는 다섯 판이고, 다 마치면 기차가 떠나요. 화면이 끊기면 가볍게로 바꿔 보세요.';$('set').hidden=false}
let holdT=0;const gear=$('gear'),hold=()=>{gear.classList.add('hold');clearTimeout(holdT);holdT=setTimeout(()=>{gear.classList.remove('hold');menu()},700)},unhold=()=>{gear.classList.remove('hold');clearTimeout(holdT)};
gear.addEventListener('pointerdown',hold);['pointerup','pointerleave','pointercancel'].forEach(t=>gear.addEventListener(t,unhold));gear.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();menu()}});
$('shut').onclick=()=>{$('set').hidden=true;lastAct=T};
LV.forEach(i=>$('lv'+i).onclick=()=>{unlock();if(mode==='parade')return;$('set').hidden=true;begin(i)});
PL.forEach((p,i)=>$('vl'+i).onclick=()=>{unlock();if(mode==='parade')return;if(mode==='win'&&riders().length>=ROUNDS)rec().prog[level]={riders:[]};$('set').hidden=true;setPlace(p.id);save();goHome(true)});
$('renew').onclick=()=>{unlock();$('set').hidden=true;if(mode==='play')veil(()=>newRound())};
$('gohome').onclick=()=>{unlock();if(mode==='parade'||(mode==='win'&&riders().length>=ROUNDS))rec().prog[level]={riders:[]};save();$('set').hidden=true;goHome()};
$('snd').onclick=()=>{st.sound=!st.sound;save();flag('snd',st.sound)};
$('voice').onclick=()=>{st.voice=!st.voice;save();flag('voice',st.voice);if(!st.voice&&'speechSynthesis' in window)speechSynthesis.cancel()};
$('auto').onclick=()=>{st.auto=!st.auto;save();flag('auto',st.auto);lastAct=T};
for(const [id,q] of[['qa',-1],['q2',2],['q0',0]])$(id).onclick=()=>{st.q=q;save();slow=fc=fs2=0;RSC=1;setQ(q<0?guess():q);menu()};
const guess=()=>!gl2?0:navigator.maxTouchPoints>0?1:2;

for(const t of['pointerup','touchend','click','keydown'])document.addEventListener(t,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if('speechSynthesis' in window)speechSynthesis.cancel();if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}else if(ac)unlock()});

/* ---------- 화면을 돌리면 ---------- */
const fail=(t,b)=>window.kidmazeFail(t,b);
let rz=0;
const refit=()=>{clearTimeout(rz);rz=setTimeout(()=>{const b=app.getBoundingClientRect();if(!town||Math.abs(b.width-Wd)<1&&Math.abs(b.height-Ht)<1)return;fingers.clear();const land=b.width>b.height*1.08;
 if(land!==wide&&(mode==='home'||mode==='play'&&!moved)){if(mode==='home')goHome(!$('levels').hidden);else veil(()=>{dims();makeMaze();reset();raise(false);trainX=0;fitCam(true);badge()})}
 else{fitCam(false);if(mode!=='home')size2();if(mode==='win')camTo(playPose,.8,T)}},150)};
addEventListener('resize',refit);addEventListener('orientationchange',refit);
gl.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('그림이 잠깐 멈췄어요.','다시 열기')});

function snap(){}
const prog=v=>{$('vb').style.width=v+'%'};
function launch(){
 const wait=f=>setTimeout(()=>{try{f()}catch(e){window.kidmazeFail()}},30);
 try{initView(gl,0)}catch(e){window.kidmazeFail();return}
 Q=st.q<0?guess():st.q;prog(14);
 wait(()=>{makeTextures(Q);prog(48);wait(()=>{makeMaterials();U.uN.value=TEX.noise;initSky();basics();prog(66);wait(()=>{setQuality(Q);level=clamp(0,st.level|0,TOP);goHome();prog(100);drawView();window.kidmazeUp=true;wait(()=>$('veil').classList.add('off'));requestAnimationFrame(tick)})})});
}
if('speechSynthesis' in window)speechSynthesis.getVoices();
if(document.fonts&&document.fonts.ready)Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]).then(launch);else launch();
}
