import * as THREE from 'three';

// ---------- DATA: 【entity-JPL¦canonical_name=JPL】 approximate orbital elements (J2000 + rates/century) ----------
type El = { a:number;e:number;I:number;L:number;w:number;O:number;
  da:number;de:number;dI:number;dL:number;dw:number;dO:number };
type Body = { name:string; desc:string; size:number; color:number; kind:string;
  tex:string; tilt:number;
  day:string; year:string; temp:string; moons:number; el:El };

const B: Body[] = [
 {name:'Mercury',desc:'The swift iron planet',size:.55,color:0xb8a89a,kind:'rock',tilt:.03,
  tex:'Solarsystemscope texture 2k mercury.jpg',
  day:'59 Earth days',year:'88 days',temp:'167°C',moons:0,
  el:{a:.38709927,e:.20563593,I:7.00497902,L:252.2503235,w:77.45779628,O:48.33076593,da:.00000037,de:.00001906,dI:-.00594749,dL:149472.67411175,dw:.16047689,dO:-.12534081}},
 {name:'Venus',desc:'The veiled furnace',size:.9,color:0xe8c47c,kind:'venus',tilt:177.4,
  tex:'Solarsystemscope texture 2k venus atmosphere.jpg',
  day:'243 days (reverse)',year:'225 days',temp:'464°C',moons:0,
  el:{a:.72333566,e:.00677672,I:3.39467605,L:181.9790995,w:131.60246718,O:76.67984255,da:.0000039,de:-.00004107,dI:-.0007889,dL:58517.81538729,dw:.00268329,dO:-.27769418}},
 {name:'Earth',desc:'Our home planet',size:.95,color:0x4d9fff,kind:'earth',tilt:23.44,
  tex:'Solarsystemscope texture 2k earth daymap.jpg',
  day:'23.9 hours',year:'365.25 days',temp:'15°C',moons:1,
  el:{a:1.00000261,e:.01671123,I:-.00001531,L:100.46457166,w:102.93768193,O:0,da:.00000562,de:-.00004392,dI:-.01294668,dL:35999.37244981,dw:.32327364,dO:0}},
 {name:'Mars',desc:'The red desert world',size:.7,color:0xd96c3f,kind:'mars',tilt:25.19,
  tex:'Solarsystemscope texture 2k mars.jpg',
  day:'24.6 hours',year:'687 days',temp:'-65°C',moons:2,
  el:{a:1.52371034,e:.0933941,I:1.84969142,L:-4.55343205,w:-23.94362959,O:49.55953891,da:.00001847,de:.00007882,dI:-.00813131,dL:19140.30268499,dw:.44441088,dO:-.29257343}},
 {name:'Jupiter',desc:'The giant guardian',size:2.6,color:0xd8b48f,kind:'jupiter',tilt:3.13,
  tex:'Solarsystemscope texture 2k jupiter.jpg',
  day:'9.9 hours',year:'11.9 years',temp:'-110°C',moons:95,
  el:{a:5.202887,e:.04838624,I:1.30439695,L:34.39644051,w:14.72847983,O:100.47390909,da:-.00011607,de:-.00013253,dI:-.00183714,dL:3034.74612775,dw:.21252668,dO:.20469106}},
 {name:'Saturn',desc:'The ringed jewel',size:2.2,color:0xe6cf9e,kind:'saturn',tilt:26.73,
  tex:'Solarsystemscope texture 2k saturn.jpg',
  day:'10.7 hours',year:'29.4 years',temp:'-140°C',moons:146,
  el:{a:9.53667594,e:.05386179,I:2.48599187,L:49.95424423,w:92.59887831,O:113.66242448,da:-.0002506,de:-.00050991,dI:.00193609,dL:1222.49362201,dw:-.41897216,dO:-.28867794}},
 {name:'Uranus',desc:'The sideways ice giant',size:1.5,color:0x9fe3e0,kind:'ice',tilt:97.77,
  tex:'Solarsystemscope texture 2k uranus.jpg',
  day:'17.2 hours',year:'84 years',temp:'-195°C',moons:28,
  el:{a:19.18916464,e:.04725744,I:.77263783,L:313.23810451,w:170.9542763,O:74.01692503,da:-.00020455,de:.00004397,dI:-.00242939,dL:428.48202785,dw:.40805281,dO:.04240589}},
 {name:'Neptune',desc:'The deep blue storm',size:1.45,color:0x4d6fff,kind:'neptune',tilt:28.32,
  tex:'Solarsystemscope texture 2k neptune.jpg',
  day:'16.1 hours',year:'164.8 years',temp:'-200°C',moons:16,
  el:{a:30.06992276,e:.00859048,I:1.77004347,L:-55.12002969,w:44.96476227,O:131.78422574,da:.00026291,de:.00005105,dI:.00035372,dL:218.45945325,dw:-.32241464,dO:-.00508664}},
 {name:'Pluto',desc:'The heart of the Kuiper Belt',size:.45,color:0xcbb59a,kind:'rock',tilt:122.5,
  tex:'',
  day:'153 hours (reverse)',year:'248 years',temp:'-229°C',moons:5,
  el:{a:39.48211675,e:.2488273,I:17.14001206,L:238.92903833,w:224.06891629,O:110.30393684,da:-.00031596,de:.0000517,dI:.00004818,dL:145.20780515,dw:-.04062942,dO:-.01183482}},
];

const D2R = Math.PI/180, AU_KM = 149597870.7;
const wrap = (x:number)=>((x%360)+360)%360;

function positionAU(b:Body, ms:number){
  const jd = ms/86400000 + 2440587.5;
  const T = (jd - 2451545.0)/36525, e = b.el;
  const a=e.a+e.da*T, ec=e.e+e.de*T, I=(e.I+e.dI*T)*D2R;
  const L=wrap(e.L+e.dL*T), w=e.w+e.dw*T, O=(e.O+e.dO*T)*D2R;
  const M = wrap(L-w)*D2R, wp = (w-(e.O+e.dO*T))*D2R;
  let E = M + ec*Math.sin(M);
  for(let i=0;i<8;i++) E = E - (E-ec*Math.sin(E)-M)/(1-ec*Math.cos(E));
  const xp = a*(Math.cos(E)-ec), yp = a*Math.sqrt(1-ec*ec)*Math.sin(E);
  const r = Math.hypot(xp,yp), v = Math.atan2(yp,xp), u = v+wp;
  const x = r*(Math.cos(O)*Math.cos(u)-Math.sin(O)*Math.sin(u)*Math.cos(I));
  const y = r*(Math.sin(O)*Math.cos(u)+Math.cos(O)*Math.sin(u)*Math.cos(I));
  const z = r*(Math.sin(u)*Math.sin(I));
  return { vec:new THREE.Vector3(x,y,z), r, a };
}
function displayPos(p:THREE.Vector3){
  const r = p.length(), s = 11*Math.pow(r,.52)/r;
  return new THREE.Vector3(p.x*s, p.z*s*2.2, -p.y*s);
}

