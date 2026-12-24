/* ============================================================
   꼬마 미로 3D · 마을 목록
   마을마다 땅, 집, 나무, 이웃, 기차, 하늘빛, 미로 모양이 다르다.
   새 마을을 더하려면 PLACES에 한 덩어리를 더하면 된다.
     cast 손님들, ends 막다른 길 친구들, maze 미로 모양(back/loop/long)
     prep 섬 자리 정하기, gnd 땅 높이, mask 물·얼음 자리, ground 땅 셰이더 조각
     lots 길 사이, out 바깥 풍경, dyn 움직이는 것, card 마을 고르기 그림
   ============================================================ */
const PLACES={};
const FLW=['#ee5b68','#f8c93e','#fff6ee','#b98ad6','#f08ab4'];

/* ---------- 숲속 마을 (town.js의 기본 모습) ---------- */
PLACES.forest={id:'forest',name:'숲속 마을',bg:'#CDE9B4',maze:'back',
 cast:[
 {a:'rabbit',an:'토끼',t:'carrot',tn:'당근',cry:'깡충깡충!',v:'car',c:'#d8412a',w:'#f8e6bd',r:'#ee9238'},
 {a:'bear',an:'곰돌이',t:'honey',tn:'꿀',cry:'어슬렁어슬렁!',v:'truck',c:'#2f7fb5',w:'#fbeed2',r:'#e2a92c'},
 {a:'cat',an:'고양이',t:'fish',tn:'물고기',cry:'야옹!',v:'bus',c:'#efb02c',w:'#e4f0ee',r:'#4b97b2'},
 {a:'dog',an:'강아지',t:'ball',tn:'공',cry:'멍멍!',v:'tractor',c:'#4a9650',w:'#f8dcc8',r:'#cf5742'},
 {a:'monkey',an:'원숭이',t:'banana',tn:'바나나',cry:'우끼끼!',v:'car',c:'#3fa0bd',w:'#fdf1cc',r:'#6ba64c'},
 {a:'penguin',an:'펭귄',t:'icecream',tn:'아이스크림',cry:'뒤뚱뒤뚱!',v:'truck',c:'#e2705c',w:'#fbe4e4',r:'#de7f95'},
 {a:'mouse',an:'생쥐',t:'cheese',tn:'치즈',cry:'찍찍!',v:'bus',c:'#66ab54',w:'#fdf4dc',r:'#cf7d3c'},
 {a:'pig',an:'돼지',t:'apple',tn:'사과',cry:'꿀꿀!',v:'tractor',c:'#d8412a',w:'#fbeed2',r:'#67a04e'},
 {a:'elephant',an:'코끼리',t:'melon',tn:'수박',cry:'뿌우!',v:'bus',c:'#ee7f3a',w:'#f3e1c2',r:'#4f9264'},
 {a:'chick',an:'병아리',t:'flower',tn:'꽃',cry:'삐약삐약!',v:'car',c:'#8f6cb4',w:'#f9e8ee',r:'#bd6b95'},
 ],
 ends:[{k:'duck',say:'오리가 있네! 꽥꽥!'},{k:'frog',say:'개구리가 있네! 개굴개굴!'},{k:'turtle',say:'거북이가 있네! 엉금엉금!'},{k:'cone',say:'공사 중이에요! 뚝딱뚝딱!'},{k:'fountain',say:'분수가 있네! 쏴아!'}],
 ride:['bear','rabbit','penguin','pig','chick'],show:[['car','#d8412a','chick'],['truck','#2f7fb5','bear'],['bus','#efb02c','elephant'],['tractor','#4a9650','monkey']],
 card(b){disc3(b,'#5d8f34');b.at(-.12,LAND,.02);house3(b,{w:.34,d:.3,h:.18,st:1,t:'f'});b.end();tree3(b,.2,-.02,1.05,3);tree3(b,-.36,-.12,.9,1);tree3(b,.02,-.24,1,0);bush3(b,.13,.2,.05,0,'#ee5b68');bush3(b,-.33,.15,.045,0,'#f8c93e');for(let i=0;i<14;i++)flower3(b,rr(-.34,.36),rr(.18,.32),pick(FLW))},
};
function disc3(b,c,c2){b.cyl('fur',c,0,.008,0,.5,.47,.05,{n:44});b.cyl('fur',c2||'#a9825a',0,-.05,0,.475,.4,.07,{n:40})}

