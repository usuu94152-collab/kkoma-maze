/* ============================================================
   꼬마 미로 3D · 재료 상자
   무늬(벽돌, 기와, 잔디...)와 재질, 모형 조각을 모두 코드로 만든다.
   밖에서 가져온 그림이나 모델은 없다. three.js r149(MIT)만 쓴다.
   ============================================================ */
const TAU=Math.PI*2,V3=THREE.Vector3;
const clamp=(a,v,b)=>Math.max(a,Math.min(v,b)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
let seedv=1;
const reseed=s=>{seedv=s|0};
const rnd=()=>{seedv=seedv+0x6D2B79F5|0;let t=Math.imul(seedv^seedv>>>15,1|seedv);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0],any=a=>a[Math.random()*a.length|0];
const lin=(()=>{const m={};return h=>m[h]||(m[h]=new THREE.Color(h).convertSRGBToLinear())})();
const tint=(h,a)=>'#'+new THREE.Color(h).lerp(new THREE.Color(a<0?'#000':'#fff'),Math.abs(a)).getHexString();

/* ---------- 무늬 만들기 ---------- */
// 가장자리가 이어지는 구름무늬 (0~1)
function cloud(S,base,oct,seed){
 const a=new Float32Array(S*S);let amp=.5,tot=0;
 for(let o=0;o<oct;o++){
  const n=base<<o;if(n>S)break;reseed(seed+o*77);const g=new Float32Array(n*n);for(let i=0;i<n*n;i++)g[i]=rnd();
  const k=n/S,xi=new Int32Array(S),xf=new Float32Array(S);for(let x=0;x<S;x++){const f=x*k;xi[x]=f|0;const t=f-xi[x];xf[x]=t*t*(3-2*t)}
  for(let y=0;y<S;y++){const y0=xi[y]*n,y1=(xi[y]+1)%n*n,fy=xf[y];for(let x=0;x<S;x++){const x0=xi[x],x1=(x0+1)%n,fx=xf[x];const p=g[y0+x0]+(g[y0+x1]-g[y0+x0])*fx,q=g[y1+x0]+(g[y1+x1]-g[y1+x0])*fx;a[y*S+x]+=(p+(q-p)*fy)*amp}}
  tot+=amp;amp*=.55;
 }
 for(let i=0;i<a.length;i++)a[i]/=tot;return a;
}
let ANI=4;
function dtex(S,data,srgb){
 const t=new THREE.DataTexture(data,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANI;if(srgb)t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t;
}
function normals(h,S,k){
 const d=new Uint8Array(S*S*4);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const l=h[y*S+(x+S-1)%S],r=h[y*S+(x+1)%S],u=h[(y+S-1)%S*S+x],b=h[(y+1)%S*S+x];const nx=(l-r)*k,ny=(u-b)*k,m=1/Math.sqrt(nx*nx+ny*ny+1),i=(y*S+x)*4;d[i]=(nx*m*.5+.5)*255;d[i+1]=(ny*m*.5+.5)*255;d[i+2]=(m*.5+.5)*255;d[i+3]=255}
 return dtex(S,d);
}
// f(u,v,noise)->[높이, 밝기, 붉은기]
function surface(S,k,f,seed){
 const n=cloud(S,8,5,seed),h=new Float32Array(S*S),d=new Uint8Array(S*S*4);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,q=f(x/S,y/S,n[i]),l=q[1],w=q[2]||0;h[i]=q[0];d[i*4]=clamp(0,(l+w)*255,255);d[i*4+1]=clamp(0,l*255,255);d[i*4+2]=clamp(0,(l-w)*255,255);d[i*4+3]=255}
 return{map:dtex(S,d,true),normalMap:normals(h,S,k)};
}
const hash=(a,b)=>{let t=Math.imul(a*374761393+b*668265263^0x5bf03635,1274126177);t^=t>>>13;t=Math.imul(t,1103515245);return((t^t>>>16)>>>0)/4294967296};
const edge=(f,w)=>{const d=Math.min(f,1-f);return d<w?ease(d/w):1};

