/* ============================================================
   꼬마 미로 3D · 마을 짓기
   미로 한 칸 = 1. 길은 y=0, 땅은 y=.03. 화면 아래쪽이 +z.
   건물 높이는 뒤쪽 길을 가리지 않을 만큼만 올린다.
   ============================================================ */
const HW=.215,LAND=.03;                 // 길 반폭, 땅 높이
const BRICKS=['#b5654a','#a4563f','#c08a62','#d8c3a0'],SIDES=['#f1e8d3','#9cc0c6','#e8c46f','#bfd3a4','#e09a7d','#8fb0c4','#f6efe0'],PLAS=['#f6e9cc','#f2d2a6','#f3d9cc','#d6e4d6','#f8f0de'];
const SLATE=['#5f7f9c','#7d5a49','#4f8078','#b0503d','#8a6f9c'],CLAYT=['#d9703f','#c4512f','#e0913f','#5b93a8'],DOORS=['#c8452f','#3b7a9c','#4f8a55','#e0a53a','#7a5236'];

/* ---------- 창문, 문: 모서리가 둥근 통통한 모양 ---------- */
function win3(b,x,y,z,ry,w,h,o){o=o||{};b.at(x,y,z,ry);const f=o.f||'#fbf5e9';
 b.rbox('clay',f,0,0,.001,w+.026,h+.026,.022,.009,{k:1});b.box('glass',rnd()<.74?'#ffffff':'#000000',0,0,.0085,w,h,.01);b.box('clay',f,0,0,.0135,.007,h,.004);b.box('clay',f,0,h*.06,.0135,w,.007,.004);
 if(o.sh)for(const k of[-1,1])b.box('wood',o.sh,k*(w/2+.03),0,.005,.03,h+.018,.013,{uv:7});
 if(o.box){b.box('wood','#9a6a42',0,-h/2-.026,.024,w+.034,.024,.034,{uv:5});for(let i=0;i<5;i++){b.ball('tiny','#5a9440',(i-2)*w*.24,-h/2-.01,.026,.014,.013,.014,{xs:1});b.ball('tiny',pick(['#ee5b68','#f8c93e','#fff6ee','#f08ab4']),(i-2)*w*.24+.003,-h/2+.002,.034,.0095,.0095,.0095,{xs:1})}}else b.box('clay',f,0,-h/2-.016,.012,w+.045,.012,.028);
 b.end()}
