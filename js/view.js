/* ============================================================
   꼬마 미로 3D · 보이는 것: 하늘, 해, 카메라, 초점 흐림, 알갱이들
   ============================================================ */
/* 판마다 시간이 흐른다: 아침, 한낮, 오후, 노을, 밤 */
const TOD=[
 {n:'아침',az:-2.35,el:.72,sun:'#ffe3b4',si:2.5,sky:'#9fd0ea',gnd:'#9a9a62',hi:.44,env:.5,top:'#4a9fe0',hor:'#f4eee0',low:'#8fa06a',night:0,cloud:.22,ex:.92,bl:.22},
 {n:'한낮',az:-2.62,el:.98,sun:'#fff3dc',si:2.6,sky:'#a8d6f2',gnd:'#9a9a62',hi:.42,env:.5,top:'#2f8ad8',hor:'#cfeaf5',low:'#8fa06a',night:0,cloud:.3,ex:.88,bl:.2},
 {n:'오후',az:-.72,el:.74,sun:'#ffdba0',si:2.7,sky:'#a4cfe6',gnd:'#a3935c',hi:.42,env:.48,top:'#3f95dc',hor:'#e3f0f0',low:'#9a9a62',night:0,cloud:.22,ex:.92,bl:.24},
 {n:'노을',az:-.42,el:.46,sun:'#ff9d52',si:2.9,sky:'#b7a2cf',gnd:'#a06a4a',hi:.62,env:.62,top:'#5b69b5',hor:'#ffb27a',low:'#96684f',night:.35,cloud:.08,ex:1.18,bl:.34},
 {n:'밤',az:-2.2,el:.86,sun:'#8fb2ff',si:.82,sky:'#4a66b8',gnd:'#33406a',hi:.72,env:.4,top:'#14245a',hor:'#5a67a8',low:'#2a3558',night:1,cloud:.1,ex:1.16,bl:.8},
];
let ren,scene,cam,sun,hemi,dome,cv,Wd=1,Ht=1,Q=1,gl2=false,envs=[],post=null,tod=TOD[0];
const SKYV='varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const SKYF=`varying vec3 d;uniform vec3 top,hor,low,sc,sd;uniform float k,t,off,ni,au;uniform sampler2D n;float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}void main(){vec3 v=normalize(d);float h=v.y+off;vec3 c=mix(hor,top,pow(clamp(h,0.,1.),.55));c=mix(c,low,smoothstep(.0,-.12,h));float s=max(0.,dot(v,sd));c+=sc*(pow(s,k)*6.+pow(s,8.)*.25);if(h>0.){vec2 p=v.xz/(h+.22);float f=texture2D(n,p*.11+t*.0016).r*.6+texture2D(n,p*.31-t*.002).g*.4;c=mix(c,mix(vec3(1.),sc,.25)*dot(top+hor,vec3(.36)),smoothstep(.52,.74,f)*smoothstep(0.,.25,h)*.75*(1.-ni*.8));}
if(ni>.6&&h>.02){vec2 g=v.xz/(abs(v.y)+.35)*42.,ce=floor(g);float r=hs(ce);vec2 o=fract(g)-.5-(vec2(hs(ce+7.),hs(ce+13.))-.5)*.6;c+=vec3(.9,.95,1.)*step(.9,r)*smoothstep(.11,.0,length(o))*(.55+.45*sin(t*2.+r*90.))*1.6;
if(au>0.){float x=v.x*2.2+texture2D(n,vec2(v.x*.35+t*.004,.2)).r*1.3,y=v.y-.07-texture2D(n,vec2(v.x*.22-t*.003,.6)).g*.22;float ray=.45+.55*texture2D(n,vec2(x*.9+t*.006,.4)).b,b=smoothstep(0.,.1,y)*exp(-max(0.,y)*5.);c+=au*b*ray*mix(vec3(.12,1.,.55),vec3(.55,.25,1.),clamp(y*3.2,0.,1.))*.8;}}
gl_FragColor=vec4(c,1.);}`;
const skyMat=()=>new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()},low:{value:new THREE.Color()},sc:{value:new THREE.Color()},sd:{value:new V3(0,1,0)},k:{value:220},off:{value:0},ni:{value:0},au:{value:0},t:{value:0},n:{value:null}},vertexShader:SKYV,fragmentShader:SKYF});
const sunDir=t=>new V3(Math.cos(t.el)*Math.cos(t.az)*-1,Math.sin(t.el),-Math.cos(t.el)*Math.sin(t.az));
function paintSky(m,t){m.uniforms.top.value.copy(lin(t.top));m.uniforms.hor.value.copy(lin(t.hor));m.uniforms.low.value.copy(lin(t.low));m.uniforms.sc.value.copy(lin(t.sun));m.uniforms.sd.value.copy(sunDir(t));m.uniforms.ni.value=t.night;m.uniforms.au.value=t.au||0;m.uniforms.n.value=TEX.noise}

// 햇빛 그림자의 가장자리를 재는 횟수를 줄인다(17번에서 8번). 화면 대부분을 차지하는 땅에서 큰 차이가 난다
{const C=THREE.ShaderChunk,s=C.shadowmap_pars_fragment,a=s.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),b=s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
 if(a>0&&b>a){const q=[[-.33,-.12],[.18,-.42],[.45,.2],[-.1,.38],[-.82,.36],[-.52,-.8],[.72,-.66],[.34,.92]].map(p=>'texture2DCompare(shadowMap,shadowCoord.xy+vec2('+p[0].toFixed(2)+','+p[1].toFixed(2)+')*ts,shadowCoord.z)').join('+');C.shadowmap_pars_fragment=s.slice(0,a)+'#if defined( SHADOWMAP_TYPE_PCF )\n vec2 ts=shadowRadius/shadowMapSize;shadow=('+q+')*.125;\n '+s.slice(b)}}
function initView(canvas,q){
 cv=canvas;Q=q;ren=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
 gl2=ren.capabilities.isWebGL2;ANI=Math.min(8,ren.capabilities.getMaxAnisotropy());
 ren.outputEncoding=THREE.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.autoUpdate=false;ren.shadowMap.type=THREE.PCFShadowMap;ren.info.autoReset=true;
 scene=new THREE.Scene();scene.fog=new THREE.Fog('#ffffff',14,34);cam=new THREE.PerspectiveCamera(26,1,.5,60);
 sun=new THREE.DirectionalLight('#ffffff',2);sun.castShadow=true;scene.add(sun,sun.target);hemi=new THREE.HemisphereLight('#ffffff','#888888',.5);scene.add(hemi);
}
function initSky(){
 dome=new THREE.Mesh(new THREE.SphereGeometry(45,32,20),skyMat());dome.renderOrder=-10;dome.material.uniforms.off.value=.62;scene.add(dome);
 const pm=new THREE.PMREMGenerator(ren),s=new THREE.Scene(),d=new THREE.Mesh(new THREE.SphereGeometry(10,32,20),skyMat());d.material.uniforms.k.value=60;s.add(d);
 envs=TOD.map(t=>{paintSky(d.material,t);return pm.fromScene(s,.015).texture});pm.dispose();
}
function setTime(i,rad,P){
 const dy=P&&P.day&&P.day[i];tod=dy?Object.assign({},TOD[i],dy):TOD[i];const d=sunDir(tod);sun.position.copy(d).multiplyScalar(14);sun.color.copy(lin(tod.sun));sun.intensity=tod.si;hemi.color.copy(lin(tod.sky));hemi.groundColor.copy(lin(tod.gnd));hemi.intensity=tod.hi;
 scene.environment=envs[i];for(const k in MAT){const m=MAT[k];if(m.userData.e0===undefined)m.userData.e0=m.envMapIntensity;m.envMapIntensity=m.userData.e0*tod.env}
 
 paintSky(dome.material,tod);dome.material.uniforms.low.value.copy(lin(tod.hor));scene.fog.color.copy(lin(tod.hor)).multiplyScalar(.92);
 U.uAmb.value.copy(lin(tod.top)).lerp(lin(tod.hor),.55).multiplyScalar(tod.env*1.05);U.uNight.value=tod.night;U.uCloud.value=tod.cloud;U.uSun.value.copy(d);U.uSunC.value.copy(sun.color).multiplyScalar(tod.si);
 const c=sun.shadow.camera,S=[2048,3072,4096][Q];if(sun.shadow.mapSize.x!==S){sun.shadow.mapSize.set(S,S);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 c.left=c.bottom=-rad;c.right=c.top=rad;c.near=2;c.far=30;c.updateProjectionMatrix();ren.shadowMap.needsUpdate=true;
 const m=DS.c;m.left=m.bottom=-rad;m.right=m.top=rad;m.near=2;m.far=30;m.position.copy(sun.position);m.lookAt(0,0,0);m.updateProjectionMatrix();m.updateMatrixWorld();U.uDM.value.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse);
 sun.shadow.bias=-.0006;sun.shadow.normalBias=.012*rad/4;sun.shadow.radius=[1.2,2,2.6][Q];
 ren.toneMapping=post?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;ren.toneMappingExposure=tod.ex;
}
/* 움직이는 것들의 그림자 */
const DS={c:new THREE.OrthographicCamera(-1,1,1,-1,2,30),rt:null,m:null,cl:new THREE.Color()};DS.c.layers.set(1);
function moverShadow(){if(!DS.rt){DS.rt=new THREE.WebGLRenderTarget(Q>1?1536:1024,Q>1?1536:1024,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});DS.m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});U.uDS.value=DS.rt.texture}
 const f=scene.fog,a=ren.getClearAlpha();ren.getClearColor(DS.cl);scene.fog=null;U.uDS.value=null;scene.overrideMaterial=DS.m;ren.setRenderTarget(DS.rt);ren.setClearColor(0xffffff,1);ren.clear();ren.render(scene,DS.c);scene.overrideMaterial=null;ren.setRenderTarget(null);ren.setClearColor(DS.cl,a);scene.fog=f;U.uDS.value=DS.rt.texture}
/* ---------- 마지막 손질: 미니어처 사진처럼 가장자리 흐림, 빛 번짐, 색 ---------- */
class Post{
 constructor(){const h=THREE.HalfFloatType,o={type:h,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
  this.a=new THREE.WebGLRenderTarget(4,4,Object.assign({},o,{depthBuffer:true}));this.set();
  this.r=[0,1,2,3,4,5].map(()=>new THREE.WebGLRenderTarget(4,4,o));
  this.s=new THREE.Scene();this.c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.s.add(this.q);
  const M=(f,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D t;'+f});
  this.down=M('uniform vec2 p;uniform float th;void main(){vec3 c=(min(texture2D(t,v+p*vec2(-1.,-1.)).rgb,8.)+min(texture2D(t,v+p*vec2(1.,-1.)).rgb,8.)+min(texture2D(t,v+p*vec2(-1.,1.)).rgb,8.)+min(texture2D(t,v+p).rgb,8.))*.25;float l=max(c.r,max(c.g,c.b));c*=mix(1.,smoothstep(1.,2.,l),th);gl_FragColor=vec4(c,1.);}',{t:{value:null},p:{value:new THREE.Vector2()},th:{value:0}});
  this.blur=M('uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*.1964;c+=(texture2D(t,v+p*1.411).rgb+texture2D(t,v-p*1.411).rgb)*.2969;c+=(texture2D(t,v+p*3.294).rgb+texture2D(t,v-p*3.294).rgb)*.0945;c+=(texture2D(t,v+p*5.176).rgb+texture2D(t,v-p*5.176).rgb)*.0104;gl_FragColor=vec4(c,1.);}',{t:{value:null},p:{value:new THREE.Vector2()}});
  this.fin=M(`uniform sampler2D b1,b2,gw;uniform vec4 f;uniform float bl,ex,ni,aa;uniform vec2 px;