const TEX={};
function makeTextures(q){
 ANI=Math.min(ANI,[2,2,4][q]);
 const S=q>0?512:256;
 // r 큰 얼룩, g 중간, b 잔알갱이, a 아주 큰 구름
 {const s=256,a=cloud(s,4,5,1),b=cloud(s,16,4,2),c=cloud(s,64,2,3),e=cloud(s,2,3,4),d=new Uint8Array(s*s*4);const st=v=>clamp(0,(v-.5)*1.7+.5,1)*255;for(let i=0;i<s*s;i++){d[i*4]=st(a[i]);d[i*4+1]=st(b[i]);d[i*4+2]=st(c[i]);d[i*4+3]=st(e[i])}TEX.noise=dtex(s,d)}
 // 아스팔트 알갱이: rg 기울기, b 밝기, a 틈
 {const n=cloud(S,16,4,9),h=new Float32Array(S*S),lu=new Float32Array(S*S);reseed(12);
  for(let k=0;k<S*S/22;k++){const x=rnd()*S|0,y=rnd()*S|0,r=1+rnd()*1.9,v=.35+rnd()*.65,t=rnd();for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const m=1-Math.hypot(i,j)/r;if(m<=0)continue;const p=((y+j+S)%S)*S+(x+i+S)%S;if(m*v>h[p]){h[p]=m*v;lu[p]=t}}}
  const d=new Uint8Array(S*S*4);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,nx=(h[y*S+(x+S-1)%S]-h[y*S+(x+1)%S])*.9,ny=(h[(y+S-1)%S*S+x]-h[(y+1)%S*S+x])*.9;d[i*4]=clamp(0,nx*127+128,255);d[i*4+1]=clamp(0,ny*127+128,255);d[i*4+2]=clamp(0,(.3+h[i]*.35+lu[i]*.35)*255,255);d[i*4+3]=clamp(0,Math.abs(n[i]-.5)*14,1)*255}
  TEX.grit=dtex(S,d);}
 // 잔디: 위에서 본 가는 잎
 {const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.fillStyle='#5d7f33';g.fillRect(0,0,S,S);reseed(21);g.lineCap='round';
  const N=S*S/(S>300?20:26);
  for(let i=0;i<N;i++){const x=rnd()*S,y=rnd()*S,a=rnd()*TAU,l=(4+rnd()*9)*S/512,f=i/N,hu=74+rnd()*26,li=17+f*24+rnd()*11;g.strokeStyle='hsl('+hu+','+(38+rnd()*18)+'%,'+li+'%)';g.lineWidth=(1+rnd()*1.1)*S/512+.25;for(const ox of[0,S,-S])for(const oy of[0,S,-S]){if(x+ox<-14||x+ox>S+14||y+oy<-14||y+oy>S+14)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}}
  TEX.turf=ctex(c,true);TEX.turf.wrapS=TEX.turf.wrapT=THREE.RepeatWrapping;}
 // 벽과 지붕
 TEX.brick=surface(S,3,(u,v,n)=>{const R=14,r=v*R|0,f=v*R-r,cu=u*6+(r%2)*.5,ci=(cu|0)%6,g=cu-(cu|0),m=Math.min(edge(f,.13),edge(g,.055)),t=hash(ci,r);return[m*.8+n*.35,m>.5?.62+t*.3+(n-.5)*.3:.8+(n-.5)*.2,m>.5?(t-.5)*.07:0]},31);
 TEX.wood=surface(S,3,(u,v,n)=>{const R=10,r=v*R|0,f=v*R-r,gr=.5+.5*Math.sin((v*150+n*16+hash(r,3)*9));const lap=f<.1?f/.1:1;return[(1-f)*.6+lap*.5+gr*.05,(.8+hash(r,1)*.12-(f<.09?.34:0)+(gr-.5)*.05+(n-.5)*.14),.008]},32);
 TEX.plaster=surface(S,2.2,(u,v,n)=>[n*1.1,.88+(n-.5)*.22,.006],33);
 TEX.shingle=surface(S,3.4,(u,v,n)=>{const R=12,r=v*R|0,f=v*R-r,cu=u*10+(r%2)*.5+hash(r,9)*.2,ci=(cu|0)%10,g=cu-(cu|0),t=hash(ci,r+40),low=f<.07+t*.05;return[low?.05:(1-f)*.8+edge(g,.07)*.3+n*.25,(low?.38:.62+t*.3)+(n-.5)*.3-(edge(g,.05)<.6?.22:0),(t-.5)*.04]},34);
 TEX.tile=surface(S,4.4,(u,v,n)=>{const R=9,r=v*R|0,f=v*R-r,g=u*12%1,b=Math.sqrt(Math.max(0,1-Math.pow(g*2-1,2))),t=hash(u*12|0,r+7),low=f<.09;return[b*.8+(low?0:(1-f)*.3)+n*.1,(low?.42:.66+t*.2)+b*.12-(1-b)*.3+(n-.5)*.24,(t-.5)*.05]},35);
 // 돌 바닥
 {const K=8,p=[];reseed(77);for(let i=0;i<K*K;i++)p.push([.18+rnd()*.64,.18+rnd()*.64,rnd()]);
  TEX.stone=surface(S,3,(u,v,n)=>{const x=u*K,y=v*K,cx=x|0,cy=y|0;let a=9,b=9,t=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const q=p[((cy+j+K)%K)*K+(cx+i+K)%K],d=Math.hypot(cx+i+q[0]-x,cy+j+q[1]-y);if(d<a){b=a;a=d;t=q[2]}else if(d<b)b=d}const m=ease((b-a)/.16);return[m*.9+n*.3,m>.5?.7+t*.24+(n-.5)*.3:.45,(t-.45)*.05]},36);}
 // 나뭇잎 뭉치
 {const s=256,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');reseed(5);
  for(let i=0;i<34;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*s*.36,x=s/2+Math.cos(a)*d,y=s/2+Math.sin(a)*d,l=s*(.1+rnd()*.055),w=l*.5,t=i/34,li=52+t*34+rnd()*8;g.save();g.translate(x,y);g.rotate(a+(rnd()-.5)*1.6);g.fillStyle='hsl(0,0%,'+li+'%)';g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(-l*.1,-w*1.5,l,0);g.quadraticCurveTo(-l*.1,w*1.5,-l,0);g.fill();g.strokeStyle='hsl(0,0%,'+(li-16)+'%)';g.lineWidth=2;g.beginPath();g.moveTo(-l*.8,0);g.lineTo(l*.8,0);g.stroke();g.restore()}
  // 투명한 곳도 같은 색으로 채워 테두리가 검게 뜨지 않게
  const d=g.getImageData(0,0,s,s),o=new Uint8Array(d.data);for(let i=0;i<s*s;i++)if(o[i*4+3]<8){o[i*4]=o[i*4+1]=o[i*4+2]=170}
  TEX.leaf=dtex(s,o,true);TEX.leaf.wrapS=TEX.leaf.wrapT=THREE.ClampToEdgeWrapping;}
 TEX.puff=sprite(128,(g,s)=>{const n=cloud(128,4,4,8),d=g.createImageData(s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const r=Math.hypot(x-s/2,y-s/2)/(s/2),i=y*s+x,a=clamp(0,(1-r)*1.5-(n[i])*.8+.15,1)*clamp(0,(1-r)*4,1);d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=255;d.data[i*4+3]=a*255}g.putImageData(d,0,0)});
 TEX.glow=sprite(64,(g,s)=>{const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.55)');r.addColorStop(.5,'rgba(255,255,255,.13)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,s,s)});
 TEX.blob=sprite(64,(g,s)=>{const r=g.createRadialGradient(s/2,s/2,s*.1,s/2,s/2,s/2);r.addColorStop(0,'rgba(0,0,0,.85)');r.addColorStop(.55,'rgba(0,0,0,.45)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,s,s)});
}
function ctex(c,srgb){const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=ANI;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
function sprite(s,f){const c=document.createElement('canvas');c.width=c.height=s;f(c.getContext('2d'),s);return ctex(c,false)}

/* ---------- 모든 재질이 함께 쓰는 빛 ----------
   uH: 마을을 위에서 본 높이를 세 가지 크기로 번지게 한 지도(rgb) + 가로등 불빛(a).
   이 지도 하나로 벽 밑, 처마 밑, 나무 아래의 부드러운 그늘을 만든다. */
const U={uBend:{value:new THREE.Vector4(-2,2,.03,3)},uH:{value:null},uB:{value:new THREE.Vector4(0,0,1,1)},uN:{value:null},uT:{value:0},uNight:{value:0},uLamp:{value:new THREE.Color(3.1,1.62,.68)},uPoke:{value:new THREE.Vector4(0,0,-9,0)},uCloud:{value:.35},uSun:{value:new V3(0,1,0)},uSunC:{value:new THREE.Color(1,1,1)}};
U.uDS={value:null};U.uDM={value:new THREE.Matrix4()};U.uAmb={value:new THREE.Color()};
const HMAX=1.6;
const FX_V=`
varying vec3 vW;uniform float uT;uniform vec4 uPoke;uniform vec4 uBend;
#ifdef SWAY
uniform sampler2D uN;
#endif
`;
const FX_P=`
vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
wp=modelMatrix*wp;
#ifdef POKE
{float pt=uT-uPoke.z;float pd=length(wp.xz-uPoke.xy);if(pt<1.2&&pd<.34){float w=smoothstep(.34,.2,pd)*exp(-pt*4.)*sin(pt*19.)*.2*uPoke.w;float y0=max(0.,wp.y-.03);wp.y+=y0*w;wp.xz+=(wp.xz-uPoke.xy)*(-w*.6);}}
#endif
#ifdef SWAY
{float sw=sin(uT*1.6+wp.x*2.3+wp.z*1.7)+.5*sin(uT*3.7+wp.x*7.+wp.y*9.);wp.x+=sw*SWAY*max(0.,wp.y-.02);wp.z+=cos(uT*1.3+wp.x*3.1)*SWAY*.5*max(0.,wp.y-.02);}
#endif
vW=wp.xyz;
// 땅 끝이 둥글게 말려 내려간다. 미로가 있는 곳은 평평하다
{float bn=max(0.,uBend.x-wp.z),bs=max(0.,wp.z-uBend.y),bx=max(0.,abs(wp.x)-uBend.w);wp.y-=(bn*bn+bs*bs+bx*bx*.6)*uBend.z;}
vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`;
const FX_F=`
varying vec3 vW;uniform sampler2D uH,uN;uniform vec4 uB;uniform float uT,uNight,uCloud;uniform vec3 uLamp,uSun,uSunC;
uniform sampler2D uDS;uniform mat4 uDM;uniform vec3 uAmb;
float dUn(vec4 v){return dot(v,(255./256.)/vec4(16777216.,65536.,256.,1.));}
float mover(vec3 w){vec3 s=(uDM*vec4(w,1.)).xyz*.5+.5;if(s.x<.001||s.y<.001||s.x>.999||s.y>.999)return 1.;s.z-=.0011;float a=0.;const float e=.00075;a+=step(s.z,dUn(texture2D(uDS,s.xy+vec2(-e,-e*.4))));a+=step(s.z,dUn(texture2D(uDS,s.xy+vec2(e*.4,-e))));a+=step(s.z,dUn(texture2D(uDS,s.xy+vec2(e,e*.4))));a+=step(s.z,dUn(texture2D(uDS,s.xy+vec2(-e*.4,e))));return a*.25;}
float hAO(vec4 h,float y){vec3 o=max(vec3(0.),h.rgb*${HMAX.toFixed(2)}-y);return clamp(1.-(1.-exp(-(o.r*4.5+o.g*3.2+o.b*2.2)))*.82,0.,1.);}
`;
const FX_AO=`
#include <aomap_fragment>
{vec2 hu=(vW.xz-uB.xy)*uB.zw;vec4 hm=texture2D(uH,hu);vec2 e2=smoothstep(vec2(0.),vec2(.04),hu)*smoothstep(vec2(0.),vec2(.04),1.-hu);hm*=e2.x*e2.y;
float ao=hAO(hm,vW.y);
#ifdef AOK
ao=mix(1.,ao,AOK);
#endif
vec4 cn=texture2D(uN,vW.xz*.045+vec2(uT*.006,uT*.0025));float cs=(1.-uCloud*smoothstep(.5,.72,cn.a))*mover(vW);
#ifdef LAM
reflectedLight.indirectDiffuse+=diffuseColor.rgb*uAmb*(.72+.28*dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)));
#endif
reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=cs*mix(1.,ao,.4);
#ifndef LAM
reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directSpecular*=cs;
#endif
reflectedLight.directDiffuse+=diffuseColor.rgb*uLamp*hm.a*uNight*exp(-max(0.,vW.y)*1.9);
#ifdef RIM
float rf=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);reflectedLight.indirectDiffuse+=diffuseColor.rgb*rf*RIM*(ambientLightColor*2.+.35)*ao;
#endif
}`;
function fx(m,o){
 o=o||{};m.defines=Object.assign({},m.defines||{},o.def||{});
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U,o.uni||{});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+FX_V+(o.vh||'')).replace('#include <project_vertex>',FX_P);
  if(o.v)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+o.v);
  let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+FX_F+(o.fh||'')).replace('#include <aomap_fragment>',FX_AO+(o.after||''));
  // 손때 묻은 듯 아주 옅은 얼룩
  f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+(o.col||'{vec3 q=vW*1.7;float n1=texture2D(uN,q.xz+q.y*.7).r,n2=texture2D(uN,q.xz*3.1+q.yy*2.3).g;diffuseColor.rgb*=.86+.17*n1+.11*n2;}'));
  if(o.nrm)f=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+o.nrm);
  if(o.nbeg)f=f.replace('#include <normal_fragment_begin>',o.nbeg);
  if(o.rough)f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+o.rough);
  if(o.emi)f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+o.emi);
  s.fragmentShader=f;
 };
 m.customProgramCacheKey=()=>o.key?o.key+JSON.stringify(m.defines||0):JSON.stringify(m.defines||0)+JSON.stringify(o.def||0)+(o.col||'')+(o.nrm||'')+(o.emi||'')+(o.v||'');
 return m;
}
const MAT={};
function makeMaterials(){
 const S=(p,o)=>fx(new THREE.MeshStandardMaterial(Object.assign({vertexColors:true},p)),o);
 // 윤기 없는 재질은 가벼운 셰이딩으로
 const Lm=(p,o)=>{const q=Object.assign({vertexColors:true},p);delete q.roughness;delete q.envMapIntensity;const w=Object.assign({},o);w.def=Object.assign({LAM:1},w.def);if(w.key)w.key+='L';return fx(new THREE.MeshLambertMaterial(q),w)};
 const P={def:{POKE:1}};
 MAT.clay=S({roughness:.66},P);
 MAT.gloss=S({roughness:.2,envMapIntensity:1.25},P);
 MAT.tiny=Lm({roughness:.7},{def:{POKE:1}});MAT.curb=Lm({roughness:.8},{});
 MAT.gold=S({roughness:.24,metalness:.35,envMapIntensity:1.5},{key:'gold',col:'',emi:'totalEmissiveRadiance+=diffuseColor.rgb*(.2+.5*uNight);'});MAT.water=waterMat();
 MAT.toy=S({roughness:.2,envMapIntensity:1.35},{});             // 움직이는 것들의 도장면
 MAT.matte=Lm({roughness:.72},{});
 MAT.fur=Lm({roughness:.95},{def:{RIM:'.85',AOK:'.5'},nrm:'{vec3 fq=vW*104.;vec3 fn=vec3(texture2D(uN,fq.xy*.11).b,texture2D(uN,fq.yz*.11+.3).b,texture2D(uN,fq.zx*.11+.6).b)-.5;normal=normalize(normal+fn*.17);}'});
 MAT.chrome=S({roughness:.22,metalness:1,envMapIntensity:1.3},{});
 MAT.rubber=Lm({roughness:.82},{});
 for(const [k,t,n,r] of[['brick','brick',1,.88],['wood','wood',.8,.72],['plaster','plaster',.8,.9],['shingle','shingle',1.2,.85],['tile','tile',1.1,.6],['stone','stone',1,.86]])MAT[k]=(k==='tile'||k==='shingle'?S:Lm)({map:TEX[t].map,normalMap:TEX[t].normalMap,normalScale:new THREE.Vector2(n,n),roughness:r},P);
 MAT.plank=S({map:TEX.wood.map,normalMap:TEX.wood.normalMap,roughness:.5},{});
 MAT.glass=S({roughness:.07,metalness:0,envMapIntensity:2.1},{def:{POKE:1},key:'glass',col:'float lit=step(.5,vColor.r);diffuseColor.rgb=vec3(.045,.07,.085);',emi:'totalEmissiveRadiance+=lit*uNight*vec3(2.7,1.25,.36)*(.65+.5*texture2D(uN,vW.xz*3.+vW.y*2.).g);'});
 MAT.screen=S({roughness:.05,envMapIntensity:1.8,transparent:true,opacity:.42},{});
 MAT.bulb=S({roughness:.4},{key:'bulb',col:'',emi:'totalEmissiveRadiance+=diffuseColor.rgb*(.12+uNight*4.5);'});
 MAT.glowy=S({roughness:.35},{key:'glowy',col:'',emi:'totalEmissiveRadiance+=diffuseColor.rgb*.42;'});
 const flat='vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;float faceDirection=1.;';
 MAT.leaf=Lm({map:TEX.leaf,alphaTest:.42,roughness:.78,side:THREE.DoubleSide,envMapIntensity:.7},{def:{POKE:1,SWAY:'.022'},key:'leaf',nbeg:flat,col:'{float n1=texture2D(uN,vW.xz*1.3+vW.y).r;diffuseColor.rgb*=.72+.5*n1;}',after:'{float bl=saturate(dot(normalize((viewMatrix*vec4(uSun,0.)).xyz),-normal)*.6+.3);reflectedLight.directDiffuse+=diffuseColor.rgb*uSunC*bl*.13;}'});
 MAT.frond=Lm({roughness:.8,side:THREE.DoubleSide},{def:{POKE:1,SWAY:'.03'},key:'frond',nbeg:flat});
 MAT.ice=S({roughness:.14,envMapIntensity:1.3},{key:'ice',def:{POKE:1},col:'{float n1=texture2D(uN,vW.xz*2.3+vW.y).r;diffuseColor.rgb*=.8+.35*n1;}',emi:'totalEmissiveRadiance+=diffuseColor.rgb*.07;'});
 MAT.fire=S({roughness:.6},{key:'fire',col:'',emi:'totalEmissiveRadiance+=diffuseColor.rgb*(1.3+uNight*1.6)*(.75+.35*sin(uT*9.+vW.x*31.)+.25*sin(uT*14.+vW.y*40.));'});
 MAT.blade=Lm({roughness:.85,side:THREE.DoubleSide,envMapIntensity:.6},{def:{SWAY:'.09'},key:'blade',nbeg:flat});
 for(const k in MAT)MAT[k].name=k;
}