const archS=(w,h)=>s=>{const r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.lineTo(-r,0)};
function door3(b,x,z,ry,w,h,c){const k=w.toFixed(3)+h.toFixed(3);b.at(x,0,z,ry);b.ext('clay','#fbf5e9','da'+k,archS(w+.03,h+.015),.012,.004,0,0,.002,1);b.ext('wood',c,'db'+k,archS(w,h),.01,.004,0,.002,.01,1);b.cyl('glass','#ffffff',0,h*.7,.0185,w*.23,w*.23,.004,{rx:Math.PI/2,n:16});b.tor('clay','#fbf5e9',0,h*.7,.0195,w*.24,.0035);b.ball('chrome','#e2b650',w*.32,h*.42,.02,.0075,.0075,.0075,{lo:1});b.rbox('stone','#d8cfbf',0,.006,.034,w+.06,.014,.06,.006,{k:1,uv:3});b.rbox('stone','#d8cfbf',0,.002,.066,w+.09,.01,.06,.005,{k:1,uv:3});b.end()}
/* ---------- 지붕: 두툼하고 끝이 둥근 판 ---------- */
const gable=()=>prim('gable',()=>{const s=new THREE.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g});
// 마루가 x로 놓인 박공지붕. w,d 벽 크기, y 처마 높이, h 지붕 높이
function roof3(b,w,d,y,h,rm,rc,wm,wc,uv,sm){
 const ov=sm?.018:.045,L=Math.hypot(d/2,h),a=Math.atan2(h,d/2),len=L+ov,t=sm?.018:.034,W=w+(sm?.03:.085);
 b.put(wm,gable(),wc,0,y,0,d,h,w,0,Math.PI/2,0,uv);
 for(const k of[1,-1]){b.at(0,y+h,0,k>0?0:Math.PI);b.turn(a,0,0);b.rbox(rm,rc,0,t*.42,len/2-.004,W,t,len+.008,t*.42,{uv:rm==='tile'?3.3:3.2});if(!sm)for(const q of[-1,1])b.box('clay','#fbf5e9',q*(W/2-.012),-.007,len/2,.013,.02,len-.012);
  if(HS&&HS.snow){const q=sm?.8:.66;b.rbox('fur','#e4ecf7',0,t+(sm?.006:.01),len*q/2-.002,W-(sm?.004:.02),sm?.016:.032,len*q,sm?.007:.015);if(!sm)for(let i=0;i<7;i++)b.ball('fur','#e4ecf7',(i-3)*W/7.5,t+.006,len*q+(i*5%3)*.012-.008,W/11.5,.02,.026+(i%3)*.006,{lo:1})}b.end(2);
  if(HS&&HS.snow&&!sm)for(let i=0;i<6;i++){const q=.018+rnd()*.03;b.put('ice',prim('cone'),'#cfe8f5',rr(-.46,.46)*W,y-ov*h/(d/2)*.5-q*.42,k*(d/2+ov*.8),.0052,q,.0052,Math.PI)}}
 b.cyl(rm,tint(rc,-.1),0,y+h+t*.55,0,t*.62,t*.62,W+.004,{rz:Math.PI/2,n:12,uv:3});for(const q of[-1,1])b.ball(rm,tint(rc,-.1),q*(W/2),y+h+t*.55,0,t*.4,t*.62,t*.62,{lo:1});
}
function chimney(b,x,y,z,h,em){b.box('brick','#b5654a',x,y+h/2,z,.062,h,.058,{uv:5});b.rbox('stone','#d8cfbf',x,y+h+.006,z,.08,.018,.076,.008,{k:1,uv:3});b.cyl('clay','#c96f48',x,y+h+.026,z,.014,.018,.03,{n:12});if(HS&&HS.snow)b.rbox('fur','#e4ecf7',x,y+h+.02,z,.074,.016,.07,.008,{k:1});if(em)em.push(b.st[b.st.length-1].elements.slice(),[x,y+h+.05,z])}
/* ---------- 집 ---------- */
let HS=null,TS=null,CB=null; // 마을마다 다른 집, 나무, 길가 돌의 모습
function house3(b,o,em){
 const H=HS||{},{w,d,h,st}=o,q=rnd(),mt=H.mt?(q<H.mt[0]?'brick':q<H.mt[1]?'wood':'plaster'):q<.2?'brick':q<.58?'wood':'plaster',wc=pick(mt==='brick'?H.br||BRICKS:mt==='wood'?H.si||SIDES:H.pl||PLAS),uv=mt==='brick'?4.6:mt==='wood'?4.2:3,cl=rnd()<.5,rm=cl?'tile':'shingle',rc=pick(cl?H.cl||CLAYT:H.sl||SLATE),dc=pick(H.dc||DOORS),sh=rnd()<.5?pick(['#4f8078','#7d5b42','#b0503d','#4f7396']):0;
 b.rbox('stone','#c4bbad',0,.014,0,w+.026,.034,d+.026,.012,{k:1,uv:3});b.rbox(mt,wc,0,h/2+.012,0,w,h,d,.022,{uv});
 const n=w>.35?3:2,di=rnd()*n|0,fh=h/st,ww=.062,wh=.07;
 for(let s=0;s<st;s++)for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w*(n>2?.31:.44),y=s*fh+fh*.55+.012;
  if(!s&&i===di){door3(b,x,d/2,0,.074,.122,dc);b.ball('bulb','#ffd890',x+.056,.112,d/2+.014,.0095,.013,.0095,{lo:1})}else win3(b,x,y,d/2,0,ww,wh,{sh:n<3&&sh,box:rnd()<.55})}
 for(const k of[-1,1])for(let s=0;s<st;s++)win3(b,k*w/2,s*fh+fh*.55+.012,0,k*Math.PI/2,.06,.066,{box:rnd()<.3});
 const rh=o.rh||d*.52;
 if(o.t==='x'){roof3(b,w,d,h+.01,rh,rm,rc,mt,wc,uv);if(rnd()<.65)chimney(b,w*.24,h+rh*.35,-d*.14,rh*.8+.03,em);
  if(rnd()<.45){b.at(-w*.18,h+.012,d*.2);b.box(mt,wc,0,rh*.42,0,.1,rh*.6,.1,{uv});win3(b,0,rh*.44,.05,0,.046,.05);b.at(0,rh*.72,-.015,Math.PI/2);roof3(b,.13,.1,0,.05,rm,rc,mt,wc,uv,1);b.end(2)}
 }else if(o.t==='z'){const r2=Math.min(w*.46,rh*1.15);b.at(0,0,0,Math.PI/2);roof3(b,d,w,h+.01,r2,rm,rc,mt,wc,uv);b.end();b.cyl('clay','#fbf5e9',0,h+r2*.42,d/2+.002,.032,.032,.016,{rx:Math.PI/2,n:20});b.cyl('glass','#ffffff',0,h+r2*.42,d/2+.008,.023,.023,.01,{rx:Math.PI/2,n:20});b.box('clay','#fbf5e9',0,h+r2*.42,d/2+.0145,.005,.046,.003);b.box('clay','#fbf5e9',0,h+r2*.42,d/2+.0145,.046,.005,.003);if(rnd()<.6)chimney(b,w*.24,h+.02,-d*.2,r2*.75+.04,em)}
 else{ // 버섯처럼 둥근 지붕
  b.put(rm,prim('dome3',()=>new THREE.SphereGeometry(1,30,12,0,TAU,0,Math.PI*.5)),rc,0,h-.004,0,w*.5+.058,rh*1.12,d*.5+.058);b.put('clay',prim('ring3',()=>new THREE.TorusGeometry(1,.06,8,36).rotateX(Math.PI/2)),'#fbf5e9',0,h-.002,0,w*.5+.05,.2,d*.5+.05);for(let i=0;i<7;i++){const a=i*2.4,u=.35+(i%3)*.2,r=Math.sqrt(1-u*u);b.ball('clay','#fff6e8',Math.cos(a)*r*(w*.5+.056),h+u*rh*1.12,Math.sin(a)*r*(d*.5+.056),.022,.014,.022,{xs:1})}if(HS&&HS.snow){b.put('fur',prim('dome3'),'#e4ecf7',0,h+rh*.3,0,w*.5-.006,rh*.9,d*.5-.006);for(let i=0;i<9;i++){const a=i*TAU/9;b.ball('fur','#e4ecf7',Math.cos(a)*(w*.5-.012),h+rh*(.34-(i%3)*.05),Math.sin(a)*(d*.5-.012),.05,.045+(i%3)*.01,.05,{lo:1})}}if(em)chimney(b,w*.2,h+rh*.3,-d*.15,rh*.7,em)}
}
/* ---------- 풀과 나무 ---------- */
let LQ=1; // 잎 개수 배율
const _d=new V3(),_a=new V3(),_b2=new V3();
function leaf3(b,x,y,z,nx,ny,nz,s,c,l){ // 잎 뭉치 한 장
 const B=b.b.leaf||(b.b.leaf=new Buf());B.room(4,6);const e=b.st[b.st.length-1].elements,q=lin(c);
 _d.set(nx+(rnd()-.5)*1.3,ny+(rnd()-.5)*1.3,nz+(rnd()-.5)*1.3).normalize();_a.set(rnd()-.5,rnd()-.5,rnd()-.5).cross(_d).normalize();_b2.crossVectors(_d,_a);
 const m=1/(Math.hypot(nx,ny,nz)||1);
 for(let i=0;i<4;i++){const u=i===0||i===3?-1:1,v=i<2?-1:1,X=x+(_a.x*u+_b2.x*v)*s,Y=y+(_a.y*u+_b2.y*v)*s,Z=z+(_a.z*u+_b2.z*v)*s,o=(B.n+i)*3,t=(B.n+i)*2;
  B.p[o]=e[0]*X+e[4]*Y+e[8]*Z+e[12];B.p[o+1]=e[1]*X+e[5]*Y+e[9]*Z+e[13];B.p[o+2]=e[2]*X+e[6]*Y+e[10]*Z+e[14];
  B.o[o]=nx*m;B.o[o+1]=ny*m;B.o[o+2]=nz*m;B.c[o]=q.r*l;B.c[o+1]=q.g*l;B.c[o+2]=q.b*l;B.u[t]=(u+1)/2;B.u[t+1]=(v+1)/2}
 const k=B.k,n=B.n;B.i[k]=n;B.i[k+1]=n+1;B.i[k+2]=n+2;B.i[k+3]=n;B.i[k+4]=n+2;B.i[k+5]=n+3;B.n+=4;B.k+=6;
}
const GREENS=[['#7fae45','#93bf52'],['#6b9c3e','#83b04b'],['#8fb84a','#a9c95d'],['#5f9145','#77a852']];
// kind 0 넓은잎, 1 바늘잎, 2 단풍, 3 벚꽃, 4 사과
function tree3(b,x,z,s,kind,y0){
 b.at(x,y0===undefined?LAND:y0,z,rnd()*TAU,s);
 if(kind===1){const H=.5;b.cyl('wood','#7d5638',0,.06,0,.022,.03,.14,{n:10,uv:4});const N=170*LQ|0;for(let i=0;i<N;i++){const t=Math.pow(i/N,.8),lay=(t*7)%1,a=i*2.39996,r=(1-t)*.165*(1.08-lay*.42)+.006,y=.075+t*(H-.09)-r*.18;leaf3(b,Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(a)*.8,.75,Math.sin(a)*.8,.03+(1-t)*.018,TS&&TS.snow&&lay<.3?'#eef4fc':i%3?'#4f7d49':'#639257',TS&&TS.snow&&lay<.3?1:.75+.5*(1-lay)*.7+t*.25)}for(let i=0;i<5;i++)b.put('fur',prim('cone'),'#2f5233',0,.1+i*.075,0,.12-i*.022,.13,.12-i*.022);b.end();return}
 const c=TS&&TS.leaf?pick(TS.leaf):kind===2?pick([['#e08a34','#eeaa4a'],['#d2632e','#e78b42']]):kind===3?['#f0a5b8','#fbd0da']:pick(GREENS);
 b.cyl('wood','#8a6242',0,.075,0,.024,.036,.17,{n:12,uv:4});for(let i=0;i<4;i++)b.ball('wood','#8a6242',Math.cos(i*1.57+.4)*.03,.004,Math.sin(i*1.57+.4)*.03,.02,.013,.014,{xs:1,ry:-i*1.57-.4});for(let i=0;i<4;i++){const a=i*1.7;b.cyl('wood','#6f4e36',Math.cos(a)*.035,.17,Math.sin(a)*.035,.005,.011,.12,{n:5,rz:-Math.cos(a)*.6,rx:Math.sin(a)*.6})}
 const lobes=[[0,.28,0,.135]];for(let i=0;i<5;i++){const a=i*TAU/5+rnd(),r=.088+rnd()*.018;lobes.push([Math.cos(a)*r,.235+rnd()*.04,Math.sin(a)*r,.092+rnd()*.018])}
 for(const q of lobes)b.ball('fur',tint(c[0],TS&&TS.snow?-.22:-.42),q[0],q[1],q[2],q[3]*.8,q[3]*.72,q[3]*.8,{md:1});
 const N=230*LQ|0,sz=.036/Math.sqrt(Math.min(1,LQ));
 for(let i=0;i<N;i++){const q=lobes[i%6],u=rnd()*2-1+.22,v=clamp(-1,u,1),a=rnd()*TAU,m=Math.sqrt(1-v*v),nx=m*Math.cos(a),ny=v,nz=m*Math.sin(a),r=q[3]*(.86+rnd()*.2),X=q[0]+nx*r,Y=q[1]+ny*r*.92,Z=q[2]+nz*r,k=clamp(0,(Y-.15)/.26,1);leaf3(b,X,Y,Z,X*3+nx*.6,(Y-.2)*3+ny*.6+.15,Z*3+nz*.6,sz*(.8+rnd()*.5),c[rnd()<.35+k*.4?1:0],.62+k*.62+rnd()*.12)}
 if(kind===4)for(let i=0;i<11;i++){const a=i*2.4,y=.18+rnd()*.15,r=.172-Math.abs(y-.25)*.35;b.ball('toy','#e03a2c',Math.cos(a)*r,y,Math.sin(a)*r,.022,.022,.022)}
 b.end();
}
function bush3(b,x,z,s,c,fl,y0){const y=y0===undefined?LAND:y0,g=c||pick(['#6f9f42','#7fae4b','#5f9040']);b.ball('fur',tint(g,-.4),x,y+s*.45,z,s*.8,s*.62,s*.8,{lo:1});const N=34*LQ+8|0;for(let i=0;i<N;i++){const v=rnd(),a=rnd()*TAU,m=Math.sqrt(1-v*v),nx=m*Math.cos(a),nz=m*Math.sin(a);leaf3(b,x+nx*s*.86,y+s*.4+v*s*.55,z+nz*s*.86,nx,v+.2,nz,s*.36,g,.75+v*.5)}if(fl)for(let i=0;i<8;i++){const a=i*2.4,v=.35+rnd()*.6,m=Math.sqrt(1-v*v);b.ball('tiny',fl,x+Math.cos(a)*m*s*.98,y+s*.42+v*s*.62,z+Math.sin(a)*m*s*.98,s*.15,s*.15,s*.15,{xs:1})}}
function flower3(b,x,z,c,y0){const y=y0===undefined?LAND:y0,h=.024+rnd()*.02;b.cyl('tiny','#4f8a38',x,y+h/2,z,.0022,.0022,h,{n:3});b.put('tiny',prim('petal',()=>{const p=[0,0,0],n=[0,1,0],ix=[];for(let i=0;i<15;i++){const a=i/15*TAU,r=[1,.98,.52][i%3];p.push(Math.cos(a)*r,.22*r,Math.sin(a)*r);n.push(Math.cos(a)*.3,.95,Math.sin(a)*.3);ix.push(0,1+(i+1)%15,1+i)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);return g}),c,x,y+h,z,.0165,.012,.0165,rr(-.25,.35),rnd()*TAU,0);b.ball('tiny','#f8c93e',x,y+h+.003,z,.0055,.005,.0055,{xs:1})}
function blades(b,x0,z0,x1,z1,n,ok,gy,cs){cs=cs||['#6d9a3c','#86ad48','#587f33','#9aba58'];const B=b.b.blade||(b.b.blade=new Buf());for(let i=0;i<n;i++){const x=rr(x0,x1),z=rr(z0,z1);if(!ok(x,z))continue;B.room(3,3);const h=.016+rnd()*.022,a=rnd()*TAU,w=.0035+rnd()*.002,bx=(rnd()-.5)*h*.9,bz=(rnd()-.5)*h*.9,y=gy(x,z),c=lin(pick(cs)),o=B.n*3;B.p.set([x-Math.cos(a)*w,y,z-Math.sin(a)*w,x+Math.cos(a)*w,y,z+Math.sin(a)*w,x+bx,y+h,z+bz],o);for(let k=0;k<3;k++){B.o.set([bx*4,1,bz*4],o+k*3);const l=k<2?.5:1.25;B.c.set([c.r*l,c.g*l,c.b*l],o+k*3)}B.i[B.k]=B.n;B.i[B.k+1]=B.n+1;B.i[B.k+2]=B.n+2;B.n+=3;B.k+=3}}
/* ---------- 길가 물건 ---------- */
function lamp3(b,x,z,ry){b.at(x,LAND,z,ry);b.cyl('rubber','#22302f',0,.008,0,.009,.012,.016,{n:10});b.cyl('rubber','#22302f',0,.1,0,.0036,.0052,.2,{n:7});b.cyl('rubber','#22302f',.02,.2,0,.0032,.0032,.044,{rz:Math.PI/2-.25,n:6});b.cyl('rubber','#22302f',.042,.2,0,.004,.017,.012,{n:12});b.ball('bulb','#ffdca0',.042,.19,0,.0105,.0105,.0105,{lo:1});b.end()}
function bench3(b,x,z,ry){b.at(x,LAND,z,ry);for(const k of[-1,1])b.box('rubber','#2b2f30',k*.032,.011,0,.005,.022,.026);for(let i=0;i<3;i++)b.box('plank','#b37c48',0,.024,-.01+i*.01,.084,.004,.008,{uv:5});for(let i=0;i<2;i++)b.box('plank','#b37c48',0,.034+i*.011,-.016-i*.002,.084,.008,.003,{uv:5});b.end()}
function fence3(b,x0,z0,x1,z1,c){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(2,Math.round(L/.021));b.at((x0+x1)/2,LAND,(z0+z1)/2,-Math.atan2(z1-z0,x1-x0));for(const y of[.014,.031])b.box('clay',c,0,y,0,L,.004,.0035);for(let i=0;i<=n;i++){const x=-L/2+L*i/n;b.box('clay',c,x,.021,.003,.0095,.042,.0035);b.put('clay',prim('cone4',()=>new THREE.ConeGeometry(.7,1,4,1).rotateY(Math.PI/4)),c,x,.045,.003,.0095,.008,.0035)}b.end()}
function garden3(b,w,d){b.rbox('wood','#7c5638',0,LAND+.006,0,w,.02,d,.004,{uv:5});b.box('plaster','#5a3b26',0,LAND+.013,0,w-.02,.012,d-.02,{uv:9});const nx=Math.round(w/.062),nz=Math.round(d/.066);for(let j=0;j<nz;j++){const k=(rnd()*4)|0;for(let i=0;i<nx;i++){const x=-w/2+w*(i+.5)/nx,z=-d/2+d*(j+.5)/nz,y=LAND+.02;if(k===0){b.ball('fur','#8fbf52',x,y+.008,z,.02,.016,.02,{lo:1});for(let a=0;a<5;a++)b.ball('fur','#6fa544',x+Math.cos(a*1.257)*.015,y+.003,z+Math.sin(a*1.257)*.015,.014,.006,.014,{xs:1})}else if(k===1){b.ball('clay','#e2792a',x,y+.008,z,.019,.015,.019,{lo:1});b.cyl('fur','#55802f',x,y+.026,z,.002,.003,.012,{n:5})}else if(k===2)for(let a=0;a<4;a++)b.ball('fur','#5f9e3b',x+(a-1.5)*.003,y+.018,z,.003,.022,.003,{xs:1,rz:(a-1.5)*.35});else{b.cyl('wood','#9a7448',x,y+.03,z,.0015,.0015,.07,{n:4});b.ball('fur','#5a9038',x,y+.03,z,.013,.027,.013,{xs:1});for(let a=0;a<3;a++)b.ball('toy','#d8392b',x+Math.cos(a*2.1)*.013,y+.02+a*.012,z+Math.sin(a*2.1)*.013,.006,.006,.006,{xs:1})}}}}
function parasol3(b,x,z,s,c){b.at(x,LAND,z,rnd()*TAU,s);b.cyl('chrome','#e8e4da',0,.075,0,.003,.003,.15,{n:6});for(let i=0;i<8;i++)b.put('matte',prim('psl',()=>new THREE.ConeGeometry(1,.42,4,1,true,0,TAU/8)),i%2?'#fff6e8':c,0,.145,0,.088,.088,.088,0,i*TAU/8,0);b.ball('chrome','#e8e4da',0,.167,0,.005,.005,.005,{lo:1});b.cyl('plank','#c08d58',0,.05,0,.036,.036,.004,{n:16});b.cyl('chrome','#b9bdc0',0,.025,0,.004,.004,.05,{n:6});for(let i=0;i<3;i++){const a=i*TAU/3;b.cyl('clay',c,Math.cos(a)*.058,.03,Math.sin(a)*.058,.014,.014,.005,{n:12});b.cyl('chrome','#b9bdc0',Math.cos(a)*.058,.015,Math.sin(a)*.058,.002,.002,.03,{n:4})}b.end()}
function play3(b){const y=LAND;b.box('plaster','#d9b98a',0,y+.002,0,.37,.006,.32,{uv:6});for(const k of[-1,1]){b.rbox('wood','#8a5d38',0,y+.008,k*.16,.38,.016,.012,.004,{uv:5});b.rbox('wood','#8a5d38',k*.187,y+.008,0,.012,.016,.32,.004,{uv:5})}
 b.at(-.09,y,-.02,.15);for(const k of[-1,1])for(const z of[-1,1])b.cyl('toy','#2f77a8',k*.03-.05,.06,z*.03,.0045,.0045,.12,{n:7});b.box('toy','#eab02a',-.05,.085,0,.07,.006,.07);b.put('shingle',prim('cone4'),'#d23a26',-.05,.145,0,.1,.05,.1);b.rbox('toy','#d23a26',.055,.045,0,.17,.007,.05,.003,{rz:-.52});for(const k of[-1,1])b.rbox('toy','#d23a26',.055,.051,k*.025,.17,.016,.006,.002,{rz:-.52});for(let i=0;i<4;i++)b.cyl('toy','#3f8a45',-.087,.02+i*.02,0,.0028,.0028,.05,{rx:Math.PI/2,n:5});b.end();
 b.at(.1,y,.04,-.25);for(const k of[-1,1])for(const z of[-1,1])b.cyl('toy','#3f8a45',k*.066,.055,z*.022,.0038,.0038,.118,{n:6,rx:-z*.38});b.cyl('toy','#3f8a45',0,.109,0,.0042,.0042,.14,{rz:Math.PI/2,n:7});for(const x of[-.03,.03]){for(const z of[-1,1])b.cyl('chrome','#9aa0a6',x+z*.012,.066,x*.25,.0011,.0011,.085,{n:4});b.rbox('toy',x<0?'#eab02a':'#d23a26',x,.024,x*.25,.032,.005,.017,.002)}b.end()}