// ---------- TEXTURES ----------
const loader = new THREE.TextureLoader();
loader.setCrossOrigin('anonymous');

const WIKI: Record<string,string> = {
 'Solarsystemscope texture 2k sun.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Solarsystemscope_texture_2k_sun.jpg/1024px-Solarsystemscope_texture_2k_sun.jpg',
 'Solarsystemscope texture 2k mercury.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Solarsystemscope_texture_2k_mercury.jpg/1024px-Solarsystemscope_texture_2k_mercury.jpg',
 'Solarsystemscope texture 2k venus atmosphere.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Solarsystemscope_texture_2k_venus_atmosphere.jpg/1024px-Solarsystemscope_texture_2k_venus_atmosphere.jpg',
 'Solarsystemscope texture 2k earth daymap.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Solarsystemscope_texture_2k_earth_daymap.jpg/1024px-Solarsystemscope_texture_2k_earth_daymap.jpg',
 'Solarsystemscope texture 2k earth clouds.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Solarsystemscope_texture_2k_earth_clouds.jpg/1024px-Solarsystemscope_texture_2k_earth_clouds.jpg',
 'Solarsystemscope texture 2k moon.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Solarsystemscope_texture_2k_moon.jpg/1024px-Solarsystemscope_texture_2k_moon.jpg',
 'Solarsystemscope texture 2k mars.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Solarsystemscope_texture_2k_mars.jpg/1024px-Solarsystemscope_texture_2k_mars.jpg',
 'Solarsystemscope texture 2k jupiter.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Solarsystemscope_texture_2k_jupiter.jpg/1024px-Solarsystemscope_texture_2k_jupiter.jpg',
 'Solarsystemscope texture 2k saturn.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Solarsystemscope_texture_2k_saturn.jpg/1024px-Solarsystemscope_texture_2k_saturn.jpg',
 'Solarsystemscope texture 2k saturn ring alpha.png':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Solarsystemscope_texture_2k_saturn_ring_alpha.png/1024px-Solarsystemscope_texture_2k_saturn_ring_alpha.png',
 'Solarsystemscope texture 2k uranus.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Solarsystemscope_texture_2k_uranus.jpg/1024px-Solarsystemscope_texture_2k_uranus.jpg',
 'Solarsystemscope texture 2k neptune.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Solarsystemscope_texture_2k_neptune.jpg/1024px-Solarsystemscope_texture_2k_neptune.jpg',
 'Solarsystemscope texture 2k stars milky way.jpg':
  'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Solarsystemscope_texture_2k_stars_milky_way.jpg/1024px-Solarsystemscope_texture_2k_stars_milky_way.jpg',
};
function sssURL(file:string){
  const name = file.replace('Solarsystemscope texture ','').replace(/ /g,'_');
  return 'https://www.solarsystemscope.com/textures/download/' + name;
}
function applyTexture(mat:THREE.MeshStandardMaterial|THREE.MeshBasicMaterial,
                      file:string, onDone?:()=>void){
  if(!file) return;
  const urls = [WIKI[file], sssURL(file)].filter(Boolean);
  const tryLoad = (i:number)=>{
    if(i>=urls.length) return;
    loader.load(urls[i], t=>{
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      mat.map = t; mat.needsUpdate = true;
      if(onDone) onDone();
    }, undefined, ()=>tryLoad(i+1));
  };
  tryLoad(0);
}