/* ---------- 모형 조각을 모아 붙이는 통 ---------- */
const GEO={};
let LOW=false; // 큰 미로에서는 작게 보이는 조각을 성기게 깎는다
const prim=(k,f)=>GEO[k]||(GEO[k]=(()=>{const g=f();return{p:g.attributes.position.array,n:g.attributes.normal.array,u:g.attributes.uv?g.attributes.uv.array:null,i:g.index?g.index.array:null}})());
for(const [k,f] of[['cone',()=>new THREE.ConeGeometry(1,1,16)],['ear',()=>new THREE.ConeGeometry(1,1,14)],['cone4',()=>new THREE.ConeGeometry(.7,1,4,1).rotateY(Math.PI/4)]])prim(k,f);
function roundBox(w,h,d,r,k){
 const n=2*k+1,g=new THREE.BoxGeometry(1,1,1,n,n,n),p=g.attributes.position,q=g.attributes.normal,H=[w/2,h/2,d/2];
 for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],o=[],b=[];for(let a=0;a<3;a++){const j=Math.round((c[a]+.5)*n);if(j<=k){b[a]=-(H[a]-r);o[a]=-(1-j/k)}else{b[a]=H[a]-r;o[a]=(j-k-1)/k}}const l=Math.hypot(o[0],o[1],o[2])||1;p.setXYZ(i,b[0]+o[0]/l*r,b[1]+o[1]/l*r,b[2]+o[2]/l*r);q.setXYZ(i,o[0]/l,o[1]/l,o[2]/l)}
 return g;
}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3(),_s=new V3(),_n=new THREE.Matrix3();
class Buf{constructor(){this.n=0;this.k=0;this.cap=512;this.icap=1024;this.p=new Float32Array(1536);this.o=new Float32Array(1536);this.c=new Float32Array(1536);this.u=new Float32Array(1024);this.i=new Uint32Array(1024)}
 room(v,i){while(this.n+v>this.cap){this.cap*=2;for(const k of['p','o','c','u']){const a=new Float32Array(this.cap*(k==='u'?2:3));a.set(this[k]);this[k]=a}}while(this.k+i>this.icap){this.icap*=2;const a=new Uint32Array(this.icap);a.set(this.i);this.i=a}}}