function pond3(b,w,d){const y=LAND;for(let i=0;i<16;i++){const a=i*TAU/16+rnd()*.2,r=1+rnd()*.1;b.ball('stone',pick(['#a9a294','#bdb5a6','#968f84']),Math.cos(a)*w/2*r,y+.004,Math.sin(a)*d/2*r,.022+rnd()*.012,.014+rnd()*.008,.02+rnd()*.01,{lo:1,ry:rnd()*3})}b.put('water',prim('disc',()=>new THREE.CircleGeometry(1,30).rotateX(-Math.PI/2)),'#ffffff',0,y+.006,0,w/2,1,d/2);for(let i=0;i<4;i++){const a=rnd()*TAU,r=.3+rnd()*.35;b.cyl('clay','#6a9c42',Math.cos(a)*w/2*r,y+.009,Math.sin(a)*d/2*r,.015,.015,.002,{n:11});if(i<2)b.ball('clay','#f4b2c4',Math.cos(a)*w/2*r,y+.014,Math.sin(a)*d/2*r,.0075,.0075,.0075,{lo:1})}for(let i=0;i<9;i++){const a=2.6+rnd()*1.1;b.cyl('fur','#6f8f3c',Math.cos(a)*w*.46,y+.03,Math.sin(a)*d*.46,.0018,.003,.06+rnd()*.03,{n:4,rz:(rnd()-.5)*.3});if(i%3===0)b.cyl('fur','#6b4426',Math.cos(a)*w*.46,y+.07,Math.sin(a)*d*.46,.0045,.0045,.018,{n:6})}
 b.at(w*.1,y+.008,-d*.05,rnd()*TAU,.045);b.ball('fur','#fffaf0',0,.22,0,.6,.36,.42);b.ball('fur','#fffaf0',-.55,.4,0,.22,.16,.2,{rz:.6});b.ball('fur','#fffaf0',.4,.68,0,.28,.28,.27);b.ball('toy','#f0902a',.7,.62,0,.18,.07,.13);b.end()}
