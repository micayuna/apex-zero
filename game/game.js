import * as THREE from 'three';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.42;
renderer.outputColorSpace=THREE.SRGBColorSpace;$('gl').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xc9a98e,0.00082);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,900);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

// ---------- procedural canvas textures ----------
function cnv(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t}
const R=(a,b)=>a+Math.random()*(b-a);
const asphaltTex=cnv(512,512,(g,w,h)=>{g.fillStyle='#34373f';g.fillRect(0,0,w,h);
 for(let i=0;i<26000;i++){const v=R(38,92)|0;g.fillStyle=`rgb(${v},${v+2},${v+6})`;g.fillRect(R(0,w),R(0,h),1.6,1.6)}
 for(let i=0;i<60;i++){g.fillStyle=`rgba(18,20,24,${R(.05,.2)})`;g.beginPath();g.ellipse(R(0,w),R(0,h),R(20,90),R(8,30),R(0,3),0,7);g.fill()}
 // damp sheen patches
 for(let i=0;i<26;i++){g.fillStyle=`rgba(150,170,200,${R(.03,.09)})`;g.beginPath();g.ellipse(R(0,w),R(0,h),R(30,110),R(6,18),0,0,7);g.fill()}
 // rubber racing line (u centre) + faded edge lines
 const grad=g.createLinearGradient(0,0,w,0);grad.addColorStop(.32,'rgba(0,0,0,0)');grad.addColorStop(.5,'rgba(10,10,12,.5)');grad.addColorStop(.68,'rgba(0,0,0,0)');
 g.fillStyle=grad;g.fillRect(0,0,w,h);
 g.fillStyle='rgba(232,232,226,.75)';g.fillRect(14,0,7,h);g.fillRect(w-21,0,7,h);
 g.fillStyle='rgba(60,62,66,.5)';for(let i=0;i<300;i++)g.fillRect(R(10,26),R(0,h),2,2),g.fillRect(R(w-26,w-10),R(0,h),2,2);});
const asphaltRough=cnv(256,256,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);
 for(let i=0;i<40;i++){g.fillStyle=`rgba(30,30,30,${R(.2,.55)})`;g.beginPath();g.ellipse(R(0,w),R(0,h),R(24,90),R(8,26),0,0,7);g.fill()}
 for(let i=0;i<9000;i++){const v=R(90,180)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R(0,w),R(0,h),1.5,1.5)}});
asphaltRough.colorSpace=THREE.NoColorSpace;
const grassTex=cnv(512,512,(g,w,h)=>{g.fillStyle='#5f7439';g.fillRect(0,0,w,h);
 for(let i=0;i<30000;i++){g.fillStyle=`rgb(${R(70,118)|0},${R(104,152)|0},${R(42,72)|0})`;g.fillRect(R(0,w),R(0,h),1.6,R(2,5))}
 for(let i=0;i<36;i++){g.fillStyle=`rgba(104,92,58,${R(.08,.22)})`;g.beginPath();g.ellipse(R(0,w),R(0,h),R(16,70),R(10,40),R(0,3),0,7);g.fill()}});
const gravelTex=cnv(256,256,(g,w,h)=>{g.fillStyle='#8b7f6d';g.fillRect(0,0,w,h);
 for(let i=0;i<12000;i++){const v=R(96,168)|0;g.fillStyle=`rgb(${v},${v-12},${v-30})`;g.beginPath();g.arc(R(0,w),R(0,h),R(.8,2.6),0,7);g.fill()}});
