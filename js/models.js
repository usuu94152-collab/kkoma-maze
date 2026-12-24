/* ============================================================
   꼬마 미로 3D · 모형: 동물, 물건, 탈것, 기차, 막다른 길 친구들
   동물은 머리 반지름 1, 물건도 반지름 1 정도. 앞은 +z(보는 쪽).
   탈것과 기차는 +x가 앞, 길이 약 2.
   ============================================================ */
const BLK='#1d1512';
function eyes3(b,dx,y,z,s){s=s||1;for(const k of[-1,1]){b.ball('toy',BLK,k*dx,y,z,.125*s,.15*s,.09*s);b.ball('glowy','#ffffff',k*dx+.04,y+.06*s,z+.075*s,.038*s,.038*s,.03*s,{lo:1})}}
const cheek3=(b,dx,y,z,c)=>{for(const k of[-1,1])b.ball('fur',c||'#ee8f80',k*dx,y,z,.17,.12,.07,{ry:k*.6})};
const mouth3=(b,y,z,w)=>{for(const k of[-1,1])b.tor('rubber','#4a2c22',k*w,y,z,w,.032,{a:Math.PI,rz:Math.PI})};
// 몸통은 앉은 인형. 머리는 따로 돌릴 수 있게 나눈다
const HEAD={
 rabbit(b){const c='#f3ebe0';b.ball('fur',c,0,0,0,.95,.86,.84,{hi:1});for(const k of[-1,1]){b.ball('fur',c,k*.38,1.15,-.08,.24,.66,.17,{rz:-k*.16});b.ball('fur','#eda59b',k*.385,1.12,.05,.13,.47,.09,{rz:-k*.16})}b.ball('fur','#fffaf3',0,-.26,.66,.4,.28,.26);eyes3(b,.37,.06,.76);cheek3(b,.62,-.22,.56);b.ball('toy','#de6f66',0,-.12,.9,.1,.075,.07);mouth3(b,-.28,.88,.11);b.box('glowy','#ffffff',0,-.42,.86,.16,.14,.05)},
 bear(b){const c='#a86d3e';for(const k of[-1,1]){b.ball('fur',c,k*.68,.68,-.05,.33,.33,.2);b.ball('fur','#dcab76',k*.68,.67,.1,.19,.19,.1)}b.ball('fur',c,0,0,0,.98,.9,.86,{hi:1});b.ball('fur','#ecca9c',0,-.27,.66,.46,.35,.32);eyes3(b,.37,.12,.76);cheek3(b,.7,-.18,.52,'#d9714f');b.ball('toy','#2d1b14',0,-.1,.96,.16,.11,.09);mouth3(b,-.33,.94,.12)},
 cat(b){const c='#eb9437';for(const k of[-1,1]){b.put('fur',prim('ear',()=>new THREE.ConeGeometry(1,1,14)),c,k*.6,.76,-.02,.36,.72,.22,0,0,-k*.28);b.put('fur',prim('ear'),'#f4b3a0',k*.6,.7,.1,.21,.46,.12,0,0,-k*.28)}b.ball('fur',c,0,0,0,.97,.83,.84,{hi:1});for(const k of[-.24,0,.24])b.ball('fur','#a85417',k,.66,.42,.055,.2,.1,{rx:-.9});for(const k of[-1,1])for(const j of[0,1])b.ball('fur','#a85417',k*.9,-.02-j*.2,.24,.08,.045,.2);b.ball('fur','#fff3e0',0,-.3,.64,.4,.26,.28);eyes3(b,.39,.04,.75,1.08);cheek3(b,.64,-.24,.54);b.ball('toy','#d2564f',0,-.16,.9,.09,.065,.06);mouth3(b,-.31,.9,.11);for(const k of[-1,1])for(const j of[0,1])b.cyl('rubber','#fff7ea',k*.62,-.24-j*.13,.76,.012,.012,.6,{n:4,rz:Math.PI/2+k*(j*.25-.05),ry:-k*.4})},
 dog(b){const c='#f1deba';b.ball('fur',c,0,0,0,.92,.88,.84,{hi:1});b.ball('fur','#bd7e47',.36,.14,.56,.34,.36,.28,{ry:.4});for(const k of[-1,1])b.ball('fur','#96592f',k*.9,.02,0,.2,.6,.34,{rz:k*.22});b.ball('fur','#fff8ea',0,-.26,.66,.44,.34,.32);eyes3(b,.35,.1,.77);cheek3(b,.6,-.22,.58);b.ball('toy','#2b1a14',0,-.08,.96,.17,.12,.1);b.ball('fur','#e76f68',0,-.52,.84,.13,.18,.06);mouth3(b,-.33,.94,.13)},
 monkey(b){const c='#80502f',s='#f0c096';for(const k of[-1,1]){b.ball('fur',c,k*.95,0,-.02,.32,.36,.16);b.ball('fur',s,k*.95,0,.09,.2,.23,.1)}b.ball('fur',c,0,.02,0,.92,.9,.84,{hi:1});for(const k of[-1,1])b.ball('fur',s,k*.3,.1,.56,.38,.42,.3);b.ball('fur',s,0,-.34,.52,.62,.42,.42);eyes3(b,.3,.1,.84);cheek3(b,.5,-.26,.82);for(const k of[-1,1])b.ball('rubber','#5a3524',k*.08,-.2,.93,.035,.03,.03,{lo:1});b.tor('rubber','#5a2c20',0,-.36,.92,.2,.035,{a:Math.PI,rz:Math.PI});for(const k of[-.12,0,.12])b.ball('fur',c,k,.92,.05,.07,.2,.07,{rz:-k*3})},
 penguin(b){const c='#33456b';b.ball('fur',c,0,0,0,.95,.93,.86,{hi:1});for(const k of[-1,1])b.ball('fur','#fffdf6',k*.31,.04,.52,.38,.46,.36);b.ball('fur','#fffdf6',0,-.32,.48,.62,.42,.42);eyes3(b,.31,.06,.84);cheek3(b,.52,-.24,.8);b.put('toy',prim('cone',()=>new THREE.ConeGeometry(1,1,16)),'#f39a2c',0,-.16,1,.2,.36,.13,Math.PI/2);b.ball('fur',c,-.05,.98,0,.05,.18,.05,{rz:.5});b.ball('fur',c,.06,.98,0,.05,.15,.05,{rz:-.5})},
 mouse(b){const c='#b9b2ac';for(const k of[-1,1]){b.ball('fur',c,k*.76,.62,-.1,.5,.5,.14,{ry:-k*.2});b.ball('fur','#eeb0a5',k*.75,.61,.02,.35,.35,.09,{ry:-k*.2})}b.ball('fur','#c8c1ba',0,-.08,0,.86,.78,.82,{hi:1});b.ball('fur','#efeae4',0,-.32,.62,.36,.26,.34);eyes3(b,.33,-.02,.74,1.05);cheek3(b,.56,-.3,.56);b.ball('toy','#e06d66',0,-.22,.96,.12,.1,.09);for(const k of[-1,1])for(const j of[0,1])b.cyl('rubber','#ffffff',k*.6,-.3-j*.12,.78,.012,.012,.6,{n:4,rz:Math.PI/2+k*(j*.25-.05),ry:-k*.4});mouth3(b,-.4,.9,.09)},
 pig(b){const c='#f2a7a4';for(const k of[-1,1])b.put('fur',prim('ear'),'#e88f8e',k*.62,.72,.1,.33,.5,.16,.55,0,-k*.5);b.ball('fur',c,0,0,0,.97,.88,.86,{hi:1});eyes3(b,.42,.13,.74);cheek3(b,.7,-.2,.52,'#ea7c77');b.cyl('fur','#ea8b88',0,-.18,.86,.34,.36,.26,{rx:Math.PI/2,n:22});b.ball('fur','#ea8b88',0,-.18,.98,.33,.25,.07);for(const k of[-1,1])b.ball('rubber','#8f3f40',k*.12,-.18,1.04,.06,.085,.04,{lo:1});b.tor('rubber','#8f3f40',0,-.48,.74,.15,.03,{a:Math.PI,rz:Math.PI})},
 elephant(b){const c='#8fa9bd';for(const k of[-1,1]){b.ball('fur',c,k*1.02,.06,-.12,.56,.68,.12,{ry:-k*.35});b.ball('fur','#e3aeb0',k*1.0,.04,-.02,.4,.5,.08,{ry:-k*.35})}b.ball('fur','#9db6c9',0,.06,0,.82,.84,.82,{hi:1});eyes3(b,.35,.12,.73);cheek3(b,.54,-.18,.62);for(let i=0;i<9;i++){const t=i/8;b.ball('fur',i%2?'#94aec2':'#9db6c9',0,-.12-t*.78+Math.max(0,t-.7)*.5,.82+Math.sin(t*2.6)*.24+Math.max(0,t-.6)*.5,.2-t*.06,.13,.2-t*.06)}for(const k of[-1,1])b.put('toy',prim('cone'),'#fff8e8',k*.3,-.48,.78,.07,.3,.07,2.4)},
 chick(b){const c='#f7cb3f';b.ball('fur',c,0,0,0,.94,.9,.86,{hi:1});for(const k of[-.12,0,.12])b.ball('fur','#eeb11f',k,.96,0,.07,.2,.07,{rz:-k*4});eyes3(b,.36,.1,.77);cheek3(b,.6,-.16,.6,'#f0935a');b.put('toy',prim('cone'),'#f0802a',0,-.12,.98,.2,.3,.14,Math.PI/2);for(const k of[-1,1])b.ball('fur','#eeb11f',k*.9,-.3,0,.13,.28,.24,{rz:k*.3})},
 kid1:b=>kid3(b,'#2f1d14','#f4c69c',0),kid2:b=>kid3(b,'#5b3018','#f6cba4',1),kid3:b=>kid3(b,'#cfc8bf','#f0c39c',2),
};
function kid3(b,h,s,k){
 b.ball('matte',s,0,0,0,.86,.86,.82,{hi:1});b.ball('fur',h,0,.2,-.12,.94,.8,.86,{hi:1});b.ball('fur',h,-.3,.56,.38,.5,.26,.4,{rz:.3});b.ball('fur',h,.34,.56,.36,.46,.26,.4,{rz:-.3});
 if(k===1)for(const j of[-1,1])b.ball('fur',h,j*.92,-.14,-.1,.3,.36,.3);if(k===2)b.ball('fur',h,0,1.02,-.2,.34,.32,.34);
 eyes3(b,.3,-.06,.76);cheek3(b,.5,-.3,.62);b.tor('rubber','#8c3a30',0,-.3,.76,.16,.035,{a:Math.PI,rz:Math.PI});
}
const FURC={rabbit:'#f3ebe0',bear:'#a86d3e',cat:'#eb9437',dog:'#f1deba',monkey:'#80502f',penguin:'#33456b',mouse:'#c8c1ba',pig:'#f2a7a4',elephant:'#9db6c9',chick:'#f7cb3f',kid1:'#d9573f',kid2:'#4a86b5',kid3:'#8a6fae'};
const BELLY={rabbit:'#fffaf3',bear:'#ecca9c',cat:'#fff3e0',dog:'#fff8ea',monkey:'#f0c096',penguin:'#fffdf6',mouse:'#efeae4',pig:'#f9c4c0',elephant:'#b9ccda',chick:'#fbe08a'};
const ARMC={},BODY={}; // 팔 색이나 몸이 다른 동물 (more.js)
// 앉은 동물. userData.head를 돌려 보는 쪽을 바꾼다
function animal(id,scarf){
 const g=new THREE.Group(),b=new Batch(),c=FURC[id],kid=id.slice(0,3)==='kid',m=kid?'matte':'fur';
 if(BODY[id])BODY[id](b,c);else{b.ball(m,c,0,.42,0,.62,.68,.54);if(!kid)b.ball('fur',BELLY[id],0,.4,.2,.42,.5,.4);}
 if(!BODY[id])for(const k of[-1,1]){b.ball(m,ARMC[id]||c,k*.58,.62,.2,.17,.38,.17,{rz:k*.75,rx:-.6});if(kid)b.ball('matte','#f4c69c',k*.76,.42,.42,.13,.13,.13)}
 if(scarf){b.tor('matte',scarf,0,.98,.02,.46,.13,{rx:Math.PI/2});b.rbox('matte',scarf,.2,.72,.5,.2,.42,.09,.04,{rx:-.25,rz:.1})}
 g.add(b.done());const h=new Batch();h.at(0,1.62,0,0,1);HEAD[id](h);h.end();const hg=h.done();g.add(hg);g.userData.head=hg;return g;
}