function parked3(b,s){b.box('plaster','#8d8b88',0,LAND+.001,0,.3,.004,.24,{uv:6});for(const k of[-1,0,1])b.box('clay','#f1ece0',0,LAND+.0045,k*.1,.24,.001,.006);const v=pick(['car','truck','bus']);b.at(0,LAND+.003,0,pick([0,Math.PI]),s);const k=RIDE3[v](b,pick(['#2f77a8','#e9e3d5','#3f8a55','#d8902a','#8a3b32','#56707f']));for(const [x,y,r,w] of k.w)for(const z of[-1,1]){b.at(x,y,z*k.tr);b.cyl('rubber','#26252a',0,0,0,r,r,w||.2,{rx:Math.PI/2,n:14});b.cyl('chrome','#d5d8da',0,0,0,r*.5,r*.5,(w||.2)*1.08,{rx:Math.PI/2,n:10});b.end()}b.end()}

/* ---------- 가게 ---------- */
function shop3(b,m,w,d){
 const h=.235,c=m.r,W2=m.w,y=LAND;b.cyl('stone','#e2d3b4',0,y+.004,0,.47,.48,.016,{n:44,uv:2.4});b.tor('stone','#c9b896',0,y+.006,0,.472,.012,{rx:Math.PI/2});b.at(0,y+.01,0);
 b.box('stone','#b9b0a2',0,.014,0,w+.02,.028,d+.02,{uv:3});b.box('plaster',W2,0,h/2,0,w,h,d,{uv:3});for(const x of[-1,1])for(const z of[-1,1])b.rbox('clay',tint(c,.1),x*w/2,h/2,z*d/2,.024,h,.024,.005);
 b.box('clay',tint(c,.1),0,h-.012,0,w+.02,.026,d+.02);
 // 진열창
 for(const k of[-1,1]){const x=k*w*.31;b.rbox('clay',tint(c,-.12),x,.098,d/2+.004,.15,.13,.016,.004);b.box('glass','#ffffff',x,.1,d/2+.0115,.132,.108,.004);b.box('clay','#fff6e8',x,.1,d/2+.0145,.004,.108,.003);b.box('wood','#8a5d38',x,.028,d/2+.03,.15,.03,.044,{uv:5});for(let i=0;i<5;i++)b.ball('clay',i%2?c:tint(c,.35),x-.054+i*.027,.05,d/2+.03,.013,.013,.013,{lo:1})}
 door3(b,0,d/2,0,.078,.142,pick(DOORS));for(const k of[-1,1]){b.cyl('clay','#b5603c',k*.074,.024,d/2+.05,.016,.012,.03,{n:12});b.ball('fur','#5a9440',k*.074,.056,d/2+.05,.022,.026,.022)}
 for(const k of[-1,1])for(let i=0;i<2;i++)win3(b,k*w/2,.125,(i-.5)*d*.46,k*Math.PI/2,.05,.07);
 // 줄무늬 차양
 const n=11,aw=(w+.05)/n;for(let i=0;i<n;i++){const x=-(w+.05)/2+aw*(i+.5),q=i%2?'#fff6e8':c;b.box('matte',q,x,.187,d/2+.042,aw,.004,.094,{rx:.5});b.cyl('matte',q,x,.158,d/2+.0835,aw/2,aw/2,.004,{rx:Math.PI/2,n:14})}
 // 옥상과 간판 받침
 b.rbox('clay',c,0,h+.012,0,w+.046,.026,d+.046,.01);b.box('plaster',tint(c,.42),0,h+.026,0,w-.004,.006,d-.004,{uv:3});for(const k of[-1,1]){b.rbox('clay',c,0,h+.036,k*(d/2+.006),w+.04,.034,.02,.006);b.rbox('clay',c,k*(w/2+.006),h+.036,0,.02,.034,d+.03,.006)}
 b.cyl('clay','#fff6e8',0,h+.044,0,.1,.115,.036,{n:28});b.cyl('chrome','#dcb04c',0,h+.064,0,.102,.102,.006,{n:28});
 for(let i=0;i<18;i++){const a=i/18*TAU,x=Math.cos(a)*(w/2+.018),z=Math.sin(a)*(d/2+.018);b.ball('bulb','#ffdca0',clamp(-w/2-.018,x*1.35,w/2+.018),h+.058,clamp(-d/2-.018,z*1.35,d/2+.018),.0075,.0075,.0075,{lo:1})}
 b.end();if(TR.P&&TR.P.shopX){TR.P.shopX(b,w,d);return}
 for(let i=0;i<26;i++){const a=i/26*TAU;if(Math.abs(Math.sin(a*2))<.3)continue;const r=.445;bush3(b,Math.cos(a)*r,Math.sin(a)*r,.024,0,pick(['#e4505f','#f6c23c','#fff3ea','#d96aa0']))}
}

/* ---------- 바깥 땅 모양 ---------- */
let TR={hx:2,hz:2,zt:2,ts:1,zr:-2.5};
const rivZ=x=>TR.zr+.16*Math.sin(x*.85+1)+.07*Math.sin(x*2.1);
const n2=(x,z)=>.5+.25*Math.sin(x*.7+z*.45+1.3)+.15*Math.sin(x*1.6-z*1.1)+.1*Math.sin(z*2.3+x*.4);
function gnd(x,z){ // 길 바깥 땅 높이
 if(TR.P&&TR.P.gnd)return TR.P.gnd(x,z);
 const zb=TR.zt+.42*TR.ts,dx=Math.max(0,Math.abs(x)-TR.hx),dz=z>0?Math.max(0,z-zb):Math.max(0,-z-TR.hz),d=Math.hypot(dx,dz);
 let y=LAND+ease((d-.5)/5)*n2(x,z)*1.25+ease((d-7)/9)*2.6*n2(x*.6+3,z*.6);
 const t=Math.abs(z-TR.zt);y=lerp(LAND,y,ease((t-.5*TR.ts)/.7));
 const r=Math.abs(z-rivZ(x));y=lerp(-.1,y,ease((r-.2)/.16));return y;
}