function texture(kind:string, base:string){
  const c=document.createElement('canvas'); c.width=512; c.height=256;
  const g=c.getContext('2d')!;
  g.fillStyle=base; g.fillRect(0,0,512,256);
  const rnd=(n:number)=>{let s=n;return()=>{s=(s*16807)%2147483647;return s/2147483647;};};
  const R=rnd(kind.length*777+13);
  if(kind==='jupiter'||kind==='saturn'){
    const cols=kind==='jupiter'?['#c8a87e','#e8d5b5','#b08a5e','#e2c9a0']:['#e6cf9e','#d9be85','#efe0b8'];
    for(let y=0;y<256;y+=4){ g.fillStyle=cols[Math.floor((y/256)*cols.length*2.4)%cols.length];
      g.globalAlpha=.55+.3*Math.sin(y*.11); g.fillRect(0,y,512,4); }
    g.globalAlpha=1;
  } else if(kind==='earth'){
    g.fillStyle='#1d4e89'; g.fillRect(0,0,512,256); g.fillStyle='#3f7d4e';
    for(let i=0;i<26;i++){ const x=R()*512,y=45+R()*166;
      for(let j=0;j<9;j++){ g.beginPath();
        g.ellipse(x+(R()-.5)*70,y+(R()-.5)*34,8+R()*26,5+R()*14,R()*3,0,Math.PI*2); g.fill(); } }
  } else {
    for(let i=0;i<1800;i++){ g.globalAlpha=.05+R()*.14;
      g.fillStyle=R()>.5?'#000':'#fff';
      g.beginPath(); g.arc(R()*512,R()*256,1+R()*8,0,Math.PI*2); g.fill(); }
    g.globalAlpha=1;
  }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
function glowTexture(){
  const c=document.createElement('canvas'); c.width=c.height=128;
  const g=c.getContext('2d')!;
  const gr=g.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,'rgba(255,255,255,1)');
  gr.addColorStop(.4,'rgba(255,255,255,.35)');
  gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr; g.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
}
const SOFT = glowTexture();
function glowSprite(color:string, scale:number, opacity=.5){
  const c=document.createElement('canvas'); c.width=c.height=256;
  const g=c.getContext('2d')!;
  const gr=g.createRadialGradient(128,128,0,128,128,128);
  gr.addColorStop(0,color); gr.addColorStop(.35,color.replace('1)','.30)'));
  gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr; g.fillRect(0,0,256,256);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({
    map:new THREE.CanvasTexture(c),transparent:true,opacity,depthWrite:false,
    blending:THREE.AdditiveBlending}));
  s.scale.setScalar(scale); return s;
}
function atmosphere(size:number, color:number, power:number, strength:number){
  const mat=new THREE.ShaderMaterial({
    uniforms:{ c:{value:new THREE.Color(color)},
      p:{value:power}, s:{value:strength} },
    vertexShader:`varying vec3 vN;
      void main(){ vN=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader:`uniform vec3 c; uniform float p; uniform float s;
      varying vec3 vN;
      void main(){ float f=pow(1.0-abs(vN.z),p);
        gl_FragColor=vec4(c,f*s); }`,
    transparent:true, blending:THREE.AdditiveBlending,
    depthWrite:false, side:THREE.BackSide });
  return new THREE.Mesh(new THREE.SphereGeometry(size*1.22,48,48),mat);
}

// ---------- SCENE ----------
const holder=document.getElementById('scene')!;
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.22;
holder.appendChild(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x030405);
const camera=new THREE.PerspectiveCamera(52,1,.1,4000);
scene.add(new THREE.AmbientLight(0xafc4e0,.9));
scene.add(new THREE.HemisphereLight(0xdfe8ff,0x1a1d24,.45));
scene.add(new THREE.PointLight(0xfff2d8,3,0,0));

const skyMat=new THREE.MeshBasicMaterial({side:THREE.BackSide,
  transparent:true,opacity:0,depthWrite:false,color:0x9aa4b5});
const sky=new THREE.Mesh(new THREE.SphereGeometry(1100,32,32),skyMat);
scene.add(sky);
applyTexture(skyMat,'Solarsystemscope texture 2k stars milky way.jpg',
  ()=>{ skyMat.opacity=.5; });

function starField(n:number,band:boolean){
  const pos=new Float32Array(n*3), col=new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const th=Math.random()*Math.PI*2;
    const ph=band? Math.PI/2+(Math.random()-.5)*.42 : Math.acos(2*Math.random()-1);
    const r=520+Math.random()*320;
    pos.set([r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th)],i*3);
    const t=Math.random(), c=t>.85?[1,.85,.65]:t>.6?[.75,.85,1]:[1,1,1];
    const b=.35+Math.random()*.65; col.set([c[0]*b,c[1]*b,c[2]*b],i*3);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  return new THREE.Points(geo,new THREE.PointsMaterial({
    size:band?2.2:3.2,map:SOFT,vertexColors:true,sizeAttenuation:false,
    transparent:true,opacity:band?.4:.85,depthWrite:false,
    blending:THREE.AdditiveBlending}));
}
scene.add(starField(2400,false)); scene.add(starField(4200,true));

const sunMat=new THREE.MeshBasicMaterial({map:texture('venus','#f5c86e')});
const sun=new THREE.Mesh(new THREE.SphereGeometry(3.7,56,56),sunMat);
sun.userData.name='Sun'; scene.add(sun);
applyTexture(sunMat,'Solarsystemscope texture 2k sun.jpg');
const corona=glowSprite('rgba(255,190,90,1)',21,.42); scene.add(corona);
scene.add(glowSprite('rgba(255,232,190,1)',11,.55));

// solar wind particles, speed follows live 【entity-NOAA¦canonical_name=NOAA】 value
const WIND_N=900;
const windPos=new Float32Array(WIND_N*3);
const windDir:THREE.Vector3[]=[]; const windR=new Float32Array(WIND_N);
for(let i=0;i<WIND_N;i++){
  const v=new THREE.Vector3().randomDirection(); windDir.push(v);
  windR[i]=4+Math.random()*66;
  windPos.set([v.x*windR[i],v.y*windR[i],v.z*windR[i]],i*3);
}
const windGeo=new THREE.BufferGeometry();
windGeo.setAttribute('position',new THREE.BufferAttribute(windPos,3));
scene.add(new THREE.Points(windGeo,new THREE.PointsMaterial({
  color:0xffc98a,size:.16,map:SOFT,transparent:true,opacity:.32,
  depthWrite:false,blending:THREE.AdditiveBlending})));
let solarWindSpeed=400, kpValue=1;

// ---------- PLANETS ----------
type Node={b:Body;mesh:THREE.Mesh;label:HTMLDivElement;orbit:THREE.Line;
  trail:THREE.Line;au:THREE.Vector3;r:number};
const nodes:Node[]=[];
const labelBox=document.getElementById('labels')!;
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0');
let earthClouds:THREE.Mesh|null=null;
let nightMat:THREE.ShaderMaterial|null=null;

function ringUV(geo:THREE.RingGeometry, inner:number, outer:number){
  const pos=geo.attributes.position, uv=geo.attributes.uv;
  const v=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);
    uv.setXY(i,(v.length()-inner)/(outer-inner),1);
  }
  return geo;
}

for(const b of B){
  const mat=new THREE.MeshStandardMaterial({
    map:texture(b.kind,hex(b.color)),roughness:.94,metalness:0});
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(b.size,48,48),mat);
  mesh.userData.name=b.name; scene.add(mesh);
  applyTexture(mat,b.tex);
  mesh.add(glowSprite('rgba(170,195,255,1)',b.size*2.7,.26));
  if(b.name==='Earth') mesh.add(atmosphere(b.size,0x4d9fff,3.2,.85));
  if(b.name==='Venus') mesh.add(atmosphere(b.size,0xe8b96a,3.0,.6));
  if(b.name==='Titan') mesh.add(atmosphere(b.size,0xd98a3f,3.0,.6));

  if(b.name==='Saturn'){
    const inner=b.size*1.35, outer=b.size*2.35;
    const ringMat=new THREE.MeshBasicMaterial({color:0xd9c69a,
      side:THREE.DoubleSide,transparent:true,opacity:.85});
    const ring=new THREE.Mesh(
      ringUV(new THREE.RingGeometry(inner,outer,128,1),inner,outer),ringMat);
    ring.rotation.x=Math.PI/2; mesh.add(ring);
    applyTexture(ringMat,'Solarsystemscope texture 2k saturn ring alpha.png',
      ()=>{ ringMat.color.set(0xffffff); });
  }
  if(b.name==='Earth'){
    const cloudMat=new THREE.MeshBasicMaterial({transparent:true,opacity:0,
      blending:THREE.AdditiveBlending,depthWrite:false});
    earthClouds=new THREE.Mesh(
      new THREE.SphereGeometry(b.size*1.025,48,48),cloudMat);
    mesh.add(earthClouds);
    applyTexture(cloudMat,'Solarsystemscope texture 2k earth clouds.jpg',
      ()=>{ cloudMat.opacity=.34; });

    // night side city lights, only where the Sun is not shining
    nightMat=new THREE.ShaderMaterial({
      uniforms:{ map:{value:texture('rock','#000000')},
        sunDir:{value:new THREE.Vector3(1,0,0)} },
      vertexShader:`varying vec2 vUv; varying vec3 vN;
        void main(){ vUv=uv; vN=normalize(normalMatrix*normal);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader:`uniform sampler2D map; uniform vec3 sunDir;
        varying vec2 vUv; varying vec3 vN;
        void main(){ float d=dot(normalize(vN),normalize(sunDir));
          float night=smoothstep(0.14,-0.22,d);
          vec3 c=texture2D(map,vUv).rgb;
          gl_FragColor=vec4(c*1.7,night); }`,
      transparent:true, depthWrite:false });
    mesh.add(new THREE.Mesh(
      new THREE.SphereGeometry(b.size*1.012,48,48),nightMat));
    loader.load('https://www.solarsystemscope.com/textures/download/2k_earth_nightmap.jpg',
      t=>{ t.colorSpace=THREE.SRGBColorSpace;
        if(nightMat) nightMat.uniforms.map.value=t; },
      undefined, ()=>{});
  }
  if(b.name==='Uranus'){
    const ring=new THREE.Mesh(new THREE.RingGeometry(b.size*1.6,b.size*1.95,96),
      new THREE.MeshBasicMaterial({color:0xbfe8e4,side:THREE.DoubleSide,
        transparent:true,opacity:.28}));
    ring.rotation.x=Math.PI/2; mesh.add(ring);
  }

  const pts:THREE.Vector3[]=[];
  const base=Date.UTC(2026,0,1);
  const periodDays=365.25*Math.pow(b.el.a,1.5);
  for(let i=0;i<=220;i++)
    pts.push(displayPos(positionAU(b,base+periodDays*86400000*i/220).vec));
  const orbit=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({color:0x8fa3c8,transparent:true,opacity:.15}));
  scene.add(orbit);

  // fading trail behind the planet
  const TRAIL=70;
  const tPos=new Float32Array(TRAIL*3), tCol=new Float32Array(TRAIL*3);
  const cObj=new THREE.Color(b.color);
  for(let i=0;i<TRAIL;i++){
    const f=Math.pow(1-i/TRAIL,2)*.75;
    tCol.set([cObj.r*f,cObj.g*f,cObj.b*f],i*3);
  }
  const tGeo=new THREE.BufferGeometry();
  tGeo.setAttribute('position',new THREE.BufferAttribute(tPos,3));
  tGeo.setAttribute('color',new THREE.BufferAttribute(tCol,3));
  const trail=new THREE.Line(tGeo,new THREE.LineBasicMaterial({
    vertexColors:true,transparent:true,opacity:.9,
    blending:THREE.AdditiveBlending,depthWrite:false}));
  scene.add(trail);

  const label=document.createElement('div');
  label.className='plabel'; label.textContent=b.name.toUpperCase();
  labelBox.appendChild(label);
  nodes.push({b,mesh,label,orbit,trail,au:new THREE.Vector3(),r:0});
}
const node=(n:string)=>nodes.find(x=>x.b.name===n)!;