/* ---------- 찾는 것 ---------- */
const THING3={
 carrot(b){b.turn(.12,0,-.32);b.lathe('clay','#ee7a22','carrot',[[0,-1.05],[.07,-1],[.16,-.72],[.24,-.44],[.27,-.42],[.29,-.1],[.36,-.06],[.39,.22],[.44,.26],[.45,.46],[.34,.62],[.12,.68],[0,.66]],0,0,0,1,{n:22});for(const [y,r] of[[-.42,.255],[-.08,.34],[.24,.425]])b.tor('clay','#c9560f',0,y,0,r,.02,{rx:Math.PI/2});for(let i=0;i<9;i++){const a=i*2.4,q=.1+(i%3)*.1;b.ball('fur',i%2?'#5f9e3b':'#78b54c',Math.cos(a)*q,1.02+(i%3)*.06,Math.sin(a)*q,.075,.42,.075,{rz:-Math.cos(a)*.45,rx:Math.sin(a)*.45})}b.end()},
 honey(b){b.lathe('toy','#e2961c','jar',[[0,-.8],[.5,-.8],[.68,-.68],[.76,-.3],[.76,.1],[.66,.38],[.52,.46],[.52,.56],[0,.56]],0,0,0,1,{n:26});b.cyl('clay','#b9713a',0,.66,0,.6,.6,.24,{n:26});b.tor('clay','#a05f2d',0,.56,0,.6,.045,{rx:Math.PI/2});b.ball('clay','#fff4da',0,-.12,.5,.44,.36,.3);b.cyl('toy','#f1b52a',0,-.12,.8,.2,.2,.05,{n:6,rx:Math.PI/2});for(const [x,h] of[[-.38,.34],[.12,.46],[.46,.26]])b.ball('toy','#f3aa21',x,.4-h*.3,Math.sqrt(.5-x*x),.11,h*.6,.1);b.cyl('clay','#c98c4d',.34,1.05,0,.055,.055,.8,{rz:-.35});b.ball('toy','#d98f2b',.2,.78,0,.2,.15,.2)},
 fish(b){b.ball('toy','#3f8fc4',0,0,0,.82,.5,.3,{hi:1});b.ball('toy','#d6ecf3',-.06,-.16,0,.66,.34,.27,{hi:1});b.ext('toy','#2f76ab','tail',s=>{s.moveTo(0,0);s.quadraticCurveTo(.34,.12,.5,.5);s.quadraticCurveTo(.36,0,.5,-.5);s.quadraticCurveTo(.34,-.12,0,0)},.07,.04,.66,0,0,1);b.ext('toy','#2f76ab','fin',s=>{s.moveTo(-.3,0);s.quadraticCurveTo(-.1,.42,.36,.3);s.quadraticCurveTo(.2,.12,.26,0)},.05,.03,0,.42,0,1);for(const k of[-1,1]){b.ball('toy','#ffffff',-.5,.1,k*.2,.13,.13,.08);b.ball('toy',BLK,-.53,.1,k*.27,.075,.075,.04);b.tor('toy','#2f76ab',-.2,0,k*.27,.24,.02,{a:2.4,rz:-1.2});b.ball('toy','#5aa7d6',.06,-.06,k*.3,.2,.11,.04,{rz:-.5})}},
 ball(b){const n=6;for(let i=0;i<n;i++)b.put('toy',prim('gore',()=>new THREE.SphereGeometry(.82,8,20,0,TAU/6)),['#e0452f','#fdf6e6','#f2b526','#fdf6e6','#2f82bd','#fdf6e6'][i],0,0,0,1,1,1,0,i*TAU/n,0);b.cyl('toy','#fdf6e6',0,.8,0,.13,.16,.06);b.cyl('toy','#fdf6e6',0,-.8,0,.16,.13,.06)},
 banana(b){for(const [a,z] of[[-.3,-.2],[0,.02],[.3,.24]])b.put('toy',prim('ban',()=>{const n=22,g=new THREE.CylinderGeometry(1,1,1,7,n),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,q=-2.6+t*2.05,r=.2*Math.pow(Math.sin(Math.PI*(.07+t*.86)),.5),x=p.getX(i),y=p.getZ(i);const R=.95+x*r;p.setXYZ(i,Math.cos(q)*R,Math.sin(q)*R,-y*r*.95)}g.computeVertexNormals();return g}),'#f5c524',.12+a*.1,.72,z,1,1,1,0,0,a);b.cyl('clay','#8b6a2c',-.74,.3,.02,.12,.17,.34,{rz:.5});for(const [a,z] of[[-.3,-.2],[0,.02],[.3,.24]]){const q=-2.6+2.05+a;b.ball('clay','#4a3517',.12+a*.1+Math.cos(q)*.96,.72+Math.sin(q)*.96,z,.07,.07,.07)}},
 icecream(b){b.put('plank',prim('cone'),'#dd9c4a',0,-.52,0,.46,1.12,.46,Math.PI);for(let i=0;i<4;i++)b.tor('clay','#b87427',0,-.12-i*.22,0,.42-i*.09,.018,{rx:Math.PI/2+.25});b.ball('clay','#f291a4',0,.18,0,.56,.42,.56,{hi:1});for(let i=0;i<9;i++){const a=i*TAU/9;b.ball('clay','#f291a4',Math.cos(a)*.48,.03,Math.sin(a)*.48,.14,.11+(i%3)*.035,.14)}b.ball('clay','#fdf1d6',0,.62,0,.44,.4,.44,{hi:1});b.ball('toy','#cf2c2a',.06,1.08,0,.15,.15,.15);b.cyl('clay','#5c7a2f',.1,1.28,0,.015,.015,.26,{rz:-.3});for(let i=0;i<14;i++){const a=i*2.4,y=.5+(i%5)*.09,r=.41;b.box('toy',['#e0452f','#2f82bd','#f2b526','#6fae4a'][i%4],Math.cos(a)*r,y,Math.sin(a)*r,.09,.03,.03,{ry:a,rz:.6})}},
 cheese(b){b.ext('clay','#f3bd34','chz',s=>{s.moveTo(-.9,-.45);s.lineTo(.9,-.45);s.lineTo(.9,.35);s.lineTo(-.9,-.1)},.86,.06,0,0,0,1);for(const [x,y,r] of[[-.42,-.25,.12],[.12,-.12,.16],[.58,-.26,.11],[.52,.12,.1]])b.ball('clay','#c98a18',x,y,.47,r,r,.045);for(const [x,z,r] of[[-.2,.1,.13],[.34,-.2,.15],[.56,.24,.1]])b.ball('clay','#c98a18',x,-.1+(x+.9)*.25+.07,z,r,.045,r,{rz:.24})},
 apple(b){b.lathe('toy','#cc2f26','appl',[[0,-.68],[.22,-.74],[.52,-.6],[.76,-.16],[.8,.2],[.66,.54],[.36,.68],[.12,.6],[0,.46]],0,0,0,1,{n:26});b.ball('toy','#e9a13b',-.36,.3,.6,.12,.2,.08,{rz:.4});b.cyl('clay','#60401f',.05,.78,0,.045,.055,.5,{rz:-.25});b.ball('clay','#5f9e3b',.36,.92,0,.32,.05,.16,{rz:.35})},
 melon(b){const f=(r)=>s=>{s.moveTo(-r,0);s.absarc(0,0,r,Math.PI,TAU,false);s.lineTo(-r,0)};b.at(0,.42,0);b.ext('toy','#3f7d3a','m1',f(1.02),.42,.03,0,0,0,1,{cs:26});b.ext('clay','#e8f0c9','m2',f(.93),.47,.02,0,.005,0,1,{cs:26});b.ext('clay','#e2453d','m3',f(.86),.5,.02,0,.01,0,1,{cs:26});for(const [x,y] of[[-.5,-.2],[0,-.18],[.5,-.2],[-.26,-.44],[.26,-.44],[0,-.66]])for(const k of[-1,1])b.ball('toy','#231511',x,y,k*.28,.045,.08,.03);b.end()},
 flower(b){b.cyl('clay','#4d8b3b',0,-.5,0,.05,.06,1.1);for(const k of[-1,1])b.ball('clay','#5f9e3b',k*.28,-.62,0,.3,.05,.14,{rz:k*.5});b.at(0,.24,0).turn(.25,0,0);for(let i=0;i<8;i++){const a=i*TAU/8;b.ball('clay',i%2?'#ee6f8d':'#f58ba4',Math.cos(a)*.46,Math.sin(a)*.46,0,.3,.2,.08,{rz:a})}b.ball('clay','#f2b526',0,0,.08,.27,.27,.17);for(let i=0;i<10;i++){const a=i*2.4,r=.06*Math.sqrt(i)+.02;b.ball('clay','#d98a14',Math.cos(a)*r,Math.sin(a)*r,.24,.03,.03,.03,{lo:1})}b.end(2)},
 star(b){b.ext('gold','#ffb210','star',s=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.86:.44;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath()},.1,.16,0,0,0,1,{bs:4})},
};
/* ---------- 막다른 길 친구들: 반지름 1, 바닥 y=0 ---------- */
const CRIT={
 duck(b){b.cyl('stone','#cfc3ae',0,.05,0,1,1.04,.1,{n:26,uv:.5});b.cyl('water','#ffffff',0,.09,0,.86,.86,.04,{n:26});b.at(0,.14,0,-.6);b.ball('fur','#fffaf0',-.06,.2,0,.52,.32,.38);b.ball('fur','#fffaf0',-.5,.36,0,.2,.16,.2,{rz:.6});for(const k of[-1,1])b.ball('fur','#efe5d2',-.1,.26,k*.32,.34,.2,.1,{rz:.2});b.ball('fur','#fffaf0',.32,.62,0,.28,.28,.27);b.ball('fur','#fffaf0',.28,.4,0,.2,.24,.2);b.ball('toy','#f0902a',.62,.58,0,.18,.055,.13);for(const k of[-1,1])b.ball('toy',BLK,.48,.69,k*.16,.045,.055,.04);b.end();for(const [x,z] of[[-.5,.5],[.62,.42]])b.cyl('clay','#6fa747',x,.125,z,.16,.16,.02);b.ball('clay','#f3a3b8',.62,.17,.42,.08,.07,.08)},
 frog(b){b.cyl('water','#ffffff',0,.03,0,.98,.98,.05,{n:26});b.cyl('clay','#5c9a42',0,.08,0,.72,.74,.05,{n:26});b.at(0,.1,0);b.ball('toy','#79b63c',0,.34,0,.5,.38,.46,{hi:1});b.ball('toy','#d9e8a4',0,.2,.2,.34,.2,.3);for(const k of[-1,1]){b.ball('toy','#79b63c',k*.44,.18,-.02,.2,.2,.32);b.ball('toy','#6aa632',k*.36,.06,.34,.16,.06,.18);b.ball('toy','#79b63c',k*.25,.74,.1,.19,.19,.18);b.ball('toy','#ffffff',k*.25,.77,.2,.13,.13,.1);b.ball('toy',BLK,k*.25,.77,.28,.07,.09,.05);b.ball('clay','#ee8f80',k*.34,.42,.34,.07,.05,.05)}for(const k of[-1,1])b.ball('rubber','#345c1b',k*.17,.49,.4,.035,.03,.03,{lo:1});b.tor('rubber','#345c1b',0,.5,.44,.17,.026,{a:Math.PI,rz:Math.PI,rx:-.15});b.end();b.ball('clay','#f3a3b8',-.72,.13,.4,.12,.1,.12)},
 turtle(b){b.at(0,.02,0,-.7);for(const [x,z] of[[-.44,-.44],[-.44,.44],[.4,-.46],[.4,.46]])b.ball('clay','#a3bb52',x,.13,z,.24,.13,.18,{ry:z>0?-.5:.5});b.ball('clay','#a3bb52',.78,.34,0,.28,.25,.24);for(const k of[-1,1]){b.ball('toy',BLK,.93,.42,k*.15,.045,.055,.04)}b.ball('clay','#a3bb52',-.72,.12,0,.18,.06,.07);b.cyl('clay','#d8c27c',0,.2,0,.68,.6,.16,{n:22});b.ball('toy','#5e7f34',0,.26,0,.66,.46,.6,{hi:1});const h=[[0,0,.24]];for(let i=0;i<6;i++){const a=i*TAU/6;h.push([Math.cos(a)*.42,Math.sin(a)*.38,.19])}for(const [x,z,r] of h){const y=.26+.47*Math.sqrt(Math.max(0,1-x*x/.44-z*z/.36));b.cyl('toy','#93ae48',x,y-.03,z,r*.72,r,.09,{n:6,rz:-x*.8,rx:z*.9})}b.end()},
 cone(b){for(const [x,z,s] of[[-.55,.3,1],[.62,.42,.86]]){b.at(x,0,z,.3,s);b.rbox('clay','#e2551f',0,.04,0,.56,.08,.56,.03);b.cyl('clay','#ee5f22',0,.42,0,.06,.21,.7,{n:18});b.cyl('glowy','#fff6e4',0,.44,0,.12,.158,.17,{n:18});b.end()}for(const k of[-1,1]){b.box('clay','#f4efe2',k*.62,.42,-.38,.07,.84,.07);b.box('clay','#d8d0c0',k*.62,.03,-.38,.1,.06,.5);b.ball('glowy','#ffb21c',k*.62,.92,-.38,.1,.12,.1)}b.rbox('clay','#fff6e4',0,.62,-.38,1.5,.26,.06,.02);for(let i=0;i<5;i++)b.box('clay','#e2551f',-.56+i*.28,.62,-.345,.13,.27,.012,{rz:-.5});b.ball('clay','#b58a55',.05,.1,.12,.36,.2,.3);b.cyl('clay','#a8733c',.2,.42,.14,.025,.025,.62,{rz:-.5});b.rbox('chrome','#c7ccd1',.03,.17,.14,.16,.2,.03,.01,{rz:-.5})},
 fountain(b){b.lathe('stone','#d8cdb9','fnt',[[0,0],[1,0],[1.02,.2],[.98,.26],[.86,.26],[.84,.1],[0,.1]],0,0,0,1,{n:30});b.cyl('water','#ffffff',0,.19,0,.85,.85,.02,{n:28});b.lathe('stone','#d8cdb9','fn2',[[.2,.1],[.12,.3],[.11,.5],[.2,.58],[.46,.68],[.48,.74],[.4,.72],[0,.66]],0,0,0,1,{n:24});b.cyl('water','#ffffff',0,.715,0,.4,.4,.015,{n:22});b.lathe('stone','#d8cdb9','fn3',[[.1,.68],[.07,.84],[.14,.94],[.06,1.02],[0,1.04]],0,0,0,1,{n:16})},
};