/* ---------- 땅 재질: 아스팔트, 보도, 잔디를 거리지도로 나눈다 ---------- */
const GM={};
const G0={ // 숲속 마을의 땅. 다른 마을은 places.js에서 조각만 바꾼다
 gr:`vec3 t1=texture2D(uTu,vW.xz*1.15).rgb,t2=texture2D(uTu,vW.zx*.37+.3).rgb;vec3 gr=t1*mix(vec3(.62),t2*4.2,.45);gr=mix(vec3(dot(gr,vec3(.3,.6,.1))),gr,.8)*vec3(1.12,.9,1.05);gr=mix(gr,gr*vec3(1.4,1.16,.7),smoothstep(.42,.8,n.r)*.62);gr=mix(gr,gr*vec3(.72,.9,.8),smoothstep(.5,.85,n.a)*.5);
vec3 dirt=vec3(.27,.18,.105)*(.62+.6*n5.r)*(.7+.5*gGrit.b);gr=mix(gr,dirt,smoothstep(.06,.036,sd+n5.g*.02-.01)*.6*inb);
vec3 sand=vec3(.52,.4,.24)*(.66+.5*n5.r)*(.75+.4*gGrit.b);gr=mix(gr,sand,smoothstep(.25,.75,vColor.r+n5.g*.3-.15));`,
 st:'vec3(.33,.3,.265)*(.3+1.25*gGrit.b)',
 as:`vec3 st=texture2D(uSt,vW.xz*2.1).rgb;vec3 as=vec3(.62,.475,.315)*mix(vec3(.5),st*1.25,.92)*(.8+.34*n.r)*(.9+.2*n5.g);as=mix(as,as*vec3(.82,.9,.72),smoothstep(-.05,.01,sd)*.6);`,
 pa:'c=mix(c,toL(pa.rgb/max(.004,pa.a)),pa.a*(.62+.38*st.g));',
 nrm:'vec2 sn=(texture2D(uSn,vW.xz*2.1).rg-.5)*1.5*gRoad+(gGrit.rg-.5)*.45;',after:''};
function groundMat(id,sdf,uS,paint){
 const g=Object.assign({},G0,TR.P&&TR.P.ground||{});
 if(GM[id]){const M=GM[id];M.u.uSd.value=sdf;M.u.uS.value=uS;M.u.uPa.value=paint;return M.m}
 const u={uSd:{value:sdf},uS:{value:uS},uPa:{value:paint},uTu:{value:TEX.turf},uSt:{value:TEX.stone.map},uSn:{value:TEX.stone.normalMap},uGr:{value:TEX.grit}};
 GM[id]={u};return GM[id].m=fx(new THREE.MeshLambertMaterial({vertexColors:true}),{key:'ground-'+id,def:{LAM:1},uni:u,
  fh:`uniform sampler2D uSd,uPa,uTu,uGr,uSt,uSn;uniform vec4 uS;float gRoad,gWet;vec4 gGrit;vec3 toL(vec3 c){return pow(c,vec3(2.2));}`,
  col:`{vec2 su=(vW.xz-uS.xy)*uS.zw;float inb=step(0.,su.x)*step(0.,su.y)*step(su.x,1.)*step(su.y,1.);float sd=mix(1.,(texture2D(uSd,su).r-.5)*.8,inb);
vec4 n=texture2D(uN,vW.xz*.31),n5=texture2D(uN,vW.xz*1.9);gGrit=texture2D(uGr,vW.xz*1.7);
gRoad=smoothstep(.012,.0,sd);gWet=0.;
${g.gr}
vec3 stoneC=${g.st};gr=mix(gr,stoneC,smoothstep(.3,.7,vColor.g+n5.r*.4-.2));
vec4 pa=texture2D(uPa,su)*inb;
${g.as}
vec3 c=mix(gr,as,gRoad);gWet*=1.-gRoad;
${g.pa}
diffuseColor.rgb=c;}`,
  nrm:`{${g.nrm}normal=normalize(normal+(viewMatrix*vec4(sn.x,0.,sn.y,0.)).xyz);}`,after:g.after});
}
function waterMat(){
 return fx(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.06,envMapIntensity:1.5,transparent:true,opacity:.9}),{key:'water',col:'{float n1=texture2D(uN,vW.xz*.7+vec2(uT*.02,0.)).r;diffuseColor.rgb=mix(vec3(.018,.1,.115),vec3(.05,.21,.2),n1);}',
  nrm:'{vec2 a=texture2D(uN,vW.xz*.9+vec2(uT*.035,uT*.01)).rg,b=texture2D(uN,vW.zx*1.7-vec2(uT*.03,uT*.022)).gr;vec2 w=(a+b-1.)*.26;normal=normalize((viewMatrix*vec4(w.x,1.,w.y,0.)).xyz);}'});
}

/* ---------- 연석: 거리지도의 경계선을 따라 둘러싼다 ---------- */
function contours(f,nx,nz,x0,z0,h){
 const next=new Map(),P=[];const K=(a,b)=>a*2000003+b;
 const pt=(i,j,e)=>{ // e 0: 가로 변, 1: 세로 변
  const a=f[j*nx+i],b=e?f[(j+1)*nx+i]:f[j*nx+i+1],t=a/(a-b);return e?[x0+i*h,z0+(j+t)*h]:[x0+(i+t)*h,z0+j*h]};
 const id=(i,j,e)=>K(j*nx+i,e);
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
  const a=f[j*nx+i]<0,b=f[j*nx+i+1]<0,c=f[(j+1)*nx+i+1]<0,d=f[(j+1)*nx+i]<0,s=[];
  // 길(음수)을 왼쪽에 두고 도는 방향
  if(a!==b)s.push([id(i,j,0),pt(i,j,0),b]);if(b!==c)s.push([id(i+1,j,1),pt(i+1,j,1),c]);if(d!==c)s.push([id(i,j+1,0),pt(i,j+1,0),d]);if(a!==d)s.push([id(i,j,1),pt(i,j,1),a]);
  const go=(p,q)=>next.set(p[0],{p:p[1],n:q[0],e:q[1]});
  if(s.length===2){const [p,q]=s;if(p[2])go(p,q);else go(q,p)}
  else if(s.length===4){for(let k=0;k<4;k++)if(s[k][2])go(s[k],s[(k+3)%4]);else 0}
 }
 const seen=new Set(),out=[];
 for(const [k0] of next){if(seen.has(k0))continue;const l=[];let k=k0;while(k!==undefined&&next.has(k)&&!seen.has(k)){seen.add(k);const q=next.get(k);l.push(q.p);k=q.n}if(l.length>6)out.push(l)}
 return out;
}
function curb(b,lines,inside){
 for(const l0 of lines){const l=l0,n=l.length,B=b.b.curb||(b.b.curb=new Buf()),c=lin(CB?CB.c:'#cdb98f'),sn=CB&&CB.snow;
  const prof=[[-.012,-.004,-1,0],[-.013,.032,-.95,.3],[.0,.052,-.45,.9],[.03,.055,.3,.95],[.048,.04,.9,.4],[.05,.02,1,0]];let len=0;
  B.room((n+1)*6,n*30);const b0=B.n;
  for(let i=0;i<=n;i++){const p=l[i%n],a=l[(i+n-1)%n],e=l[(i+1)%n];let tx=e[0]-a[0],tz=e[1]-a[1];const m=Math.hypot(tx,tz)||1;tx/=m;tz/=m;let ox=-tz,oz=tx;if(inside(p[0]+ox*.03,p[1]+oz*.03)<inside(p[0]-ox*.03,p[1]-oz*.03)){ox=-ox;oz=-oz}
   if(i)len+=Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1]);const u=(len*9.5)%1,e2=Math.min(u,1-u),wv=Math.sin(len*13)*.5+Math.sin(len*29+2)*.3+Math.sin(len*7.3+1)*.4,j=sn?.97+.05*wv:e2<.1?.6:.84+.24*hash(len*9.5|0,3),hy=sn?1.18+.34*wv:1-.42*Math.pow(1-Math.min(1,e2/.3),2),wd=sn?1.12+.2*wv:1;
   prof.forEach((q,k)=>{const o=B.n*3;B.p.set([p[0]+ox*q[0]*wd,q[1]*(q[1]>.025?hy:1),p[1]+oz*q[0]*wd],o);B.o.set([ox*q[2],q[3],oz*q[2]],o);B.c.set([c.r*j,c.g*j,c.b*j],o);B.u.set([len*3,k*.03],B.n*2);B.n++})}
  const fl=(()=>{const p=l[0],e=l[1],t=[e[0]-p[0],e[1]-p[1]];let o=[-t[1],t[0]];return inside(p[0]+o[0],p[1]+o[1])>inside(p[0]-o[0],p[1]-o[1])})();
  for(let i=0;i<n;i++)for(let k=0;k<5;k++){const a=b0+i*6+k,d=a+6;B.i.set(fl?[a,a+1,d,a+1,d+1,d]:[a,d,a+1,a+1,d,d+1],B.k);B.k+=6}
 }
}

/* ============================================================
   마을 한 판 짓기
   s: {R,C,maze,goal,start,ends,seed,q,cast,home}
   ============================================================ */