function moon(parent:string,size:number,dist:number,period:number,color:number){
  const mat=new THREE.MeshStandardMaterial({color,roughness:1});
  const m=new THREE.Mesh(new THREE.SphereGeometry(size,28,28),mat);
  scene.add(m);
  return {m,mat,parent,dist,period};
}
const moons=[
  moon('Earth',.26,1.9,27.321661,0xcfd2d6),
  moon('Jupiter',.3,3.6,1.769,0xe8d98a), moon('Jupiter',.27,4.5,3.551,0xd8d2c4),
  moon('Jupiter',.42,5.6,7.155,0xb9a894), moon('Jupiter',.38,7.0,16.689,0x8d8378),
  moon('Saturn',.4,5.4,15.945,0xd9a441),
];
applyTexture(moons[0].mat,'Solarsystemscope texture 2k moon.jpg');

function belt(n:number,rMin:number,rMax:number,color:number,size:number,op:number){
  const pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const au=rMin+Math.random()*(rMax-rMin), th=Math.random()*Math.PI*2;
    const p=displayPos(new THREE.Vector3(au*Math.cos(th),au*Math.sin(th),
      (Math.random()-.5)*au*.06));
    pos.set([p.x,p.y,p.z],i*3);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({color,size,
    map:SOFT,transparent:true,opacity:op,depthWrite:false}));
  scene.add(pts); return pts;
}
const asteroids=belt(3500,2.1,3.3,0xb9a58c,.14,.7);
const kuiper=belt(2200,32,48,0x8fb4d8,.16,.35);

// aurora over Earth's poles, brightness follows live Kp
const auroraN=glowSprite('rgba(90,255,170,1)',2.4,.06); scene.add(auroraN);
const auroraS=glowSprite('rgba(90,255,170,1)',2.4,.06); scene.add(auroraS);

// 【entity-ISS¦canonical_name=ISS】 in 3D, live lat/lon around Earth
const issDot=new THREE.Mesh(new THREE.SphereGeometry(.09,16,16),
  new THREE.MeshBasicMaterial({color:0xffffff}));
issDot.add(glowSprite('rgba(255,255,255,1)',.85,.8));
scene.add(issDot);
const issTrailPts:THREE.Vector3[]=[];
const issTrailGeo=new THREE.BufferGeometry();
issTrailGeo.setAttribute('position',
  new THREE.BufferAttribute(new Float32Array(90*3),3));
const issTrail=new THREE.Line(issTrailGeo,new THREE.LineBasicMaterial({
  color:0xffffff,transparent:true,opacity:.35}));