vec3 T3(vec2 u){vec3 c=texture2D(t,u).rgb;return c/(1.+max(c.r,max(c.g,c.b)));}float Lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 fxaa(vec2 u){vec3 m=T3(u);float a=Lu(T3(u-px)),b=Lu(T3(u+vec2(px.x,-px.y))),c=Lu(T3(u+vec2(-px.x,px.y))),d=Lu(T3(u+px)),e=Lu(m),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));if(hi-lo>max(.02,hi*.09)){vec2 q=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.008),k=1./(min(abs(q.x),abs(q.y))+r);q=clamp(q*k,-6.,6.)*px;vec3 A=.5*(T3(u+q*(-1./6.))+T3(u+q/6.)),B=A*.5+.25*(T3(u-q*.5)+T3(u+q*.5));float g=Lu(B);m=g<lo||g>hi?A:B;}return m/max(.02,1.-max(m.r,max(m.g,m.b)));}
vec3 aces(vec3 c){c*=ex/.6;mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(B*c,0.,1.);}
void main(){vec3 c=aa>.5?fxaa(v):texture2D(t,v).rgb;float k=clamp(smoothstep(f.x,f.y,v.y)+smoothstep(f.z,f.w,1.-v.y),0.,1.);vec3 h=texture2D(b1,v).rgb,q=texture2D(b2,v).rgb;c=mix(mix(c,h,smoothstep(0.,.45,k)),q,smoothstep(.4,1.,k));c+=texture2D(gw,v).rgb*bl;
c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.12+.06*ni);c=c*c*(3.-2.*c)*.22+c*.78;c=pow(c,vec3(1./2.2));vec2 e=v-.5;c*=1.-dot(e,e)*(.26+.2*ni);
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b1:{value:null},b2:{value:null},gw:{value:null},f:{value:new THREE.Vector4(2,3,2,3)},bl:{value:.3},ex:{value:1},ni:{value:0},aa:{value:0},px:{value:new THREE.Vector2()}});this.set();
 }
 set(){const n=gl2&&Q>1?4:0;if(this.a.samples!==n){this.a.dispose();this.a.samples=n}if(this.fin)this.fin.uniforms.aa.value=n?0:1}
 size(w,h){this.fin.uniforms.px.value.set(1/w,1/h);this.w=w;this.h=h;this.a.setSize(w,h);const s=v=>Math.max(2,v|0);[2,2,4,4,4,4].forEach((d,i)=>this.r[i].setSize(s(w/d),s(h/d)))}
 pass(m,src,dst,px,py,th){m.uniforms.t.value=src.texture;m.uniforms.p.value.set(px/src.width,py/src.height);if(m.uniforms.th)m.uniforms.th.value=th||0;this.q.material=m;ren.setRenderTarget(dst);ren.render(this.s,this.c)}
 draw(){const [a,b,c,d,g,h]=this.r;ren.setRenderTarget(this.a);ren.render(scene,cam);
  this.pass(this.down,this.a,a,.5,.5);this.pass(this.blur,a,b,1,0);this.pass(this.blur,b,a,0,1);
  this.pass(this.down,a,c,.5,.5);this.pass(this.blur,c,d,1.3,0);this.pass(this.blur,d,c,0,1.3);
  this.pass(this.down,a,g,.5,.5,1);this.pass(this.blur,g,h,1.2,0);this.pass(this.blur,h,g,0,1.2);this.pass(this.blur,g,h,2.6,0);this.pass(this.blur,h,g,0,2.6);
  const u=this.fin.uniforms;u.t.value=this.a.texture;u.b1.value=a.texture;u.b2.value=c.texture;u.gw.value=g.texture;u.bl.value=tod.bl;u.ex.value=tod.ex;u.ni.value=tod.night;this.q.material=this.fin;ren.setRenderTarget(null);ren.render(this.s,this.c)}
 free(){this.a.dispose();this.r.forEach(r=>r.dispose())}
}
const FOC=new THREE.Vector4(2,3,2,3);
function setQuality(q){Q=q;if(!post&&gl2)post=new Post();if(post)post.set()}
let RSC=1; // 느린 기기에서는 화질 단계를 낮추기 전에 그리는 크기부터 조금 줄인다
function resizeView(w,h){Wd=w;Ht=h;const d=window.devicePixelRatio||1,cap=[1.05,1.6,2][Q],mx=[.75e6,2.0e6,3.6e6][Q],r=Math.min(d,cap,Math.sqrt(mx/(w*h)));ren.setPixelRatio(Math.max(.6,r*RSC));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(post){const p=ren.getPixelRatio();post.size(Math.round(w*p),Math.round(h*p))}pts.forEach(p=>p.m.material.uniforms.H.value=h*ren.getPixelRatio()/2)}
let frame=0;
function drawView(){if(Q>1||frame++%2===0)moverShadow();dome.position.copy(cam.position);dome.material.uniforms.t.value=U.uT.value;if(post){post.fin.uniforms.f.value.copy(FOC);post.draw()}else{ren.setRenderTarget(null);ren.render(scene,cam)}}