function buildTown(s,ren){
 const {R,C,maze}=s,P=PLACES[s.place]||PLACES.forest;reseed(s.seed);LQ=[.42,.8,1.15][s.q]*Math.min(1,Math.sqrt(26/(R*C)));LOW=!s.q||!s.home&&R*C>=(s.q===2?48:32);HS=P.house||null;TS=P.tree||null;CB=P.curb||null;
 const X=c=>c-(C-1)/2,Z=r=>r-(R-1)/2,ts=clamp(.34,(C+.12)/(WAGL*5+ENGL),.76);
 TR={hx:C/2+.12,hz:R/2+.08,zt:R/2+.24+.5*ts,ts,zr:-R/2-.72,P,R,C};
 const T={ts,zt:TR.zt,hits:[],smoke:[],spin:[],g:new THREE.Group(),lamps:[],bulbs:[],dyn:[],R,C,P};
 /* 길까지의 거리 */
 const M=.62,px=s.q?44:32,x0=-C/2-M,z0=-R/2-M,nx=Math.round((C+2*M)*px)+1,nz=Math.round((R+2*M)*px)+1,h=1/px;
 const seg=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++){if(maze[r][c]&2)seg.push([X(c),Z(r),X(c+1),Z(r),r,c]);if(maze[r][c]&4)seg.push([X(c),Z(r),X(c),Z(r+1),r,c])}
 const circ=s.ends.map(e=>[X(e.c),Z(e.r),.3]);circ.push([X(s.start.c),Z(s.start.r),.27]);for(const e of s.nubs||[])circ.push([X(e.c),Z(e.r),.245]);
 let f=new Float32Array(nx*nz).fill(1);
 for(const q of seg){const i0=Math.max(0,((q[0]-.75-x0)*px)|0),i1=Math.min(nx-1,((q[2]+.75-x0)*px)|0),j0=Math.max(0,((q[1]-.75-z0)*px)|0),j1=Math.min(nz-1,((q[3]+.75-z0)*px)|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=x0+i*h,z=z0+j*h,d=Math.hypot(x-clamp(q[0],x,q[2]),z-clamp(q[1],z,q[3]))-HW;if(d<f[j*nx+i])f[j*nx+i]=d}}
 for(const q of circ)for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const d=Math.hypot(x0+i*h-q[0],z0+j*h-q[1])-q[2];if(d<f[j*nx+i])f[j*nx+i]=d}
 for(let p=0;p<2;p++){const k=Math.round(px*.045),g=new Float32Array(f.length);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let a=0,n=0;for(let d=-k;d<=k;d++){const u=i+d;if(u>=0&&u<nx){a+=f[j*nx+u];n++}}g[j*nx+i]=a/n}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let a=0,n=0;for(let d=-k;d<=k;d++){const u=j+d;if(u>=0&&u<nz){a+=g[u*nx+i];n++}}f[j*nx+i]=a/n}}