scene.add(issTrail);
let issLat=0, issLon=0, issSeen=false;

// ---------- CONSTELLATIONS ----------
const CONSTELLATIONS:{name:string;stars:[number,number][];lines:[number,number][]}[]=[
 {name:'ORION',stars:[[5.919,7.407],[5.418,6.35],[5.679,-1.943],[5.604,-1.202],
   [5.533,-0.299],[5.796,-9.67],[5.242,-8.202]],
  lines:[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[0,1]]},
 {name:'URSA MAJOR',stars:[[11.062,61.751],[11.031,56.382],[11.897,53.695],
   [12.257,57.033],[12.901,55.96],[13.399,54.925],[13.792,49.313]],
  lines:[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]]},
 {name:'CASSIOPEIA',stars:[[0.153,59.15],[0.675,56.537],[0.945,60.717],
   [1.43,60.235],[1.907,63.67]],
  lines:[[0,1],[1,2],[2,3],[3,4]]},
 {name:'SCORPIUS',stars:[[16.09,-19.805],[16.005,-22.622],[16.353,-25.593],
   [16.49,-26.432],[16.598,-28.216],[16.864,-34.293],[17.202,-37.104],
   [17.622,-42.998],[17.708,-39.03]],
  lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]},
];
function skyPoint(raH:number,decD:number,R:number){
  const ra=raH*15*D2R, dec=decD*D2R, eps=23.439*D2R;
  const xq=Math.cos(dec)*Math.cos(ra), yq=Math.cos(dec)*Math.sin(ra),
        zq=Math.sin(dec);
  const ye=Math.cos(eps)*yq+Math.sin(eps)*zq;
  const ze=-Math.sin(eps)*yq+Math.cos(eps)*zq;
  return new THREE.Vector3(xq*R,ze*R,-ye*R);
}
const constGroup=new THREE.Group(); constGroup.visible=false; scene.add(constGroup);
const constLabels:{el:HTMLDivElement;pos:THREE.Vector3}[]=[];
for(const cst of CONSTELLATIONS){
  const pts=cst.stars.map(s=>skyPoint(s[0],s[1],880));
  const linePts:THREE.Vector3[]=[];
  for(const [a,b] of cst.lines) linePts.push(pts[a],pts[b]);
  constGroup.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(linePts),
    new THREE.LineBasicMaterial({color:0x9fb6d8,transparent:true,opacity:.4})));
  const starGeo=new THREE.BufferGeometry().setFromPoints(pts);
  constGroup.add(new THREE.Points(starGeo,new THREE.PointsMaterial({
    color:0xffffff,size:5,map:SOFT,transparent:true,opacity:.95,
    sizeAttenuation:false,depthWrite:false,blending:THREE.AdditiveBlending})));
  const center=pts.reduce((s,p)=>s.add(p),new THREE.Vector3())
    .divideScalar(pts.length);
  const el=document.createElement('div');
  el.className='plabel'; el.textContent=cst.name; el.style.display='none';
  labelBox.appendChild(el);
  constLabels.push({el,pos:center});
}
addEventListener('orbit:constellations',()=>{
  constGroup.visible=!constGroup.visible;
  if(!constGroup.visible) constLabels.forEach(c=>c.el.style.display='none');
});

// shooting stars
const meteorGeo=new THREE.BufferGeometry();
meteorGeo.setAttribute('position',
  new THREE.BufferAttribute(new Float32Array(6),3));
const meteor=new THREE.Line(meteorGeo,new THREE.LineBasicMaterial({
  color:0xffffff,transparent:true,opacity:0}));
scene.add(meteor);
let meteorLife=0, meteorNext=4;
const meteorPos=new THREE.Vector3(), meteorVel=new THREE.Vector3();

// ---------- STATE ----------
const SPEEDS=[-2592000,-604800,-86400,-3600,-60,1,60,3600,86400,604800,2592000];
let speedIdx=5, paused=false, live=true, follow=false;
let simMs=Date.now(), selected=node('Earth');
let closestCache='', closestText='', launchMs=0;
const $=(id:string)=>document.getElementById(id)!;
const setText=(id:string,v:string)=>{ const e=document.getElementById(id);
  if(e) e.textContent=v; };

const bar=$('planetBar');
for(const n of nodes){
  const btn=document.createElement('button');
  btn.innerHTML=`<span class="dot" style="background:${hex(n.b.color)}"></span>${n.b.name}`;
  btn.onclick=()=>select(n,true);
  btn.dataset.name=n.b.name; bar.appendChild(btn);
}
function select(n:Node,focus:boolean){
  selected=n; if(focus){ follow=true; followDist=Math.max(6.5,n.b.size*5); }
  document.querySelectorAll('#planetBar button').forEach(el=>
    el.classList.toggle('on',(el as HTMLElement).dataset.name===n.b.name));
  nodes.forEach(x=>{ (x.orbit.material as THREE.LineBasicMaterial).opacity=
    x===n?.55:.15; });
  $('selName').textContent=n.b.name.toUpperCase();
  $('selDesc').textContent=n.b.desc;
  $('stDay').textContent=n.b.day; $('stYear').textContent=n.b.year;
  $('stTemp').textContent=n.b.temp; $('stMoons').textContent=String(n.b.moons);
  closestCache='';
}
select(selected,false);

function speedLabel(s:number){
  const a=Math.abs(s), sign=s<0?'−':'';
  if(a===1)return'1.0×'; if(a<3600)return sign+(a/60)+' min/s';
  if(a<86400)return sign+(a/3600)+' hr/s';
  return sign+(a/86400)+' days/s';
}
function refreshBadge(){
  const badge=$('liveBadge'), s=SPEEDS[speedIdx];
  let txt='LIVE · REAL TIME', cls='live';
  if(paused){txt='PAUSED';cls='warn';}
  else if(!live && Math.abs(s)>1){txt=s<0?'◀◀ REVERSE':'FAST FORWARD ▶▶';cls='warn';}
  else if(!live){txt='TIME TRAVEL';cls='warn';}
  badge.textContent=txt; badge.className='badge '+cls;
  $('speedVal').textContent=paused?'Paused':speedLabel(s);
  $('pauseBtn').textContent=paused?'▶  RESUME':'❚❚  PAUSE';
}
$('plusBtn').onclick=()=>{ speedIdx=Math.min(SPEEDS.length-1,speedIdx+1);
  if(SPEEDS[speedIdx]!==1)live=false; paused=false; refreshBadge(); };