/* ---------- 탈것 ---------- */
function wheel(b,r,w,hub){b.cyl('rubber','#1c1b1d',0,0,0,r,r,w,{rx:Math.PI/2,n:26});for(const k of[-1,1])b.tor('rubber','#262528',0,0,k*w*.32,r*.86,r*.17,{});for(const k of[-1,1]){b.cyl('chrome','#e6e8ea',0,0,k*w*.42,r*.56,r*.56,w*.2,{rx:Math.PI/2,n:22});b.cyl('toy',hub,0,0,k*w*.5,r*.4,r*.46,w*.14,{rx:k*Math.PI/2,n:18});for(let i=0;i<5;i++){const a=i*TAU/5;b.ball('chrome','#f4f4f4',Math.cos(a)*r*.26,Math.sin(a)*r*.26,k*w*.58,r*.05,r*.05,r*.04,{lo:1})}}}
const lamps=(b,x,y,z,r)=>{for(const k of[-1,1]){b.cyl('chrome','#eeeeee',x-.02,y,k*z,r*1.25,r*1.25,.05,{rz:Math.PI/2,n:18});b.ball('bulb','#fff3cf',x,y,k*z,.05,r,r)}};
const RIDE3={
 // 지붕 열린 자동차
 car(b,c){const d=tint(c,-.35);

  const side=s=>{s.moveTo(-1,.22);s.lineTo(-.8,.2);s.absarc(-.56,.2,.24,Math.PI,0,true);s.lineTo(.32,.2);s.absarc(.56,.2,.24,Math.PI,0,true);s.lineTo(.96,.22);s.quadraticCurveTo(1.04,.36,.94,.5);s.quadraticCurveTo(.7,.6,.36,.62);s.lineTo(.3,.6);s.lineTo(-.5,.6);s.quadraticCurveTo(-.86,.66,-.98,.54);s.quadraticCurveTo(-1.05,.38,-1,.22)};
  b.ext('toy',c,'car1',side,.98,.08,0,0,0,1,{bs:4,cs:12});b.box('rubber','#2a2523',0,.17,0,1.7,.1,.8);
  b.rbox('matte','#4b2f22',-.1,.63,0,.86,.1,.82,.04);b.rbox('matte','#e9d2ac',-.44,.78,0,.16,.42,.8,.07,{rz:.16});b.rbox('matte','#e9d2ac',-.18,.66,0,.42,.12,.8,.05);
  b.rbox('screen','#cfe9f2',.32,.82,0,.03,.36,.86,.012,{rz:.36});for(const k of[-1,1])b.cyl('chrome','#eeeeee',.32,.82,k*.44,.022,.022,.4,{rz:.36});b.cyl('chrome','#eeeeee',.255,1.0,0,.02,.02,.88,{rx:Math.PI/2});
  b.tor('rubber','#241c18',.16,.84,0,.13,.024,{ry:Math.PI/2,rx:.5});lamps(b,1.0,.44,.36,.105);for(const k of[-1,1])b.rbox('bulb','#c22a1c',-1.05,.44,k*.38,.05,.11,.16,.02);
  b.rbox('chrome','#e8e8e8',1.03,.26,0,.1,.1,1.08,.045);b.rbox('chrome','#e8e8e8',-1.05,.26,0,.1,.1,1.08,.045);b.rbox('rubber','#2a2523',1.045,.42,0,.03,.12,.36,.01);for(let i=0;i<5;i++)b.box('chrome','#dddddd',1.065,.42,-.14+i*.07,.012,.1,.012);
  b.box('matte','#fff7e4',.68,.6,0,.5,.012,.16,{rz:-.18});b.box('matte','#fff7e4',-.76,.64,0,.4,.012,.16);
  return{seat:[-.12,.6,0,.5],w:[[-.56,.2,.2],[.56,.2,.2]],tr:.52}},
 // 이층이 열린 버스
 bus(b,c){const d=tint(c,-.4);
  const side=s=>{s.moveTo(-1.08,.18);s.lineTo(-.88,.18);s.absarc(-.64,.18,.23,Math.PI,0,true);s.lineTo(.4,.18);s.absarc(.63,.18,.23,Math.PI,0,true);s.lineTo(1.06,.18);s.quadraticCurveTo(1.12,.4,1.08,.66);s.lineTo(1.02,.98);s.lineTo(-1.08,.98);s.lineTo(-1.08,.18)};
  b.ext('toy',c,'bus1',side,.9,.07,0,0,0,1,{bs:4});b.box('rubber','#2a2523',0,.15,0,1.9,.1,.8);
  for(const k of[-1,1]){for(let i=0;i<5;i++)b.rbox('glass','#222222',-.84+i*.37,.76,k*.51,.31,.3,.035,.03);b.box('matte','#fff7e4',0,.5,k*.523,2.06,.07,.012);b.rbox('toy',c,0,1.12,k*.47,2.02,.2,.07,.03);for(let i=0;i<8;i++)b.cyl('chrome','#eeeeee',-.96+i*.27,1.28,k*.47,.014,.014,.16);b.cyl('chrome','#eeeeee',0,1.36,k*.47,.022,.022,1.94,{rz:Math.PI/2})}
  b.rbox('glass','#222222',1.075,.76,0,.04,.34,.82,.03,{rz:.16});b.rbox('toy',c,1.0,1.12,0,.07,.2,.96,.03);b.rbox('toy',c,-1.04,1.12,0,.07,.2,.96,.03);b.box('plank','#c79a63',0,1.035,0,2,.03,.9,{uv:1.2});
  for(const x of[-.72,.62]){b.rbox('matte','#d9573f',x,1.16,0,.26,.12,.72,.04);b.rbox('matte','#d9573f',x-.13,1.28,0,.08,.28,.72,.035)}
  lamps(b,1.12,.36,.34,.085);b.rbox('chrome','#e8e8e8',1.12,.2,0,.08,.09,1,.04);b.rbox('chrome','#e8e8e8',-1.12,.2,0,.08,.09,1,.04);for(const k of[-1,1])b.rbox('bulb','#c22a1c',-1.145,.4,k*.38,.04,.14,.1,.02);
  return{seat:[-.12,1.02,0,.46],w:[[-.64,.18,.19],[.63,.18,.19]],tr:.5}},
 // 짐칸에 타는 트럭
 truck(b,c){
  b.box('rubber','#2a2523',0,.24,0,2,.1,.6);const cab=s=>{s.moveTo(.2,.24);s.lineTo(.38,.24);s.absarc(.62,.22,.24,Math.PI,0,true);s.lineTo(1.04,.24);s.quadraticCurveTo(1.1,.4,1.04,.58);s.quadraticCurveTo(.92,.64,.82,.66);s.lineTo(.68,1.04);s.quadraticCurveTo(.64,1.1,.54,1.1);s.lineTo(.24,1.1);s.lineTo(.2,.24)};
  b.ext('toy',c,'trk',cab,.86,.07,0,0,0,1,{bs:4});b.rbox('glass','#222222',.795,.86,0,.04,.32,.74,.03,{rz:.36});for(const k of[-1,1])b.rbox('glass','#222222',.44,.87,k*.505,.3,.28,.03,.03);b.rbox('matte','#fff7e4',.42,1.18,0,.44,.05,.8,.02);
  lamps(b,1.09,.46,.34,.1);b.rbox('chrome','#e8e8e8',1.1,.27,0,.1,.11,1.02,.045);b.rbox('chrome','#dddddd',1.085,.46,0,.03,.16,.4,.02);
  b.box('plank','#b9854c',-.46,.36,0,1.2,.07,1.02,{uv:1.1});for(const k of[-1,1])for(let i=0;i<3;i++)b.rbox('plank','#c9955a',-.46,.47+i*.13,k*.5,1.2,.11,.045,.015,{uv:1.1});for(const x of[-1.05,.13])for(let i=0;i<3;i++)b.rbox('plank','#c9955a',x,.47+i*.13,0,.045,.11,1,.015,{uv:1.1});for(const k of[-1,1])for(const x of[-1,-.46,.08])b.box('chrome','#8b8f94',x,.6,k*.53,.05,.42,.02);
  for(const k of[-1,1])b.rbox('bulb','#c22a1c',-1.09,.3,k*.36,.03,.08,.14,.01);b.ball('fur','#d8b04a',-.75,.46,.2,.24,.14,.2);b.ball('fur','#cfa640',-.8,.46,-.24,.22,.13,.18);
  return{seat:[-.44,.38,0,.5],w:[[-.6,.22,.215],[.62,.22,.215]],tr:.5}},
 tractor(b,c){
  b.ext('toy',c,'trc',s=>{s.moveTo(-.1,.34);s.lineTo(.96,.34);s.quadraticCurveTo(1.04,.5,.98,.7);s.quadraticCurveTo(.8,.8,.1,.82);s.lineTo(-.1,.7)},.4,.06,0,0,0,1,{bs:4});b.box('rubber','#2a2523',.2,.3,0,1.5,.12,.34);b.rbox('rubber','#33302e',1.03,.54,0,.04,.28,.34,.02);for(let i=0;i<5;i++)b.box('chrome','#c8c8c8',1.055,.44+i*.05,0,.012,.018,.3);
  for(const k of[-1,1]){b.ext('toy',c,'fend',s=>{s.absarc(0,0,.56,.15,Math.PI-.2,false);s.absarc(0,0,.5,Math.PI-.2,.15,true)},.22,.03,-.5,.42,k*.45,1,{cs:14});b.ball('bulb','#fff3cf',.96,.72,k*.24,.06,.075,.075);for(let i=0;i<3;i++)b.box('rubber','#2b2b2b',.42+i*.16,.6,k*.265,.09,.14,.012)}
  b.rbox('matte','#3a2f2a',-.5,.62,0,.5,.12,.5,.05);b.rbox('matte','#3a2f2a',-.74,.82,0,.1,.34,.5,.045);b.cyl('chrome','#8b8f94',-.02,.94,0,.02,.02,.32,{rz:.6});b.tor('rubber','#241c18',-.12,1.04,0,.15,.024,{ry:Math.PI/2,rx:.9});b.cyl('chrome','#9aa0a6',.62,1.02,.12,.035,.035,.46);b.cyl('rubber','#2b2b2b',.62,1.24,.12,.05,.05,.08);
  return{seat:[-.48,.64,0,.46],w:[[-.5,.42,.42,.24],[.68,.24,.24,.16]],tr:.46}},
};
// 바퀴가 도는 탈것 한 대. 크기 s = 길이의 절반
function makeRide(v,c,rider,scarf){
 const g=new THREE.Group(),b=new Batch(),k=RIDE3[v](b,c),body=b.done();g.add(body);g.userData.w=[];
 for(const [x,y,r,w] of k.w){const q=new Batch();for(const z of[-1,1]){q.at(0,0,z*k.tr);wheel(q,r,w||.2,tint(c,.1));q.end()}const m=q.done();m.position.set(x,y,0);g.add(m);g.userData.w.push([m,r])}
 if(rider){const a=animal(rider,scarf);a.scale.setScalar(k.seat[3]);a.position.set(k.seat[0],k.seat[1]-.08,k.seat[2]);g.add(a);g.userData.rider=a;g.userData.seat=k.seat}
 return g;
}