const kerbTex=cnv(64,256,(g,w,h)=>{for(let i=0;i<4;i++){g.fillStyle=i%2?'#f2eee4':'#c23a28';g.fillRect(0,i*64,w,64)}
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(40,36,32,${R(.05,.3)})`;g.fillRect(R(0,w),R(0,h),2,2)}});
const crowdTex=cnv(512,128,(g,w,h)=>{g.fillStyle='#2c313a';g.fillRect(0,0,w,h);
 const cols=['#e8d8b0','#5b8fd6','#e05a4a','#3fae7a','#f2f2f2','#9a6ae0','#ffb03a','#37b6d6'];
 for(let y=8;y<h;y+=11)for(let x=4;x<w;x+=9){g.fillStyle=cols[(Math.random()*cols.length)|0];
  g.beginPath();g.arc(x+R(-2,2),y,3.1,0,7);g.fill();g.fillRect(x-3,y+3,6,5)}});
function textTex(txt,sub,bg,fg){return cnv(1024,192,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.fillStyle=fg;g.textAlign='center';g.font='900 104px Arial';g.fillText(txt,w/2,sub?104:128);
 if(sub){g.font='700 40px Arial';g.fillStyle='#e8a33d';g.fillText(sub,w/2,162)}})}
function numTex(n,bg){return cnv(128,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#f4f2ec';
 g.beginPath();g.arc(64,64,46,0,7);g.fill();g.fillStyle='#16181d';g.font='900 62px Arial';g.textAlign='center';g.fillText(n,64,86)})}

const blobTex=cnv(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,4,64,64,62);
 gr.addColorStop(0,'rgba(0,0,0,.62)');gr.addColorStop(.65,'rgba(0,0,0,.34)');gr.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=gr;g.fillRect(0,0,w,h)});
function addBlob(parent,x,y,z,w,d,op=.85){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),
 new THREE.MeshBasicMaterial({map:blobTex,transparent:true,opacity:op,depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=2;parent.add(m);return m}
const glowTex=cnv(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,2,64,64,62);
 gr.addColorStop(0,'rgba(255,240,210,.9)');gr.addColorStop(.35,'rgba(255,205,140,.38)');gr.addColorStop(1,'rgba(255,190,120,0)');
 g.fillStyle=gr;g.fillRect(0,0,w,h)});
function addGlow(parent,x,y,z,scale,op=.8,color=0xffe2b0){const m=new THREE.Sprite(
 new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:op,depthWrite:false,
 blending:THREE.AdditiveBlending,color}));m.position.set(x,y,z);m.scale.setScalar(scale);
 m.renderOrder=5;parent.add(m);return m}
// ---------- sky, light, environment ----------
const sky=new THREE.Mesh(new THREE.SphereGeometry(760,32,18),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;void main(){float t=clamp(normalize(v).y,0.,1.);
 vec3 c=mix(vec3(1.02,.66,.36),vec3(.62,.62,.84),smoothstep(0.,.30,t));
 c=mix(c,vec3(.30,.50,.82),smoothstep(.25,.78,t));
 vec3 sd=normalize(vec3(-.72,.10,-.45));float s=max(dot(normalize(v),sd),0.);
 c+=vec3(1.,.55,.25)*pow(s,90.)*1.15+vec3(.9,.45,.2)*pow(s,7.)*.26;
 gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);
const pmrem=new THREE.PMREMGenerator(renderer);
{const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,14),sky.material.clone()));
 const sunBall=new THREE.Mesh(new THREE.SphereGeometry(4,12,8),new THREE.MeshBasicMaterial({color:0xffc98a}));
 sunBall.position.set(-34,5,-21);es.add(sunBall);
 const gnd=new THREE.Mesh(new THREE.CircleGeometry(48,24),new THREE.MeshBasicMaterial({color:0x3d4630}));
 gnd.rotation.x=-Math.PI/2;gnd.position.y=-2;es.add(gnd);
 scene.environment=pmrem.fromScene(es,.04).texture;}
const sun=new THREE.DirectionalLight(0xffb066,3.9);sun.position.set(-190,105,-120);
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-190;sun.shadow.camera.right=190;sun.shadow.camera.top=190;sun.shadow.camera.bottom=-190;
sun.shadow.camera.far=560;sun.shadow.bias=-0.0004;sun.shadow.normalBias=.03;scene.add(sun);
scene.add(new THREE.HemisphereLight(0xbdd2f2,0x66704a,.95));
const fill=new THREE.DirectionalLight(0xa9c2e8,.65);fill.position.set(140,90,160);scene.add(fill);

// ---------- track spline ----------
const PTS=[[-95,-12,0],[-35,-15,0],[35,-17,.4],[92,-12,1.4],[122,22,3],[108,62,4.2],[62,82,3.2],[22,64,2.2],[-14,86,2.6],[-54,72,4],[-94,88,5],[-126,52,3],[-118,8,1.2]]
 .map(p=>new THREE.Vector3(p[0],p[2],p[1]));
const curve=new THREE.CatmullRomCurve3(PTS,true,'catmullrom',.55);
const N=720,SMP=[];
for(let i=0;i<N;i++){const u=i/N,pos=curve.getPointAt(u),tan=curve.getTangentAt(u);tan.y*=.55;tan.normalize();
 const nor=new THREE.Vector3(-tan.z,0,tan.x).normalize();
 const ahead=curve.getTangentAt((u+6/N)%1),behind=curve.getTangentAt((u-6/N+1)%1);
 const curv=(Math.atan2(ahead.x,ahead.z)-Math.atan2(behind.x,behind.z));
 let c=curv;while(c>Math.PI)c-=2*Math.PI;while(c<-Math.PI)c+=2*Math.PI;
 SMP.push({u,pos,tan,nor,curv:c,line:clamp(c*26,-4.2,4.2)});}
const trackLen=curve.getLength(),HALF=7.2;
function sampleAt(s){const f=((s%1)+1)%1*N,i=Math.floor(f)%N,j=(i+1)%N,t=f-Math.floor(f);
 const A=SMP[i],B=SMP[j];return{pos:A.pos.clone().lerp(B.pos,t),tan:A.tan.clone().lerp(B.tan,t).normalize(),
 nor:A.nor.clone().lerp(B.nor,t).normalize(),curv:lerp(A.curv,B.curv,t),line:lerp(A.line,B.line,t)}}
function ribbon(off0,off1,y,mat,vRep=1,onlyCurv=0){const pos=[],uv=[],idx=[];let vi=0;
 for(let i=0;i<=N;i++){const s=SMP[i%N];
  if(onlyCurv&&Math.abs(s.curv)<onlyCurv){pos.push(0,-60,0,0,-60,0);uv.push(0,i/N*vRep,1,i/N*vRep);vi+=2;continue}
  const a=s.pos.clone().addScaledVector(s.nor,off0),b=s.pos.clone().addScaledVector(s.nor,off1);
  pos.push(a.x,a.y+y,a.z,b.x,b.y+y,b.z);uv.push(0,i/N*vRep,1,i/N*vRep);
  if(i<N){const k=vi;idx.push(k,k+1,k+2,k+1,k+3,k+2)}vi+=2}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);return m}
const std=(o)=>new THREE.MeshStandardMaterial(o);
function ribbonV(off,y0,y1,mat){const pos=[],uv=[],idx=[];let vi=0;
 for(let i=0;i<=N;i++){const s=SMP[i%N];const b=s.pos.clone().addScaledVector(s.nor,off);
  pos.push(b.x,b.y+y0,b.z,b.x,b.y+y1,b.z);uv.push(i/8,0,i/8,1);
  if(i<N)idx.push(vi,vi+1,vi+2,vi+1,vi+3,vi+2);vi+=2}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;scene.add(m);return m}
const dummy=new THREE.Object3D();
ribbon(-HALF-7,HALF+7,-.06,std({map:gravelTex,roughness:1}),90);                 // gravel trap
ribbon(-HALF,HALF,0,new THREE.MeshPhysicalMaterial({map:asphaltTex,roughnessMap:asphaltRough,
 roughness:.58,metalness:.05,envMapIntensity:1.0,clearcoat:.45,clearcoatRoughness:.38}),110);
ribbon(-HALF-1.15,-HALF,.035,std({map:kerbTex,roughness:.85}),160,.012);          // kerbs at corners
ribbon(HALF,HALF+1.15,.035,std({map:kerbTex,roughness:.85}),160,.012);
const armcoMat=std({color:0xa8b0b6,roughness:.34,metalness:.88,side:THREE.DoubleSide,envMapIntensity:1.1});
for(const sd of[-1,1]){ribbonV(sd*(HALF+7.6),.24,.5,armcoMat);ribbonV(sd*(HALF+7.6),.56,.82,armcoMat)}
{const posts=[];for(let i=0;i<N;i+=7)for(const sd of[-1,1])posts.push([SMP[i],sd]);
 const post=new THREE.InstancedMesh(new THREE.BoxGeometry(.14,.95,.14),
  std({color:0x5c646c,roughness:.5,metalness:.8}),posts.length);
 posts.forEach(([sm,sd],i)=>{const b=sm.pos.clone().addScaledVector(sm.nor,sd*(HALF+7.85));
  dummy.position.set(b.x,b.y+.47,b.z);dummy.rotation.set(0,Math.atan2(sm.tan.x,sm.tan.z),0);
  dummy.scale.setScalar(1);dummy.updateMatrix();post.setMatrixAt(i,dummy.matrix)});
 post.castShadow=true;scene.add(post)}
// start/finish chequers full width + 6 grid boxes
{const s=sampleAt(0);const tex=cnv(512,96,(g,w,h)=>{for(let y=0;y<3;y++)for(let x=0;x<16;x++){
   g.fillStyle=(x+y)%2?'#121419':'#ece9e1';g.fillRect(x*32,y*32,32,32)}
  for(let i=0;i<1800;i++){g.fillStyle=`rgba(30,30,34,${R(.04,.2)})`;g.fillRect(R(0,w),R(0,h),2,2)}});
 tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
 const geo=new THREE.PlaneGeometry(HALF*2,2.7);geo.rotateX(-Math.PI/2);
 const m=new THREE.Mesh(geo,std({map:tex,roughness:.55,envMapIntensity:.8}));
 m.rotation.y=Math.atan2(s.tan.x,s.tan.z);
 m.position.copy(s.pos);m.position.y+=.025;m.receiveShadow=true;scene.add(m);
 const lineMat=new THREE.MeshBasicMaterial({color:0xf2f0e8,transparent:true,opacity:.92});
 for(let row=0;row<3;row++)for(const col of[-1,1]){
  const gs=sampleAt(1-(14+row*8.4)/trackLen),lat=col*2.95;
  const grp=new THREE.Group();
  grp.position.copy(gs.pos).addScaledVector(gs.nor,lat);grp.position.y+=.03;
  grp.rotation.y=Math.atan2(gs.tan.x,gs.tan.z);
  const mk=(w,d,x,z)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d),lineMat);
   q.rotation.x=-Math.PI/2;q.position.set(x,0,z);grp.add(q)};
  mk(2.3,.16,0,1.85);mk(2.3,.16,0,-1.85);mk(.16,3.85,-1.08,0);mk(.16,3.85,1.08,0);
  scene.add(grp)}}
// ground, sea, hills
grassTex.repeat.set(46,46);
const ground=new THREE.Mesh(new THREE.CircleGeometry(560,48),std({map:grassTex,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.35;ground.receiveShadow=true;scene.add(ground);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(1500,420),
 new THREE.MeshPhysicalMaterial({color:0x1f7a9e,roughness:.09,metalness:.05,envMapIntensity:1.7,
 clearcoat:.7,clearcoatRoughness:.12}));
sea.rotation.x=-Math.PI/2;sea.position.set(-60,-.22,-335);scene.add(sea);
{const beach=new THREE.Mesh(new THREE.PlaneGeometry(1500,26),std({map:gravelTex,roughness:1}));
 beach.rotation.x=-Math.PI/2;beach.position.set(-60,-.16,-132);beach.receiveShadow=true;scene.add(beach);
 const cliffMat=std({map:gravelTex,color:0x9a8874,roughness:1});
 for(let i=0;i<26;i++){const cl=new THREE.Mesh(new THREE.DodecahedronGeometry(R(4,10),0),cliffMat);
  cl.position.set(-420+i*34+R(-8,8),R(-2.2,-.6),-146+R(-7,7));
  cl.scale.set(R(1.6,2.6),R(.34,.55),1.1);cl.rotation.set(R(0,3),R(0,3),0);
  cl.castShadow=cl.receiveShadow=true;scene.add(cl)}
 const glitter=new THREE.Mesh(new THREE.PlaneGeometry(150,330),
  new THREE.MeshBasicMaterial({map:glowTex,transparent:true,opacity:.5,depthWrite:false,
  blending:THREE.AdditiveBlending,color:0xffa050}));
 glitter.rotation.x=-Math.PI/2;glitter.rotation.z=.5;glitter.position.set(-255,-.12,-320);
 glitter.renderOrder=3;scene.add(glitter)}
for(let i=0;i<9;i++){const hill=new THREE.Mesh(new THREE.SphereGeometry(R(60,130),20,12),
 std({color:new THREE.Color().setHSL(.24,.42,R(.26,.36)),roughness:1}));
 const a=i/9*Math.PI*2+.4;let hx=Math.cos(a)*R(340,440),hz=Math.sin(a)*R(300,400);
 if(hz<-150)hz=-150-R(0,40),hx+=(hx<0?-260:260);
 hill.position.set(hx,-R(18,34),hz);hill.scale.y=.32;scene.add(hill)}
// ---------- trackside detail ----------
// tire walls (instanced stacks at corner outsides) + contact blobs
{const spots=[];for(let i=0;i<N;i+=3){const s=SMP[i];if(Math.abs(s.curv)>.015){
  const side=s.curv>0?-1:1;spots.push(s.pos.clone().addScaledVector(s.nor,side*(HALF+4.4)))}}
 const tire=new THREE.InstancedMesh(new THREE.CylinderGeometry(.44,.44,.36,16),
  std({color:0xffffff,roughness:.92}),spots.length*3);
 const blobI=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7,1.7),
  new THREE.MeshBasicMaterial({map:blobTex,transparent:true,opacity:.8,depthWrite:false}),spots.length);
 let k=0;const cDark=new THREE.Color(0x1b1c1f),cRed=new THREE.Color(0x8e2f24),cWhite=new THREE.Color(0xd8d2c6);
 spots.forEach((p,si)=>{for(let j=0;j<3;j++){dummy.position.set(p.x,p.y+.19+j*.37,p.z);
   dummy.rotation.set(0,R(0,3),0);dummy.scale.setScalar(1);dummy.updateMatrix();
   tire.setMatrixAt(k,dummy.matrix);
   tire.setColorAt(k,(si+j)%5===0?cRed:(si+j)%7===0?cWhite:cDark);k++}
  dummy.position.set(p.x,p.y+.03,p.z);dummy.rotation.set(-Math.PI/2,0,0);dummy.updateMatrix();
  blobI.setMatrixAt(si,dummy.matrix)});
 dummy.rotation.set(0,0,0);
 tire.castShadow=tire.receiveShadow=true;blobI.renderOrder=2;scene.add(tire,blobI)}
// layered cypress + coastal pine (no plain cones) + shrubs
{const spots=[];for(let i=0;i<420;i++){const a=R(0,Math.PI*2),r=R(145,330);
  const x=Math.cos(a)*r,z=Math.sin(a)*r*.82+26;
  if(z<-118)continue;
  if(SMP.some((s,j)=>j%10===0&&(s.pos.x-x)**2+(s.pos.z-z)**2<1150))continue;spots.push([x,z])}
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.22,2.2,7),
  std({color:0x4a3826,roughness:1}),spots.length);
 const layers=[];
 for(let L=0;L<3;L++)layers.push(new THREE.InstancedMesh(
  new THREE.SphereGeometry(1,10,8),std({color:0xffffff,roughness:1}),spots.length));
 const cA=new THREE.Color(0x2f6b34),cB=new THREE.Color(0x5d9a44),cC=new THREE.Color(0x24543a),tc=new THREE.Color();
 spots.forEach(([x,z],i)=>{const cypress=i%3===0,sc=R(.85,1.65),tilt=R(-.045,.045);
  dummy.position.set(x,1.0*sc-.3,z);dummy.scale.set(sc,sc,sc);dummy.rotation.set(tilt,R(0,3),tilt);
  dummy.updateMatrix();trunk.setMatrixAt(i,dummy.matrix);
  for(let L=0;L<3;L++){const t=L/2;
   if(cypress){dummy.position.set(x+tilt*L*2,(2.6+L*2.1)*sc-.3,z);
    dummy.scale.set(.88*sc*(1-t*.3),2.2*sc,.88*sc*(1-t*.3))}
   else{dummy.position.set(x+R(-.5,.5)*sc,(3.1+L*1.25)*sc-.3,z+R(-.5,.5)*sc);
    dummy.scale.set((2.35-L*.5)*sc,1.05*sc,(2.35-L*.5)*sc)}
   dummy.rotation.set(0,R(0,3),tilt);dummy.updateMatrix();
   layers[L].setMatrixAt(i,dummy.matrix);
   tc.copy(cypress?cC:cA).lerp(cB,Math.random()*.8);layers[L].setColorAt(i,tc)}});
 dummy.scale.setScalar(1);dummy.rotation.set(0,0,0);
 trunk.castShadow=true;layers.forEach(l=>{l.castShadow=true;scene.add(l)});scene.add(trunk);
 const bush=new THREE.InstancedMesh(new THREE.SphereGeometry(1,9,7),
  std({color:0xffffff,roughness:1}),260);let bi=0;
 for(let i=0;i<900&&bi<260;i++){const sm=SMP[(Math.random()*N)|0],sd=Math.random()<.5?-1:1;
  const p=sm.pos.clone().addScaledVector(sm.nor,sd*R(HALF+11,HALF+34));
  if(p.z<-118)continue;
  dummy.position.set(p.x,p.y+R(.1,.4),p.z);
  dummy.scale.set(R(.7,1.7),R(.55,1.05),R(.7,1.7));dummy.rotation.set(0,R(0,3),0);
  dummy.updateMatrix();bush.setMatrixAt(bi,dummy.matrix);
  tc.copy(cA).lerp(cB,Math.random());bush.setColorAt(bi,tc);bi++}
 bush.count=bi;bush.castShadow=true;scene.add(bush);dummy.scale.setScalar(1);dummy.rotation.set(0,0,0)}
// catch fence along main straight + posts
{const fenceTex=cnv(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(200,208,216,.85)';g.lineWidth=1.4;
  for(let i=-h;i<w;i+=12){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i+h,0);g.lineTo(i,h);g.stroke()}});
 fenceTex.repeat.set(60,1);
 const mat=new THREE.MeshBasicMaterial({map:fenceTex,transparent:true,side:THREE.DoubleSide,alphaTest:.08,opacity:.55});
 for(const side of[-1,1]){const pos=[],uv=[],idx=[];let vi=0;
  for(let i=0;i<=N;i+=4){const s=SMP[i%N];const b=s.pos.clone().addScaledVector(s.nor,side*(HALF+9.4));
   pos.push(b.x,b.y,b.z,b.x,b.y+2.6,b.z);uv.push(i/4,0,i/4,1);
   if(i<N)idx.push(vi,vi+1,vi+2,vi+1,vi+3,vi+2);vi+=2}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  scene.add(new THREE.Mesh(g,mat))}}
// floodlight poles with emissive heads (3 real spotlights)
const floodHeads=[];
[0.02,0.24,0.47,0.68,0.88].forEach((u,idx)=>{const s=sampleAt(u),side=idx%2?1:-1;
 const base=s.pos.clone().addScaledVector(s.nor,side*(HALF+13));
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.14,.2,13,8),std({color:0x565d64,roughness:.5,metalness:.8}));
 pole.position.set(base.x,base.y+6.5,base.z);pole.castShadow=true;scene.add(pole);
 const head=new THREE.Group();head.position.set(base.x,base.y+13,base.z);
 const box=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.1,.3),std({color:0x2c3036,roughness:.6,metalness:.6}));head.add(box);
 for(let r=0;r<2;r++)for(let c=0;c<4;c++){const lamp=new THREE.Mesh(new THREE.PlaneGeometry(.48,.36),
   new THREE.MeshBasicMaterial({color:0xfff2d8}));lamp.position.set(-.9+c*.6,-.26+r*.52,.17);head.add(lamp)}
 head.lookAt(s.pos.x,s.pos.y,s.pos.z);scene.add(head);floodHeads.push(head);
 addGlow(scene,base.x,base.y+13,base.z,4.4,.34);
 const pool=new THREE.Mesh(new THREE.CircleGeometry(15,26),
  new THREE.MeshBasicMaterial({map:glowTex,transparent:true,opacity:.17,depthWrite:false,
  blending:THREE.AdditiveBlending,color:0xffd9a0}));
 pool.rotation.x=-Math.PI/2;pool.position.set(s.pos.x,s.pos.y+.05,s.pos.z);
 pool.renderOrder=3;scene.add(pool);
 if(idx%2===0){const sp=new THREE.SpotLight(0xffe6c0,900,150,.62,.55,1.6);
  sp.position.copy(head.position);sp.target.position.copy(s.pos);scene.add(sp,sp.target)}});
// grandstand (tiered, roof on columns) + pit garages + marshal posts
function siteGroup(u,side,dist){const s=sampleAt(u);
 const base=s.pos.clone().addScaledVector(s.nor,side*(HALF+dist));
 const grp=new THREE.Group();grp.position.copy(base);grp.lookAt(s.pos.x,base.y,s.pos.z);
 scene.add(grp);addBlob(scene,base.x,base.y+.04,base.z,52,20,.55);return grp}
function grandstand(u,side,w,label){const grp=siteGroup(u,side,21);
 const concrete=std({color:0x7e858d,roughness:.9});
 for(let t=0;t<3;t++){const tier=new THREE.Mesh(new THREE.BoxGeometry(w,2.6,3.4),concrete);
  tier.position.set(0,1.6+t*2.5,-t*3.1);tier.castShadow=tier.receiveShadow=true;grp.add(tier);
  const crowd=new THREE.Mesh(new THREE.PlaneGeometry(w*.96,2.3),std({map:crowdTex,roughness:.95}));
  crowd.position.set(0,1.75+t*2.5,1.73-t*3.1);grp.add(crowd)}
 const base=new THREE.Mesh(new THREE.BoxGeometry(w,1.4,10.5),std({color:0x565e66,roughness:.85}));
 base.position.set(0,.7,-3);base.castShadow=base.receiveShadow=true;grp.add(base);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(w+3,.32,13),
  std({color:0x333a44,roughness:.45,metalness:.7,envMapIntensity:.9}));
 roof.position.set(0,10.6,-2.6);roof.rotation.x=.09;roof.castShadow=true;grp.add(roof);
 for(let i=0;i<6;i++){const col=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,9.4,8),
   std({color:0x9aa2a8,roughness:.4,metalness:.85}));
  col.position.set(-w/2+3+i*(w-6)/5,5.4,2.6);col.castShadow=true;grp.add(col)}
 if(label){const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w*.55,24),2.0),
   new THREE.MeshBasicMaterial({map:textTex(label,'','#10151f','#ffffff')}));
  sign.position.set(0,9.15,3.05);grp.add(sign)}
 return grp}
function pitBuilding(u,side){const grp=siteGroup(u,side,20);const W=44;
 const wall=std({color:0x8b9096,roughness:.82,metalness:.15});
 const body=new THREE.Mesh(new THREE.BoxGeometry(W,7.6,9),wall);
 body.position.set(0,3.8,-2);body.castShadow=body.receiveShadow=true;grp.add(body);
 const doorMat=std({color:0x22272e,roughness:.55,metalness:.6});
 const frameMat=std({color:0xd8d2c6,roughness:.6});
 for(let i=0;i<6;i++){const x=-W/2+4.4+i*7.1;
  const fr=new THREE.Mesh(new THREE.BoxGeometry(5.6,4.1,.18),frameMat);
  fr.position.set(x,2.05,2.56);grp.add(fr);
  const door=new THREE.Mesh(new THREE.BoxGeometry(5.2,3.8,.14),doorMat);
  door.position.set(x,1.95,2.66);grp.add(door);
  for(let r=0;r<4;r++){const slat=new THREE.Mesh(new THREE.BoxGeometry(5.2,.07,.05),
    std({color:0x39414a,roughness:.5,metalness:.7}));
   slat.position.set(x,.7+r*.85,2.75);grp.add(slat)}
  const lamp=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.22),
   new THREE.MeshBasicMaterial({color:0xffd9a0}));
  lamp.position.set(x,4.35,2.62);grp.add(lamp);addGlow(grp,x,4.35,2.9,3.4,.5)}
 const canopy=new THREE.Mesh(new THREE.BoxGeometry(W+2,.28,6.4),
  std({color:0x3a424c,roughness:.42,metalness:.75,envMapIntensity:.9}));
 canopy.position.set(0,5.15,4.4);canopy.rotation.x=.07;canopy.castShadow=true;grp.add(canopy);
 for(let i=0;i<7;i++){const col=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,5,8),
   std({color:0x9aa2a8,roughness:.4,metalness:.85}));
  col.position.set(-W/2+2+i*(W-4)/6,2.5,7.2);col.castShadow=true;grp.add(col)}
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(W*.9,1.7),
  std({color:0x1c2c3c,roughness:.08,metalness:.7,envMapIntensity:1.9,emissive:0x664411,emissiveIntensity:.35}));
 glass.position.set(0,6.45,2.56);grp.add(glass);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(20,1.8),
  new THREE.MeshBasicMaterial({map:textTex('PIT LANE','APEX ZERO CIRCUIT','#141a26','#f2f4f6')}));
 sign.position.set(0,7.05,2.62);grp.add(sign);
 const apron=new THREE.Mesh(new THREE.PlaneGeometry(W+6,10),
  new THREE.MeshPhysicalMaterial({map:asphaltTex,roughness:.45,envMapIntensity:1.0,clearcoat:.4}));
 apron.rotation.x=-Math.PI/2;apron.position.set(0,.03,7.5);apron.receiveShadow=true;grp.add(apron);
 const pitWall=new THREE.Mesh(new THREE.BoxGeometry(W+4,.95,.5),
  std({color:0xb9bdc2,roughness:.9}));
 pitWall.position.set(0,.48,12.6);pitWall.castShadow=pitWall.receiveShadow=true;grp.add(pitWall);
 const warm=new THREE.PointLight(0xffc98a,260,42,1.8);warm.position.set(0,4.6,6);grp.add(warm);
 return grp}
grandstand(.965,-1,46,'APEX ZERO');
pitBuilding(.045,-1);
grandstand(.52,1,34,'');grandstand(.20,-1,36,'KART GP');grandstand(.80,1,36,'COASTAL');
// marshal posts with orange marshal figures
[.18,.38,.58,.78].forEach(u=>{const s=sampleAt(u);
 const p=s.pos.clone().addScaledVector(s.nor,(u*10%2<1?1:-1)*(HALF+10.6));
 const grp=new THREE.Group();grp.position.copy(p);
 grp.rotation.y=Math.atan2(s.pos.x-p.x,s.pos.z-p.z);scene.add(grp);
 const hut=new THREE.Mesh(new THREE.BoxGeometry(2.4,2.5,2.0),std({color:0xd8d2c6,roughness:.85}));
 hut.position.y=1.25;hut.castShadow=hut.receiveShadow=true;grp.add(hut);
 const win=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.0),
  std({color:0x1c2c3c,roughness:.1,metalness:.6,envMapIntensity:1.6}));
 win.position.set(0,1.65,1.02);grp.add(win);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(2.9,.18,2.5),
  std({color:0x9c3126,roughness:.7}));roof.position.y=2.6;roof.castShadow=true;grp.add(roof);
 const bodyM=new THREE.Mesh(new THREE.CapsuleGeometry(.21,.55,4,10),
  std({color:0xd95f16,roughness:.85}));bodyM.position.set(1.7,.85,1.2);bodyM.castShadow=true;grp.add(bodyM);
 const headM=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),
  std({color:0xe8e6e0,roughness:.4}));headM.position.set(1.7,1.62,1.2);grp.add(headM);
 addBlob(grp,0,.03,0,4.4,4,.8);addBlob(grp,1.7,.04,1.2,1.1,1.1,.85)});
// start gantry: steel truss, LED housing with glow, branding
const ledMats=[],ledGlows=[];
{const s=sampleAt(0),grp=new THREE.Group();grp.position.copy(s.pos);
 grp.rotation.y=Math.atan2(s.tan.x,s.tan.z);
 const steel=std({color:0x59626c,roughness:.38,metalness:.88,envMapIntensity:1.1});
 const darkSteel=std({color:0x333a42,roughness:.45,metalness:.85});
 const tubeL=(a,b,r,mat=steel)=>{const d=b.clone().sub(a),len=d.length();
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),mat);
  m.position.copy(a).addScaledVector(d,.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  m.castShadow=true;grp.add(m);return m};
 const LX=HALF+1.9;
 for(const side of[-1,1]){for(const dz of[-.55,.55]){
   tubeL(new THREE.Vector3(side*LX,0,dz),new THREE.Vector3(side*LX,7.6,dz),.13)}
  for(let i=0;i<5;i++){const y0=i*1.52;
   tubeL(new THREE.Vector3(side*LX,y0,-.55),new THREE.Vector3(side*LX,y0+1.52,.55),.06,darkSteel);
   tubeL(new THREE.Vector3(side*LX,y0,.55),new THREE.Vector3(side*LX,y0+1.52,-.55),.06,darkSteel)}
  const foot=new THREE.Mesh(new THREE.BoxGeometry(1.5,.7,2.0),
   std({color:0x9aa0a6,roughness:.9}));
  foot.position.set(side*LX,.35,0);foot.castShadow=foot.receiveShadow=true;grp.add(foot);
  addBlob(grp,side*LX,.03,0,3,3.6,.8)}
 for(const dy of[6.55,7.75])for(const dz of[-.55,.55])
  tubeL(new THREE.Vector3(-LX,dy,dz),new THREE.Vector3(LX,dy,dz),.11);
 const nSeg=14;
 for(let i=0;i<nSeg;i++){const x0=-LX+i*(2*LX/nSeg),x1=-LX+(i+1)*(2*LX/nSeg);
  tubeL(new THREE.Vector3(x0,6.55,.55),new THREE.Vector3(x1,7.75,.55),.05,darkSteel);
  tubeL(new THREE.Vector3(x0,7.75,.55),new THREE.Vector3(x1,6.55,.55),.05,darkSteel);
  tubeL(new THREE.Vector3(x0,6.55,-.55),new THREE.Vector3(x1,7.75,-.55),.05,darkSteel);
  tubeL(new THREE.Vector3(x0,7.75,-.55),new THREE.Vector3(x1,6.55,-.55),.05,darkSteel)}
 const bannerTex=textTex('APEX ZERO','COASTAL TWILIGHT SPRINT','#10151f','#ffffff');
 for(const rz of[0,Math.PI]){const banner=new THREE.Mesh(new THREE.PlaneGeometry(15.5,2.15),
  new THREE.MeshBasicMaterial({map:bannerTex}));
  banner.position.set(0,7.12,rz?-.8:.8);banner.rotation.y=rz;grp.add(banner)}
 const housing=new THREE.Mesh(new THREE.BoxGeometry(6.6,1.05,.5),darkSteel);
 housing.position.set(0,5.55,0);housing.castShadow=true;grp.add(housing);
 for(let i=0;i<5;i++){const m=new THREE.MeshBasicMaterial({color:0x331111});ledMats.push(m);
  for(const dz of[.27,-.27]){const led=new THREE.Mesh(new THREE.CircleGeometry(.31,20),m);
   led.position.set(-2.4+i*1.2,5.55,dz);if(dz<0)led.rotation.y=Math.PI;grp.add(led)}
  ledGlows.push(addGlow(grp,-2.4+i*1.2,5.55,.55,2.0,0,0xff4433))}
 scene.add(grp)}
// braking boards 100 / 50 before hairpin & chicane
[.585,.625,.315,.345].forEach((u,i)=>{const s=sampleAt(u);
 const p=s.pos.clone().addScaledVector(s.nor,(i%2?1:-1)*(HALF+2.6));
 const board=new THREE.Mesh(new THREE.PlaneGeometry(2.0,1.45),
  new THREE.MeshBasicMaterial({map:textTex(i%2?'50':'100','','#f0eee8','#16181d'),side:THREE.DoubleSide}));
 board.position.set(p.x,p.y+1.35,p.z);board.lookAt(p.x-s.tan.x,p.y+1.35,p.z-s.tan.z);scene.add(board);addBlob(scene,p.x,p.y+.03,p.z,2.2,2.2,.7);
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.1,6),std({color:0x666,roughness:.6,metalness:.7}));
 post.position.set(p.x,p.y+.55,p.z);scene.add(post)});
// ERS item cells (pickups)
const items=[];
[.13,.30,.46,.63,.79,.93,.975].forEach(u=>{[-3.4,0,3.4].forEach((off,k)=>{if((Math.round(u*100)+k)%2)return;
 const s=sampleAt(u),p=s.pos.clone().addScaledVector(s.nor,off);
 const grp=new THREE.Group();grp.position.set(p.x,p.y+.75,p.z);
 const core=new THREE.Mesh(new THREE.OctahedronGeometry(.42),
  std({color:0xffb03a,emissive:0xcc6a00,emissiveIntensity:1.6,roughness:.25,metalness:.4}));
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.05,8,28),
  std({color:0xd8dee6,roughness:.3,metalness:.9,emissive:0x664411,emissiveIntensity:.7}));
 ring.rotation.x=Math.PI/2;grp.add(core,ring);scene.add(grp);
 items.push({grp,u,off,taken:0})})});


// ---------- final-leap density: banners, flags, cones, coast, clouds ----------
{const ads=[['APEX ZERO','#10151f','#ffffff'],['KART GP','#c23a28','#ffffff'],['ERS BOOST','#e8a33d','#171208'],['COASTAL SPRINT','#14506e','#ffffff'],['DRIFT ZONE','#17705c','#ffffff']];
 const mats=ads.map(a=>new THREE.MeshBasicMaterial({map:textTex(a[0],'',a[1],a[2]),side:THREE.DoubleSide}));
 const postI=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.06,1.5,6),std({color:0x8a929a,roughness:.5,metalness:.8}),160);
 let pi=0;
 for(let i=0;i<N;i+=9){const sm=SMP[i];if(sm.u<.07||sm.u>.93)continue;const side=(i/9)%2?1:-1;
  const p=sm.pos.clone().addScaledVector(sm.nor,side*(HALF+8.7));
  const bd=new THREE.Mesh(new THREE.PlaneGeometry(6.8,1.05),mats[(i/9|0)%mats.length]);
  bd.position.set(p.x,p.y+1.05,p.z);bd.rotation.y=Math.atan2(sm.tan.x,sm.tan.z)+(side>0?Math.PI/2:-Math.PI/2);
  scene.add(bd);
  for(const dx of[-3.6,3.6]){if(pi>=160)break;const q=p.clone().addScaledVector(sm.tan,dx);
   dummy.position.set(q.x,q.y+.72,q.z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);
   dummy.updateMatrix();postI.setMatrixAt(pi++,dummy.matrix)}}
 postI.count=pi;scene.add(postI);
 // colourful trackside flags on poles
 const flagCols=[0xe8452c,0xffb03a,0x37b6d6,0x3fae7a,0xf2f2f2,0x9a6ae0];
 const poleI=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.045,5.6,6),std({color:0xd8dee6,roughness:.4,metalness:.8}),72);
 let fi=0;
 for(let i=0;i<N&&fi<72;i+=20){const sm=SMP[i],side=(i/20)%2?1:-1;
  const p=sm.pos.clone().addScaledVector(sm.nor,side*(HALF+11.5));
  dummy.position.set(p.x,p.y+2.8,p.z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);
  dummy.updateMatrix();poleI.setMatrixAt(fi,dummy.matrix);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.05,6,1),
   std({color:flagCols[fi%6],roughness:.85,side:THREE.DoubleSide}));
  const pa=fl.geometry.attributes.position;
  for(let v=0;v<pa.count;v++)pa.setZ(v,Math.sin(pa.getX(v)*2.4)*.16);
  fl.geometry.computeVertexNormals();
  fl.position.set(p.x+Math.cos(fi)*.95,p.y+5.05,p.z+Math.sin(fi)*.95);
  fl.rotation.y=-fi;fl.castShadow=true;scene.add(fl);fi++}
 poleI.count=fi;scene.add(poleI);
 // orange cones marking corners + apexes
 const coneI=new THREE.InstancedMesh(new THREE.ConeGeometry(.30,.78,12),
  std({color:0xe8641c,roughness:.7}),180);let ci=0;
 for(let i=0;i<N&&ci<180;i+=6){const sm=SMP[i];if(Math.abs(sm.curv)<.010)continue;
  const side=sm.curv>0?1:-1,p=sm.pos.clone().addScaledVector(sm.nor,side*(HALF+1.9));
  dummy.position.set(p.x,p.y+.39,p.z);dummy.rotation.set(0,R(0,3),0);dummy.scale.setScalar(1);
  dummy.updateMatrix();coneI.setMatrixAt(ci++,dummy.matrix)}
 coneI.count=ci;coneI.castShadow=true;scene.add(coneI);
 // flower dots + bright shrubs near barriers
 const flI=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,7,6),std({color:0xffffff,roughness:.9}),320);
 const fc=[0xff5a7a,0xffd166,0xffffff,0x9a6ae0,0xff8a3a].map(c=>new THREE.Color(c));
 for(let i=0;i<320;i++){const sm=SMP[(Math.random()*N)|0],sd=Math.random()<.5?-1:1;
  const p=sm.pos.clone().addScaledVector(sm.nor,sd*R(HALF+9.8,HALF+16));
  dummy.position.set(p.x,p.y+.22,p.z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(R(.8,1.7));
  dummy.updateMatrix();flI.setMatrixAt(i,dummy.matrix);flI.setColorAt(i,fc[i%5])}
 scene.add(flI);dummy.scale.setScalar(1);
 // clouds: soft white sprite clusters filling the sky
 for(let i=0;i<42;i++){const a=R(0,Math.PI*2),r=R(330,620);
  addGlow(scene,Math.cos(a)*r,R(130,220),Math.sin(a)*r,R(150,260),R(.07,.15),0xffffff)}
 // lighthouse on the coast + sailboats + beach umbrellas: clear coastal objects
 const lh=new THREE.Group();lh.position.set(-168,0,-128);scene.add(lh);
 for(let i=0;i<5;i++){const seg=new THREE.Mesh(new THREE.CylinderGeometry(3.4-i*.32,3.7-i*.32,4.6,18),
   std({color:i%2?0xf2eee4:0xc23a28,roughness:.8}));
  seg.position.y=2.3+i*4.6;seg.castShadow=true;lh.add(seg)}
 const lampRoom=new THREE.Mesh(new THREE.CylinderGeometry(2.0,2.0,2.6,14),
  std({color:0x22303e,roughness:.25,metalness:.5,emissive:0xffc46b,emissiveIntensity:.9}));
 lampRoom.position.y=24.4;lh.add(lampRoom);
 const lhRoof=new THREE.Mesh(new THREE.ConeGeometry(2.7,2.4,14),std({color:0x2b2f36,roughness:.7}));
 lhRoof.position.y=26.9;lh.add(lhRoof);addGlow(lh,0,24.4,0,17,.75,0xffe2a8);
 addBlob(scene,-168,.05,-128,16,16,.6);
 for(let i=0;i<9;i++){const boat=new THREE.Group();
  boat.position.set(-330+i*78+R(-16,16),.1,-215-R(0,95));boat.rotation.y=R(-.5,.5);scene.add(boat);
  const hull=new THREE.Mesh(new THREE.BoxGeometry(7,1.3,2.2),std({color:[0xf2eee4,0xc23a28,0x14506e][i%3],roughness:.6}));
  hull.position.y=.6;boat.add(hull);
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,9,6),std({color:0x6b4a2c,roughness:.8}));
  mast.position.y=5;boat.add(mast);
  const sailGeo=new THREE.BufferGeometry();
  sailGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,1.2,0,0,9.2,0,3.6,1.2,0],3));
  sailGeo.setIndex([0,1,2]);sailGeo.computeVertexNormals();
  const sail=new THREE.Mesh(sailGeo,std({color:0xffffff,roughness:.85,side:THREE.DoubleSide}));
  boat.add(sail)}
 for(let i=0;i<26;i++){const um=new THREE.Mesh(new THREE.ConeGeometry(2.1,.8,10),
   std({color:flagCols[i%6],roughness:.85}));
  um.position.set(-320+i*25+R(-6,6),1.55,-124+R(-5,5));um.castShadow=true;scene.add(um);
  const up=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.6,5),std({color:0xd8d2c6,roughness:.8}));
  up.position.set(um.position.x,.8,um.position.z);scene.add(up)}
 // big corner billboards
 [[.30,'DRIFT ZONE','#17705c'],[.62,'HAIRPIN','#c23a28'],[.88,'FINAL LAP','#10151f']].forEach(([u,txt,bg])=>{
  const sm=sampleAt(u),p=sm.pos.clone().addScaledVector(sm.nor,(u*10%2<1?-1:1)*(HALF+17));
  const bb=new THREE.Mesh(new THREE.PlaneGeometry(19,3.6),
   new THREE.MeshBasicMaterial({map:textTex(txt,'APEX ZERO',bg,'#ffffff'),side:THREE.DoubleSide}));
  bb.position.set(p.x,p.y+5.2,p.z);bb.lookAt(sm.pos.x,p.y+5.2,sm.pos.z);scene.add(bb);
  for(const dx of[-7,7]){const q=p.clone().addScaledVector(sm.tan,dx);
   const post=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,5.4,7),std({color:0x59626c,roughness:.5,metalness:.8}));
   post.position.set(q.x,q.y+2.4,q.z);scene.add(post)}});
}

// ---------- kart model ----------
const DRIVERS=[{name:'YOU',num:7,body:0xb3231b,accent:0xf2f0ea,suit:0x23262c,helm:0xe8e6e0},
 {name:'MARCO',num:11,body:0x1d4e89,accent:0xffc46b,suit:0x1d4e89,helm:0xffc46b},
 {name:'SENA',num:3,body:0x17705c,accent:0xf2f0ea,suit:0x14352c,helm:0xf2f0ea},
 {name:'LUCA',num:24,body:0xd97c1e,accent:0x23262c,suit:0x3a2c1c,helm:0x23262c},
 {name:'IVAN',num:5,body:0x5b3a8a,accent:0xd8dee6,suit:0x2c2140,helm:0xd8dee6},
 {name:'REN',num:19,body:0x8a8f96,accent:0xb3231b,suit:0x33373d,helm:0xb3231b}];
function tube(a,b,r,mat){const d=b.clone().sub(a),len=d.length();
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),mat);
 m.position.copy(a).addScaledVector(d,.5);
 m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;return m}
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function makeKart(d){const g=new THREE.Group();g.rotation.order='YXZ';
 const paint=std({color:d.body,roughness:.26,metalness:.3,envMapIntensity:1.35});
 const accent=std({color:d.accent,roughness:.38,metalness:.2,envMapIntensity:1.0});
 const frame=std({color:0x2b2f36,roughness:.42,metalness:.85,envMapIntensity:.9});
 const rubber=std({color:0x141518,roughness:.96});
 const alloy=std({color:0xc2c9d1,roughness:.24,metalness:.96,envMapIntensity:1.45});
 const titanium=std({color:0xa8988a,roughness:.26,metalness:.96,envMapIntensity:1.55});
 const numMat=std({map:numTex(d.num,'#'+new THREE.Color(d.body).getHexString()),roughness:.38});
 // tubular KZ2 chassis + floor tray
 for(const sx of[-1,1]){g.add(tube(V3(sx*.33,.15,.82),V3(sx*.42,.15,-.74),.034,frame));
  g.add(tube(V3(sx*.42,.15,-.74),V3(sx*.34,.46,-1.0),.03,frame));
  g.add(tube(V3(sx*.33,.15,.82),V3(sx*.2,.36,1.06),.03,frame));
  g.add(tube(V3(sx*.38,.15,-.1),V3(sx*.38,.44,-.62),.026,frame))}
 g.add(tube(V3(-.33,.15,.82),V3(.33,.15,.82),.034,frame));
 g.add(tube(V3(-.42,.15,-.74),V3(.42,.15,-.74),.034,frame));
 const floor=new THREE.Mesh(new THREE.BoxGeometry(.8,.035,1.78),
  std({color:0x1e2126,roughness:.62,metalness:.5}));
 floor.position.set(0,.115,.02);floor.castShadow=true;g.add(floor);
 // front bumper loop + angled nose cone / fairing
 g.add(tube(V3(-.52,.2,1.08),V3(.52,.2,1.08),.032,frame));
 for(const sx of[-1,1])g.add(tube(V3(sx*.52,.2,1.08),V3(sx*.4,.17,.66),.03,frame));
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.44,24,16),paint);
 nose.scale.set(1.12,.5,1.55);nose.position.set(0,.3,.84);nose.rotation.x=.16;
 nose.castShadow=true;g.add(nose);
 const fairing=new THREE.Mesh(new THREE.SphereGeometry(.4,24,14),paint);
 fairing.scale.set(1.02,.78,.62);fairing.position.set(0,.5,.55);fairing.rotation.x=-.42;
 fairing.castShadow=true;g.add(fairing);
 const noseStripe=new THREE.Mesh(new THREE.BoxGeometry(.2,.05,1.05),accent);
 noseStripe.position.set(0,.5,.92);noseStripe.rotation.x=.16;g.add(noseStripe);
 const plate=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),numMat);
 plate.position.set(0,.46,1.47);plate.rotation.x=-.32;g.add(plate);
 // sculpted side pods (capsule) + stripe + number
 for(const sx of[-1,1]){const pod=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.72,6,14),paint);
  pod.rotation.x=Math.PI/2;pod.scale.set(1,.92,1);
  pod.position.set(sx*.53,.31,-.04);pod.castShadow=true;g.add(pod);
  const stripe=new THREE.Mesh(new THREE.CapsuleGeometry(.195,.7,4,12),accent);
  stripe.rotation.x=Math.PI/2;stripe.scale.set(.55,.4,1);
  stripe.position.set(sx*.6,.42,-.04);g.add(stripe);
  const np=new THREE.Mesh(new THREE.PlaneGeometry(.4,.4),numMat);
  np.position.set(sx*.725,.31,-.04);np.rotation.y=sx*Math.PI/2;g.add(np);
  g.add(tube(V3(sx*.62,.18,.52),V3(sx*.62,.18,-.62),.028,frame))}
 // rear bumper (wide steel loop) + number plate
 g.add(tube(V3(-.68,.3,-1.12),V3(.68,.3,-1.12),.036,frame));
 g.add(tube(V3(-.68,.52,-1.12),V3(.68,.52,-1.12),.03,frame));
 for(const sx of[-1,1]){g.add(tube(V3(sx*.68,.3,-1.12),V3(sx*.68,.52,-1.12),.028,frame));
  g.add(tube(V3(sx*.68,.34,-1.12),V3(sx*.42,.2,-.7),.028,frame))}
 const rearPlate=new THREE.Mesh(new THREE.PlaneGeometry(.4,.4),numMat);
 rearPlate.position.set(-.38,.42,-1.16);rearPlate.rotation.y=Math.PI;g.add(rearPlate);
 // bucket seat with side bolsters + headrest pad
 const seatMat=std({color:0x1b1d22,roughness:.88});
 const seatBase=new THREE.Mesh(new THREE.BoxGeometry(.54,.09,.58),seatMat);
 seatBase.position.set(0,.26,-.34);seatBase.castShadow=true;g.add(seatBase);
 const seatBack=new THREE.Mesh(new THREE.BoxGeometry(.56,.78,.1),seatMat);
 seatBack.position.set(0,.6,-.64);seatBack.rotation.x=.3;seatBack.castShadow=true;g.add(seatBack);
 for(const sx of[-1,1]){const bol=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.5,4,10),seatMat);
  bol.position.set(sx*.29,.55,-.56);bol.rotation.x=.3;g.add(bol)}
 const headPad=new THREE.Mesh(new THREE.BoxGeometry(.34,.2,.09),accent);
 headPad.position.set(0,.92,-.74);headPad.rotation.x=.3;g.add(headPad);
 // engine, airbox, radiator, curved titanium exhaust
 const engine=new THREE.Mesh(new THREE.BoxGeometry(.4,.38,.42),
  std({color:0x70767e,roughness:.36,metalness:.88,envMapIntensity:1.1}));
 engine.position.set(.2,.44,-.84);engine.castShadow=true;g.add(engine);
 const airbox=new THREE.Mesh(new THREE.CapsuleGeometry(.15,.22,4,12),
  std({color:0x22252b,roughness:.7}));
 airbox.rotation.z=Math.PI/2;airbox.position.set(-.24,.52,-.8);airbox.castShadow=true;g.add(airbox);
 const radiator=new THREE.Mesh(new THREE.BoxGeometry(.07,.44,.52),
  std({color:0x3c434c,roughness:.45,metalness:.8}));
 radiator.position.set(-.52,.48,-.34);radiator.rotation.z=.1;radiator.castShadow=true;g.add(radiator);
 const exhCurve=new THREE.CatmullRomCurve3([V3(.34,.52,-.98),V3(.5,.6,-1.14),
  V3(.52,.66,-1.34),V3(.44,.68,-1.52)]);
 const exh=new THREE.Mesh(new THREE.TubeGeometry(exhCurve,16,.052,10),titanium);
 exh.castShadow=true;g.add(exh);
 const muffler=new THREE.Mesh(new THREE.CylinderGeometry(.085,.098,.36,16),titanium);
 muffler.rotation.x=Math.PI/2;muffler.position.set(.43,.68,-1.6);muffler.castShadow=true;g.add(muffler);
 const flame=new THREE.Mesh(new THREE.ConeGeometry(.07,.42,10),
  new THREE.MeshBasicMaterial({color:0xff8a3a,transparent:true,opacity:0}));
 flame.rotation.x=-Math.PI/2;flame.position.set(.43,.68,-1.98);g.add(flame);
 // rear axle, bearings, brake disc + caliper, sprocket
 g.add(tube(V3(-.64,.25,-.8),V3(.64,.25,-.8),.034,alloy));
 for(const sx of[-1,1]){const brg=new THREE.Mesh(new THREE.BoxGeometry(.12,.2,.16),frame);
  brg.position.set(sx*.42,.3,-.8);g.add(brg)}
 const disc=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.024,22),alloy);
 disc.rotation.z=Math.PI/2;disc.position.set(-.32,.25,-.8);g.add(disc);
 const caliper=new THREE.Mesh(new THREE.BoxGeometry(.07,.13,.16),
  std({color:0xb3231b,roughness:.4,metalness:.5}));
 caliper.position.set(-.32,.38,-.8);g.add(caliper);
 const sprocket=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.02,22),
  std({color:0x8a6f3a,roughness:.35,metalness:.9}));
 sprocket.rotation.z=Math.PI/2;sprocket.position.set(.36,.25,-.8);g.add(sprocket);
 const brakeLight=new THREE.Mesh(new THREE.BoxGeometry(.32,.07,.04),
  new THREE.MeshBasicMaterial({color:0x550f0a}));
 brakeLight.position.set(.12,.55,-1.15);g.add(brakeLight);
 const brakeGlow=addGlow(g,.12,.55,-1.28,1.15,0,0xff3322);
 // wheels: slicks with sidewall ring + spoked alloy rims + hubs
 const wheels=[];
 function wheel(x,z,r,w){const grp=new THREE.Group();grp.position.set(x,r,z);
  const tyre=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,28),rubber);
  tyre.rotation.z=Math.PI/2;tyre.castShadow=true;grp.add(tyre);
  const shoulder=new THREE.Mesh(new THREE.TorusGeometry(r-.015,w*.32,8,28),rubber);
  shoulder.rotation.y=Math.PI/2;grp.add(shoulder);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(r*.6,r*.6,w+.02,20),alloy);
  rim.rotation.z=Math.PI/2;grp.add(rim);
  for(let i=0;i<5;i++){const spoke=new THREE.Mesh(new THREE.BoxGeometry(w+.03,r*1.02,.06),
    std({color:0x3a4048,roughness:.35,metalness:.9}));
   spoke.rotation.x=i/5*Math.PI;grp.add(spoke)}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,w+.06,10),frame);
  hub.rotation.z=Math.PI/2;grp.add(hub);
  g.add(grp);wheels.push(grp);return grp}
 const wFL=wheel(-.56,.74,.21,.2),wFR=wheel(.56,.74,.21,.2);
 wheel(-.62,-.8,.27,.32);wheel(.62,-.8,.27,.32);
 for(const sx of[-1,1])g.add(tube(V3(sx*.3,.3,.74),V3(sx*.56,.21,.74),.026,frame));
 // steering column + wheel (rotates with forearms/gloves)
 g.add(tube(V3(0,.36,.44),V3(0,.63,.13),.027,frame));
 const steer=new THREE.Group();steer.position.set(0,.65,.11);steer.rotation.x=-.92;
 const rimT=new THREE.Mesh(new THREE.TorusGeometry(.175,.03,10,30),
  std({color:0x1b1d22,roughness:.82}));
 rimT.castShadow=true;steer.add(rimT);
 steer.add(new THREE.Mesh(new THREE.BoxGeometry(.33,.045,.03),alloy));
 const spokeV=new THREE.Mesh(new THREE.BoxGeometry(.045,.3,.03),alloy);steer.add(spokeV);
 g.add(steer);
 // driver: rounded torso/shoulders, arms to wheel, legs, aero helmet
 const driver=new THREE.Group();g.add(driver);
 const suit=std({color:d.suit,roughness:.86});
 const suitAccent=std({color:d.body,roughness:.8});
 const hips=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12),suit);
 hips.scale.set(1.05,.75,1);hips.position.set(0,.4,-.4);driver.add(hips);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.225,.36,6,16),suit);
 torso.position.set(0,.7,-.43);torso.rotation.x=.34;torso.castShadow=true;driver.add(torso);
 const chest=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12),suit);
 chest.scale.set(1.12,.82,.9);chest.position.set(0,.86,-.36);chest.castShadow=true;driver.add(chest);
 const chestStripe=new THREE.Mesh(new THREE.BoxGeometry(.34,.11,.07),accent);
 chestStripe.position.set(0,.84,-.17);chestStripe.rotation.x=.34;driver.add(chestStripe);
 const armGroup=new THREE.Group();armGroup.position.set(0,.65,.11);driver.add(armGroup);
 for(const sx of[-1,1]){
  const shoulder=new THREE.Mesh(new THREE.SphereGeometry(.115,12,10),suitAccent);
  shoulder.position.set(sx*.26,.9,-.36);driver.add(shoulder);
  driver.add(tube(V3(sx*.26,.9,-.36),V3(sx*.33,.7,-.1),.078,suit));
  const elbow=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8),suit);
  elbow.position.set(sx*.33,.7,-.1);driver.add(elbow);
  const fore=tube(V3(sx*.33,.05,-.21),V3(sx*.155,-.01,-.01),.066,suit);
  armGroup.add(fore);
  const glove=new THREE.Mesh(new THREE.SphereGeometry(.078,12,10),
   std({color:0x1b1d22,roughness:.9}));
  glove.scale.set(1,.85,1.25);glove.position.set(sx*.155,-.01,.01);armGroup.add(glove);
  driver.add(tube(V3(sx*.16,.36,-.32),V3(sx*.21,.34,.24),.095,suit));
  driver.add(tube(V3(sx*.21,.34,.24),V3(sx*.2,.24,.46),.075,suit));
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.13,.1,.3),
   std({color:0x1b1d22,roughness:.9}));
  boot.position.set(sx*.2,.22,.52);driver.add(boot)}
 const helmet=new THREE.Group();helmet.position.set(0,1.13,-.36);
 const shell=new THREE.Mesh(new THREE.SphereGeometry(.22,26,20),
  std({color:d.helm,roughness:.16,metalness:.18,envMapIntensity:1.6}));
 shell.scale.set(.94,1.02,1.1);shell.castShadow=true;helmet.add(shell);
 const helmStripe=new THREE.Mesh(new THREE.SphereGeometry(.224,26,8,0,Math.PI*2,0,.72),paint);
 helmStripe.scale.copy(shell.scale);helmet.add(helmStripe);
 const chin=new THREE.Mesh(new THREE.SphereGeometry(.17,18,12),
  std({color:d.helm,roughness:.2,metalness:.15,envMapIntensity:1.4}));
 chin.scale.set(.92,.62,1.05);chin.position.set(0,-.11,.1);helmet.add(chin);
 const visor=new THREE.Mesh(new THREE.SphereGeometry(.205,26,12,-.88,1.76,1.02,.78),
  std({color:0x0d1420,roughness:.04,metalness:.92,envMapIntensity:2.4}));
 visor.scale.copy(shell.scale);visor.position.z=.038;helmet.add(visor);
 const spoiler=new THREE.Mesh(new THREE.BoxGeometry(.2,.035,.16),paint);
 spoiler.position.set(0,.13,-.22);spoiler.rotation.x=-.25;helmet.add(spoiler);
 driver.add(helmet);
 // soft dark contact shadow (AO blob) under kart + each tyre
 addBlob(g,0,.018,-.1,2.05,3.35,.95);
 for(const[wx,wz]of[[-.56,.74],[.56,.74],[-.62,-.8],[.62,-.8]])
  addBlob(g,wx,.022,wz,.72,.95,.9);
 g.scale.setScalar(1.22);scene.add(g);
 return{grp:g,wheels,wFL,wFR,steer,armGroup,driver,helmet,flame,brakeLight,brakeGlow}}

// ---------- race state ----------
const LAPS=3;
const racers=DRIVERS.map((d,i)=>{const k=makeKart(d);
 return{...k,d,isPlayer:i===0,s:0,lat:0,speed:0,heading:0,pos:new THREE.Vector3(),
  lap:1,prog:0,finished:0,best:0,lapStart:0,skill:R(.93,1.0),phase:R(0,6.28),ers:0,boost:0}});
const player=racers[0];
let mode='title',raceTime=0,countT=0,paused=false,shake=0,driftHeat=0,slip=0;
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;
 if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(e.code==='KeyR'){if(mode==='finish')startRace();else if(mode==='race')resetKart()}
 if(e.code==='KeyP'||e.code==='Escape')togglePause();
 if(e.code==='KeyE'&&mode==='race'&&player.ers>0){player.ers--;player.boost=Math.max(player.boost,1.6);beep(880,.12)}
 if(e.code==='Enter'&&mode==='title')startRace()});
addEventListener('keyup',e=>keys[e.code]=false);
for(const[id,code]of[['tL','ArrowLeft'],['tR','ArrowRight'],['tU','ArrowUp'],['tD','ArrowDown']]){
 const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true});
 el.addEventListener('pointerup',()=>keys[code]=false);el.addEventListener('pointerleave',()=>keys[code]=false)}
function gridPlace(){racers.forEach((r,i)=>{const row=Math.floor(i/2),col=i%2;
 r.s=1-(14+row*8.4)/trackLen;r.lat=(col?2.95:-2.95);r.speed=0;r.lap=1;r.prog=-(14+row*8.4)/trackLen;r.lastS=r.s;r.lapStart=0;
 r.finished=0;r.best=0;r.ers=0;r.boost=0;placeOnTrack(r)})}
function placeOnTrack(r){const sm=sampleAt(r.s);
 r.pos.copy(sm.pos).addScaledVector(sm.nor,r.lat);r.heading=Math.atan2(sm.tan.x,sm.tan.z);
 r.grp.position.copy(r.pos);
 r.grp.rotation.set(clamp(-Math.asin(clamp(sm.tan.y,-1,1)),-.09,.09),r.heading,0)}
function nearestS(pos,guess){let best=guess,bd=1e9;
 for(let k=-46;k<=46;k++){const i=((Math.round(guess*N)+k)%N+N)%N,s=SMP[i];
  const d=(s.pos.x-pos.x)**2+(s.pos.z-pos.z)**2;if(d<bd){bd=d;best=i/N}}
 return best}
function resetKart(){const sm=sampleAt(player.s);
 player.pos.copy(sm.pos).addScaledVector(sm.nor,clamp(player.lat,-4,4));
 player.heading=Math.atan2(sm.tan.x,sm.tan.z);player.speed=Math.min(player.speed,8);shake=.25}
function startRace(){gridPlace();mode='count';countT=3.999;raceTime=0;driftHeat=0;
 $('title').style.display='none';$('podium').style.display='none';initAudio();
 setLeds(0x331111,0)}
function setLeds(color,glowOp){ledMats.forEach(m=>m.color.set(color));
 ledGlows.forEach(gl=>{gl.material.color.set(color);gl.material.opacity=glowOp})}
function togglePause(){if(mode!=='race')return;paused=!paused;
 $('pauseBtn').textContent=paused?'RESUME':'PAUSE';$('msg').textContent=paused?'PAUSED':''}
$('raceBtn').onclick=startRace;$('again').onclick=startRace;$('pauseBtn').onclick=togglePause;
// ---------- audio (WebAudio synth) ----------
let AC=null,engOsc,engOsc2,engGain,skidGain,windGain,muted=false;
function initAudio(){if(AC){AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 engGain=AC.createGain();engGain.gain.value=0;engGain.connect(AC.destination);
 engOsc=AC.createOscillator();engOsc.type='sawtooth';
 engOsc2=AC.createOscillator();engOsc2.type='square';
 const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;
 engOsc.connect(f);engOsc2.connect(f);f.connect(engGain);engOsc.start();engOsc2.start();
 const noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),ch=noiseBuf.getChannelData(0);
 for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
 function noiseSrc(freq,type){const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;
  const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=freq;
  const gn=AC.createGain();gn.gain.value=0;src.connect(fl);fl.connect(gn);gn.connect(AC.destination);src.start();return gn}
 skidGain=noiseSrc(900,'bandpass');windGain=noiseSrc(500,'lowpass')}
function beep(freq,dur=.18){if(!AC||muted)return;const o=AC.createOscillator(),g=AC.createGain();
 o.frequency.value=freq;o.connect(g);g.connect(AC.destination);
 g.gain.setValueAtTime(.16,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);
 o.start();o.stop(AC.currentTime+dur)}
$('muteBtn').onclick=()=>{muted=!muted;$('muteBtn').textContent=muted?'SOUND OFF':'SOUND ON';
 if(engGain)engGain.gain.value=0};
// ---------- particles: tire smoke / mist + skidmarks ----------
const PMAX=420,pPos=new Float32Array(PMAX*3),partVel=[],pLife=new Float32Array(PMAX);let pIdx=0;
for(let i=0;i<PMAX;i++){partVel.push(new THREE.Vector3());pPos[i*3+1]=-50}
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
const smokeTex=cnv(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,2,32,32,30);
 gr.addColorStop(0,'rgba(235,238,242,.55)');gr.addColorStop(1,'rgba(235,238,242,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const points=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.46,map:smokeTex,transparent:true,
 opacity:.3,depthWrite:false,color:0xdfe6ee}));
points.frustumCulled=false;scene.add(points);
function puff(p,v,life=1){const i=pIdx++%PMAX;pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;
 partVel[i].copy(v);pLife[i]=life}
const skidMat=new THREE.MeshBasicMaterial({color:0x0c0d10,transparent:true,opacity:.34,depthWrite:false});
const skids=[];
function skidMark(p,heading){if(skids.length>260){const old=skids.shift();scene.remove(old);old.geometry.dispose()}
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.26,1.05),skidMat);
 m.rotation.x=-Math.PI/2;m.rotation.z=-heading;m.position.set(p.x,p.y+.015,p.z);
 scene.add(m);skids.push(m)}
// ---------- minimap ----------
const mapC=$('map').getContext('2d');
let mapBox={minX:1e9,maxX:-1e9,minZ:1e9,maxZ:-1e9};
SMP.forEach(s=>{mapBox.minX=Math.min(mapBox.minX,s.pos.x);mapBox.maxX=Math.max(mapBox.maxX,s.pos.x);
 mapBox.minZ=Math.min(mapBox.minZ,s.pos.z);mapBox.maxZ=Math.max(mapBox.maxZ,s.pos.z)});
function drawMap(){const w=150,h=112;mapC.clearRect(0,0,w,h);
 const sx=x=>8+(x-mapBox.minX)/(mapBox.maxX-mapBox.minX)*(w-16);
 const sz=z=>8+(z-mapBox.minZ)/(mapBox.maxZ-mapBox.minZ)*(h-16);
 mapC.strokeStyle='rgba(238,242,246,.9)';mapC.lineWidth=3;mapC.lineJoin='round';mapC.beginPath();
 SMP.forEach((s,i)=>{if(i%6)return;const x=sx(s.pos.x),y=sz(s.pos.z);i?mapC.lineTo(x,y):mapC.moveTo(x,y)});
 mapC.closePath();mapC.stroke();
 for(const r of racers){mapC.fillStyle='#'+new THREE.Color(r.d.body).getHexString();
  mapC.strokeStyle=r.isPlayer?'#ffd166':'#10131a';mapC.lineWidth=r.isPlayer?2.4:1.2;
  mapC.beginPath();mapC.arc(sx(r.pos.x),sz(r.pos.z),r.isPlayer?4.4:3.4,0,7);mapC.fill();mapC.stroke()}}
const fmt=t=>{if(t==null||t<=0&&mode==='title')return'0:00.000';const m=Math.floor(t/60),s=t-m*60;
 return m+':'+s.toFixed(3).padStart(6,'0')};

// ---------- physics / AI ----------
let pVel=new THREE.Vector3(),steerVis=0,lastCount=4;
function stepPlayer(dt){const up=keys.KeyW||keys.ArrowUp,down=keys.KeyS||keys.ArrowDown;
 const left=keys.KeyA||keys.ArrowLeft,right=keys.KeyD||keys.ArrowRight;
 const driftKey=keys.Space||keys.ShiftLeft||keys.ShiftRight;
 const sm=sampleAt(player.s);
 const offTrack=Math.abs(player.lat)>HALF+.4;
 const onKerb=Math.abs(player.lat)>HALF-.4&&Math.abs(player.lat)<HALF+1.3&&Math.abs(sm.curv)>.012;
 // slipstream: rival ahead within cone
 slip=0;for(const r of racers){if(r.isPlayer)continue;
  const rel=r.pos.clone().sub(player.pos),dist=rel.length();
  const fwd=V3(Math.sin(player.heading),0,Math.cos(player.heading));
  if(dist>3&&dist<17&&rel.normalize().dot(fwd)>.93)slip=1}
 const top=(offTrack?17:38)+(player.boost>0?9:0)+(slip?3.4:0);
 let accel=0;
 if(up)accel=15*(1-player.speed/46)+(player.boost>0?11:0)+(slip?2.6:0);
 if(down)accel=player.speed>1?-24:-8;
 player.speed+=accel*dt;
 player.speed-=player.speed*(offTrack?.55:.16)*dt;
 if(!up&&!down)player.speed-=player.speed*.3*dt;
 player.speed=clamp(player.speed,-9,top+6);
 if(player.boost>0)player.boost-=dt;
 const steerIn=(left?1:0)-(right?1:0);
 steerVis=lerp(steerVis,steerIn,1-Math.exp(-10*dt));
 const drifting=driftKey&&Math.abs(player.speed)>13&&steerIn!==0;
 const yawRate=steerIn*clamp(Math.abs(player.speed)/13,0,1)*(drifting?1.55:.92)*(player.speed<0?-1:1);
 player.heading+=yawRate*dt;
 const fwd=V3(Math.sin(player.heading),0,Math.cos(player.heading));
 const targetVel=fwd.clone().multiplyScalar(player.speed);
 const grip=drifting?2.1:7.5;
 pVel.lerp(targetVel,1-Math.exp(-grip*dt));
 player.pos.addScaledVector(pVel,dt);
 // barrier: slide along Armco, never stick / tunnel
 player.s=nearestS(player.pos,player.s);
 const sm2=sampleAt(player.s);
 const rel=player.pos.clone().sub(sm2.pos);
 player.lat=rel.dot(sm2.nor);
 const lim=HALF+6.4;
 if(Math.abs(player.lat)>lim){player.pos.copy(sm2.pos).addScaledVector(sm2.nor,Math.sign(player.lat)*lim);
  player.lat=Math.sign(player.lat)*lim;
  const n=sm2.nor.clone().multiplyScalar(Math.sign(player.lat));
  const vn=pVel.dot(n);if(vn>0)pVel.addScaledVector(n,-vn*1.35);
  player.speed*=.82;shake=Math.max(shake,.3)}
 player.pos.y=sm2.pos.y;
 // drift heat -> release boost, smoke, skidmarks
 if(drifting){driftHeat=Math.min(1,driftHeat+dt*.55);
  const side=V3(fwd.z,0,-fwd.x);
  for(const sx of[-1,1]){const wp=player.pos.clone().addScaledVector(fwd,-.98)
    .addScaledVector(side,sx*.76);
   puff(V3(wp.x,wp.y+.18,wp.z),V3(R(-.35,.35),R(.45,.95),R(-.35,.35)),R(.45,.85))}
  const back=player.pos.clone().addScaledVector(fwd,-.95);
  if(Math.random()<.75)skidMark(back,player.heading);
 }else if(driftHeat>.35){player.boost=Math.max(player.boost,driftHeat*1.1);driftHeat=0}
 else driftHeat=Math.max(0,driftHeat-dt*1.4);
 if(offTrack&&Math.abs(player.speed)>8&&Math.random()<.5)
  puff(player.pos.clone().setY(player.pos.y+.3),V3(R(-1,1),R(1,2),R(-1,1)),.8);
 player.grp.position.copy(player.pos);
 player.grp.rotation.set(0,player.heading,0);
 player.grp.rotation.z=clamp(lerp(player.grp.rotation.z,-steerVis*clamp(player.speed/40,0,1)*.055,dt*6),-.06,.06);
 player.steer.rotation.z=-steerVis*.85;player.armGroup.rotation.z=-steerVis*.5;
 player.driver.rotation.z=-steerVis*.22;player.helmet.rotation.y=steerVis*.4;
 player.wFL.rotation.y=player.wFR.rotation.y=steerVis*.42;
 player.brakeLight.material.color.set(down&&player.speed>1?0xff2a18:0x550f0a);
 player.brakeGlow.material.opacity=down&&player.speed>1?.75:0;
 player.flame.material.opacity=player.boost>0?.9:0;
 player.flame.scale.set(1,player.boost>0?R(.8,1.5):.01,1);
 // item pickup
 for(const it of items){if(it.taken>0)continue;
  let ds=Math.abs(((player.s-it.u+1.5)%1)-.5)*trackLen;
  if(ds<2.2&&Math.abs(player.lat-it.off)<2){it.taken=9;it.grp.visible=false;
   player.ers=Math.min(3,player.ers+1);beep(1320,.1);
   $('msg').textContent='ERS CELL +1 — PRESS E';setTimeout(()=>{if(mode==='race')$('msg').textContent=''},1600)}}
 updateProg(player,dt);
 return{drifting,onKerb,offTrack}}
function updateProg(r,dt){ // continuous unwrapped progress; lap line at integer prog
 if(r.lastS===undefined)r.lastS=r.s;
 let ds=r.s-r.lastS;if(ds>.5)ds-=1;if(ds<-.5)ds+=1;r.lastS=r.s;
 const prev=r.prog;r.prog+=ds;
 if(Math.floor(prev)<Math.floor(r.prog)&&r.prog>0){ // crossed start/finish
  const lapTime=raceTime-r.lapStart;
  if(r.lapStart>0&&lapTime>20&&(!r.best||lapTime<r.best))r.best=lapTime;
  r.lapStart=raceTime;r.lap=Math.floor(r.prog)+1;
  if(r.isPlayer&&r.lap<=LAPS&&r.lap>1){$('msg').textContent=r.lap===LAPS?'FINAL LAP':'LAP '+r.lap;
   setTimeout(()=>{if(mode==='race')$('msg').textContent=''},1800)}
  if(r.prog>=LAPS&&!r.finished){r.finished=raceTime;
   if(r.isPlayer)finishRace()}}}
function stepAI(r,dt){const sm=sampleAt(r.s);
 const ahead=sampleAt(r.s+26/trackLen);
 const cornerSpeed=clamp(38-Math.abs(ahead.curv)*620,15,38);
 const gap=player.prog-r.prog;
 const rubber=clamp(1+gap*.55,.94,1.07);
 let target=Math.min(37.5*r.skill*rubber,cornerSpeed*r.skill+3);
 // avoid kart ahead
 for(const o of racers){if(o===r)continue;const d=o.prog-r.prog;
  if(d>0&&d*trackLen<7&&Math.abs(o.lat-r.lat)<1.7)target=Math.min(target,o.speed*.96)}
 r.speed+=clamp(target-r.speed,-26*dt,11*dt);
 r.s=(r.s+r.speed*dt/trackLen)%1;
 const targetLat=clamp(sm.line+Math.sin(raceTime*.35+r.phase)*1.6,-4.6,4.6);
 r.lat=lerp(r.lat,targetLat,1-Math.exp(-1.6*dt));
 const sm2=sampleAt(r.s);
 r.pos.copy(sm2.pos).addScaledVector(sm2.nor,r.lat);
 r.heading=Math.atan2(sm2.tan.x,sm2.tan.z)+clamp((targetLat-r.lat)*.06,-.2,.2);
 r.grp.position.copy(r.pos);r.grp.rotation.set(0,r.heading,0);
 r.grp.rotation.z=clamp(-sm2.curv*r.speed*.3,-.045,.045);
 r.steer.rotation.z=clamp(sm2.curv*26,-.8,.8);r.armGroup.rotation.z=clamp(sm2.curv*15,-.45,.45);
 r.driver.rotation.z=clamp(sm2.curv*7,-.22,.22);
 r.brakeLight.material.color.set(target<r.speed-2?0xff2a18:0x550f0a);
 r.brakeGlow.material.opacity=target<r.speed-2?.7:0;
 r.flame.material.opacity=0;
 updateProg(r,dt)}
function finishRace(){mode='finish';
 const order=[...racers].sort((a,b)=>(b.finished?1e9-b.finished:b.prog)-(a.finished?1e9-a.finished:a.prog));
 // finished first by time, then by progress
 order.sort((a,b)=>{if(a.finished&&b.finished)return a.finished-b.finished;
  if(a.finished)return-1;if(b.finished)return 1;return b.prog-a.prog});
 $('podTable').innerHTML=order.map((r,i)=>`<tr class="${r.isPlayer?'me':''}"><td>P${i+1}</td><td>#${r.d.num} ${r.d.name}</td><td>${r.finished?fmt(r.finished):'DNF'}</td><td>${fmt(r.best)}</td></tr>`).join('');
 $('podium').style.display='block';$('br').style.display='none';$('chips').style.display='none';$('msg').textContent='FINISH';beep(1046,.4)}
function positionOf(r){return 1+racers.filter(o=>o!==r&&o.prog>r.prog).length}

// ---------- camera / HUD / main loop ----------
gridPlace();
const camPos=new THREE.Vector3(0,20,60),camLook=new THREE.Vector3();
let titleT=0;
function fmtPos(){const hudVis=mode==='title'?'none':'';
 for(const id of['tl','tr','bl','br','tc','chips'])$(id).style.display=(mode==='finish'&&(id==='br'||id==='chips'))?'none':hudVis;$('pos').textContent='P'+positionOf(player);
 $('lap').textContent='LAP '+clamp(player.lap,1,LAPS)+'/'+LAPS;
 $('time').textContent=fmt(Math.max(raceTime,0));$('best').textContent=fmt(player.best);
 const kmh=Math.round(Math.abs(player.speed)*3.6);
 $('speed').innerHTML=kmh+'<small> KM/H</small>';
 $('rpmfill').style.width=clamp(Math.abs(player.speed)/44*100,4,100)+'%';
 $('status').textContent=player.boost>0?'⚡ BOOST':slip?'SLIPSTREAM ▸▸':
  driftHeat>.1?'DRIFT HEAT '+Math.round(driftHeat*100)+'%':
  player.ers>0?'ERS ×'+player.ers+' — E TO USE':'';
 const ang=-90+clamp(kmh,0,160)/160*180;
 $('needle').setAttribute('transform','rotate('+ang+' 98 112)');
 $('rpmArc').style.strokeDashoffset=258*(1-clamp(kmh,0,160)/160);
 $('ersRow').textContent='◆'.repeat(player.ers)+'◇'.repeat(Math.max(0,3-player.ers))+' ERS';
 $('sector').textContent='SECTOR '+(1+Math.floor(((player.s%1)+1)%1*3));
 const order=[...racers].sort((a,b)=>b.prog-a.prog),lead=order[0];
 // real interval: raceTime minus when the leader was at this racer's progress
 for(const r of racers){r.hist=r.hist||[];const h=r.hist;
  if(!h.length||raceTime-h[h.length-1][1]>=.1)h.push([r.prog,raceTime]);
  if(h.length>4000)h.splice(0,1000)}
 const gapSec=r=>{if(r===lead)return 0;const h=lead.hist||[];
  for(let i=h.length-1;i>0;i--){if(h[i-1][0]<=r.prog&&h[i][0]>=r.prog&&h[i][0]>h[i-1][0]){
   const f=(r.prog-h[i-1][0])/(h[i][0]-h[i-1][0]);
   return Math.max(0,raceTime-(h[i-1][1]+f*(h[i][1]-h[i-1][1])))}}
  return Math.max(0,(lead.prog-r.prog)*trackLen/Math.max(15,Math.abs(r.speed),Math.abs(lead.speed)))};
 $('gap').textContent=lead===player?'LEADING':'GAP TO LEADER +'+gapSec(player).toFixed(1)+'s';
 $('board').innerHTML='<div style="opacity:.65;font-size:10px;letter-spacing:1.5px"><span>POS · DRIVER</span><span>GAP</span></div>'+order.map((r,i)=>{const g=i===0?'LEADER':'+'+gapSec(r).toFixed(1)+'s';
  return '<div class="'+(r.isPlayer?'me':'')+'"><span>'+(i+1)+'<span class="dot" style="background:#'+new THREE.Color(r.d.body).getHexString()+'"></span>#'+r.d.num+' '+r.d.name+'</span><span>'+g+'</span></div>'}).join('');
 $('chipDrift').className='chip'+(driftHeat>.1?' on':'');
 $('chipBoost').className='chip'+(player.boost>0?' on':'');
 $('chipSlip').className='chip'+(slip?' on':'');
 $('chipErs').className='chip'+(player.ers>0?' on':'')}
const clock=new THREE.Clock();
let audioState={drifting:false,onKerb:false};
function animate(){requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
 // items spin / respawn
 for(const it of items){it.grp.rotation.y+=dt*2.4;it.grp.position.y+=Math.sin(t*3+it.u*40)*.0016;
  if(it.taken>0){it.taken-=dt;if(it.taken<=0)it.grp.visible=true}}
 // particles
 for(let i=0;i<PMAX;i++){if(pLife[i]<=0)continue;pLife[i]-=dt;
  const cdx=pPos[i*3]-camera.position.x,cdy=pPos[i*3+1]-camera.position.y,cdz=pPos[i*3+2]-camera.position.z;
  if(cdx*cdx+cdy*cdy+cdz*cdz<14){pLife[i]=0;pPos[i*3+1]=-50;continue}
  pPos[i*3]+=partVel[i].x*dt;pPos[i*3+1]+=partVel[i].y*dt;pPos[i*3+2]+=partVel[i].z*dt;
  partVel[i].y+=dt*.7;if(pLife[i]<=0)pPos[i*3+1]=-50}
 pGeo.attributes.position.needsUpdate=true;
 for(const r of racers)for(const w of r.wheels)w.rotation.x+=r.speed*dt/.24;
 if(mode==='title'){if(!shotFreeze)titleT+=dt;
  const c=sampleAt(.985),a=titleT*.07;
  const focus=c.pos.clone();focus.y+=1;
  camPos.lerp(V3(focus.x+Math.sin(a)*30,focus.y+9+Math.sin(titleT*.13)*2.5,focus.z+Math.cos(a)*30),1-Math.exp(-2*dt));
  camera.position.copy(camPos);camera.lookAt(focus);
  camera.fov=lerp(camera.fov,55,dt*2);camera.updateProjectionMatrix();
 }else if(mode==='count'){countT-=dt;
  const n=Math.ceil(countT);
  if(n!==lastCount&&n>=1){lastCount=n;beep(440,.2);
   ledMats.forEach((m,i)=>{const on=i<4-n+1;m.color.set(on?0xff2211:0x331111);
    ledGlows[i].material.color.set(0xff4433);ledGlows[i].material.opacity=on?.8:0})}
  $('count').textContent=countT>0?String(clamp(n,1,3)):'';
  if(countT<=0){mode='race';raceTime=0;lastCount=4;
   racers.forEach(r=>r.lapStart=0);
   setLeds(0x22dd55,.7);
   $('count').textContent='GO!';beep(880,.45);
   setTimeout(()=>$('count').textContent='',900)}
  chaseCam(dt,true);
 }else if(mode==='race'&&!paused&&!shotFreeze){raceTime+=dt;
  audioState=stepPlayer(dt);
  for(const r of racers)if(!r.isPlayer)stepAI(r,dt);
  chaseCam(dt,false);
 }else if(mode==='finish'){for(const r of racers)if(!r.isPlayer)stepAI(r,dt);
  player.speed=lerp(player.speed,0,dt);player.pos.addScaledVector(
   V3(Math.sin(player.heading),0,Math.cos(player.heading)),player.speed*dt);
  player.s=nearestS(player.pos,player.s);player.pos.y=sampleAt(player.s).pos.y;
  player.grp.position.copy(player.pos);chaseCam(dt,false)}
 fmtPos();drawMap();
 // audio follow
 if(AC&&!muted){const rpm=clamp(Math.abs(player.speed)/44,0,1);
  engOsc.frequency.value=55+rpm*340;engOsc2.frequency.value=28+rpm*172;
  engGain.gain.value=mode==='race'||mode==='count'?.028+rpm*.05:0;
  skidGain.gain.value=audioState.drifting?.09:0;
  windGain.gain.value=rpm*rpm*.05}
 renderer.render(scene,camera)}
function chaseCam(dt,still){const fwd=V3(Math.sin(player.heading),0,Math.cos(player.heading));
 const back=still?7.4:clamp(8.2-Math.abs(player.speed)*.04,6.0,8.2);
 const desired=player.pos.clone().addScaledVector(fwd,-back);desired.y=player.pos.y+2.65;
 camPos.lerp(desired,1-Math.exp(-(still?3:5.2)*dt));
 shake=Math.max(0,shake-dt*1.6);
 camera.position.copy(camPos);
 if(shake>0||audioState.onKerb&&Math.abs(player.speed)>10)
  camera.position.y+=R(-1,1)*.05*(shake+.4);
 const look=player.pos.clone().addScaledVector(fwd,9);look.y=player.pos.y+1.15;
 camLook.lerp(look,1-Math.exp(-8*dt));camera.lookAt(camLook);
 camera.rotation.z+=-steerVis*clamp(Math.abs(player.speed)/44,0,1)*.028;
 const targetFov=58+clamp(Math.abs(player.speed)/44,0,1)*9+(player.boost>0?4:0);
 if(Math.abs(camera.fov-targetFov)>.05){camera.fov=lerp(camera.fov,targetFov,dt*3);
  camera.updateProjectionMatrix()}}
// ---------- screenshot staging (?shot=1..4) + QA hooks ----------
const shot=new URLSearchParams(location.search).get('shot');
const shotFreeze=!!shot;
function stage(u,lat,speed,aiSpread){gridPlace();racers.forEach(r=>r.hist=[]);mode='race';raceTime=74.32;
 $('title').style.display='none';
 player.s=u;player.lat=lat;player.speed=speed;player.prog=u;player.lastS=u;player.lap=2;player.lapStart=38;
 placeOnTrack(player);pVel.set(Math.sin(player.heading)*speed,0,Math.cos(player.heading)*speed);
 racers.forEach((r,i)=>{if(r.isPlayer)return;
  r.s=(u+aiSpread[i]/trackLen+1)%1;r.lat=clamp(sampleAt(r.s).line+(i%2?2.4:-2.4),-4.5,4.5);
  r.speed=speed*.96;r.prog=u+aiSpread[i]/trackLen;r.lastS=r.s;r.lap=2;placeOnTrack(r)});
 player.best=61.248;
 camPos.copy(player.pos).add(V3(-Math.sin(player.heading)*7.4,2.55,-Math.cos(player.heading)*7.4));
 camLook.copy(player.pos).add(V3(Math.sin(player.heading)*10,1.1,Math.cos(player.heading)*10));
 camera.position.copy(camPos);camera.lookAt(camLook)}
if(shot==='1'){stage(.966,-.6,27,[0,8,14,20,-9,-16]);player.ers=2;setLeds(0x22dd55,.75);
 $('msg').textContent='ERS CELLS AHEAD — FINISH STRAIGHT'}
else if(shot==='2'){stage(.655,-2.6,21,[0,9,17,-8,-16,26]);driftHeat=.72;
 player.heading+=.38;player.grp.rotation.y=player.heading;steerVis=.9;
 const f2=V3(Math.sin(player.heading),0,Math.cos(player.heading)),sd2=V3(f2.z,0,-f2.x);
 for(let i=0;i<34;i++){const sx=i%2?1:-1;
  const b=player.pos.clone().addScaledVector(f2,-1-R(0,2.6)).addScaledVector(sd2,sx*.76+R(-.15,.15));
  b.y=player.pos.y+R(.08,.5);
  puff(b,V3(R(-.3,.3),R(.35,.8),R(-.3,.3)),R(.5,1));
  if(i%3===0)skidMark(b,player.heading)}
 racers.forEach(r=>{if(!r.isPlayer)r.brakeGlow.material.opacity=.7})}
else if(shot==='3'){stage(.085,1.2,36,[0,14,24,-11,-20,34]);player.boost=1.2;player.ers=2;slip=1;
 player.flame.material.opacity=.8}
else if(shot==='4'){stage(.992,.4,24,[0,9,17,25,-8,-15]);
 const finGap=[0,.17,.52,.87,0,0];
 racers.forEach((r,i)=>{r.lap=3;r.best=61.248+i*1.37;
  if(i<4){r.finished=raceTime-finGap[i];r.prog=3+finGap[i]*Math.abs(r.speed)/trackLen}
  else{r.finished=0;r.prog=3-(i-3)*9/trackLen}});
 player.prog=3;player.finished=raceTime;finishRace();$('msg').textContent='🏁 FINISH'}
window.__apex={get mode(){return mode},get player(){return player},racers,startRace,stage,
 get raceTime(){return raceTime},items,trackLen};
animate();