$('minusBtn').onclick=()=>{ speedIdx=Math.max(0,speedIdx-1);
  if(SPEEDS[speedIdx]!==1)live=false; paused=false; refreshBadge(); };
$('pauseBtn').onclick=()=>{ paused=!paused; if(paused)live=false; refreshBadge(); };
$('todayBtn').onclick=()=>{ live=true; paused=false; speedIdx=5;
  simMs=Date.now(); refreshBadge(); };
$('followBtn').onclick=()=>{ follow=!follow;
  if(follow) followDist=Math.max(6.5,selected.b.size*5);
  $('followBtn').classList.toggle('on',follow); };
$('goBtn').onclick=()=>{
  const v=($('dateInput') as HTMLInputElement).value;
  if(!v)return;
  simMs=new Date(v).getTime(); live=false; paused=false; speedIdx=5;
  refreshBadge();
};
$('shotBtn').onclick=()=>{
  renderer.render(scene,camera);
  const a=document.createElement('a');
  a.href=renderer.domElement.toDataURL('image/png');
  a.download='project-orbit.png'; a.click();
};
document.querySelectorAll('[data-jump]').forEach(el=>{
  (el as HTMLElement).onclick=()=>{
    const y=Number((el as HTMLElement).dataset.jump);
    simMs=Date.UTC(y,0,1,12); live=false; paused=false; speedIdx=5; refreshBadge();
  };
});
addEventListener('keydown',e=>{
  if((e.target as HTMLElement).tagName==='INPUT') return;
  if(e.code==='Space'){ e.preventDefault(); $('pauseBtn').click(); }
  if(e.key==='ArrowRight') $('plusBtn').click();
  if(e.key==='ArrowLeft') $('minusBtn').click();
  if(e.key==='f'||e.key==='F') $('followBtn').click();
  if(e.key==='t'||e.key==='T') $('todayBtn').click();
});

// ---------- CAMERA ----------
let theta=.75, phi=.94, dist=82, followDist=8;
const target=new THREE.Vector3();
let dragging=false,px=0,py=0,pinch=0,moved=0;
const el=renderer.domElement;
el.style.touchAction='none';
el.addEventListener('pointerdown',e=>{dragging=true;moved=0;px=e.clientX;py=e.clientY;});
addEventListener('pointerup',e=>{
  if(dragging&&moved<6) pick(e.clientX,e.clientY);
  dragging=false;
});
addEventListener('pointermove',e=>{
  if(!dragging)return;
  const dx=e.clientX-px, dy=e.clientY-py; px=e.clientX; py=e.clientY;
  moved+=Math.abs(dx)+Math.abs(dy);
  theta-=dx*.005; phi=Math.max(.15,Math.min(2.9,phi-dy*.005));
});
function zoom(f:number){
  if(follow) followDist=Math.max(3.2,Math.min(60,followDist*f));
  else dist=Math.max(6,Math.min(190,dist*f));
}
el.addEventListener('wheel',e=>{ e.preventDefault();
  zoom(1+Math.sign(e.deltaY)*.09); },{passive:false});
el.addEventListener('touchmove',e=>{
  if(e.touches.length===2){
    const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,
                       e.touches[0].clientY-e.touches[1].clientY);
    if(pinch) zoom(pinch/d);
    pinch=d;
  }
},{passive:true});
el.addEventListener('touchend',()=>pinch=0);

const ray=new THREE.Raycaster();
function pick(x:number,y:number){
  const r=el.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(
    ((x-r.left)/r.width)*2-1, -((y-r.top)/r.height)*2+1),camera);
  const hit=ray.intersectObjects([...nodes.map(n=>n.mesh),sun])[0];
  if(!hit) return;
  if(hit.object===sun){ follow=false; dist=82;
    $('followBtn').classList.remove('on'); return; }
  select(node(hit.object.userData.name),true);
}
function resize(){
  const w=holder.clientWidth,h=holder.clientHeight;
  renderer.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix();
}
addEventListener('resize',resize); resize();