/* ---------- 기차: 바퀴 바닥 y=0, 궤도 반폭 .3 ---------- */
const WAGC=['#c9402c','#e09a1f','#3f8a55','#2f77a8','#7d579b'];
const WAGL=1.24,ENGL=1.9;
function trainWheel(b,r,sp){b.cyl('chrome','#8f9498',0,0,0,r,r,.07,{rx:Math.PI/2,n:26});b.cyl('chrome','#6d7276',0,0,-.045,r*1.12,r*1.12,.03,{rx:Math.PI/2,n:26});b.cyl('toy','#a32b1d',0,0,.03,r*.82,r*.82,.03,{rx:Math.PI/2,n:22});for(let i=0;i<sp;i++){const a=i*TAU/sp;b.box('toy','#d9462f',Math.cos(a)*r*.44,Math.sin(a)*r*.44,.05,r*.72,r*.12,.02,{rz:a})}b.cyl('chrome','#d9b45a',0,0,.05,r*.2,r*.2,.05,{rx:Math.PI/2,n:14})}
function makeWagon(c,i,P){
 const g=new THREE.Group(),b=new Batch(),d=tint(c,-.35);
 b.box('rubber','#26211f',0,.24,0,1.1,.08,.46);b.rbox('plank','#8d6237',0,.31,0,1.12,.06,.74,.02,{uv:1.1});
 for(const k of[-1,1]){for(let i=0;i<3;i++)b.rbox('plank',c,0,.41+i*.125,k*.36,1.1,.115,.05,.018,{uv:.9,vu:i*.3});b.rbox('toy','#fff2d6',0,.755,k*.36,1.16,.05,.09,.022);for(const x of[-.5,0,.5])b.rbox('chrome','#d9b45a',x,.54,k*.392,.06,.42,.02,.008);b.rbox('rubber','#26211f',0,.2,k*.27,.8,.09,.04,.01)}
 for(const x of[-.535,.535]){for(let i=0;i<3;i++)b.rbox('plank',c,x,.41+i*.125,0,.05,.115,.7,.018,{uv:.9});b.rbox('toy','#fff2d6',x,.755,0,.09,.05,.8,.022)}
 b.cyl('chrome','#7b7f83',-.62,.26,0,.025,.025,.2,{rz:Math.PI/2});b.ball('chrome','#8b8f93',-.7,.26,0,.05,.05,.05);b.cyl('chrome','#7b7f83',.6,.26,0,.025,.025,.14,{rz:Math.PI/2});
 if(P&&P.wagX)P.wagX(b,i,c);
 b.rbox('matte','#b98a5a',0,.36,0,.96,.06,.62,.02);b.rbox('matte','#d9573f',-.1,.4,0,.5,.07,.5,.03);
 g.add(b.done());g.userData.w=[];for(const x of[-.34,.34]){const q=new Batch();for(const z of[-1,1]){q.at(0,0,z*.3,z<0?Math.PI:0);trainWheel(q,.155,6);q.end()}const m=q.done();m.position.set(x,.155,0);g.add(m);g.userData.w.push([m,.155])}
 return g;
}
function makeEngine(P){
 const g=new THREE.Group(),b=new Batch(),[G1,R,Y]=P&&P.eng||['#1d5c46','#c33a26','#dcb04c'];
 b.rbox('toy',R,0,.3,0,1.86,.1,.6,.03);b.box('rubber','#211d1c',0,.22,0,1.7,.1,.4);
 // 보일러
 b.cyl('toy',G1,.32,.68,0,.3,.3,1.14,{rz:Math.PI/2,n:36});for(const x of[-.18,.14,.46,.78])b.tor('chrome',Y,x,.68,0,.302,.016,{ry:Math.PI/2});b.cyl('rubber','#1f1f21',.92,.68,0,.305,.305,.12,{rz:Math.PI/2,n:36});b.cyl('toy','#2b2b2e',.99,.68,0,.24,.28,.04,{rz:-Math.PI/2,n:32});b.ball('chrome',Y,1.01,.68,0,.03,.07,.07);b.tor('chrome',Y,.985,.68,0,.24,.016,{ry:Math.PI/2});
 // 굴뚝, 증기 돔
 b.lathe('rubber','#232325','chim',[[.1,0],[.1,.2],[.13,.34],[.2,.44],[.2,.5],[.16,.5],[.12,.42],[0,.42]],.74,.94,0,1,{n:22});b.tor('chrome',Y,.74,1.43,0,.19,.02,{rx:Math.PI/2});
 b.lathe('chrome',Y,'dome',[[.17,0],[.15,.04],[.14,.16],[.1,.24],[0,.27]],.32,.95,0,1,{n:22});b.lathe('toy',R,'dom2',[[.14,0],[.13,.13],[.08,.19],[0,.2]],-.02,.95,0,1,{n:20});b.cyl('chrome',Y,-.02,1.17,0,.018,.018,.1);
 // 운전실
 for(const k of[-1,1]){b.rbox('toy',G1,-.6,.56,k*.335,.66,.46,.05,.02);for(const x of[-.9,-.31])b.rbox('toy',G1,x,.98,k*.335,.07,.46,.05,.02);b.rbox('toy',G1,-.6,1.17,k*.335,.66,.08,.05,.02);b.rbox('chrome',Y,-.6,.79,k*.35,.56,.025,.05,.01);b.box('matte','#fff2d6',-.6,.56,k*.363,.4,.2,.008);b.box('toy',R,-.6,.56,k*.366,.34,.14,.008)}
 b.rbox('toy',G1,-.27,.86,0,.05,.7,.68,.02);b.rbox('glass','#ffffff',-.235,1.0,.17,.02,.2,.18,.008);b.rbox('glass','#ffffff',-.235,1.0,-.17,.02,.2,.18,.008);b.rbox('toy',R,-.6,1.25,0,.86,.06,.86,.028);b.rbox('toy',tint(R,-.12),-.6,1.3,0,.7,.05,.66,.024);b.rbox('rubber','#211d1c',-.92,.6,0,.05,.5,.6,.02);
 // 앞쪽: 등, 완충기, 배장기
 b.cyl('chrome',Y,1.0,1.02,0,.09,.09,.12,{rz:Math.PI/2,n:20});b.ball('bulb','#fff0c4',1.06,1.02,0,.035,.075,.075);for(const k of[-1,1]){b.cyl('chrome','#c9ccd0',1.0,.32,k*.22,.03,.03,.14,{rz:Math.PI/2});b.cyl('toy','#26262a',1.08,.32,k*.22,.075,.075,.03,{rz:Math.PI/2,n:18});b.cyl('chrome',Y,.32,.9,k*.24,.014,.014,1.2,{rz:Math.PI/2,n:8});b.rbox('toy','#232325',.62,.3,k*.36,.3,.18,.14,.05);b.cyl('chrome','#c9ccd0',.46,.3,k*.38,.016,.016,.3,{rz:Math.PI/2,n:8})}
 for(let i=0;i<7;i++){const z=-.27+i*.09;b.box('toy',R,1.04-Math.abs(z)*.35,.13,z,.26,.03,.035,{rz:-.9})}b.rbox('toy',R,1.12,.04,0,.05,.04,.5,.015,{});
 b.rbox('rubber','#241f1d',-.56,.42,0,.4,.1,.5,.02);if(P&&P.engX)P.engX(b);
 g.add(b.done());g.userData.w=[];
 for(const [x,r,n] of[[-.56,.23,8],[-.02,.23,8],[.42,.15,6],[.74,.15,6]]){const q=new Batch();for(const z of[-1,1]){q.at(0,0,z*.3,z<0?Math.PI:0);trainWheel(q,r,n);q.end()}const m=q.done();m.position.set(x,r,0);g.add(m);g.userData.w.push([m,r])}
 g.userData.rods=[];{const q=new Batch();for(const z of[-1,1]){q.at(0,0,z*.4);q.rbox('chrome','#cfd3d7',.27,0,0,.6,.055,.03,.012);q.cyl('chrome','#8f9498',0,0,.01,.045,.045,.05,{rx:Math.PI/2});q.cyl('chrome','#8f9498',.54,0,.01,.045,.045,.05,{rx:Math.PI/2});q.rbox('chrome','#dfe3e7',.86,.03,.03,.66,.035,.025,.01,{rz:.06});q.end()}const m=q.done();m.position.set(-.56,.23,0);g.add(m);g.userData.rods.push(m)}
 return g;
}