const X_={s,R,C,maze,ts,X,Z,seg,circ};if(P.prep)P.prep(X_);
 const sdf=(x,z)=>{const u=(x-x0)*px,v=(z-z0)*px;if(u<0||v<0||u>=nx-1||v>=nz-1)return 1;const i=u|0,j=v|0,a=u-i,b=v-j,k=j*nx+i;return(f[k]*(1-a)+f[k+1]*a)*(1-b)+(f[k+nx]*(1-a)+f[k+nx+1]*a)*b};
 T.sdf=sdf;
 const sd=new Uint8Array(nx*nz*4);for(let i=0;i<nx*nz;i++){sd[i*4]=clamp(0,(f[i]/.8+.5)*255,255);sd[i*4+3]=255}
 const sdT=new THREE.DataTexture(sd,nx,nz,THREE.RGBAFormat);sdT.magFilter=sdT.minFilter=THREE.LinearFilter;sdT.needsUpdate=true;
 const uS=new THREE.Vector4(x0-h/2,z0-h/2,1/(nx*h),1/(nz*h));
 /* 길 위 그림 */
 const ppu=Math.min(s.q===2?400:s.q?300:200,(s.q?2048:1024)/Math.max(C+2*M,R+2*M)),cv=document.createElement('canvas');cv.width=Math.round(nx*h*ppu);cv.height=Math.round(nz*h*ppu);
 {const g=cv.getContext('2d');g.scale(ppu,ppu);g.translate(-x0+h/2,-z0+h/2);g.lineCap='butt';if(P.paint)P.paint(g,X_);
  // 출발 자리
  if(!s.home){const x=X(s.start.c),z=Z(s.start.r);g.strokeStyle='#f0b22c';g.lineWidth=.026;g.beginPath();g.arc(x,z,.205,0,TAU);g.stroke();g.lineWidth=.01;g.beginPath();g.arc(x,z,.178,0,TAU);g.stroke()}
 }
 const pa=new THREE.CanvasTexture(cv);pa.flipY=false;pa.premultiplyAlpha=true;pa.anisotropy=ANI;pa.generateMipmaps=!!ren.capabilities.isWebGL2;pa.minFilter=pa.generateMipmaps?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;
 T.tex=[sdT,pa];
 /* 땅 */
 {const st=s.q>1?.052:.07,run=(a,seq)=>{const l=[];let v=a;for(const [to,k0,g] of seq){let k=k0;while(v<to-1e-4){v=g?v+(k=Math.min(1.1,k*g)):Math.min(to,v+k);l.push(v)}}return l},mid=(a,b)=>{const n=Math.ceil((b-a)/st),l=[];for(let i=0;i<=n;i++)l.push(a+(b-a)*i/n);return l};
  const xb=C/2+M*.9,zn=R/2+M*.9,zs1=Math.max(zn,TR.zt+.45*ts),e=run(xb,[[xb+1.7,.11],[20,.11,1.2]]),up=run(zn,[[zn+.85,.055],[20,.055,1.22]]),dn=run(zs1,[[20,st,1.22]]);
  const xs=[...e.map(v=>-v).reverse(),...mid(-xb,xb),...e],zs=[...up.map(v=>-v).reverse(),...mid(-zn,zs1),...dn],w=xs.length,d=zs.length,p=new Float32Array(w*d*3),c=new Float32Array(w*d*3),ix=new Uint32Array((w-1)*(d-1)*6);
  for(let j=0;j<d;j++)for(let i=0;i<w;i++){const x=xs[i],z=zs[j],k=(j*w+i)*3,q=sdf(x,z);p[k]=x;p[k+2]=z;p[k+1]=q<.1?lerp(0,LAND,clamp(0,(q-.004)*45,1)):gnd(x,z);if(P.mask)P.mask(x,z,c,k);else{const rv=Math.abs(z-rivZ(x));c[k]=1-ease((rv-.24)/.16)}c[k+1]=1-ease((Math.abs(z-TR.zt)-.4*ts)/(.1*ts))}
  let o=0;for(let j=0;j<d-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;ix.set([a,a+w,a+1,a+1,a+w,a+w+1],o);o+=6}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('color',new THREE.BufferAttribute(c,3));G.setIndex(new THREE.BufferAttribute(ix,1));G.computeVertexNormals();
  T.gm=groundMat(P.id,sdT,uS,pa);const m=new THREE.Mesh(G,T.gm);m.receiveShadow=true;m.castShadow=false;m.name='ground';m.renderOrder=2;T.g.add(m)}
 let b=new Batch();const b0_=b,zone=[new Batch(),new Batch(),new Batch(),new Batch()],em=[],hit=(k,x,z,r,hh)=>T.hits.push({k,x,z,r,h:hh||.2,t:-9});
 curb(b,contours(f,nx,nz,x0,z0,h),sdf);
 /* 길 사이 땅 */
 const gx=s.goal?s.goal.c:-9,gz=s.goal?s.goal.r:-9,nearG=(r,c)=>r===gz&&c===gx,open=(r,c,d)=>r>=0&&c>=0&&r<R&&c<C&&maze[r][c]&d;
 const lampAt=(x,z,ry,y)=>{T.lamps.push([x,z,ry===undefined?1:ry])};
 const lot=(r,c)=>{ // 네 칸이 만나는 모서리
  const x=c-C/2,z=r-R/2;if((r===gz||r===gz+1)&&(c===gx||c===gx+1))return;
  if(r===R){const w=.62;for(let i=0;i<6;i++)bush3(b,x+rr(-.42,.42),z-.02+rr(-.1,.07),rr(.03,.052),0,rnd()<.6&&pick(['#ee5b68','#f8c93e','#fff6ee','#f08ab4']));for(let i=0;i<9;i++)flower3(b,x+rr(-.45,.45),z+rr(-.14,.1),pick(['#ee5b68','#f8c93e','#fff6ee','#b98ad6']));return}
  const E=!open(r-1,c,4),Wd=!open(r-1,c-1,4),Nn=!open(r-1,c-1,2),tall=Nn||r===0,q=rnd();
  if(q<.62){const big=tall&&rnd()<.75,st=big?2:1,w=.29+rnd()*.1,d=.25+rnd()*.04,hh=st===2?.26:.155+rnd()*.015,t=rnd()<.2?'f':rnd()<.62?'x':'z',tl=false;b.at(x,LAND,z+.02,0);house3(b,{w,d,h:tl?.42:hh,st:tl?3:st,t:tl?'f':t},em);b.end();hit('house',x,z,.26,hh+.1);
   if(rnd()<.6)bush3(b,x-.19,z+.17,.026,0,rnd()<.4&&'#e4505f');if(rnd()<.6)bush3(b,x+.19,z+.165,.022);
   if(rnd()<.45)fence3(b,x-.2,z+.205,x+.2,z+.205,'#f4eee2');else for(let i=0;i<7;i++)flower3(b,x+rr(-.2,.2),z+rr(.175,.2),pick(['#e4505f','#f6c23c','#fff3ea','#a06fc0']))}
  else if(q<.8){const k=rnd()<.5?0:rnd()*5|0;if(rnd()<.5){tree3(b,x,z+.05,rr(.95,1.08),k)}else{tree3(b,x-.09,z-.0,.78,k);tree3(b,x+.1,z+.1,.72,rnd()<.6?k:1)}if(rnd()<.6)bench3(b,x+rr(-.05,.05),z+.185,0);hit('tree',x,z,.25,.35)}
  else if(q<.86){b.at(x,0,z);garden3(b,.33,.26);b.end();fence3(b,x-.19,z+.18,x+.19,z+.18,'#d9c3a0');hit('flower',x,z,.24)}
  else if(q<.91){b.at(x,0,z);play3(b);b.end();hit('house',x,z,.24,.15)}
  else if(q<.95){for(const [i,j] of[[-.095,-.08],[.1,.07]])parasol3(b,x+i,z+j,1.05,pick(['#d23a26','#2f77a8','#eab02a','#3f8a55']));hit('house',x,z,.24,.15)}
  else{b.at(x,0,z);pond3(b,.33,.27);b.end();hit('pond',x,z,.24)}
 };
 const strip=(x,z,w,d,ew)=>{ // 막힌 벽 자리: 정원 길
  const q=rnd();
  if(q<.3){const n=Math.max(2,Math.round(Math.max(w,d)/.075));for(let i=0;i<n;i++){const t=(i+.5)/n-.5;bush3(b,x+(ew?t*w*.92:0),z+(ew?0:t*d*.92),.043,'#6a9a40',rnd()<.5&&pick(['#e4505f','#f6c23c','#fff3ea','#d96aa0']))}}
  else if(q<.62){const k=rnd()<.5?0:rnd()*5|0;tree3(b,x+rr(-.04,.04),z+.03,rr(.8,.95),k);hit('tree',x,z,.2,.3);for(let i=0;i<10;i++)flower3(b,x+rr(-.42,.42)*w,z+rr(-.42,.42)*d,pick(['#e4505f','#f6c23c','#fff3ea']))}
  else if(q<.76){b.at(x,0,z);parked3(b,.115);b.end();hit('car',x,z,.17,.1)}
  else if(q<.88){for(let i=0;i<30;i++)flower3(b,x+rr(-.44,.44)*w,z+rr(-.44,.44)*d,pick(['#e4505f','#f6c23c','#fff3ea','#a06fc0','#ee8fb0']));bench3(b,x,z,0);hit('flower',x,z,.18)}
  else{b.at(x,0,z);garden3(b,w*.62,d*.62);b.end();hit('flower',x,z,.18)}
 };
 Object.assign(X_,{b,zone,em,hit,gx,gz,nearG,open,sdf,T});
 if(P.lots)P.lots(X_);else{
 for(let r=0;r<=R;r++)for(let c=0;c<=C;c++)lot(r,c);
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){
  if(c<C-1&&!(maze[r][c]&2)&&!nearG(r,c)&&!nearG(r,c+1))strip(X(c)+.5,Z(r),.4,.36,false);
  if(r<R-1&&!(maze[r][c]&4)&&!nearG(r,c)&&!nearG(r+1,c))strip(X(c),Z(r)+.5,.36,.4,true);
 }}
 for(let r=0;r<=R;r++)for(let c=0;c<=C;c++){const x=c-C/2,z=r-R/2;for(const [i,j,a] of[[-1,-1,2.36],[1,1,-.78]]){const u=x+i*.225,v=z+j*.225;if(rnd()<.3||sdf(u,v)<.03||sdf(u,v)>.12||s.goal&&Math.hypot(u-X(gx),v-Z(gz))<.55)continue;(P.lamp||lamp3)(b,u,v,a);T.bulbs.push([u+Math.cos(a)*.042,LAND+.19,v-Math.sin(a)*.042]);T.lamps.push([u+i*.05,v+j*.05,1])}}
 if(s.goal){b.at(X(gx),0,Z(gz));shop3(b,s.cast,.46,.34);b.end();T.lamps.push([X(gx),Z(gz)+.28,1.5],[X(gx)-.3,Z(gz),.8],[X(gx)+.3,Z(gz),.8])}
 /* 막다른 길 친구들은 게임이 따로 세운다 */
 /* 철길 */
 {const zt=TR.zt,L=26;b.box('stone',P.ballast||'#8f867a',0,LAND+.008*ts,zt,L,.03*ts,.94*ts,{uv:3});const n=Math.round(L/(.17*ts));for(let i=0;i<n;i++)b.box('plank',i%3?'#6f4f36':'#7d5a3e',-L/2+(i+.5)*L/n,LAND+.032*ts,zt,.075*ts,.03*ts,.84*ts,{uv:3,vu:i*.37});for(const k of[-1,1]){b.box('chrome','#9ea2a6',0,LAND+.072*ts,zt+k*.3*ts,L,.02*ts,.034*ts);b.box('rubber','#5d5148',0,LAND+.054*ts,zt+k*.3*ts,L,.022*ts,.018*ts)}
  T.rail=LAND+.082*ts;
  // 승강장
  const zp=zt-.62*ts;if(!s.home||1){b.box('stone','#c9bfae',0,LAND+.03*ts,zp,C+.1,.1*ts,.2*ts,{uv:3});b.box('clay','#f2c13a',0,LAND+.0815*ts,zp+.082*ts,C+.1,.003,.016*ts);for(let i=0;i<=C;i++){const x=(i-C/2)*.94;if(i%2)bench3(b,x,zp-.02,0);T.lamps.push([x,zt-.1,.8])}}
  if(!P.lots)for(let i=0;i<34;i++){const x=rr(-C/2-3,C/2+3),z=zt+(.62+rnd()*.5)*ts;rnd()<.6?bush3(b,x,z,rr(.028,.05),0,rnd()<.4&&pick(['#e4505f','#f6c23c','#fff3ea'])):flower3(b,x,z,'#fff3ea')}}
 if(P.out)P.out(X_);else{
 /* 강과 다리 */
 {const n=70,B=b.b.water||(b.b.water=new Buf());B.room((n+1)*2,n*6);const b0=B.n;for(let i=0;i<=n;i++){const x=-18+36*i/n,z=rivZ(x);for(const k of[-1,1]){B.p.set([x,-.028,z+k*.36],B.n*3);B.o.set([0,1,0],B.n*3);B.c.set([1,1,1],B.n*3);B.n++}}for(let i=0;i<n;i++){const a=b0+i*2;B.i.set([a,a+1,a+2,a+2,a+1,a+3],B.k);B.k+=6}
  for(let i=0;i<60;i++){const x=rr(-6,6),k=pick([-1,1]);b.ball('stone',pick(['#a9a294','#bdb5a6','#8b857a']),x,-.005,rivZ(x)+k*rr(.25,.33),rr(.015,.045),rr(.01,.028),rr(.015,.04),{lo:1,ry:rnd()*3})}
  const bx=pick([-1,1])*C*.24;b.at(bx,0,rivZ(bx));const N=11;for(let i=0;i<N;i++){const t=i/(N-1)*2-1,y=.05+.07*(1-t*t);b.box('stone','#cbbfa9',0,y,t*.4,.2,.03,.085,{uv:4,rx:-t*.33*-1});for(const k of[-1,1])b.box('stone','#d8cdb9',k*.095,y+.036,t*.4,.02,.05,.085,{uv:4,rx:t*.33})}b.end()}
 /* 바깥 동네와 숲 */
 {const put=[],ok=(x,z,d)=>{if(Math.abs(x)<TR.hx+.34&&z>-TR.hz-.36&&z<TR.zt+.7*ts)return false;if(Math.abs(z-rivZ(x))<.42+d)return false;if(Math.abs(z-TR.zt)<.62*ts+d)return false;return!put.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+d)};
  const add=(n,f0,f1,fn)=>{for(let i=0,k=0;i<n*14&&k<n;i++){const a=rnd()*TAU,q=lerp(f0,f1,rnd()),x=Math.cos(a)*(TR.hx+q),z=Math.sin(a)*(TR.hz+q);if(fn(x,z))k++}};
  add(15,.45,3.2,(x,z)=>{if(!ok(x,z,.26)||z>TR.zt)return 0;put.push([x,z,.26]);const y=gnd(x,z);b.at(x,y-.004,z,rnd()<.75?0:Math.PI/2*(rnd()<.5?1:-1));house3(b,{w:.3+rnd()*.1,d:.26+rnd()*.05,h:.165,st:1,t:pick(['x','x','z','f'])},em);b.end();hit('house',x,z,.24,.25);return 1});
  const far=[60,110,170][s.q];const lq=LQ;
  add(far*.62|0,.4,3.2,(x,z)=>{if(!ok(x,z,.12)||z>TR.zt+.3&&z<TR.zt+3)return 0;put.push([x,z,.12]);tree3(b,x,z,rr(.75,1.15),rnd()<.45?0:rnd()*5|0,gnd(x,z)-.004);hit('tree',x,z,.2,.3);return 1});
  add([40,90,130][s.q],.36,2.6,(x,z)=>{if(!ok(x,z,.07)||z>TR.zt+.2&&z<TR.zt+.9)return 0;put.push([x,z,.09]);const y=gnd(x,z)-.004,u=rnd();if(u<.5){const n=2+rnd()*3|0;for(let i=0;i<n;i++)bush3(b,x+rr(-.09,.09),z+rr(-.07,.07),rr(.035,.065),0,rnd()<.5&&pick(['#ee5b68','#f8c93e','#fff6ee','#f08ab4']),y)}else if(u<.86){const c=pick(['#ee5b68','#f8c93e','#fff6ee','#b98ad6','#f08ab4']);for(let i=0;i<16;i++)flower3(b,x+rr(-.14,.14),z+rr(-.11,.11),rnd()<.75?c:'#fff6ee',y)}else for(let i=0;i<3;i++)b.ball('stone',pick(['#b7afa0','#a39b8c','#c7bfb0']),x+rr(-.06,.06),y+.015,z+rr(-.05,.05),rr(.025,.055),rr(.02,.04),rr(.025,.045),{ry:rnd()*3});return 1});
  const lw=LOW;LOW=true;LQ=lq*.45;add(far,3.4,13,(x,z)=>{if(!ok(x,z,.1)||z>TR.zt+1)return 0;put.push([x,z,.1]);tree3(zone[z<-TR.hz-2.6?3:x<0?0:z<0?1:2],x,z,rr(1.1,1.9),rnd()<.5?1:rnd()<.8?0:2,gnd(x,z)-.01);return 1});LQ=lq;LOW=lw;
  // 풍차
  const wx=-TR.hx-1.15,wz=-TR.hz-1.75,wy=gnd(wx,wz);b.at(wx,wy,wz);b.cyl('plaster','#f2ead8',0,.3,0,.11,.17,.6,{n:18,uv:2});b.cyl('shingle','#7a4334',0,.66,0,.005,.135,.13,{n:18});door3(b,0,.165,0,.07,.13,'#2f5f7a');win3(b,0,.36,.135,0,.05,.06);b.end();
  T.spin.push([wx,wy+.56,wz+.16])}}
 /* 잔디 잎 */
 if(s.q&&!P.lots){const A=(C+2)*(R+2.4);blades(b,-C/2-1,-R/2-1,C/2+1,TR.zt+.9*ts,Math.min(s.q===2?46000:18000,A*(s.q===2?1300:560))|0,(x,z)=>sdf(x,z)>.088&&Math.abs(z-rivZ(x))>.34&&Math.abs(z-TR.zt)>.5*ts&&!(s.goal&&Math.hypot(x-X(gx),z-Z(gz))<.5),(x,z)=>gnd(x,z)-.002)}
 for(let i=0;i<em.length;i+=2){const e=em[i],p=em[i+1];T.smoke.push(new V3(p[0],p[1],p[2]).applyMatrix4(new THREE.Matrix4().fromArray(e)))}
 T.tris=b.tris()+zone.reduce((a,q)=>a+q.tris(),0);T.g.add(b.done());zone.forEach(q=>T.g.add(q.done()));
 /* 풍차 날개 */
 for(const p of T.spin){const w=new Batch();w.cyl('wood','#6f4e36',0,0,-.02,.014,.014,.09,{rx:Math.PI/2,n:8});for(let i=0;i<4;i++){w.turn(0,0,i*Math.PI/2);w.box('wood','#6f4e36',0,.17,.02,.01,.34,.008);w.box('matte','#fff6e8',.034,.2,.022,.06,.25,.003);for(let k=0;k<6;k++)w.box('wood','#8a5d38',.034,.085+k*.046,.025,.064,.004,.003);w.end()}const m=w.done();m.position.set(p[0],p[1],p[2]);T.g.add(m);T.mill=m}
 LOW=false;heightMap(T,ren,s);if(P.dyn)P.dyn(X_);for(const d of T.dyn){mover(d.g);T.g.add(d.g)}HS=TS=CB=null;
 T.free=()=>{wipe(T.g);T.tex.forEach(t=>t.dispose())};
 return T;
}