class Batch{
 constructor(){this.b={};this.st=[new THREE.Matrix4()]}
 at(x,y,z,ry,s){const m=new THREE.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(0,ry||0,0)),typeof s==='object'?_s.set(s[0],s[1],s[2]):_s.set(s||1,s||1,s||1));this.st.push(this.st[this.st.length-1].clone().multiply(m));return this}
 turn(rx,ry,rz){const m=new THREE.Matrix4().makeRotationFromEuler(_e.set(rx,ry,rz));this.st.push(this.st[this.st.length-1].clone().multiply(m));return this}
 end(n){for(let i=0;i<(n||1);i++)this.st.pop();return this}
 // g 조각, x..z 자리, s 크기, r 회전, uv: 숫자면 실제 크기에 맞춘 무늬 배율
 put(mat,g,col,x,y,z,sx,sy,sz,rx,ry,rz,uv,vu){
  const B=this.b[mat]||(this.b[mat]=new Buf()),N=g.p.length/3,I=g.i?g.i.length:N;B.room(N,I);
  _m.compose(_p.set(x||0,y||0,z||0),_q.setFromEuler(_e.set(rx||0,ry||0,rz||0)),_s.set(sx,sy,sz)).premultiply(this.st[this.st.length-1]);_n.getNormalMatrix(_m);
  const e=_m.elements,q=_n.elements,c=lin(col),b=B.n;
  for(let i=0;i<N;i++){const X=g.p[i*3],Y=g.p[i*3+1],Z=g.p[i*3+2],a=g.n[i*3],h=g.n[i*3+1],d=g.n[i*3+2],o=(b+i)*3;
   B.p[o]=e[0]*X+e[4]*Y+e[8]*Z+e[12];B.p[o+1]=e[1]*X+e[5]*Y+e[9]*Z+e[13];B.p[o+2]=e[2]*X+e[6]*Y+e[10]*Z+e[14];
   let nx=q[0]*a+q[3]*h+q[6]*d,ny=q[1]*a+q[4]*h+q[7]*d,nz=q[2]*a+q[5]*h+q[8]*d;const l=1/(Math.hypot(nx,ny,nz)||1);B.o[o]=nx*l;B.o[o+1]=ny*l;B.o[o+2]=nz*l;
   B.c[o]=c.r;B.c[o+1]=c.g;B.c[o+2]=c.b;
   const t=(b+i)*2;if(uv){const ax=Math.abs(a),ay=Math.abs(h),az=Math.abs(d);if(ax>ay&&ax>az){B.u[t]=Z*sz*uv;B.u[t+1]=Y*sy*uv}else if(ay>az){B.u[t]=X*sx*uv;B.u[t+1]=Z*sz*uv}else{B.u[t]=X*sx*uv;B.u[t+1]=Y*sy*uv}if(vu)B.u[t]+=vu}else if(g.u){B.u[t]=g.u[i*2];B.u[t+1]=g.u[i*2+1]}
  }
  if(g.i)for(let i=0;i<I;i++)B.i[B.k+i]=b+g.i[i];else for(let i=0;i<I;i++)B.i[B.k+i]=b+i;
  B.n+=N;B.k+=I;return this;
 }
 box(mat,col,x,y,z,w,h,d,o){o=o||{};return this.put(mat,prim('box',()=>new THREE.BoxGeometry(1,1,1)),col,x,y,z,w,h,d,o.rx,o.ry,o.rz,o.uv,o.vu)}
 rbox(mat,col,x,y,z,w,h,d,r,o){o=o||{};r=Math.min(r,w/2.01,h/2.01,d/2.01);const f=v=>v.toFixed(3);return this.put(mat,prim('r'+f(w)+f(h)+f(d)+f(r)+(LOW?1:o.k||2),()=>roundBox(w,h,d,r,LOW?1:o.k||2)),col,x,y,z,1,1,1,o.rx,o.ry,o.rz,o.uv)}
 ball(mat,col,x,y,z,a,b,c,o){o=o||{};let k=o.md?4:o.xs?3:o.lo?0:o.hi?2:1;if(LOW)k=[4,5,1,3,4][k];return this.put(mat,prim('ball'+k,()=>new THREE.SphereGeometry(1,[9,18,28,5,7,13][k],[6,12,18,3,5,8][k])),col,x,y,z,a,b===undefined?a:b,c===undefined?a:c,o.rx,o.ry,o.rz)}
 cyl(mat,col,x,y,z,rt,rb,h,o){o=o||{};const n=LOW?Math.min(o.n||14,Math.max(8,(o.n||14)*.7|0)):o.n||14,k=(rb?rt/rb:1).toFixed(2);return this.put(mat,prim('cy'+n+k+(rb?1:0),()=>new THREE.CylinderGeometry(rb?rt/rb:1,rb?1:0,1,n,1)),col,x,y,z,rb||rt,h,rb||rt,o.rx,o.ry,o.rz,o.uv)}
 tor(mat,col,x,y,z,R,r,o){o=o||{};return this.put(mat,prim('to'+(r/R).toFixed(3)+(o.a||0)+LOW,()=>new THREE.TorusGeometry(1,r/R,LOW?5:8,LOW?14:22,o.a||TAU)),col,x,y,z,R,R,R,o.rx,o.ry,o.rz)}
 lathe(mat,col,key,pts,x,y,z,s,o){o=o||{};return this.put(mat,prim('la'+key+LOW,()=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),LOW?12:o.n||20)),col,x,y,z,s,s,s,o.rx,o.ry,o.rz)}
 ext(mat,col,key,f,dep,bev,x,y,z,s,o){o=o||{};return this.put(mat,prim('ex'+key,()=>{const h=new THREE.Shape();f(h);const g=new THREE.ExtrudeGeometry(h,{depth:dep,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:o.bs||3,curveSegments:o.cs||8});g.translate(0,0,-dep/2);return g}),col,x,y,z,s,s,s,o.rx,o.ry,o.rz)}
 // 세 점/네 점으로 된 면
 quad(mat,col,a,b,c,d,uv){const g={p:[...a,...b,...c,...d],n:[],u:uv||[0,0,1,0,1,1,0,1],i:[0,1,2,0,2,3]};const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(let i=0;i<4;i++)g.n.push(...n);return this.put(mat,g,col,0,0,0,1,1,1)}
 tri(mat,col,a,b,c,uv){return this.quad(mat,col,a,b,c,c,uv?[...uv,uv[4],uv[5]]:undefined)}
 tris(){let t=0;for(const k in this.b)t+=this.b[k].k/3;return t}
 done(o){o=o||{};const g=new THREE.Group();
  for(const k in this.b){const B=this.b[k],G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(B.p.slice(0,B.n*3),3));G.setAttribute('normal',new THREE.BufferAttribute(B.o.slice(0,B.n*3),3));G.setAttribute('color',new THREE.BufferAttribute(B.c.slice(0,B.n*3),3));G.setAttribute('uv',new THREE.BufferAttribute(B.u.slice(0,B.n*2),2));G.setIndex(new THREE.BufferAttribute(B.i.slice(0,B.k),1));
   const m=new THREE.Mesh(G,MAT[k]);m.castShadow=o.cast!==false&&!NOCAST[k];m.receiveShadow=true;m.name=k;g.add(m)}
  this.b={};return g}
}
const NOCAST={fire:1,screen:1,blade:1,tiny:1,water:1,curb:1};
// 움직이는 것은 그림자도 따로 매 순간 그린다(층 1)
const mover=g=>{g.traverse(o=>{if(o.isMesh){if(o.castShadow)o.layers.enable(1);o.castShadow=false}});return g};
const wipe=g=>{if(!g)return;g.traverse(o=>{if(o.geometry&&!o.userData.keep)o.geometry.dispose()});if(g.parent)g.parent.remove(g)};