/* ---------- 카메라 ---------- */
const pose=(p,t,f)=>({p:p.clone(),t:t.clone(),f:f||26});
const CM={a:null,b:null,t0:0,d:1,cur:pose(new V3(0,8,6),new V3())};
// 여러 점이 화면의 정해진 네모 안에 꽉 차게
function fitPose(P,rect,el,fov){
 const c=new THREE.PerspectiveCamera(fov,Wd/Ht,.5,60),t=new V3(0,0,0),v=new V3(),tn=Math.tan(fov*Math.PI/360);let d=9;
 const L=rect.l/Wd*2-1,R=rect.r/Wd*2-1,B=1-rect.b/Ht*2,T=1-rect.t/Ht*2;
 for(let i=0;i<40;i++){c.position.set(t.x,Math.sin(el)*d,t.z+Math.cos(el)*d);c.lookAt(t);c.updateMatrixWorld();let a=9,b=9,e=-9,f=-9;for(const p of P){v.copy(p).project(c);a=Math.min(a,v.x);e=Math.max(e,v.x);b=Math.min(b,v.y);f=Math.max(f,v.y)}
  const k=Math.max((e-a)/(R-L),(f-b)/(T-B)),ex=(a+e)/2-(L+R)/2,ey=lerp((b+f)/2-(B+T)/2,b-B,Wd>Ht?.75:.3);t.x+=ex*d*tn*Wd/Ht*.9;t.z-=ey*d*tn/Math.sin(el)*.9;d*=lerp(1,k,.8)}
 return pose(new V3(t.x,Math.sin(el)*d,t.z+Math.cos(el)*d),t,fov);
}
// 기차 한 칸과 거기 탄 친구가 머리끝까지 네모 안에 들어오게. 기차가 커지면 그만큼 물러난다
function wagPose(w,y0,ts,r,fov){
 const c=new THREE.PerspectiveCamera(fov,Wd/Ht,.05,60),el=.45,t=new V3(w.x,y0+.8*ts,w.z),v=new V3(),tn=Math.tan(fov*Math.PI/360),P=[];let d=4*ts+1;
 for(const x of[-.68,.66])for(const y of[0,1.68])for(const z of[-.42,.4])P.push(new V3(w.x+x*ts,y0+y*ts,w.z+z*ts));
 const L=r.l/Wd*2-1,R=r.r/Wd*2-1,B=1-r.b/Ht*2,T=1-r.t/Ht*2;
 for(let i=0;i<40;i++){c.position.set(t.x,t.y+Math.sin(el)*d,t.z+Math.cos(el)*d);c.lookAt(t);c.updateMatrixWorld();let a=9,b=9,e=-9,f=-9;for(const p of P){v.copy(p).project(c);a=Math.min(a,v.x);e=Math.max(e,v.x);b=Math.min(b,v.y);f=Math.max(f,v.y)}
  t.x+=((a+e)/2-(L+R)/2)*d*tn*Wd/Ht*.9;t.y+=((b+f)/2-(B+T)/2)*d*tn/Math.cos(el)*.9;d*=lerp(1,Math.max((e-a)/(R-L),(f-b)/(T-B)),.8)}
 return pose(new V3(t.x,t.y+Math.sin(el)*d,t.z+Math.cos(el)*d),t,fov);
}
function camTo(p,d,now){if(!d){CM.a=null;CM.cur=pose(p.p,p.t,p.f);return}CM.a=pose(CM.cur.p,CM.cur.t,CM.cur.f);CM.b=p;CM.t0=now;CM.d=d}
function camStep(now){const c=CM.cur;if(CM.a){const k=ease((now-CM.t0)/CM.d);c.p.lerpVectors(CM.a.p,CM.b.p,k);c.t.lerpVectors(CM.a.t,CM.b.t,k);c.f=lerp(CM.a.f,CM.b.f,k);if(k>=1)CM.a=null}cam.position.copy(c.p);if(Math.abs(cam.fov-c.f)>.01){cam.fov=c.f;cam.updateProjectionMatrix()}cam.lookAt(c.t);cam.updateMatrixWorld()}
const _v=new V3();
function toScreen(x,y,z){_v.set(x,y,z).project(cam);return[(_v.x+1)/2*Wd,(1-_v.y)/2*Ht]}
const _r=new THREE.Raycaster(),_c=new THREE.Vector2();
function toGround(px,py,y){_c.set(px/Wd*2-1,1-py/Ht*2);_r.setFromCamera(_c,cam);const o=_r.ray.origin,d=_r.ray.direction,k=(y-o.y)/d.y;return[o.x+d.x*k,o.z+d.z*k]}