/* ---------- 높이지도: 부드러운 그늘과 가로등 불빛 ---------- */
let HM=null;
function heightMap(T,ren,s){
 const S=T.C*T.R>40&&s.q?384:256,ex=T.C/2+1.5,z0=-T.R/2-1.7,z1=T.zt+1;if(HM&&HM.S!==S){HM.rt.dispose();HM=null}if(!HM)HM={S,rt:new THREE.WebGLRenderTarget(S,S,{magFilter:THREE.NearestFilter,minFilter:THREE.NearestFilter}),m:new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(vec3(clamp(y/'+HMAX.toFixed(2)+',0.,1.)),1.);}'}),px:new Uint8Array(S*S*4)};
 const cam=new THREE.OrthographicCamera(-ex,ex,(z1-z0)/2,-(z1-z0)/2,.1,9);cam.position.set(0,5,(z0+z1)/2);cam.up.set(0,0,-1);cam.lookAt(0,0,(z0+z1)/2);
 const sc=new THREE.Scene();sc.overrideMaterial=HM.m;const pr=T.g.parent;sc.add(T.g);const au=ren.shadowMap.enabled;ren.shadowMap.enabled=false;ren.setRenderTarget(HM.rt);ren.setClearColor(0,1);ren.clear();ren.render(sc,cam);ren.readRenderTargetPixels(HM.rt,0,0,S,S,HM.px);ren.setRenderTarget(null);ren.shadowMap.enabled=au;if(pr)pr.add(T.g);else sc.remove(T.g);
 const H=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)H[(S-1-y)*S+x]=HM.px[(y*S+x)*4]/255;
 T.H=H;T.hm=[S,ex,z0,z1];
 const blur=(a,rad)=>{let g=a;for(let p=0;p<2;p++){const o=new Float32Array(S*S),t=new Float32Array(S*S),w=2*rad+1;for(let y=0;y<S;y++){let q=0;for(let x=-rad;x<=rad;x++)q+=g[y*S+clamp(0,x,S-1)];for(let x=0;x<S;x++){t[y*S+x]=q/w;q+=g[y*S+Math.min(S-1,x+rad+1)]-g[y*S+Math.max(0,x-rad)]}}for(let x=0;x<S;x++){let q=0;for(let y=-rad;y<=rad;y++)q+=t[clamp(0,y,S-1)*S+x];for(let y=0;y<S;y++){o[y*S+x]=q/w;q+=t[Math.min(S-1,y+rad+1)*S+x]-t[Math.max(0,y-rad)*S+x]}}g=o}return g};
 const u=S/(2*ex),A=blur(H,Math.max(1,Math.round(.035*u))),B=blur(H,Math.max(2,Math.round(.1*u))),D=blur(H,Math.max(3,Math.round(.26*u))),d=new Uint8Array(S*S*4),L=new Float32Array(S*S);
 for(const [x,z,k] of T.lamps){const cx=(x+ex)/(2*ex)*S,cz=(z-z0)/(z1-z0)*S,rx=.5*S/(2*ex),rz=.5*S/(z1-z0);for(let j=Math.max(0,cz-rz*2|0);j<Math.min(S,cz+rz*2);j++)for(let i=Math.max(0,cx-rx*2|0);i<Math.min(S,cx+rx*2);i++){const q=((i-cx)/rx)**2+((j-cz)/rz)**2;L[j*S+i]+=k*.5/(1+q*7)*Math.max(0,1-q/4)}}
 for(let i=0;i<S*S;i++){d[i*4]=A[i]*255;d[i*4+1]=B[i]*255;d[i*4+2]=D[i]*255;d[i*4+3]=Math.min(1,L[i])*255}
 if(U.uH.value)U.uH.value.dispose();const t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;U.uH.value=t;U.uB.value.set(-ex,z0,1/(2*ex),1/(z1-z0));
}
