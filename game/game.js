import * as THREE from 'three';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.outputColorSpace=THREE.SRGBColorSpace;$('gl').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x8d7d84,0.0016);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,900);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

// ---------- procedural canvas textures ----------
function cnv(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t}
const R=(a,b)=>a+Math.random()*(b-a);
const asphaltTex=cnv(512,512,(g,w,h)=>{g.fillStyle='#26282d';g.fillRect(0,0,w,h);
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
const grassTex=cnv(512,512,(g,w,h)=>{g.fillStyle='#4c5a33';g.fillRect(0,0,w,h);
 for(let i=0;i<30000;i++){g.fillStyle=`rgb(${R(52,96)|0},${R(78,118)|0},${R(34,58)|0})`;g.fillRect(R(0,w),R(0,h),1.6,R(2,5))}
 for(let i=0;i<36;i++){g.fillStyle=`rgba(104,92,58,${R(.08,.22)})`;g.beginPath();g.ellipse(R(0,w),R(0,h),R(16,70),R(10,40),R(0,3),0,7);g.fill()}});
const gravelTex=cnv(256,256,(g,w,h)=>{g.fillStyle='#8b7f6d';g.fillRect(0,0,w,h);
 for(let i=0;i<12000;i++){const v=R(96,168)|0;g.fillStyle=`rgb(${v},${v-12},${v-30})`;g.beginPath();g.arc(R(0,w),R(0,h),R(.8,2.6),0,7);g.fill()}});
const kerbTex=cnv(64,256,(g,w,h)=>{for(let i=0;i<4;i++){g.fillStyle=i%2?'#d8d2c6':'#9c3126';g.fillRect(0,i*64,w,64)}
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(40,36,32,${R(.05,.3)})`;g.fillRect(R(0,w),R(0,h),2,2)}});
const crowdTex=cnv(512,128,(g,w,h)=>{g.fillStyle='#2c313a';g.fillRect(0,0,w,h);
 const cols=['#9a8d7a','#5d6a7d','#7d4f42','#46584c','#8d97a3','#655a75','#a37f42'];
 for(let y=8;y<h;y+=11)for(let x=4;x<w;x+=9){g.fillStyle=cols[(Math.random()*cols.length)|0];
  g.beginPath();g.arc(x+R(-2,2),y,3.1,0,7);g.fill();g.fillRect(x-3,y+3,6,5)}});
function textTex(txt,sub,bg,fg){return cnv(1024,192,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.fillStyle=fg;g.textAlign='center';g.font='900 104px Arial';g.fillText(txt,w/2,sub?104:128);
 if(sub){g.font='700 40px Arial';g.fillStyle='#e8a33d';g.fillText(sub,w/2,162)}})}
function numTex(n,bg){return cnv(128,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#f4f2ec';
 g.beginPath();g.arc(64,64,46,0,7);g.fill();g.fillStyle='#16181d';g.font='900 62px Arial';g.textAlign='center';g.fillText(n,64,86)})}

// ---------- sky, light, environment ----------
const sky=new THREE.Mesh(new THREE.SphereGeometry(760,32,18),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;void main(){float t=clamp(normalize(v).y,0.,1.);
 vec3 c=mix(vec3(.90,.50,.31),vec3(.40,.41,.60),smoothstep(0.,.28,t));
 c=mix(c,vec3(.13,.20,.38),smoothstep(.25,.75,t));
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
const sun=new THREE.DirectionalLight(0xffb877,2.6);sun.position.set(-190,62,-120);
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-190;sun.shadow.camera.right=190;sun.shadow.camera.top=190;sun.shadow.camera.bottom=-190;
sun.shadow.camera.far=560;sun.shadow.bias=-0.0004;sun.shadow.normalBias=.03;scene.add(sun);
scene.add(new THREE.HemisphereLight(0x8fa3c8,0x4a4438,.55));
const fill=new THREE.DirectionalLight(0x7d90c0,.35);fill.position.set(140,90,160);scene.add(fill);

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
ribbon(-HALF-7,HALF+7,-.06,std({map:gravelTex,roughness:1}),90);                 // gravel trap
ribbon(-HALF,HALF,0,std({map:asphaltTex,roughnessMap:asphaltRough,roughness:.74,metalness:.06,envMapIntensity:.55}),110);
ribbon(-HALF-1.15,-HALF,.035,std({map:kerbTex,roughness:.85}),160,.012);          // kerbs at corners
ribbon(HALF,HALF+1.15,.035,std({map:kerbTex,roughness:.85}),160,.012);
ribbon(-HALF-8.6,-HALF-7,.5,std({color:0x9aa2a8,roughness:.38,metalness:.85,side:THREE.DoubleSide}),60); // Armco
ribbon(HALF+7,HALF+8.6,.5,std({color:0x9aa2a8,roughness:.38,metalness:.85,side:THREE.DoubleSide}),60);
// start line chequers
{const s=sampleAt(0);const tex=cnv(256,64,(g,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<16;x++){g.fillStyle=(x+y)%2?'#14161a':'#e9e7e0';g.fillRect(x*16,y*16,16,16)}});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(HALF*2,2.4),std({map:tex,roughness:.7}));
 m.rotation.x=-Math.PI/2;m.rotation.z=Math.atan2(s.tan.x,s.tan.z)+Math.PI/2;
 m.position.copy(s.pos).y+=.02;m.receiveShadow=true;scene.add(m)}
// ground, sea, hills
grassTex.repeat.set(46,46);
const ground=new THREE.Mesh(new THREE.CircleGeometry(560,48),std({map:grassTex,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.35;ground.receiveShadow=true;scene.add(ground);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(900,340),std({color:0x2e4d63,roughness:.14,metalness:.1,envMapIntensity:1.4}));
sea.rotation.x=-Math.PI/2;sea.position.set(-40,-.6,-330);scene.add(sea);
for(let i=0;i<9;i++){const hill=new THREE.Mesh(new THREE.SphereGeometry(R(60,130),20,12),
 std({color:new THREE.Color().setHSL(.22,.28,R(.16,.24)),roughness:1}));
 const a=i/9*Math.PI*2+.4;hill.position.set(Math.cos(a)*R(330,430),-R(18,34),Math.sin(a)*R(300,400));
 hill.scale.y=.32;scene.add(hill)}

// ---------- trackside detail ----------
const dummy=new THREE.Object3D();
// tire walls (instanced stacks at corner outsides)
{const spots=[];for(let i=0;i<N;i+=3){const s=SMP[i];if(Math.abs(s.curv)>.016){
  const side=s.curv>0?-1:1;spots.push(s.pos.clone().addScaledVector(s.nor,side*(HALF+4.6)))}}
 const tire=new THREE.InstancedMesh(new THREE.CylinderGeometry(.42,.42,.34,14),
  std({color:0x1b1c1f,roughness:.92}),spots.length*3);
 let k=0;for(const p of spots)for(let j=0;j<3;j++){dummy.position.set(p.x,p.y+.18+j*.35,p.z);
  dummy.rotation.set(0,R(0,3),0);dummy.updateMatrix();tire.setMatrixAt(k++,dummy.matrix)}
 tire.castShadow=tire.receiveShadow=true;scene.add(tire)}
// pine / cypress trees
{const spots=[];for(let i=0;i<340;i++){const a=R(0,Math.PI*2),r=R(150,330);
  const x=Math.cos(a)*r,z=Math.sin(a)*r*.82+30;
  if(SMP.some((s,j)=>j%12===0&&(s.pos.x-x)**2+(s.pos.z-z)**2<900))continue;spots.push([x,z])}
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.2,1.6,6),std({color:0x4a3826,roughness:1}),spots.length);
 const crown=new THREE.InstancedMesh(new THREE.ConeGeometry(1.5,5.4,8),std({color:0x2e4630,roughness:1}),spots.length);
 spots.forEach(([x,z],i)=>{const sc=R(.8,1.7);
  dummy.position.set(x,.8*sc-.3,z);dummy.scale.setScalar(sc);dummy.rotation.set(0,R(0,3),0);dummy.updateMatrix();trunk.setMatrixAt(i,dummy.matrix);
  dummy.position.y=(1.6+2.6)*sc-.3;dummy.updateMatrix();crown.setMatrixAt(i,dummy.matrix)});
 dummy.scale.setScalar(1);crown.castShadow=true;scene.add(trunk,crown)}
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
 if(idx%2===0){const sp=new THREE.SpotLight(0xffe6c0,900,150,.62,.55,1.6);
  sp.position.copy(head.position);sp.target.position.copy(s.pos);scene.add(sp,sp.target)}});
// grandstand + pit building near start
function building(u,side,w,d,h,tex,label){const s=sampleAt(u);
 const base=s.pos.clone().addScaledVector(s.nor,side*(HALF+20));
 const grp=new THREE.Group();grp.position.copy(base);grp.lookAt(s.pos.x,base.y,s.pos.z);
 const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),std({color:0x8d9299,roughness:.8,metalness:.25}));
 body.position.y=h/2;body.castShadow=body.receiveShadow=true;grp.add(body);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(w*.94,h*.72),std({map:tex,roughness:.9}));
 face.position.set(0,h*.52,d/2+.03);grp.add(face);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(w+2,.35,d+3),std({color:0x3a4048,roughness:.55,metalness:.6}));
 roof.position.y=h+.4;roof.rotation.x=.1;roof.castShadow=true;grp.add(roof);
 if(label){const sign=new THREE.Mesh(new THREE.PlaneGeometry(w*.8,1.7),
   new THREE.MeshBasicMaterial({map:textTex(label,'','#141a26','#f2f4f6')}));
  sign.position.set(0,h-1.15,d/2+.05);grp.add(sign)}
 scene.add(grp);return grp}
building(.965,-1,46,10,11,crowdTex,'APEX ZERO');
building(.045,-1,40,9,8,textTex('PIT LANE','APEX ZERO CIRCUIT','#1c2735','#f2f4f6'));
building(.52,1,34,9,9,crowdTex,'');
// start gantry with LED lights
const ledMats=[];
{const s=sampleAt(0),grp=new THREE.Group();grp.position.copy(s.pos);
 grp.rotation.y=Math.atan2(s.tan.x,s.tan.z);
 const steel=std({color:0x4b525a,roughness:.42,metalness:.85});
 for(const side of[-1,1]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.55,7.4,.55),steel);
  leg.position.set(side*(HALF+1.6),3.7,0);leg.castShadow=true;grp.add(leg)}
 const beam=new THREE.Mesh(new THREE.BoxGeometry((HALF+1.6)*2,.8,.8),steel);
 beam.position.y=7.2;beam.castShadow=true;grp.add(beam);
 const bannerTex=textTex('APEX ZERO','COASTAL TWILIGHT SPRINT','#10151f','#ffffff');
 for(const rz of[0,Math.PI]){const banner=new THREE.Mesh(new THREE.PlaneGeometry(15,2.1),
  new THREE.MeshBasicMaterial({map:bannerTex}));
  banner.position.set(0,5.9,rz?.06:-.06);banner.rotation.y=rz;grp.add(banner)}
 for(let i=0;i<5;i++){const m=new THREE.MeshBasicMaterial({color:0x331111});ledMats.push(m);
  const led=new THREE.Mesh(new THREE.CircleGeometry(.3,20),m);
  led.position.set(-2.4+i*1.2,4.55,.45);grp.add(led);
  const led2=led.clone();led2.rotation.y=Math.PI;led2.position.z=-.45;grp.add(led2)}
 scene.add(grp)}
// braking boards 100 / 50 before hairpin & chicane
[.585,.625,.315,.345].forEach((u,i)=>{const s=sampleAt(u);
 const p=s.pos.clone().addScaledVector(s.nor,(i%2?1:-1)*(HALF+2.6));
 const board=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.1),
  new THREE.MeshBasicMaterial({map:textTex(i%2?'50':'100','','#f0eee8','#16181d'),side:THREE.DoubleSide}));
 board.position.set(p.x,p.y+1.1,p.z);board.lookAt(p.x-s.tan.x,p.y+1.1,p.z-s.tan.z);scene.add(board);
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.1,6),std({color:0x666,roughness:.6,metalness:.7}));
 post.position.set(p.x,p.y+.55,p.z);scene.add(post)});
// ERS item cells (pickups)
const items=[];
[.13,.30,.46,.63,.79,.93].forEach(u=>{[-3.4,0,3.4].forEach((off,k)=>{if((u*100+k)%2)return;
 const s=sampleAt(u),p=s.pos.clone().addScaledVector(s.nor,off);
 const grp=new THREE.Group();grp.position.set(p.x,p.y+.75,p.z);
 const core=new THREE.Mesh(new THREE.OctahedronGeometry(.42),
  std({color:0xffb03a,emissive:0xcc6a00,emissiveIntensity:1.6,roughness:.25,metalness:.4}));
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.05,8,28),
  std({color:0xd8dee6,roughness:.3,metalness:.9,emissive:0x664411,emissiveIntensity:.7}));
 ring.rotation.x=Math.PI/2;grp.add(core,ring);scene.add(grp);
 items.push({grp,u,off,taken:0})})});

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
function makeKart(d){const g=new THREE.Group();
 const paint=std({color:d.body,roughness:.32,metalness:.25,envMapIntensity:1.2});
 const accent=std({color:d.accent,roughness:.4,metalness:.2});
 const frame=std({color:0x2e3238,roughness:.45,metalness:.8});
 const rubber=std({color:0x17181b,roughness:.94});
 const alloy=std({color:0xb9c0c8,roughness:.28,metalness:.95,envMapIntensity:1.3});
 // tubular chassis
 for(const sx of[-1,1]){g.add(tube(V3(sx*.34,.16,.78),V3(sx*.4,.16,-.72),.035,frame));
  g.add(tube(V3(sx*.4,.16,-.72),V3(sx*.3,.42,-.95),.032,frame));
  g.add(tube(V3(sx*.34,.16,.78),V3(sx*.22,.34,1.02),.032,frame))}
 g.add(tube(V3(-.34,.16,.78),V3(.34,.16,.78),.035,frame));
 g.add(tube(V3(-.4,.16,-.72),V3(.4,.16,-.72),.035,frame));
 const floor=new THREE.Mesh(new THREE.BoxGeometry(.78,.04,1.7),std({color:0x22252a,roughness:.7,metalness:.4}));
 floor.position.y=.13;floor.castShadow=true;g.add(floor);
 // nose cone + front fairing with number
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.42,20,14),paint);
 nose.scale.set(1.05,.52,1.5);nose.position.set(0,.3,.86);nose.castShadow=true;g.add(nose);
 const plate=new THREE.Mesh(new THREE.PlaneGeometry(.44,.44),
  std({map:numTex(d.num,'#'+new THREE.Color(d.body).getHexString()),roughness:.4}));
 plate.position.set(0,.42,1.42);plate.rotation.x=-.35;g.add(plate);
 // side pods with livery stripe + number
 for(const sx of[-1,1]){const pod=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,1.05),paint);
  pod.position.set(sx*.52,.3,-.05);pod.castShadow=true;g.add(pod);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(.315,.09,1.06),accent);
  stripe.position.set(sx*.52,.4,-.05);g.add(stripe);
  const np=new THREE.Mesh(new THREE.PlaneGeometry(.4,.4),
   std({map:numTex(d.num,'#'+new THREE.Color(d.body).getHexString()),roughness:.4}));
  np.position.set(sx*.675,.3,-.05);np.rotation.y=sx*Math.PI/2;g.add(np)}
 // bucket seat
 const seatMat=std({color:0x1d1f24,roughness:.85});
 const seatBase=new THREE.Mesh(new THREE.BoxGeometry(.52,.09,.55),seatMat);
 seatBase.position.set(0,.26,-.34);g.add(seatBase);
 const seatBack=new THREE.Mesh(new THREE.BoxGeometry(.54,.72,.1),seatMat);
 seatBack.position.set(0,.58,-.62);seatBack.rotation.x=.28;seatBack.castShadow=true;g.add(seatBack);
 // engine + titanium exhaust
 const engine=new THREE.Mesh(new THREE.BoxGeometry(.42,.36,.4),std({color:0x6a7076,roughness:.4,metalness:.85}));
 engine.position.set(.18,.42,-.82);engine.castShadow=true;g.add(engine);
 const exh=tube(V3(.3,.5,-.95),V3(.42,.58,-1.34),.055,std({color:0x9a8a7a,roughness:.3,metalness:.95,envMapIntensity:1.4}));
 g.add(exh);
 const muffler=new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,.34,14),
  std({color:0xb0a294,roughness:.28,metalness:.95,envMapIntensity:1.4}));
 muffler.rotation.x=Math.PI/2;muffler.position.set(.44,.6,-1.42);muffler.castShadow=true;g.add(muffler);
 const flame=new THREE.Mesh(new THREE.ConeGeometry(.09,.55,10),
  new THREE.MeshBasicMaterial({color:0xff8a3a,transparent:true,opacity:0}));
 flame.rotation.x=-Math.PI/2;flame.position.set(.44,.6,-1.85);g.add(flame);
 // rear axle, brake disc, sprocket
 g.add(tube(V3(-.62,.24,-.78),V3(.62,.24,-.78),.035,alloy));
 const disc=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.025,20),alloy);
 disc.rotation.z=Math.PI/2;disc.position.set(-.34,.24,-.78);g.add(disc);
 const brakeLight=new THREE.Mesh(new THREE.BoxGeometry(.3,.07,.04),
  new THREE.MeshBasicMaterial({color:0x550f0a}));
 brakeLight.position.set(0,.52,-1.06);g.add(brakeLight);
 // wheels: slicks + alloy rims + hubs
 const wheels=[];
 function wheel(x,z,r,w){const grp=new THREE.Group();grp.position.set(x,r,z);
  const tyre=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,26),rubber);
  tyre.rotation.z=Math.PI/2;tyre.castShadow=true;grp.add(tyre);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(r*.58,r*.58,w+.015,18),alloy);
  rim.rotation.z=Math.PI/2;grp.add(rim);
  for(let i=0;i<5;i++){const spoke=new THREE.Mesh(new THREE.BoxGeometry(w+.02,r*.95,.07),frame);
   spoke.rotation.x=i/5*Math.PI;grp.add(spoke)}
  g.add(grp);wheels.push(grp);return grp}
 const wFL=wheel(-.55,.72,.21,.2),wFR=wheel(.55,.72,.21,.2);
 wheel(-.6,-.78,.26,.3);wheel(.6,-.78,.26,.3);
 // steering column + wheel
 const column=tube(V3(0,.34,.42),V3(0,.62,.12),.028,frame);g.add(column);
 const steer=new THREE.Group();steer.position.set(0,.64,.1);steer.rotation.x=-.9;
 const rimT=new THREE.Mesh(new THREE.TorusGeometry(.17,.028,10,28),std({color:0x1d1f24,roughness:.8}));
 steer.add(rimT);
 const spokeH=new THREE.Mesh(new THREE.BoxGeometry(.32,.045,.03),alloy);steer.add(spokeH);
 g.add(steer);
 // driver: suit torso, arms to wheel, legs, helmet with reflective visor
 const driver=new THREE.Group();g.add(driver);
 const suit=std({color:d.suit,roughness:.85});
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.21,.34,6,14),suit);
 torso.position.set(0,.66,-.42);torso.rotation.x=.32;torso.castShadow=true;driver.add(torso);
 const chestStripe=new THREE.Mesh(new THREE.BoxGeometry(.3,.1,.06),accent);
 chestStripe.position.set(0,.78,-.24);chestStripe.rotation.x=.32;driver.add(chestStripe);
 for(const sx of[-1,1]){
  driver.add(tube(V3(sx*.24,.82,-.36),V3(sx*.3,.66,-.08),.075,suit));
  driver.add(tube(V3(sx*.3,.66,-.08),V3(sx*.15,.64,.08),.065,suit));
  const glove=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),std({color:0x1d1f24,roughness:.9}));
  glove.position.set(sx*.15,.64,.1);driver.add(glove);
  driver.add(tube(V3(sx*.16,.34,-.3),V3(sx*.2,.3,.28),.09,suit));
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.13,.1,.3),std({color:0x1d1f24,roughness:.9}));
  boot.position.set(sx*.2,.24,.42);driver.add(boot)}
 const helmet=new THREE.Group();helmet.position.set(0,1.08,-.34);
 const shell=new THREE.Mesh(new THREE.SphereGeometry(.215,24,18),
  std({color:d.helm,roughness:.18,metalness:.15,envMapIntensity:1.5}));
 shell.castShadow=true;helmet.add(shell);
 const helmStripe=new THREE.Mesh(new THREE.SphereGeometry(.218,24,8,0,Math.PI*2,0,.7),paint);
 helmet.add(helmStripe);
 const visor=new THREE.Mesh(new THREE.SphereGeometry(.2,24,12,-.85,1.7,1.05,.75),
  std({color:0x10151f,roughness:.05,metalness:.9,envMapIntensity:2.2}));
 visor.position.z=.035;helmet.add(visor);
 driver.add(helmet);
 // soft contact shadow blob
 const blob=new THREE.Mesh(new THREE.PlaneGeometry(1.9,3.1),
  new THREE.MeshBasicMaterial({map:cnv(128,128,(gg,w,h)=>{const gr=gg.createRadialGradient(64,64,6,64,64,62);
   gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');gg.fillStyle=gr;gg.fillRect(0,0,w,h)}),
   transparent:true,depthWrite:false}));
 blob.rotation.x=-Math.PI/2;blob.position.y=.02;g.add(blob);
 g.scale.setScalar(1.22);scene.add(g);
 return{grp:g,wheels,wFL,wFR,steer,driver,helmet,flame,brakeLight}}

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
 r.s=1-(14+row*9)/trackLen;r.lat=(col?3.1:-3.1);r.speed=0;r.lap=1;r.prog=-(14+row*9)/trackLen;r.lastS=r.s;r.lapStart=0;
 r.finished=0;r.best=0;r.ers=0;r.boost=0;placeOnTrack(r)})}
function placeOnTrack(r){const sm=sampleAt(r.s);
 r.pos.copy(sm.pos).addScaledVector(sm.nor,r.lat);r.heading=Math.atan2(sm.tan.x,sm.tan.z);
 r.grp.position.copy(r.pos);r.grp.rotation.set(0,r.heading,0)}
function nearestS(pos,guess){let best=guess,bd=1e9;
 for(let k=-46;k<=46;k++){const i=((Math.round(guess*N)+k)%N+N)%N,s=SMP[i];
  const d=(s.pos.x-pos.x)**2+(s.pos.z-pos.z)**2;if(d<bd){bd=d;best=i/N}}
 return best}
function resetKart(){const sm=sampleAt(player.s);
 player.pos.copy(sm.pos).addScaledVector(sm.nor,clamp(player.lat,-4,4));
 player.heading=Math.atan2(sm.tan.x,sm.tan.z);player.speed=Math.min(player.speed,8);shake=.25}
function startRace(){gridPlace();mode='count';countT=3.999;raceTime=0;driftHeat=0;
 $('title').style.display='none';$('podium').style.display='none';initAudio();
 ledMats.forEach(m=>m.color.set(0x331111))}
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
const points=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.85,map:smokeTex,transparent:true,
 opacity:.5,depthWrite:false,color:0xdfe6ee}));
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
  const back=player.pos.clone().addScaledVector(fwd,-.8);
  puff(V3(back.x,back.y+.25,back.z),V3(R(-.6,.6),R(.7,1.4),R(-.6,.6)),R(.6,1.1));
  if(Math.random()<.75)skidMark(back,player.heading);
 }else if(driftHeat>.35){player.boost=Math.max(player.boost,driftHeat*1.1);driftHeat=0}
 else driftHeat=Math.max(0,driftHeat-dt*1.4);
 if(offTrack&&Math.abs(player.speed)>8&&Math.random()<.5)
  puff(player.pos.clone().setY(player.pos.y+.3),V3(R(-1,1),R(1,2),R(-1,1)),.8);
 player.grp.position.copy(player.pos);
 player.grp.rotation.set(0,player.heading,0);
 player.grp.rotation.z=lerp(player.grp.rotation.z,-steerVis*clamp(player.speed/40,0,1)*.09,dt*6);
 player.steer.rotation.z=-steerVis*.85;
 player.driver.rotation.z=-steerVis*.22;player.helmet.rotation.y=steerVis*.4;
 player.wFL.rotation.y=player.wFR.rotation.y=steerVis*.42;
 player.brakeLight.material.color.set(down&&player.speed>1?0xff2a18:0x550f0a);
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
 r.grp.rotation.z=clamp(-sm2.curv*r.speed*.55,-.1,.1);
 r.steer.rotation.z=clamp(sm2.curv*26,-.8,.8);
 r.driver.rotation.z=clamp(sm2.curv*7,-.22,.22);
 r.brakeLight.material.color.set(target<r.speed-2?0xff2a18:0x550f0a);
 r.flame.material.opacity=0;
 updateProg(r,dt)}
function finishRace(){mode='finish';
 const order=[...racers].sort((a,b)=>(b.finished?1e9-b.finished:b.prog)-(a.finished?1e9-a.finished:a.prog));
 // finished first by time, then by progress
 order.sort((a,b)=>{if(a.finished&&b.finished)return a.finished-b.finished;
  if(a.finished)return-1;if(b.finished)return 1;return b.prog-a.prog});
 $('podTable').innerHTML=order.map((r,i)=>`<tr class="${r.isPlayer?'me':''}"><td>P${i+1}</td><td>#${r.d.num} ${r.d.name}</td><td>${r.finished?fmt(r.finished):'DNF'}</td><td>${fmt(r.best)}</td></tr>`).join('');
 $('podium').style.display='block';$('msg').textContent='FINISH';beep(1046,.4)}
function positionOf(r){return 1+racers.filter(o=>o!==r&&o.prog>r.prog).length}

// ---------- camera / HUD / main loop ----------
gridPlace();
const camPos=new THREE.Vector3(0,20,60),camLook=new THREE.Vector3();
let titleT=0;
function fmtPos(){const hudVis=mode==='title'?'none':'';
 for(const id of['tl','tr','bl','br'])$(id).style.display=hudVis;$('pos').textContent='P'+positionOf(player);
 $('lap').textContent='LAP '+clamp(player.lap,1,LAPS)+'/'+LAPS;
 $('time').textContent=fmt(Math.max(raceTime,0));$('best').textContent=fmt(player.best);
 const kmh=Math.round(Math.abs(player.speed)*3.6);
 $('speed').innerHTML=kmh+'<small> KM/H</small>';
 $('rpmfill').style.width=clamp(Math.abs(player.speed)/44*100,4,100)+'%';
 $('status').textContent=player.boost>0?'⚡ BOOST':slip?'SLIPSTREAM ▸▸':
  driftHeat>.1?'DRIFT HEAT '+Math.round(driftHeat*100)+'%':
  player.ers>0?'ERS ×'+player.ers+' — E TO USE':''}
const clock=new THREE.Clock();
let audioState={drifting:false,onKerb:false};
function animate(){requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
 // items spin / respawn
 for(const it of items){it.grp.rotation.y+=dt*2.4;it.grp.position.y+=Math.sin(t*3+it.u*40)*.0016;
  if(it.taken>0){it.taken-=dt;if(it.taken<=0)it.grp.visible=true}}
 // particles
 for(let i=0;i<PMAX;i++){if(pLife[i]<=0)continue;pLife[i]-=dt;
  pPos[i*3]+=partVel[i].x*dt;pPos[i*3+1]+=partVel[i].y*dt;pPos[i*3+2]+=partVel[i].z*dt;
  partVel[i].y+=dt*.7;if(pLife[i]<=0)pPos[i*3+1]=-50}
 pGeo.attributes.position.needsUpdate=true;
 for(const r of racers)for(const w of r.wheels)w.rotation.x+=r.speed*dt/.24;
 if(mode==='title'){titleT+=dt;
  const c=sampleAt(.985),a=titleT*.07;
  const focus=c.pos.clone();focus.y+=1;
  camPos.lerp(V3(focus.x+Math.sin(a)*30,focus.y+9+Math.sin(titleT*.13)*2.5,focus.z+Math.cos(a)*30),1-Math.exp(-2*dt));
  camera.position.copy(camPos);camera.lookAt(focus);
  camera.fov=lerp(camera.fov,55,dt*2);camera.updateProjectionMatrix();
 }else if(mode==='count'){countT-=dt;
  const n=Math.ceil(countT);
  if(n!==lastCount&&n>=1){lastCount=n;beep(440,.2);
   ledMats.forEach((m,i)=>m.color.set(i<4-n+1?0xff2211:0x331111))}
  $('count').textContent=countT>0?String(clamp(n,1,3)):'';
  if(countT<=0){mode='race';raceTime=0;lastCount=4;
   racers.forEach(r=>r.lapStart=0);
   ledMats.forEach(m=>m.color.set(0x22dd55));
   $('count').textContent='GO!';beep(880,.45);
   setTimeout(()=>$('count').textContent='',900)}
  chaseCam(dt,true);
 }else if(mode==='race'&&!paused){raceTime+=dt;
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
function stage(u,lat,speed,aiSpread){gridPlace();mode='race';raceTime=74.32;
 $('title').style.display='none';
 player.s=u;player.lat=lat;player.speed=speed;player.prog=u;player.lastS=u;player.lap=2;player.lapStart=38;
 placeOnTrack(player);pVel.set(Math.sin(player.heading)*speed,0,Math.cos(player.heading)*speed);
 racers.forEach((r,i)=>{if(r.isPlayer)return;
  r.s=(u+aiSpread[i]/trackLen+1)%1;r.lat=clamp(sampleAt(r.s).line+(i%2?2.4:-2.4),-4.5,4.5);
  r.speed=speed*.96;r.prog=u+aiSpread[i]/trackLen;r.lastS=r.s;r.lap=2;placeOnTrack(r)});
 player.best=61.248;
 camPos.copy(player.pos).add(V3(-Math.sin(player.heading)*8.6,3.1,-Math.cos(player.heading)*8.6));
 camLook.copy(player.pos)}
if(shot==='1'){gridPlace();mode='race';$('title').style.display='none';
 $('count').textContent='';ledMats.forEach(m=>m.color.set(0xff2211));
 raceTime=0;player.lap=1;
 camPos.copy(player.pos).add(V3(-Math.sin(player.heading)*14.5,5.2,-Math.cos(player.heading)*14.5));camera.position.copy(camPos);
 camLook.copy(player.pos)}
else if(shot==='2'){stage(.655,-2.6,21,[0,9,17,-8,-16,26]);driftHeat=.72;
 player.heading+=.38;player.grp.rotation.y=player.heading;steerVis=.9;
 for(let i=0;i<46;i++){const b=player.pos.clone().add(V3(R(-1.4,.4),R(.1,.9),R(-1.4,.4)));
  puff(b,V3(R(-.5,.5),R(.4,1.1),R(-.5,.5)),R(.7,1.4));if(i%3===0)skidMark(b,player.heading)}}
else if(shot==='3'){stage(.085,1.2,36,[0,14,24,-11,-20,34]);player.boost=1.2;player.ers=2;slip=1;
 player.flame.material.opacity=.95}
else if(shot==='4'){mode='title';titleT=2.2;gridPlace();
 const c=sampleAt(.985);camPos.set(c.pos.x+24,c.pos.y+8,c.pos.z+22);camera.position.copy(camPos)}
window.__apex={get mode(){return mode},get player(){return player},racers,startRace,stage,
 get raceTime(){return raceTime},items,trackLen};
animate();