/* ============================================================
   바닷가 마을: 얕은 바다 위 나무다리 길, 모래섬과 야자나무
   ============================================================ */
{
let ISL=[],PLAN={};const WL=.006;
const shore=x=>-TR.R/2-.3+.1*Math.sin(x*1.3+.6)+.05*Math.sin(x*3.1);
const side=z=>TR.C/2+.2+.07*Math.sin(z*2.3+1)+.05*Math.sin(z*5.1);
// 물가까지의 거리. 양수면 물
function wat(x,z){
 const wob=.014*Math.sin(x*17+z*7)+.012*Math.sin(z*19-x*8);
 let d=Math.max(shore(x)-z,Math.min(side(z)-Math.abs(x),TR.R/2-.2-z));
 for(const i of ISL){const a=Math.abs(x-i.x)/i.rx,e=Math.abs(z-i.z)/i.rz;if(a>3||e>3)continue;const q=Math.cbrt(a*a*a+e*e*e);d=Math.min(d,(q-1)*Math.min(i.rx,i.rz))}
 return d+wob;
}
const LOTS=[['house',.3],['hut',.18],['palms',.16],['beach',.12],['sail',.12],['reef',.08],['board',.04]];
const draw=L=>{let q=rnd();for(const [k,w] of L){q-=w;if(q<0)return k}return L[0][0]};
const isle=k=>k!=='sail'&&k!=='reef';
const P=PLACES.sea={id:'sea',name:'바닷가 마을',bg:'#BDE9F2',maze:'loop',
 cast:[
 {a:'otter',an:'수달',t:'shell',tn:'조개',cry:'찰방찰방!',v:'boat',c:'#2f8fc4',w:'#fdf4e4',r:'#ee8f86'},
 {a:'seal',an:'물개',t:'fish',tn:'물고기',cry:'첨벙첨벙!',v:'boat',c:'#ee6a4a',w:'#e6f3f5',r:'#3f8fb8'},
 {a:'octopus',an:'문어',t:'ring',tn:'튜브',cry:'꼬물꼬물!',v:'bus',c:'#3fa888',w:'#fff6e8',r:'#ee5f50'},
 {a:'gull',an:'갈매기',t:'shrimp',tn:'새우',cry:'끼룩끼룩!',v:'boat',c:'#f0b02c',w:'#fdf1dc',r:'#f08050'},
 {a:'dog',an:'강아지',t:'bucket',tn:'모래 양동이',cry:'멍멍!',v:'car',c:'#ee7f9c',w:'#fdf4e4',r:'#3a9ad0'},
 {a:'pig',an:'돼지',t:'melon',tn:'수박',cry:'꿀꿀!',v:'truck',c:'#3f9bc0',w:'#f6f3dc',r:'#4f9a5a'},
 ],
 ends:[{k:'crab',say:'꽃게가 있네! 집게 집게!'},{k:'whale',say:'아기 고래가 있네! 푸우!'},{k:'castle',say:'모래성이 있네! 멋지다!'},{k:'chest',say:'보물 상자가 있네! 반짝반짝!'},{k:'turtle',say:'거북이가 있네! 엉금엉금!'}],
 ride:['seal','otter','octopus','gull','pig'],show:[['boat','#ee6a4a','otter'],['car','#2f8fc4','octopus'],['bus','#f0b02c','seal'],['truck','#3fa587','gull']],
 day:[{top:'#3d9ce6',hor:'#fbeedb',low:'#7fbccb',gnd:'#b8a884',ex:.86},{top:'#1f86e0',hor:'#c4ebf6',low:'#7fc4d0',gnd:'#b8a884',ex:.8},{top:'#1880f0',hor:'#cfeefa',low:'#8fc0c4',gnd:'#b8a07c',ex:.86},{hor:'#ffb488',low:'#a87a78'},{top:'#122560',hor:'#5a72b8',low:'#26406a'}],
 eng:['#2b6ea6','#e8604a','#e0b650'],wag:['#3a9cc6','#f0a23a','#ea6552','#3fa587','#e8c24a'],
 wagX(b,i,c){for(const k of[-1,1]){b.tor('toy','#fff8ec',.26,.53,k*.405,.1,.034);for(let j=0;j<4;j++){const a=j*TAU/4+.4;b.ball('toy','#ee5548',.26+Math.cos(a)*.1,.53+Math.sin(a)*.1,k*.405,.04,.04,.036,{lo:1})}}},
 engX(b){for(const k of[-1,1]){b.tor('toy','#fff8ec',-.6,.56,k*.385,.12,.04);for(let j=0;j<4;j++){const a=j*TAU/4;b.ball('toy','#ee5548',-.6+Math.cos(a)*.12,.56+Math.sin(a)*.12,k*.385,.047,.047,.042,{lo:1})}}b.cyl('chrome','#e8e8e8',-.9,1.5,0,.014,.014,.36,{n:6});b.box('toy','#ffd24a',-1.02,1.62,0,.22,.13,.012)},
 house:{mt:[0,.66],si:['#f5f0e4','#9ed2d8','#f7dc92','#f5bba8','#c4e4d2','#93c4e0','#f5f0e4'],pl:['#fbf6ea','#f9e6cc','#e4f1f0'],sl:['#3f86b0','#e0705a','#469e98','#5a80ac'],cl:['#e0705a','#3f92b4','#efa24a'],dc:['#2f77a8','#ee6a4a','#f0b02c','#3fa587']},
 curb:{c:'#c99a66'},ballast:'#c9b48c',
 ground:{
  gr:`float wd=(vColor.r-.5)/1.2,fz=vColor.b;gWet=smoothstep(-.004,.006,wd);
vec2 dr=vW.xz+vec2(n.r,n.g)*.22;float rip=.5+.5*sin(dr.y*62.+sin(dr.x*9.)*1.6+n5.r*3.);
vec3 sand=vec3(.60,.445,.265)*(.78+.34*n.r)*(.88+.2*gGrit.b)*(.95+.09*rip*smoothstep(.02,.12,-wd));
sand=mix(sand,sand*vec3(.62,.6,.58),smoothstep(-.055,-.006,wd+n5.g*.02-.01));
vec3 t1=texture2D(uTu,vW.xz*1.15).rgb;float du=smoothstep(.54,.68,n.r+n5.r*.16-.06)*smoothstep(.18,.6,-wd);sand=mix(sand,t1*vec3(1.75,1.4,1.05),du*.85);
float dp=clamp(wd/.42,0.,1.);vec3 wa=mix(vec3(.12,.50,.45),vec3(.012,.27,.36),smoothstep(0.,.8,dp));wa=mix(wa,vec3(.004,.095,.235),fz*.95);wa=mix(wa,wa*vec3(.7,.82,.86),smoothstep(.45,.8,n.g)*.5);
float q1=texture2D(uSt,vW.xz*.52+vec2(uT*.012,uT*.008)+n5.rg*.03).g,q2=texture2D(uSt,vW.zx*.47-vec2(uT*.010,uT*.013)+n5.gr*.03).g;
float cau=1.-smoothstep(.16,.5,(q1+q2)*.5);wa+=vec3(.15,.25,.22)*cau*(1.-fz*.8)*(1.-dp*.4)*(.35+.9*smoothstep(.35,.7,n5.r*.4+n.g*.6));
float fo=sin(wd*46.-uT*1.15+n.g*5.);fo=smoothstep(.72,.98,fo)*smoothstep(.2,.02,wd)*smoothstep(.0,.03,wd)*(.35+.65*smoothstep(.35,.6,n5.g));fo=max(fo,smoothstep(.026,.008,wd+.008*sin(uT*1.15+n.g*5.))*smoothstep(-.008,.0,wd)*.85);
float cu=smoothstep(.07,.045,sd+n5.r*.012)*inb;fo=max(fo,cu*.5*(.4+.6*smoothstep(.3,.6,n5.g)));
fo=max(fo,fz*smoothstep(.80,.93,texture2D(uN,vec2(vW.x*.5,vW.z*1.5)+vec2(uT*.01,uT*.018)).g)*.55);
vec3 gr=mix(sand,mix(wa,vec3(.93,.97,.95),fo),gWet);`,
  st:'vec3(.52,.42,.27)*(.4+1.1*gGrit.b)',
  as:`vec3 st=vec3(.5);vec3 as=toL(pa.rgb/max(.004,pa.a));as*=.84+.3*n.r;as=mix(as,as*vec3(.66,.62,.6),smoothstep(-.045,.01,sd)*.75);`,
  pa:'',
  nrm:`vec2 wn=(texture2D(uN,vW.xz*.9+vec2(uT*.035,uT*.01)).rg+texture2D(uN,vW.zx*1.7-vec2(uT*.03,uT*.022)).gr-1.);vec2 sn=mix((gGrit.rg-.5)*.22*(1.-gRoad),wn*.34,gWet);`,
  after:`if(gWet>.01){vec3 L=normalize((viewMatrix*vec4(uSun,0.)).xyz),Vv=normalize(vViewPosition),H=normalize(L+Vv);float sp=pow(max(0.,dot(normal,H)),240.)*1.6+pow(max(0.,dot(normal,H)),40.)*.10;reflectedLight.directDiffuse+=uSunC*sp*gWet;float fr=pow(1.-max(0.,dot(normal,Vv)),4.);reflectedLight.indirectDiffuse+=uAmb*fr*1.2*gWet;}`},
 prep(x){ // 어디가 모래섬이고 어디가 바다인지
  const {s,R,C}=x;ISL=[];PLAN={};const g=s.goal,gx=g?g.c:-9,gz=g?g.r:-9;
  if(g)ISL.push({x:x.X(gx),z:x.Z(gz),rx:.53,rz:.52});
  for(let r=0;r<R;r++)for(let c=0;c<=C;c++){if((r===gz||r===gz+1)&&(c===gx||c===gx+1))continue;let k=draw(LOTS);if((c===0||c===C)&&!isle(k)&&rnd()<.6)k='palms';PLAN[r+'_'+c]=k;if(isle(k))ISL.push({x:c-C/2,z:r-R/2,rx:k==='house'?.31:.27+rnd()*.03,rz:k==='house'?.3:.25+rnd()*.03})}
  for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const e of[0,1]){if(e?(r>=R-1||x.maze[r][c]&4):(c>=C-1||x.maze[r][c]&2))continue;const k=draw([['palm',.3],['buoy',.14],['boat',.2],['rocks',.16],['float',.2]]);PLAN['s'+r+'_'+c+'_'+e]=k;if(k==='palm')ISL.push({x:x.X(c)+(e?0:.5),z:x.Z(r)+(e?.5:0),rx:.16,rz:.15})}
  // 먼바다의 섬과 등대섬
  const lx=(C/2+.86)*(rnd()<.5?-1:1),lz=-R/2+.42;PLAN.light=[lx,lz];ISL.push({x:lx,z:lz,rx:.4,rz:.36,h:.05});
  PLAN.far=[[-lx*1.5,-R/2-5.2,1.5,.9,.55],[lx*2.4,-R/2-7.5,2.4,1.1,.95],[-lx*.2,-R/2-9.5,1.7,.8,.6]];for(const q of PLAN.far)ISL.push({x:q[0],z:q[1],rx:q[2],rz:q[3],h:q[4]});
 },
 gnd(x,z){
  const d=wat(x,z);if(d>0)return WL;let y=lerp(WL,LAND,ease(-d/.09));
  for(const i of ISL)if(i.h){const q=Math.hypot((x-i.x)/i.rx,(z-i.z)/i.rz);if(q<1)y+=i.h*ease(1-q)*(.8+.3*Math.sin(x*5+z*3))}
  const t=Math.abs(z-TR.zt);return y+(Math.abs(x)>TR.hx||z>TR.zt?ease((-d-.7)/5)*n2(x,z)*.9*ease((t-.5*TR.ts)/.7):0);
 },
 mask(x,z,c,k){const d=wat(x,z);c[k]=clamp(0,.5+d*1.2,1);c[k+2]=ease((shore(x)-z-.25)/3.2)},
 paint(g,x){ // 나무다리 판자
  const {s,R,C,X,Z,maze}=x,W=.5/7,HWp=HW+.1;
  const bd=(x0,z0,x1,z1,ax)=>{ // ax: 판자가 늘어선 방향이 x인가
   const n=Math.max(1,Math.round((ax?x1-x0:z1-z0)/W)),w=(ax?x1-x0:z1-z0)/n;
   for(let i=0;i<n;i++){const l=56+rnd()*13,a=ax?x0+i*w:x0,e=ax?z0:z0+i*w,p=ax?w:x1-x0,q=ax?z1-z0:w;g.fillStyle='hsl('+(27+rnd()*8)+','+(26+rnd()*14)+'%,'+l+'%)';g.fillRect(a,e,p,q);
    g.lineWidth=.0028;for(let k=0;k<4;k++){const t=.15+rnd()*.7,o=.25+rnd()*.5,m=rnd()*.5;g.strokeStyle='rgba(90,58,32,'+(.12+rnd()*.16)+')';g.beginPath();if(ax){g.moveTo(a+w*t,e+q*m);g.lineTo(a+w*t,e+q*Math.min(1,m+o))}else{g.moveTo(a+p*m,e+w*t);g.lineTo(a+p*Math.min(1,m+o),e+w*t)}g.stroke()}
    g.fillStyle='rgba(255,240,212,.34)';ax?g.fillRect(a+.006,e,.005,q):g.fillRect(a,e+.006,p,.005);g.fillStyle='#4b3220';ax?g.fillRect(a,e,.0065,q):g.fillRect(a,e,p,.0065);
    g.fillStyle='rgba(70,44,26,.8)';for(const u of[.17,.83]){const cx=ax?a+w*.55:a+p*u,cz=ax?e+q*u:e+w*.55;g.beginPath();g.arc(cx,cz,.0052,0,TAU);g.fill()}}};
  for(const q of x.seg)q[1]===q[3]?bd(q[0]+.25,q[1]-HWp,q[2]-.25,q[1]+HWp,true):bd(q[0]-HWp,q[1]+.25,q[0]+HWp,q[3]-.25,false);
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){const m=maze[r][c],ax=!!(m&10);g.save();const ci=x.circ.some(q=>q[0]===X(c)&&q[1]===Z(r)),u=ci?.36:.25;g.beginPath();if(ci)g.arc(X(c),Z(r),.36,0,TAU);else g.rect(X(c)-(m&10?.25:HWp),Z(r)-(m&5?.25:HWp),(m&10?.5:HWp*2),(m&5?.5:HWp*2));g.clip();const v=ci?.36:HWp;bd(X(c)-v,Z(r)-v,X(c)+v,Z(r)+v,ax);g.restore()}
 },
 lamp(b,x,z,ry){b.at(x,LAND,z,ry);b.cyl('wood','#8a6242',0,.09,0,.008,.0105,.2,{n:9});b.cyl('wood','#7b5638',.018,.188,0,.0045,.0045,.056,{rz:Math.PI/2-.2,n:6});b.tor('clay','#e8dcc2',0,.13,0,.0115,.004,{rx:Math.PI/2});b.tor('clay','#e8dcc2',0,.122,0,.0115,.004,{rx:Math.PI/2});b.cyl('rubber','#2f4a5c',.042,.186,0,.0135,.0135,.004,{n:10});b.ball('bulb','#ffdca0',.042,.172,0,.011,.013,.011,{lo:1});b.cyl('rubber','#2f4a5c',.042,.157,0,.011,.011,.004,{n:10});b.end()},
 shopX(b){for(let i=0;i<22;i++){const a=i/22*TAU;if(Math.abs(Math.sin(a*2))<.3)continue;const x=Math.cos(a)*.445,z=Math.sin(a)*.445,y=LAND+.018,k=i%4;if(k===0)b.ball('clay','#f6b3a2',x,y,z,.026,.016,.022,{lo:1,ry:a});else if(k===1)sfish3(b,x,y,z,.03,'#ee6b4d');else if(k===2){b.ball('stone','#bdb5a6',x,y-.004,z,.024,.016,.02,{lo:1});b.ball('fur','#6aa04a',x+.012,y+.012,z,.012,.02,.012,{lo:1})}else b.ball('toy',pick(['#ee5548','#2f8fc4','#ffd24a']),x,y+.008,z,.02,.02,.02,{lo:1})}},
 lots(x){
  const {b,s,R,C,X,Z,em,hit,T,ts,sdf}=x,g=s.goal;
  for(let r=0;r<R;r++)for(let c=0;c<=C;c++){const k=PLAN[r+'_'+c];if(!k)continue;const u=c-C/2,v=r-R/2,tall=r===0||!x.open(r-1,c-1,2);
   if(k==='house'){const st=tall&&rnd()<.6?2:1;b.at(u,LAND,v+.02);house3(b,{w:.27+rnd()*.08,d:.24+rnd()*.03,h:st===2?.25:.155,st,t:rnd()<.55?'z':'x'},em);b.end();hit('house',u,v,.26,st===2?.36:.26);shells(b,u,v,.24,3);if(rnd()<.5)palm3(b,u+(rnd()<.5?-.22:.22),v-.1,.72)}
   else if(k==='hut'){hut3(b,u,v,1.12);hit('house',u,v,.24,.28);shells(b,u,v,.24,4)}
   else if(k==='palms'){palm3(b,u-.08,v-.02,1);palm3(b,u+.1,v+.08,.82);if(rnd()<.5)palm3(b,u+.03,v-.13,.7);hit('palm',u,v,.25,.4);shells(b,u,v,.22,5);if(rnd()<.6)b.ball('stone','#b3aa9b',u+.12,LAND+.012,v-.08,.045,.03,.035,{lo:1})}
   else if(k==='beach'){beach3(b,u,v);hit('beach',u,v,.24,.22);shells(b,u,v,.23,3)}
   else if(k==='board'){board3(b,u-.05,v,.1);palm3(b,u+.13,v-.05,.8);hit('beach',u,v,.24,.2)}
   else if(k==='sail'){b.at(u,WL+.02,v,rnd()*.8-.4);sail3(b,.24,pick(['#ee5548','#2f8fc4','#3fa587']),pick(['#ffd24a','#ee7f9c','#5bb4d8']));b.end();hit('boat',u,v,.22,.3)}
   else{reef3(b,u,v);hit('sea',u,v,.24,.06)}}
  for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const e of[0,1]){const k=PLAN['s'+r+'_'+c+'_'+e];if(!k||x.nearG(r,c)||(e?x.nearG(r+1,c):x.nearG(r,c+1)))continue;const u=X(c)+(e?0:.5),v=Z(r)+(e?.5:0);
   if(k==='palm'){palm3(b,u,v,.86);shells(b,u,v,.13,3);hit('palm',u,v,.18,.36)}
   else if(k==='buoy'){buoy3(b,u,v,.9);hit('boat',u,v,.16,.12)}
   else if(k==='boat'){b.at(u,WL+.016,v,rnd()*TAU);dinghy3(b,.2,pick(['#ee5548','#2f8fc4','#ffd24a','#3fa587']));b.end();hit('boat',u,v,.18,.08)}
   else if(k==='rocks'){reef3(b,u,v,.62);hit('sea',u,v,.17,.05)}
   else{const cs=pick([['#ee5548','#fff8ec'],['#ffd24a','#fff8ec'],['#5bb4d8','#fff8ec'],['#ee7f9c','#fff8ec']]);b.at(u,WL+.014,v,rnd()*3);for(let i=0;i<8;i++)b.put('toy',prim('rseg',()=>new THREE.TorusGeometry(.62,.27,14,8,TAU/8)),cs[i%2],0,0,0,.12,.12,.12,Math.PI/2,0,i*TAU/8);b.end();hit('boat',u,v,.16,.05)}}
  // 아래쪽 모래밭
  for(let c=0;c<=C;c++){const u=c-C/2,v=R/2-.03;for(let i=0;i<3;i++)grass3(b,u+rr(-.4,.4),v+rr(-.06,.05),rr(.6,1));shells(b,u,v,.3,4);if(rnd()<.35)b.ball('toy',pick(['#ee5548','#f0b02c','#2f8fc4']),u+rr(-.3,.3),LAND+.026,v,.03,.03,.03)}
  for(let i=0;i<30;i++){const u=rr(-C/2-3,C/2+3),v=T.zt+(.62+rnd()*.5)*ts;rnd()<.6?grass3(b,u,v,rr(.7,1.2)):shells(b,u,v,.1,3)}
 },
 out(x){
  const {b,s,R,C,em,hit,T,ts}=x,put=[],ok=(u,v,d)=>{if(wat(u,v)>-d*.8)return false;if(Math.abs(v-TR.zt)<.62*ts+d)return false;if(Math.abs(u)<TR.hx+.12&&v<TR.zt)return false;return!put.some(p=>Math.hypot(p[0]-u,p[1]-v)<p[2]+d)};
  const add=(n,d,f0,f1,fn)=>{for(let i=0,k=0;i<n*16&&k<n;i++){const a=rnd()*TAU,q=lerp(f0,f1,rnd()),u=Math.cos(a)*(TR.hx+q),v=Math.sin(a)*(TR.hz+q);if(!ok(u,v,d)||v>TR.zt&&v<TR.zt+(d>.08?3.2:1.2))continue;put.push([u,v,d]);fn(u,v,gnd(u,v)-.004);k++}};
  const [lx,lz]=PLAN.light;lighthouse3(b,lx,gnd(lx,lz)-.01,lz,1.02);hit('light',lx,lz,.25,.7);T.bulbs.push([lx,gnd(lx,lz)+.74,lz]);T.lamps.push([lx,lz+.2,1.2]);palm3(b,lx+.24,lz+.08,.8);put.push([lx,lz,.4]);
  add(9,.26,.5,3,(u,v,y)=>{b.at(u,y,v,rnd()<.8?0:.6);if(rnd()<.7)house3(b,{w:.28+rnd()*.1,d:.25,h:rnd()<.3?.25:.165,st:1,t:rnd()<.5?'x':'z'},em);else{b.end();b.at(0,y-LAND,0);hut3(b,u,v,1.15)}b.end();hit('house',u,v,.24,.26)});
  add([18,34,52][s.q],.11,.34,4,(u,v,y)=>{palm3(b,u,v,rr(.85,1.25),y);hit('palm',u,v,.2,.38)});
  add(7,.2,.4,2.2,(u,v,y)=>{b.at(0,y-LAND+.004,0);rnd()<.75?beach3(b,u,v):board3(b,u,v,0);b.end();hit('beach',u,v,.22,.2)});
  add([30,70,110][s.q],.05,.3,3,(u,v,y)=>{const q=rnd();if(q<.6)for(let i=0;i<3;i++)grass3(b,u+rr(-.06,.06),v+rr(-.05,.05),rr(.7,1.3),y);else if(q<.8)shells(b,u,v,.1,4,y);else b.ball('stone',pick(['#b7afa0','#a39b8c','#c7bfb0']),u,y+.012,v,rr(.03,.06),rr(.02,.04),rr(.03,.05),{ry:rnd()*3,lo:1})});
  // 물가에 끌어 올린 배와 나루
  {const k=lx>0?-1:1,u=k*(C/2+.75),v=shore(u)-.02;for(let i=0;i<9;i++)b.box('plank',i%2?'#b98a58':'#a97a4b',u,LAND+.012,v+.12-i*.075,.2,.016,.07,{uv:4,vu:i*.3});for(let i=0;i<3;i++)for(const e of[-1,1])b.cyl('wood','#7b5638',u+e*.1,.02,v+.05-i*.24,.012,.014,.11,{n:8});b.at(u+k*.24,WL+.018,v-.34,1.4);sail3(b,.27,'#fff8ec','#ee5548');b.end();b.at(u-k*.2,WL+.016,v-.28,1.2);dinghy3(b,.22,'#3fa587');b.end()}
  // 앞바다 바위
  for(let i=0;i<5;i++){const u=rr(-C/2-1.5,C/2+1.5),v=shore(u)-rr(.5,1.3);if(wat(u,v)<.2)continue;reef3(b,u,v,rr(.5,.9))}
  const lq=LQ,lw=LOW;LOW=true;LQ=lq*.6;for(const q of PLAN.far)for(let i=0;i<9;i++){const a=rnd()*TAU,e=Math.sqrt(rnd())*.72,u=q[0]+Math.cos(a)*q[2]*e,v=q[1]+Math.sin(a)*q[3]*e;palm3(x.zone[3],u,v,rr(1.5,2.2),gnd(u,v)-.02)}LQ=lq;LOW=lw;
  if(s.q)blades(b,-C/2-2.6,-R/2-.6,C/2+2.6,TR.zt+1.6,s.q===2?9000:4000,(u,v)=>wat(u,v)<-.2&&Math.sin(u*3.1+1)*Math.sin(v*2.7+2)>.1&&Math.abs(v-TR.zt)>.55*ts&&(Math.abs(u)>TR.hx||v>TR.zt),(u,v)=>gnd(u,v)-.002,['#9aa85a','#b9b56a','#7f9a4a','#cbbf7c']);
 },
 dyn(x){
  const {T,C,R}=x,cs=[['#ee5548','#ffd24a'],['#2f8fc4','#ee7f9c'],['#3fa587','#fff8ec']];
  for(let i=0;i<3;i++){const b=new Batch(),g=new THREE.Group();sail3(b,.34+i*.05,cs[i][0],cs[i][1]);g.add(b.done());const z=-R/2-1.55-i*1.05,L=C/2+4,v=(i%2?-1:1)*(.1+.03*i),o=rnd()*2*L;T.dyn.push({g,f(t){const u=((o+t*Math.abs(v))%(2*L))-L,q=v>0?u:-u;g.position.set(q,WL+.012+.008*Math.sin(t*1.6+i),z);g.rotation.set(.05*Math.sin(t*1.3+i),v>0?0:Math.PI,.04*Math.sin(t*1.7+i*2))}})}
  // 돌고래가 이따금 뛰어오른다
  {const b=new Batch(),g=new THREE.Group(),c='#5a8fb8';b.ball('toy',c,0,0,0,.13,.045,.042,{hi:1});b.ball('toy','#e6eef2',.01,-.014,0,.115,.034,.036,{hi:1});b.ball('toy',c,.135,-.006,0,.04,.013,.014);b.put('toy',prim('ear'),c,-.01,.05,0,.022,.05,.008,0,0,.5);b.ball('toy',c,-.13,.008,0,.03,.016,.012);for(const k of[-1,1]){b.ball('toy',c,-.16,.014,k*.025,.022,.006,.034,{ry:k*.6});b.ball('toy',c,.03,-.03,k*.04,.022,.006,.03,{ry:k*.7,rx:k*.5});b.ball('toy',BLK,.09,.012,k*.032,.006,.007,.004,{lo:1})}g.add(b.done());g.visible=false;let n=0,px=0,pz=0,dir=1,up=false;
   const d={g,go:-1,f(t){const P=6.5,k=Math.floor(t/P);if(k!==n&&d.go<0){n=k;d.jump(t,rr(-.42,.42)*C,-R/2-1.05-rnd()*.5)}if(d.go>=0){const q=(t-d.go)/1.25;if(q>=1){d.go=-1;g.visible=false;T.splash&&T.splash(px+dir*.34,WL,pz,14);return}g.visible=true;g.position.set(px+dir*(q-.5)*.68,WL-.05+Math.sin(q*Math.PI)*.36,pz);g.rotation.set(0,dir>0?0:Math.PI,Math.cos(q*Math.PI)*1.0)}},
    jump(t,x,z){px=x;pz=z;dir=rnd()<.5?1:-1;d.go=t;T.splash&&T.splash(px-dir*.34,WL,pz,10)}};T.dyn.push(d);T.dolphin=d}
 },
 card(b){disc3(b,'#dcb47c');b.put('gloss',prim('disc',()=>new THREE.CircleGeometry(1,30).rotateX(-Math.PI/2)),'#35b3b8',.14,.036,.1,.3,1,.22);b.put('fur',prim('disc'),'#ffffff',.14,.0345,.1,.325,1,.245);lighthouse3(b,-.24,.03,-.1,.78);b.at(.02,0,.0);palm3(b,.2,-.2,1.15,.03);palm3(b,.02,-.24,.95,.03);b.end();b.at(.16,.055,.1,.3);sail3(b,.3,'#ee5548','#ffd24a');b.end();parasol3(b,-.18,.22,1.25,'#ee5548');sfish3(b,-.02,.04,.34,.045,'#ee6b4d');shells(b,-.2,.28,.12,5,.03)},
};
}
const sfish3=(b,x,y,z,s,c)=>{const o=rnd()*TAU;for(let i=0;i<5;i++){const a=o+i*TAU/5;b.ball('clay',c,x+Math.cos(a)*s*.5,y,z+Math.sin(a)*s*.5,s*.55,s*.2,s*.24,{lo:1,ry:-a})}};
function shells(b,x,z,r,n,y0){const y=y0===undefined?LAND:y0;for(let i=0;i<n;i++){const a=rnd()*TAU,u=x+Math.cos(a)*r*(.75+rnd()*.25),v=z+Math.sin(a)*r*(.7+rnd()*.25),q=rnd();if(q<.3)sfish3(b,u,y+.005,v,.024,pick(['#ee6b4d','#f0a04a','#d8587a']));else if(q<.75)b.ball('clay',pick(['#fff0e0','#f6b3a2','#f3d0b0','#ffffff']),u,y+.005,v,.014,.009,.012,{lo:1,ry:a});else b.put('clay',prim('cone'),pick(['#fff0e0','#f0c8a0']),u,y+.006,v,.008,.026,.008,0,a,1.4)}}
function grass3(b,x,z,s,y0){const y=y0===undefined?LAND:y0,B=b.b.blade||(b.b.blade=new Buf());for(let i=0;i<15;i++){const a=rnd()*TAU,r=rnd()*.02*s,h=(.05+rnd()*.05)*s,l=.02+rnd()*.035,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,w=.0032*s,c=lin(pick(['#a8b060','#8da04e','#c4bd74','#74904a'])),o=B.n*3;B.room(3,3);B.p.set([u-Math.sin(a)*w,y,v+Math.cos(a)*w,u+Math.sin(a)*w,y,v-Math.cos(a)*w,u+Math.cos(a)*l*s,y+h,v+Math.sin(a)*l*s],o);for(let k=0;k<3;k++){B.o.set([Math.cos(a)*.3,1,Math.sin(a)*.3],o+k*3);const q=k<2?.55:1.2;B.c.set([c.r*q,c.g*q,c.b*q],o+k*3)}B.i[B.k]=B.n;B.i[B.k+1]=B.n+1;B.i[B.k+2]=B.n+2;B.n+=3;B.k+=3}}
function reef3(b,x,z,s){s=s||1;const y=.006;for(let i=0;i<7;i++){const a=i*TAU/7+rnd(),r=(.05+rnd()*.12)*s;b.ball('stone',pick(['#8f9a94','#a7a99c','#7f8a88']),x+Math.cos(a)*r,y+.004,z+Math.sin(a)*r,(.03+rnd()*.035)*s,(.02+rnd()*.04)*s,(.03+rnd()*.03)*s,{lo:1,ry:a})}for(let i=0;i<5;i++){const a=i*2.4,r=.17*s;b.ball('clay',['#ee7a6a','#f0a04a','#d8689a'][i%3],x+Math.cos(a)*r,y,z+Math.sin(a)*r,.018*s,.014*s,.018*s,{lo:1})}for(let i=0;i<4;i++){const a=rnd()*TAU,r=(.12+rnd()*.09)*s;b.at(x+Math.cos(a)*r,y+.002,z+Math.sin(a)*r,a);b.ball('toy',i%2?'#ff8a3a':'#ffd24a',0,0,0,.019,.004,.009,{lo:1});b.ball('toy',i%2?'#ff8a3a':'#ffd24a',-.02,0,0,.007,.003,.01,{lo:1});b.end()}}
function buoy3(b,x,z,s){b.at(x,.012,z,rnd()*3,s);b.cyl('toy','#ee5548',0,.01,0,.05,.045,.036,{n:18});b.cyl('toy','#fff8ec',0,.045,0,.03,.045,.036,{n:18});b.cyl('toy','#ee5548',0,.082,0,.014,.03,.04,{n:16});b.ball('bulb','#ffd890',0,.112,0,.013,.015,.013,{lo:1});b.tor('rubber','#2f4a5c',0,.028,0,.049,.006,{rx:Math.PI/2});b.end()}
function dinghy3(b,s,c){b.at(0,0,0,0,s);b.ext('toy',c,'dgh',h=>{h.moveTo(-.6,.26);h.lineTo(.6,.3);h.quadraticCurveTo(.5,.02,.3,0);h.lineTo(-.42,0);h.quadraticCurveTo(-.56,.04,-.6,.26)},.42,.05,0,0,0,1);b.ball('plank','#8a5a34',0,.285,0,.46,.03,.19);for(const u of[-.22,.14])b.box('plank','#d9ad72',u,.32,0,.12,.03,.5,{uv:2});for(const k of[-1,1]){b.cyl('plank','#d3a467',.02,.36,k*.3,.016,.016,.62,{rx:Math.PI/2-.12*k,rz:.5*k,n:6});b.ball('plank','#d3a467',.17*k,.33,k*.62,.06,.02,.1)}b.end()}