// ---------- TELEMETRY ----------
const fmt=(n:number)=>Math.round(n).toLocaleString('en-US');
function nextClosest(){
  const key=selected.b.name+Math.floor(simMs/86400000);
  if(key===closestCache)return closestText;
  closestCache=key;
  const other=selected.b.name==='Earth'?node('Mars'):node('Earth');
  let best=1e9,bestMs=simMs;
  for(let d=0;d<3650;d+=2){
    const t=simMs+d*86400000;
    const dAU=positionAU(selected.b,t).vec.distanceTo(positionAU(other.b,t).vec);
    if(dAU<best){best=dAU;bestMs=t;}
  }
  const date=new Date(bestMs).toLocaleDateString('en-GB',
    {day:'2-digit',month:'short',year:'numeric'});
  closestText=`${date} · ${best.toFixed(3)} AU from ${other.b.name}`;
  return closestText;
}
function moonPhase(ms:number){
  const syn=29.53058867;
  const age=((ms-Date.UTC(2000,0,6,18,14))/86400000%syn+syn)%syn;
  const illum=(1-Math.cos(2*Math.PI*age/syn))/2*100;
  const names=['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous',
    'Full Moon','Waning Gibbous','Last Quarter','Waning Crescent'];
  return {age,illum,name:names[Math.floor(age/syn*8)%8]};
}
let lastHud=0;
function hud(now:number){
  if(now-lastHud<240)return; lastHud=now;
  const d=new Date(simMs);
  $('simTime').textContent=d.toLocaleString('en-GB',{day:'2-digit',month:'short',
    year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
  $('utcTime').textContent=d.toUTCString().slice(17,25)+' UTC';
  $('julian').textContent='JD '+(simMs/86400000+2440587.5).toFixed(3);
  const earth=node('Earth');
  const earthAU=selected.au.distanceTo(earth.au);
  $('tSun').textContent=fmt(selected.r*AU_KM)+' km';
  $('tSunAU').textContent=selected.r.toFixed(4)+' AU';
  $('tEarth').textContent=selected===earth?'You are here':fmt(earthAU*AU_KM)+' km';
  $('tLight').textContent=selected===earth?'—':(earthAU*499.004/60).toFixed(1)+' min';
  const v=29.7847*Math.sqrt(2/selected.r-1/selected.b.el.a);
  $('tSpeed').textContent=v.toFixed(2)+' km/s';
  $('tClosest').textContent=nextClosest();
  const mp=moonPhase(simMs);
  $('moonInfo').textContent=`${mp.name} · ${mp.illum.toFixed(0)}% lit · ${mp.age.toFixed(1)} days old`;
  const voyKm=24.9e9 + (Date.now()-Date.UTC(2025,0,1))/1000*17;
  setText('voyager',fmt(voyKm)+' km');
  setText('voyagerLight','LIGHT TIME '+(voyKm/299792.458/3600).toFixed(1)+' HOURS');
  if(launchMs){
    let s=Math.max(0,Math.floor((launchMs-Date.now())/1000));
    const dd=Math.floor(s/86400); s%=86400;
    const hh=String(Math.floor(s/3600)).padStart(2,'0');
    const mm=String(Math.floor(s%3600/60)).padStart(2,'0');
    const ss=String(s%60).padStart(2,'0');
    setText('launchCount',`T− ${dd}d ${hh}:${mm}:${ss}`);
  }
  if(live) refreshBadge();
}

// ---------- LIVE SPACE CENTER (split + cached, no rate-limit burn) ----------
async function getJSON(url:string){
  const r=await fetch(url); if(!r.ok) throw new Error(String(r.status));
  return r.json();
}
async function liveISS(){
  try{
    const d=await getJSON('https://api.wheretheiss.at/v1/satellites/25544');
    issLat=d.latitude; issLon=d.longitude; issSeen=true;
    setText('issPos',`${Math.abs(d.latitude).toFixed(2)}° ${d.latitude>=0?'N':'S'} · `+
      `${Math.abs(d.longitude).toFixed(2)}° ${d.longitude>=0?'E':'W'}`);
    setText('issAlt',`${fmt(d.altitude)} km · ${fmt(d.velocity)} km/h · ${d.visibility}`);
  }catch{ setText('issPos','SIGNAL LOST'); }
}
async function liveNOAA(){
  try{
    const d=await getJSON('https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json');
    const speed=Number(d.proton_speed ?? d.WindSpeed ?? d.speed);
    let txt=Number.isFinite(speed)?`${Math.round(speed)} km/s`:'—';
    if(Number.isFinite(speed)) solarWindSpeed=speed;
    try{
      const m=await getJSON('https://services.swpc.noaa.gov/products/summary/solar-wind-mag-field.json');
      const bz=Number(m.bz_gsm ?? m.Bz);
      if(Number.isFinite(bz)) txt+=` · Bz ${bz.toFixed(1)} nT`;
    }catch{ /* speed alone is fine */ }
    setText('solarWind',txt);
  }catch{ setText('solarWind','—'); }
  try{
    const d=await getJSON('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json');
    const last=d[d.length-1];
    const kp=Number(last?.Kp ?? last?.kp ?? last?.[1]);
    if(Number.isFinite(kp)) kpValue=kp;
    setText('kpIndex',Number.isFinite(kp)
      ? `${kp.toFixed(1)} · ${kp>=5?'GEOMAGNETIC STORM':kp>=4?'UNSETTLED':'QUIET'}`
      : '—');
  }catch{ setText('kpIndex','—'); }
}
async function liveDaily(){
  const day=new Date().toISOString().slice(0,10);
  const aKey='orbit-asteroid-'+day;
  const cached=localStorage.getItem(aKey);
  if(cached){ setText('asteroid',cached); }
  else{
    try{
      const d=await getJSON(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${day}`+
        `&end_date=${day}&api_key=DEMO_KEY`);
      const list=d.near_earth_objects[day]||[];
      let best:any=null;
      for(const a of list){
        const ca=a.close_approach_data[0];
        const km=Number(ca.miss_distance.kilometers);
        if(!best||km<best.km) best={km,name:a.name,
          size:Math.round(a.estimated_diameter.meters.estimated_diameter_max)};
      }
      if(best){
        const txt=`${best.name.replace(/[()]/g,'')} · ${fmt(best.km)} km · ~${best.size} m`;
        setText('asteroid',txt); localStorage.setItem(aKey,txt);
      }
    }catch{ setText('asteroid','—'); }
  }
  try{
    const lKey='orbit-launch';
    const raw=localStorage.getItem(lKey);
    const saved=raw?JSON.parse(raw):null;
    if(saved && Date.now()-saved.at<1800000 && saved.net>Date.now()){
      setText('launchName',saved.name); launchMs=saved.net;
    }else{
      const d=await getJSON('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=1&mode=list');
      const l=d.results[0];
      if(l){ setText('launchName',l.name);
        launchMs=new Date(l.net).getTime();
        localStorage.setItem(lKey,JSON.stringify(
          {at:Date.now(),name:l.name,net:launchMs})); }
    }
  }catch{ setText('launchName','—'); }
}
liveISS(); liveNOAA(); liveDaily();
setInterval(liveISS,5000);
setInterval(liveNOAA,300000);
setInterval(liveDaily,1800000);

// ---------- MAIN LOOP ----------
const qTilt=new THREE.Quaternion(), qSpin=new THREE.Quaternion();
const Z=new THREE.Vector3(0,0,1), Y=new THREE.Vector3(0,1,0);
let prev=performance.now(), frame=0;
function tick(now:number){
  requestAnimationFrame(tick);
  if(document.hidden){ prev=now; return; }
  const dt=Math.min(.1,(now-prev)/1000); prev=now; frame++;
  if(live) simMs=Date.now();
  else if(!paused) simMs+=SPEEDS[speedIdx]*dt*1000;
  const days=simMs/86400000;
  const tSec=now/1000;

  for(const n of nodes){
    const p=positionAU(n.b,simMs);
    n.au.copy(p.vec); n.r=p.r;
    n.mesh.position.copy(displayPos(p.vec));
    qTilt.setFromAxisAngle(Z,n.b.tilt*D2R);
    qSpin.setFromAxisAngle(Y,days*2.4);
    n.mesh.quaternion.copy(qTilt).multiply(qSpin);
  }
  if(frame%5===0){
    for(const n of nodes){
      const periodDays=365.25*Math.pow(n.b.el.a,1.5);
      const stepMs=periodDays*86400000*.12/70;
      const attr=n.trail.geometry.attributes.position as THREE.BufferAttribute;
      for(let i=0;i<70;i++){
        const p=displayPos(positionAU(n.b,simMs-i*stepMs).vec);
        attr.setXYZ(i,p.x,p.y,p.z);
      }
      attr.needsUpdate=true;
    }
  }
  if(earthClouds) earthClouds.rotation.y=days*.35;
  for(const mo of moons){
    const c=node(mo.parent).mesh.position;
    const ang=(days/mo.period)*Math.PI*2;
    mo.m.position.set(c.x+Math.cos(ang)*mo.dist,
      c.y+Math.sin(ang)*mo.dist*.18, c.z+Math.sin(ang)*mo.dist);
  }
  asteroids.rotation.y=days*.004; kuiper.rotation.y=days*.0006;
  sun.rotation.y=days*.04;
  sky.rotation.y=days*.0004;
  corona.scale.setScalar(21+Math.sin(tSec*1.4)*.9);

  // solar wind stream
  const wAttr=windGeo.attributes.position as THREE.BufferAttribute;
  const wSpeed=solarWindSpeed/55;
  for(let i=0;i<WIND_N;i++){
    windR[i]+=wSpeed*dt*(0.6+ (i%7)/10);
    if(windR[i]>72){ windR[i]=4.2; windDir[i].randomDirection(); }
    const v=windDir[i];
    wAttr.setXYZ(i,v.x*windR[i],v.y*windR[i],v.z*windR[i]);
  }
  wAttr.needsUpdate=true;

  // Earth extras: night lights direction, aurora, ISS
  const earthPos=node('Earth').mesh.position;
  if(nightMat){
    const sunDirWorld=earthPos.clone().multiplyScalar(-1).normalize();
    nightMat.uniforms.sunDir.value.copy(
      sunDirWorld.transformDirection(camera.matrixWorldInverse));
  }
  const tiltAxis=new THREE.Vector3(
    Math.sin(23.44*D2R),Math.cos(23.44*D2R),0);
  auroraN.position.copy(earthPos).addScaledVector(tiltAxis,1.12);
  auroraS.position.copy(earthPos).addScaledVector(tiltAxis,-1.12);
  const auroraOp=Math.min(.55,.04+kpValue*.055)+Math.sin(tSec*2.2)*.02;
  (auroraN.material as THREE.SpriteMaterial).opacity=auroraOp;
  (auroraS.material as THREE.SpriteMaterial).opacity=auroraOp*.8;

  if(issSeen){
    const la=issLat*D2R, lo=issLon*D2R, rr=1.55;
    const off=new THREE.Vector3(
      Math.cos(la)*Math.sin(lo)*rr, Math.sin(la)*rr,
      Math.cos(la)*Math.cos(lo)*rr);
    issDot.position.copy(earthPos).add(off);
    if(frame%20===0){
      issTrailPts.push(off.clone());
      if(issTrailPts.length>90) issTrailPts.shift();
    }
    const iAttr=issTrailGeo.attributes.position as THREE.BufferAttribute;
    for(let i=0;i<90;i++){
      const p=issTrailPts[Math.min(i,issTrailPts.length-1)]||off;
      iAttr.setXYZ(i,earthPos.x+p.x,earthPos.y+p.y,earthPos.z+p.z);
    }
    iAttr.needsUpdate=true;
  }

  // shooting star every few seconds
  meteorNext-=dt;
  if(meteorNext<=0 && meteorLife<=0){
    meteorLife=1; meteorNext=3+Math.random()*7;
    meteorPos.randomDirection().multiplyScalar(420);
    meteorPos.y=Math.abs(meteorPos.y)*.7+60;
    meteorVel.randomDirection().multiplyScalar(260);
    meteorVel.y=-Math.abs(meteorVel.y);
  }
  if(meteorLife>0){
    meteorLife-=dt*1.4;
    meteorPos.addScaledVector(meteorVel,dt);
    const mAttr=meteorGeo.attributes.position as THREE.BufferAttribute;
    const tail=meteorPos.clone().addScaledVector(meteorVel,-.09);
    mAttr.setXYZ(0,meteorPos.x,meteorPos.y,meteorPos.z);
    mAttr.setXYZ(1,tail.x,tail.y,tail.z);
    mAttr.needsUpdate=true;
    (meteor.material as THREE.LineBasicMaterial).opacity=
      Math.max(0,Math.min(1,meteorLife))*.85;
  }

  const goal=follow?selected.mesh.position:new THREE.Vector3();
  target.lerp(goal,.06);
  const wantDist=follow?followDist:dist;
  camera.position.set(
    target.x+wantDist*Math.sin(phi)*Math.cos(theta),
    target.y+wantDist*Math.cos(phi),
    target.z+wantDist*Math.sin(phi)*Math.sin(theta));
  camera.lookAt(target);

  const w=holder.clientWidth,h=holder.clientHeight;
  const sunPx=new THREE.Vector3().project(camera);
  const sunX=(sunPx.x*.5+.5)*w, sunY=(-sunPx.y*.5+.5)*h;
  const placed:{x:number;y:number}[]=[];
  for(const n of nodes){
    const v=n.mesh.position.clone().project(camera);
    const x=(v.x*.5+.5)*w, y=(-v.y*.5+.5)*h;
    const nearSun=Math.hypot(x-sunX,y-sunY)<52 && n!==selected;
    const clash=placed.some(p=>Math.hypot(x-p.x,y-p.y)<46) && n!==selected;
    const show=v.z<1 && !nearSun && !clash;
    n.label.style.display=show?'block':'none';
    if(show) placed.push({x,y});
    n.label.style.left=x+'px';
    n.label.style.top=(y-26-n.b.size*14)+'px';
    n.label.classList.toggle('on',n===selected);
  }
  if(constGroup.visible){
    for(const c of constLabels){
      const v=c.pos.clone().project(camera);
      const show=v.z<1;
      c.el.style.display=show?'block':'none';
      c.el.style.left=((v.x*.5+.5)*w)+'px';
      c.el.style.top=((-v.y*.5+.5)*h)+'px';
    }
  }
  hud(now);
  renderer.render(scene,camera);
}
refreshBadge();
requestAnimationFrame(tick);