/* ---------- 알갱이: 연기, 반짝임, 불꽃, 물방울 ---------- */
const pts=[];
class Pts{
 constructor(n,tex,add){this.n=n;this.i=0;this.d=[];const g=new THREE.BufferGeometry();this.P=new Float32Array(n*3);this.C=new Float32Array(n*4);this.S=new Float32Array(n);g.setAttribute('position',new THREE.BufferAttribute(this.P,3));g.setAttribute('col',new THREE.BufferAttribute(this.C,4));g.setAttribute('sz',new THREE.BufferAttribute(this.S,1));
  this.m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:{value:tex},H:{value:400}},vertexShader:'attribute vec4 col;attribute float sz;varying vec4 c;uniform float H;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(sz*H*projectionMatrix[1][1]/-m.z,200.);}',fragmentShader:'varying vec4 c;uniform sampler2D t;void main(){float a=texture2D(t,gl_PointCoord).a;gl_FragColor=vec4(c.rgb,c.a*a);}'}));this.m.frustumCulled=false;this.m.renderOrder=add?6:5;scene.add(this.m);pts.push(this)}
 // o: x,y,z,vx,vy,vz, s0,s1 크기, l 수명, c 색, a 진하기, g 중력, dr 공기저항
 add(o){o.t=0;const i=this.d.length<this.n?this.d.length:(this.i=(this.i+1)%this.n);this.d[i]=o}
 step(dt){let j=0;for(const o of this.d){o.t+=dt;if(o.t>o.l)continue;const f=Math.pow(o.dr||1,dt*60);o.vx*=f;o.vy=o.vy*f-(o.g||0)*dt;o.vz*=f;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.fl!==undefined&&o.y<o.fl)continue;const k=o.t/o.l,i=j*3,a=o.a*(k<.12?k/.12:1-(k-.12)/.88);this.P[i]=o.x;this.P[i+1]=o.y;this.P[i+2]=o.z;this.S[j]=lerp(o.s0,o.s1,k);this.C[j*4]=o.c.r*(o.b||1);this.C[j*4+1]=o.c.g*(o.b||1);this.C[j*4+2]=o.c.b*(o.b||1);this.C[j*4+3]=a;this.d[j++]=o}
  this.d.length=j;const g=this.m.geometry;g.setDrawRange(0,j);g.attributes.position.needsUpdate=g.attributes.col.needsUpdate=g.attributes.sz.needsUpdate=true}
}
// 색종이와 나뭇잎
class Paper{
 constructor(n){this.d=[];this.n=n;this.m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,.62),fx(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.5}),{key:'paper',col:'',emi:'totalEmissiveRadiance+=diffuseColor.rgb*.22;'}),n);this.m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);this.m.frustumCulled=false;this.m.count=0;scene.add(this.m)}
 add(o){if(this.d.length<this.n)this.d.push(o)}
 burst(x,y,z,n,cs,sp,s){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sp*(.3+Math.random()*.8);this.add({x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.7,vy:sp*(1.1+Math.random()*1.6),r:Math.random()*6,q:Math.random()*6,w:4+Math.random()*9,c:lin(any(cs)),s:s*(.7+Math.random()*.6),l:1.6+Math.random()*1.4})}}
 step(dt){this.d=this.d.filter(o=>(o.l-=dt)>0);this.d.forEach((o,i)=>{const f=Math.pow(.955,dt*60);o.vx*=f;o.vz*=f;o.vy=Math.max(-.55,o.vy*f-2.6*dt);if(o.y>.02){o.x+=(o.vx+Math.sin(o.l*5+o.q)*.12)*dt;o.z+=o.vz*dt;o.r+=o.w*dt;o.y=Math.max(.02,o.y+o.vy*dt)}const s=o.s*Math.min(1,o.l*2.5),flat=o.y<=.021;_m.compose(_p.set(o.x,o.y,o.z),_q.setFromEuler(_e.set(flat?-Math.PI/2:o.r,flat?0:o.q,flat?o.q:o.r*.6)),_s.set(s,s,s));this.m.setMatrixAt(i,_m);this.m.setColorAt(i,o.c)});this.m.count=this.d.length;this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true}
}
// 빈 테두리를 잘라 그림을 칸에 꽉 채운다
function crop(k){const w=k.width,h=k.height,d=k.getContext('2d').getImageData(0,0,w,h).data;let a=w,b=h,e=0,f=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>12){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}if(e<=a)return k;const c=document.createElement('canvas');c.width=w;c.height=h;const s=Math.min((w-8)/(e-a+1),(h-8)/(f-b+1)),W=(e-a+1)*s,H=(f-b+1)*s;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(k,a,b,e-a+1,f-b+1,(w-W)/2,h-4-H,W,H);return c}
/* ---------- 작은 초상화: 단추에 쓸 그림 ---------- */
let pr=null;
function portrait(obj,canvas,o){
 o=o||{};const S=canvas.width,S2=canvas.height;if(!pr){pr={s:new THREE.Scene(),c:new THREE.PerspectiveCamera(20,1,.1,60)};const l=new THREE.DirectionalLight('#fff1da',2.1);l.position.set(-3,5,5);pr.s.add(l,new THREE.HemisphereLight('#cfe6f5','#b59a72',.75))}
 pr.s.environment=envs[0];const lk=o.l||1;pr.s.children[0].intensity=2.1*lk;pr.s.children[1].intensity=.75*lk;const g=new THREE.Group();g.add(obj);g.rotation.set(o.rx===undefined?.18:o.rx,o.ry||0,0);pr.s.add(g);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),m=b.getCenter(new V3()),z=b.getSize(new V3()),as=S/S2,h=Math.max(z.y,z.x/as)*1.04,c=pr.c;c.aspect=as;c.fov=20;c.position.set(m.x,m.y,m.z+h/2/Math.tan(Math.PI/18)+z.z/2);c.lookAt(m);c.updateProjectionMatrix();
 g.position.z+=500;c.position.z+=500;const bz=U.uBend.value.z;U.uBend.value.z=0; // 마을 그늘 지도와 둥근 땅에서 멀리 떨어진 곳에서 찍는다
 const k=2,rt=new THREE.WebGLRenderTarget(S*k,S2*k);rt.texture.encoding=THREE.sRGBEncoding;const px=new Uint8Array(S*S2*k*k*4),nt=U.uNight.value,ev=[],cl=new THREE.Color(),ca=ren.getClearAlpha();ren.getClearColor(cl);U.uNight.value=.1;for(const q in MAT){ev.push(MAT[q].envMapIntensity);MAT[q].envMapIntensity=(MAT[q].userData.e0||1)*.55}
 const tm=ren.toneMapping;ren.setRenderTarget(rt);ren.setClearColor(0,0);ren.clear();ren.render(pr.s,c);ren.readRenderTargetPixels(rt,0,0,S*k,S2*k,px);ren.setRenderTarget(null);ren.setClearColor(cl,ca);ren.toneMapping=tm;U.uNight.value=nt;U.uBend.value.z=bz;Object.keys(MAT).forEach((q,i)=>MAT[q].envMapIntensity=ev[i]);rt.dispose();pr.s.remove(g);
 const x=canvas.getContext('2d'),d=x.createImageData(S,S2);for(let j=0;j<S2;j++)for(let i=0;i<S;i++){let r=0,e=0,f=0,a=0;for(let v=0;v<k;v++)for(let u=0;u<k;u++){const q=((S2*k-1-(j*k+v))*S*k+i*k+u)*4,w=px[q+3];r+=px[q]*w;e+=px[q+1]*w;f+=px[q+2]*w;a+=w}const q=(j*S+i)*4,w=a||1;d.data[q]=r/w;d.data[q+1]=e/w;d.data[q+2]=f/w;d.data[q+3]=a/(k*k)}x.putImageData(d,0,0);
 wipe(g);
}