/* ============================================================
   눈꽃 마을: 눈 덮인 통나무집, 꽁꽁 언 강, 밤에는 오로라
   ============================================================ */
{
const SN='#e4ecf7';
const mound=(b,x,z,s,y0)=>{const y=y0===undefined?LAND:y0;for(let i=0;i<3;i++){const a=rnd()*TAU,r=i?s*.75:0,q=i?s*(.5+rnd()*.2):s;b.ball('fur',SN,x+Math.cos(a)*r,y,z+Math.sin(a)*r,q,q*.52,q*.85,{md:1})}};
const berry=(b,x,z,s,y0)=>{const y=y0===undefined?LAND:y0;bush3(b,x,z,s,'#4f7d49',0,y);b.ball('fur',SN,x,y+s*.72,z,s*.72,s*.36,s*.68,{lo:1});for(let i=0;i<7;i++){const a=i*2.4;b.ball('toy','#e0382c',x+Math.cos(a)*s*.86,y+s*(.3+(i%3)*.16),z+Math.sin(a)*s*.86,s*.13,s*.13,s*.13,{xs:1})}};
const LT=['#ff5a4a','#ffd24a','#5ab8ff','#7ce07a','#ff8ad0'];
// 여러 갈래로 갈라진 눈꽃
const flake3=(b,x,y,z,s,ry,m)=>{b.at(x,y,z,ry||0,s);for(let i=0;i<6;i++){b.at(0,0,0);b.turn(0,0,i*TAU/6);b.rbox(m||'ice','#e6f6ff',.5,0,0,1,.09,.07,.03);for(const [u,l] of[[.45,.3],[.75,.2]])for(const k of[-1,1])b.rbox(m||'ice','#e6f6ff',u+l*.35,k*l*.42,0,l,.07,.06,.02,{rz:k*1.05});b.end(2)}b.cyl(m||'ice','#ffffff',0,0,0,.16,.16,.09,{n:6,rx:Math.PI/2});b.end()};
const LOTS=[['cabin',.42],['pines',.2],['xtree',.09],['igloo',.08],['man',.12],['rink',.09]];
const draw=L=>{let q=rnd();for(const [k,w] of L){q-=w;if(q<0)return k}return L[0][0]};
const logs=(b,x,z)=>{for(const [i,j] of[[-1,0],[0,0],[1,0],[-.5,1],[.5,1]]){b.cyl('wood','#8a5d38',x+i*.05,LAND+.024+j*.042,z,.024,.024,.15,{rx:Math.PI/2,n:12,uv:3});b.cyl('clay','#e2bd86',x+i*.05,LAND+.024+j*.042,z+.0755,.019,.019,.002,{rx:Math.PI/2,n:12})}b.ball('fur',SN,x,LAND+.095,z,.075,.022,.075,{lo:1})};
const slope=x=>x;
PLACES.snow={id:'snow',name:'눈꽃 마을',bg:'#D9E8FA',maze:'long',snow:1,
 cast:[
 {a:'polar',an:'북극곰',t:'cocoa',tn:'코코아',cry:'쿵쿵!',v:'truck',c:'#d8412f',w:'#f4e6d0',r:'#8a5236'},
 {a:'fox',an:'여우',t:'mitten',tn:'손모아장갑',cry:'캥캥!',v:'sled',c:'#2f7f5a',w:'#f6ead6',r:'#3f9b86'},
 {a:'deer',an:'사슴',t:'gift',tn:'선물',cry:'또각또각!',v:'sled',c:'#c8322a',w:'#fbeedd',r:'#d8382c'},
 {a:'owl',an:'부엉이',t:'bell',tn:'방울',cry:'부엉부엉!',v:'sled',c:'#7a5aa8',w:'#f3ecdc',r:'#d9982a'},
 {a:'penguin',an:'펭귄',t:'yam',tn:'군고구마',cry:'뒤뚱뒤뚱!',v:'tractor',c:'#e0902a',w:'#f6e4cc',r:'#8d3f57'},
 {a:'rabbit',an:'토끼',t:'hat',tn:'털모자',cry:'깡충깡충!',v:'car',c:'#3b74b8',w:'#f4ece0',r:'#d9483a'},
 ],
 ends:[{k:'snowman',say:'눈사람이 있네! 안녕!'},{k:'fire',say:'모닥불이 있네! 따뜻하다!'},{k:'hole',say:'물범이 쏙 나왔네! 까꿍!'},{k:'igloo',say:'얼음집이 있네! 누가 살까?'}],
 ride:['deer','polar','fox','owl','rabbit'],show:[['sled','#c8322a','fox'],['truck','#2f7f5a','polar'],['bus','#3b74b8','deer'],['tractor','#e0902a','owl']],
 day:[{top:'#6fb2ea',hor:'#f6ebe4',low:'#dfe8f4',gnd:'#b9c8e0',ex:.8,si:2.7,cloud:.18},{top:'#4a9be4',hor:'#dcedf8',low:'#dfe8f4',gnd:'#b9c8e0',ex:.76,si:2.7,cloud:.2},{top:'#5aa4e2',hor:'#eef3f8',low:'#dfe4f0',gnd:'#c4c8dc',ex:.8,si:2.8,cloud:.16},{top:'#6a72c4',hor:'#ffbf9a',low:'#c8b0cc',gnd:'#a89ac4',ex:.88,hi:.6},{top:'#142a62',hor:'#4f78b0',low:'#5a6fa0',gnd:'#4a5f96',ex:.98,si:.95,hi:.6,au:1}],
 eng:['#a92a20','#1f6a4c','#e0b650'],wag:['#b8362b','#2f7f5a','#3b74b8','#d0922a','#7a5aa8'],
 wagX(b,i,c){for(const k of[-1,1]){for(let j=0;j<8;j++)b.ball('fur',SN,-.52+j*.149,.785,k*.36,.09,.034+(j%3)*.008,.06,{lo:1});for(let j=0;j<7;j++)b.ball('bulb',LT[(j+i)%5],-.48+j*.16,.70-(j%2)*.03,k*.4,.026,.034,.024,{lo:1})}for(const x of[-.535,.535])for(let j=0;j<4;j++)b.ball('fur',SN,x,.785,-.24+j*.16,.06,.034,.1,{lo:1});flake3(b,0,.53,.405,.12,0,'toy')},
 engX(b){b.rbox('fur',SN,-.6,1.34,0,.62,.07,.56,.035);for(let j=0;j<6;j++)for(const k of[-1,1])b.ball('fur',SN,-.88+j*.112,1.33,k*(.27+(j%2)*.03),.08,.045,.07,{lo:1});for(const x of[.14,.5])b.ball('fur',SN,x,.985,0,.14,.03,.13,{lo:1});
  b.ext('toy','#1f6a4c','plw',s=>{s.moveTo(0,0);s.lineTo(.34,.02);s.quadraticCurveTo(.12,.2,.2,.46);s.lineTo(.08,.46);s.lineTo(0,0)},.72,.02,1.02,.04,0,1);b.rbox('chrome','#dcb04c',1.2,.49,0,.05,.04,.74,.015);for(let j=0;j<5;j++)b.ball('fur',SN,1.32,.05,-.32+j*.16,.12,.07,.11,{lo:1});
  b.tor('fur','#3f7d49',1.03,.68,0,.17,.045,{ry:Math.PI/2});for(let j=0;j<6;j++){const a=j*TAU/6;b.ball('toy','#e0382c',1.07,.68+Math.sin(a)*.17,Math.cos(a)*.17,.028,.028,.028,{lo:1})}b.ball('toy','#ffd24a',1.07,.52,0,.04,.05,.05)},
 house:{snow:1,mt:[.12,.92],br:['#a4563f','#8f4a3a'],si:['#a5683a','#b9793f','#8c4a34','#8a6038','#c8a06a','#5f7f86','#a5683a'],pl:['#f2e2c8'],sl:['#a8402f','#7a4a34','#3f6a72'],cl:['#b0503d','#3f6a72'],dc:['#c8322a','#2f7f5a','#3b74b8','#d9982a']},
 tree:{snow:1,leaf:[['#cfdfee','#ffffff'],['#dbe6f2','#fdfeff'],['#c4d8ea','#f4f9ff']]},
 curb:{c:'#dde7f4',snow:1},ballast:'#b8c0ca',
 ground:{
  gr:`float iw=smoothstep(.42,.6,vColor.r+n5.g*.24-.12);vec2 dv=vec2(texture2D(uN,vW.xz*.6).r,texture2D(uN,vW.xz*.6+.02).r);
vec3 sn1=mix(vec3(.33,.45,.68),vec3(.66,.71,.79),clamp(.12+n.r*.8+n5.r*.32,0.,1.))*(.93+.1*gGrit.b);
sn1+=vec3(1.0)*smoothstep(.90,.99,texture2D(uN,vW.xz*13.).b)*smoothstep(.35,.8,texture2D(uN,vW.xz*2.7+vec2(uT*.05,0.)).g)*(1.-iw);
sn1=mix(sn1,sn1*vec3(.78,.86,.96),smoothstep(.07,.03,sd)*.6*inb);
float cr=texture2D(uSt,vW.xz*.33+n.rg*.06).g,c2=texture2D(uSt,vW.zx*.81+n.gr*.05).g;vec3 ic=mix(vec3(.05,.24,.40),vec3(.16,.46,.60),smoothstep(.2,.8,n.r+n5.g*.3-.1));ic=mix(ic,vec3(.55,.76,.86),((1.-smoothstep(.16,.24,cr))*.42*smoothstep(.35,.65,n.g)+(1.-smoothstep(.16,.22,c2))*.13)*(1.-uNight*.45));ic=mix(ic,vec3(.60,.67,.77),smoothstep(.62,.78,n5.r*.5+n.g*.6)*.8);
vec3 gr=mix(sn1,ic,iw);gWet=iw;`,
  st:'vec3(.44,.48,.55)*(.5+.9*gGrit.b)',
  as:`vec3 st=texture2D(uSt,vW.xz*2.1).rgb;vec3 as=mix(vec3(.60,.33,.21),vec3(.46,.34,.31),n5.r)*mix(vec3(.4),st*1.4,.95)*(.85+.34*n.r);
float du=smoothstep(-.06,.004,sd+n5.g*.06-.03)*.9;du=max(du,smoothstep(.74,.92,n5.r*.45+n.g*.65)*.4);du=max(du,(1.-smoothstep(.10,.24,st.g))*.38);as=mix(as,vec3(.62,.69,.80),du);`,
  nrm:'vec2 lo=vec2(texture2D(uN,vW.xz*.55).r-texture2D(uN,vW.xz*.55+vec2(.03,0.)).r,texture2D(uN,vW.xz*.55).r-texture2D(uN,vW.xz*.55+vec2(0.,.03)).r);vec2 sn=(texture2D(uSn,vW.xz*2.1).rg-.5)*1.4*gRoad+((gGrit.rg-.5)*.16+lo*1.5)*(1.-gRoad)*(1.-gWet*.85);',
  after:`if(gWet>.01){vec3 L=normalize((viewMatrix*vec4(uSun,0.)).xyz),Vv=normalize(vViewPosition),H=normalize(L+Vv);reflectedLight.directDiffuse+=uSunC*(pow(max(0.,dot(normal,H)),160.)*.7+pow(max(0.,dot(normal,H)),24.)*.07)*gWet;float fr=pow(1.-max(0.,dot(normal,Vv)),3.);reflectedLight.indirectDiffuse+=uAmb*fr*.9*gWet;}`},
 gnd(x,z){
  const zb=TR.zt+.42*TR.ts,dx=Math.max(0,Math.abs(x)-TR.hx),dz=z>0?Math.max(0,z-zb):Math.max(0,-z-TR.hz),d=Math.hypot(dx,dz);
  let y=LAND+ease(d/.5)*.02*Math.sin(x*4.1+z*2.7)*Math.sin(z*3.3)+ease((d-.5)/5)*n2(x,z)*1.5;
  if(z<0)y+=ease((-z-TR.R/2-4.5)/8)*(.9+2.3*Math.pow(Math.abs(Math.sin(x*.42+1.1)),1.6)+.9*Math.sin(x*1.3)*Math.sin(z*.9));
  const t=Math.abs(z-TR.zt);y=lerp(LAND,y,ease((t-.5*TR.ts)/.7));
  const r=Math.abs(z-rivZ(x));return lerp(-.012,y,ease((r-.24)/.15));
 },
 mask(x,z,c,k){c[k]=1-ease((Math.abs(z-rivZ(x))-.2)/.16);c[k+2]=0},
 shopX(b,w,d){const h=.235,y=LAND+.01;for(const k of[-1,1]){for(let i=0;i<9;i++)b.ball('fur',SN,-w/2+i*w/8,y+h+.05,k*(d/2+.006),.036,.017+(i%3)*.004,.024,{lo:1});for(let i=0;i<7;i++)b.ball('fur',SN,k*(w/2+.006),y+h+.05,-d/2+i*d/6,.024,.017+(i%2)*.004,.034,{lo:1})}for(let i=0;i<9;i++)b.put('ice',prim('cone'),'#d4ecf7',-w/2+(i+.5)*w/9,y+.14-(i%3)*.006,d/2+.09,.0055,.03+(i%3)*.012,.0055,Math.PI);
  for(let i=0;i<20;i++){const a=i/20*TAU;if(Math.abs(Math.sin(a*2))<.3)continue;const x=Math.cos(a)*.445,z=Math.sin(a)*.445;i%3===0?berry(b,x,z,.026):mound(b,x,z,.04)}for(const k of[-1,1]){cane3(b,k*.17,.27,1.05,k>0?0:Math.PI);b.cyl('clay','#b5603c',k*.36,LAND+.02,-.2,.024,.018,.04,{n:12});xtree3(b,k*.36,-.2,.5,LAND+.03)}},
 lots(x){
  const {b,s,R,C,X,Z,em,hit,T,ts,gx,gz}=x;
  for(let r=0;r<=R;r++)for(let c=0;c<=C;c++){if((r===gz||r===gz+1)&&(c===gx||c===gx+1))continue;const u=c-C/2,v=r-R/2;
   if(r===R){for(let i=0;i<5;i++)mound(b,u+rr(-.44,.44),v+rr(-.12,.06),rr(.04,.08));for(let i=0;i<2;i++)berry(b,u+rr(-.4,.4),v+rr(-.1,.04),rr(.03,.044));if(rnd()<.5)cane3(b,u+rr(-.3,.3),v-.04,.9,rnd()*3);continue}
   const tall=r===0||!x.open(r-1,c-1,2),k=draw(LOTS);
   if(k==='cabin'){const st=tall&&rnd()<.6?2:1;b.at(u,LAND,v+.02);house3(b,{w:.29+rnd()*.09,d:.25+rnd()*.03,h:st===2?.25:.15+rnd()*.015,st,t:rnd()<.18?'f':rnd()<.55?'x':'z'},em);b.end();hit('house',u,v,.26,st===2?.36:.26);const h=st===2?.27:.17;garland3(b,u-.17,v+.17,u+.17,v+.17,LAND+h,LT);for(const k2 of[-1,1]){mound(b,u+k2*.2,v+.17,rr(.035,.05));if(rnd()<.4)berry(b,u+k2*.21,v+.1,.03)}if(rnd()<.35)logs(b,u+(rnd()<.5?-.24:.24),v-.04)}
   else if(k==='pines'){tree3(b,u-.1,v-.04,.95,1);tree3(b,u+.1,v+.05,.8,rnd()<.7?1:0);if(rnd()<.6)tree3(b,u+.02,v+.15,.52,1);mound(b,u+.17,v+.16,.05);hit('pine',u,v,.25,.38)}
   else if(k==='xtree'){xtree3(b,u,v+.02,1.08);for(let i=0;i<5;i++){const a=.4+i*.55,q=pick(['#d8382c','#2f7f5a','#3b74b8','#ffd24a']);b.at(u+Math.cos(a)*.15,LAND,v+.02+Math.sin(a)*.15,a);b.rbox('toy',q,0,.022,0,.05,.044,.05,.005,{k:1});b.box('toy','#fff6e8',0,.022,0,.012,.0455,.0515);b.box('toy','#fff6e8',0,.022,0,.0515,.0455,.012);b.end()}hit('xtree',u,v,.25,.45)}
   else if(k==='igloo'){b.at(0,LAND-.004,0);igloo3(b,u,v,.23);b.end();mound(b,u-.2,v+.1,.05);snowman(b,u+.2,v+.14,.075);hit('house',u,v,.24,.16)}
   else if(k==='man'){snowman(b,u-.04,v+.03,.155);snowman(b,u+.14,v+.1,.09,'#2f7f5a');mound(b,u-.18,v+.1,.045);mound(b,u+.05,v-.14,.07);if(rnd()<.6)tree3(b,u-.16,v-.12,.6,1);hit('man',u,v,.24,.24)}
   else{rink3(b,u,v);hit('ice',u,v,.24,.05)}}
  for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const e of[0,1]){if(e?(r>=R-1||x.maze[r][c]&4):(c>=C-1||x.maze[r][c]&2))continue;if(x.nearG(r,c)||(e?x.nearG(r+1,c):x.nearG(r,c+1)))continue;const u=X(c)+(e?0:.5),v=Z(r)+(e?.5:0),q=rnd();
   if(q<.34){tree3(b,u,v,rr(.7,.85),1);mound(b,u+.09,v+.09,.04);hit('pine',u,v,.18,.34)}
   else if(q<.5){snowman(b,u,v,.12,pick(['#d9483a','#2f7f5a','#3b74b8','#d9982a']));mound(b,u-.1,v+.05,.04);hit('man',u,v,.17,.2)}
   else if(q<.66){const w=.14;cane3(b,u-w*.8,v,1,0);cane3(b,u+w*.8,v,1,Math.PI);garland3(b,u-w*.7,v,u+w*.7,v,LAND+.2,LT);if(!e)tree3(b,u,v-.12,.55,1);berry(b,u,v+.03,.045);hit('xtree',u,v,.17,.2)}
   else if(q<.8){for(let i=0;i<4;i++)berry(b,u+(e?(i-1.5)*.09:rr(-.02,.02)),v+(e?rr(-.02,.02):(i-1.5)*.09),.038);hit('pine',u,v,.18,.08)}
   else if(q<.9){b.at(u,0,v);parked3(b,.115);b.end();mound(b,u,v,.0);b.rbox('fur',SN,u,LAND+.12,v,.13,.02,.09,.009);hit('car',u,v,.17,.1)}
   else{logs(b,u,v);mound(b,u+.1,v+.08,.045);hit('pine',u,v,.17,.1)}}
  for(let i=0;i<26;i++){const u=rr(-C/2-3,C/2+3),v=T.zt+(.64+rnd()*.5)*ts;rnd()<.7?mound(b,u,v,rr(.04,.09)):berry(b,u,v,rr(.03,.045))}
 },
 out(x){
  const {b,s,R,C,em,hit,T,ts,zone}=x,put=[],ok=(u,v,d)=>{if(Math.abs(u)<TR.hx+.34&&v>-TR.hz-.36&&v<TR.zt+.7*ts)return false;if(Math.abs(v-rivZ(u))<.4+d)return false;if(Math.abs(v-TR.zt)<.62*ts+d)return false;return!put.some(p=>Math.hypot(p[0]-u,p[1]-v)<p[2]+d)};
  const add=(n,d,f0,f1,fn)=>{for(let i=0,k=0;i<n*14&&k<n;i++){const a=rnd()*TAU,q=lerp(f0,f1,rnd()),u=Math.cos(a)*(TR.hx+q),v=Math.sin(a)*(TR.hz+q);if(!ok(u,v,d)||v>TR.zt+.2&&v<TR.zt+(d>.08?3.2:1.2))continue;put.push([u,v,d]);fn(u,v,gnd(u,v)-.004);k++}};
  // 다리
  {const bx=pick([-1,1])*C*.24;b.at(bx,0,rivZ(bx));for(let i=0;i<11;i++){const t=i/5-1,y=.05+.07*(1-t*t);b.box('plank','#9a6a42',0,y,t*.4,.2,.02,.076,{uv:4,rx:t*.33,vu:i*.3});for(const k of[-1,1]){b.box('plank','#7b5638',k*.095,y+.05,t*.4,.012,.08,.014,{uv:4});b.ball('fur',SN,k*.095,y+.094,t*.4,.02,.013,.045,{lo:1})}b.ball('fur',SN,((i*7)%3-1)*.05,y+.012,t*.4,.045,.01,.03,{lo:1})}b.end();
   for(let i=0;i<34;i++){const u=rr(-6,6),k=pick([-1,1]);mound(b,u,rivZ(u)+k*rr(.32,.4),rr(.04,.09),.0)}}
  // 커다란 눈꽃 나무
  {const k=rnd()<.5?-1:1,u=k*(C/2+.95),v=-R/2+.25,y=gnd(u,v);put.push([u,v,.4]);xtree3(b,u,v,2.0,y-.01);for(let i=0;i<9;i++){const a=i*TAU/9,q=pick(LT);b.at(u+Math.cos(a)*.33,y,v+Math.sin(a)*.3,a,1.35);b.rbox('toy',q,0,.022,0,.05,.044,.05,.005,{k:1});b.box('toy','#fff6e8',0,.022,0,.012,.0455,.0515);b.box('toy','#fff6e8',0,.022,0,.0515,.0455,.012);b.end()}T.lamps.push([u,v+.2,1.6],[u,v,1.2]);hit('xtree',u,v,.32,.8)}
  add(13,.26,.45,3.2,(u,v,y)=>{b.at(u,y,v,rnd()<.75?0:Math.PI/2*(rnd()<.5?1:-1));house3(b,{w:.3+rnd()*.1,d:.26+rnd()*.05,h:.165,st:1,t:pick(['x','x','z','f'])},em);b.end();hit('house',u,v,.24,.25)});
  add(6,.16,.4,2.4,(u,v,y)=>{b.at(0,y,0);rnd()<.5?snowman3(b,u,v,.15,pick(['#d9483a','#2f7f5a','#3b74b8'])):igloo3(b,u,v,.22);b.end();hit('man',u,v,.2,.2)});
  const far=[60,110,170][s.q],lq=LQ;
  add(far*.6|0,.12,.4,3.2,(u,v,y)=>{tree3(b,u,v,rr(.8,1.3),rnd()<.8?1:0,y);hit('pine',u,v,.2,.36)});
  add([24,50,70][s.q],.07,.36,2.6,(u,v,y)=>{rnd()<.65?mound(b,u,v,rr(.05,.12),y):berry(b,u,v,rr(.035,.055),y)});
  const lw=LOW;LOW=true;LQ=lq*.45;add(far,.1,3.4,12,(u,v)=>{if(v<TR.zt+1)tree3(zone[v<-TR.hz-2.6?3:u<0?0:v<0?1:2],u,v,rr(1.2,2.1),1,gnd(u,v)-.01)});LQ=lq;LOW=lw;
 },
 dyn(x){
  const {T,C}=x;for(let i=0;i<2;i++){const g=animal('penguin',['#d8412a','#ffd24a'][i]);g.scale.setScalar(.082);const o=i*3.2,W=C/2+1.4;T.dyn.push({g,f(t){const q=t*.32+o,u=Math.sin(q)*W,d=Math.cos(q);g.position.set(u,-.012+.0,rivZ(u)+.1*Math.sin(t*1.7+o));g.rotation.set(0,(d>0?1:-1)*(1.25+.2*Math.sin(t*1.7+o)),.16*Math.sin(t*1.7+o));g.userData.head.rotation.y=(d>0?-1:1)*.5}})}
 },
 card(b){disc3(b,'#dfe9f6','#9fb2cc');b.at(-.08,LAND,-.06);house3(b,{w:.32,d:.28,h:.17,st:1,t:'z'});b.end();garland3(b,-.25,.1,.09,.1,LAND+.17,LT);tree3(b,.25,-.1,1.05,1);tree3(b,-.34,-.1,.95,1);tree3(b,.12,-.3,1.15,1);snowman(b,.2,.19,.17);mound(b,-.26,.22,.06);mound(b,.02,.3,.05);for(let i=0;i<3;i++)flake3(b,-.34+i*.34,.52-(i%2)*.08,.1,.05,0,'glowy')},
};
function snowman(b,x,z,s,c){b.at(0,LAND-.004,0);snowman3(b,x,z,s,c);b.end()}
function rink3(b,x,z){const y=LAND;for(let i=0;i<18;i++){const a=i*TAU/18;b.ball('fur',SN,x+Math.cos(a)*.21,y,z+Math.sin(a)*.18,.045,.026,.04,{lo:1})}b.put('ice',prim('disc',()=>new THREE.CircleGeometry(1,30).rotateX(-Math.PI/2)),'#4aa3c8',x,y+.007,z,.2,1,.17);b.at(x-.05,y+.006,z-.02,.5,.045);HEADS(b,'penguin');b.end();b.at(x+.09,y+.006,z+.05,-.7,.036);HEADS(b,'rabbit');b.end()}
// 작은 동물 인형 (움직이지 않는 장식)
function HEADS(b,id){const c=FURC[id];b.ball('fur',c,0,.5,0,.6,.66,.52);b.ball('fur',BELLY[id],0,.48,.2,.42,.5,.38);for(const k of[-1,1])b.ball('fur',c,k*.66,.66,.05,.3,.13,.15,{rz:-k*.4});b.tor('matte',id==='penguin'?'#d8412a':'#3b74b8',0,1.04,0,.44,.13,{rx:Math.PI/2});b.at(0,1.7,0);HEAD[id](b);b.end()}
}
