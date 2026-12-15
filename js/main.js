{
const $=s=>document.querySelector(s);
if(!window.THREE){const d=document.createElement('p');d.id='err';d.className='note';d.textContent='The 3D library could not load. Reload the page to try again.';document.body.append(d)}
else{
const PAL=[['BLUEPRINT','#3355FF'],['ULTRAMARINE','#4338CA'],['TEAL','#0F766E'],['FOREST','#15803D'],['OCHRE','#B45309'],['VERMILION','#D92D20'],['MAGENTA','#BE185D'],['VIOLET','#7C3AED'],['GRAPHITE','#475467'],['INK','#111111']];
let pi=0;try{const v=parseInt(localStorage.getItem('ink'),10);if(v>=0&&v<10)pi=v}catch(e){}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let active=0,dirty=true;
const UH=.44,W=4.24,D=4.6,FZ=2.35,F=2.43,BASE=.2;
const DEFS=[
{k:'switch',u:1,id:1,tag:'HOME NETWORK',parts:[['RJ45 PORTS',-1,.2,F],['SFP UPLINKS',1.85,.2,F],['SWITCH CHIP',-.3,.2,.4],['POWER SUPPLY',1.4,.35,-1.3]]},
{k:'empty',u:1},
{k:'pi',u:2,id:5,tag:'PI SHELF',parts:[['PI BOARDS X8',-.5,.45,1],['USB POWER HUB',0,.2,-1.2],['SHELF',1.6,.05,1.9]]},
{k:'server',u:2,id:2,tag:'PYTHON APP',parts:[['SSD BAYS',-1.1,.62,F],['CPU',-.9,.52,-.1],['RAM',.62,.4,-.1],['POWER SUPPLY',1.55,.75,-1.35]]},
{k:'empty',u:2},
{k:'gpu',u:3,id:3,tag:'NEURAL NETWORK',parts:[['FANS',-.3,.66,F],['GPU X4',-.7,.95,-.1],['CPU',1.3,.65,.4],['POWER SUPPLY',1.5,1.05,-1.6]]},
{k:'nas',u:2,id:4,tag:'VIDEO STORAGE',parts:[['HARD DRIVES X8',-1,.62,F],['RAID CARD',.2,.45,-.6],['POWER SUPPLY',1.55,.75,-1.5]]},
{k:'empty',u:1},
{k:'ups',u:2}];
const NU=DEFS.reduce((s,d)=>s+d.u,0),H=NU*UH;

const cv=$('#c');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.setPixelRatio(Math.min(2,devicePixelRatio||1));
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.1,200);
const uP={value:new THREE.Color()},uA={value:new THREE.Color()};
const VS='varying vec3 n;void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS='uniform vec3 paper;uniform vec3 acc;uniform float force;varying vec3 n;void main(){float l=dot(normalize(n),normalize(vec3(.5,.75,.45)));vec3 c=paper;bool dk=force>.5||l<0.;if(!dk){if(l<.47)c=mix(paper,acc,.16);else if(l<.6)c=mix(paper,acc,.08);}else{c=mix(paper,acc,.2);vec2 g=mod(gl_FragCoord.xy,6.)-3.;if(length(g)<1.4)c=mix(paper,acc,.6);}gl_FragColor=vec4(c,1.);}';
const mk=f=>new THREE.ShaderMaterial({uniforms:{paper:uP,acc:uA,force:{value:f}},vertexShader:VS,fragmentShader:FS,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
const fill=mk(0),shade=mk(1);
const lineMat=new THREE.LineBasicMaterial(),ledMat=new THREE.MeshBasicMaterial(),gridMat=new THREE.LineBasicMaterial({transparent:true,opacity:.22});
const lines=[],leds=[],fans=[],picks=[];

function box(g,w,h,d,x,y,z,o={}){
  const geo=new THREE.BoxGeometry(w,h,d);let m=null;
  if(!o.noFill){m=new THREE.Mesh(geo,o.mat||fill);m.position.set(x,y,z);g.add(m);picks.push(m)}
  const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo),lineMat);e.position.set(x,y,z);e.userData.b=e.position.clone();g.add(e);lines.push(e);
  return m;
}
function seg(g,pts){const e=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]))),lineMat);e.userData.b=e.position.clone();g.add(e);lines.push(e);return e}
function circle(g,r,x,y,z){const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CircleGeometry(r,28)),lineMat);e.position.set(x,y,z);e.userData.b=e.position.clone();g.add(e);lines.push(e);return e}
const dashMat=new THREE.LineDashedMaterial({dashSize:.14,gapSize:.1});
function empty(g,h){const zc=FZ-D/2;const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W,h,D)),dashMat);e.position.set(0,h/2,zc);e.computeLineDistances();g.add(e);const f=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(4.4,h-.04)),dashMat);f.position.set(0,h/2,F);f.computeLineDistances();g.add(f)}
const LEDC={net:'#22C55E',disk:'#F59E0B',pwr:'#14C8D8'};
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,30);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const h=x.createLinearGradient(0,0,64,0);h.addColorStop(0,'rgba(255,255,255,0)');h.addColorStop(.5,'rgba(255,255,255,.5)');h.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=h;x.fillRect(0,31,64,2);const v=x.createLinearGradient(0,0,0,64);v.addColorStop(0,'rgba(255,255,255,0)');v.addColorStop(.5,'rgba(255,255,255,.5)');v.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=v;x.fillRect(31,0,2,64);return new THREE.CanvasTexture(c)})();
const LM={},GM={};for(const k in LEDC){LM[k]=new THREE.MeshBasicMaterial({color:LEDC[k]});GM[k]=new THREE.SpriteMaterial({map:glowTex,color:LEDC[k],transparent:true,depthWrite:false,opacity:.75})}
function led(g,x,y,z,k='pwr'){const m=box(g,.05,.05,.03,x,y,z,{mat:LM[k]});const sp=new THREE.Sprite(GM[k]);sp.position.set(x,y,z+.05);sp.scale.setScalar(.14);g.add(sp);leds.push({m,s:sp,k,n:0,b:0})}
function tick(L,t){const n=L.n;tick0(L,t);if(L.n!==n){L.s.visible=L.m.visible;if(L.m.visible)L.s.scale.setScalar(Math.random()<.08?.3:.11+Math.random()*.1)}}
function tick0(L,t){if(t<L.n)return;const r=Math.random();if(L.k==='net'){L.m.visible=r>.4;L.n=t+.03+r*.12}else if(L.k==='disk'){if(L.b>0){L.m.visible=!L.m.visible;L.b--;L.n=t+.04+r*.07}else{L.m.visible=true;L.b=2*Math.floor(2+r*6);L.n=t+.5+r*3}}else{if(L.m.visible&&r<.35){L.m.visible=false;L.n=t+.06}else{L.m.visible=true;L.n=t+3+r*7}}}
function fan(g,x,y,z,r){const f=new THREE.Group();f.position.set(x,y,z);g.add(f);circle(f,r,0,0,0);circle(f,r*.2,0,0,0);
  const p=[];for(let i=0;i<5;i++){const a=i/5*Math.PI*2,b=a+.5;p.push([Math.cos(a)*r*.2,Math.sin(a)*r*.2,0],[Math.cos(b)*r*.92,Math.sin(b)*r*.92,0])}seg(f,p);fans.push(f);circle(g,r+.04,x,y,z-.005)}

const B={
 switch(g){for(let c=0;c<24;c++)box(g,.12,.11,.04,-2.05+c*.155,.2,F);
  for(let c=0;c<24;c++)led(g,-2.05+c*.155,.08,F,Math.random()<.2?'pwr':'net');led(g,1.78,.33,F,'net');led(g,2.05,.33,F,'net');box(g,.22,.12,.04,1.78,.2,F);box(g,.22,.12,.04,2.05,.2,F);
  box(g,3.8,.03,3.4,0,.05,.2);box(g,.6,.15,.6,-.3,.13,.4);box(g,.9,.3,1.4,1.4,.19,-1.3)},
 pi(g){const zc=FZ-D/2;box(g,W,.04,D,0,.02,zc);box(g,4.56,.12,.06,0,.06,FZ+.03);
  for(let i=0;i<4;i++){const x=-1.5+i*1;box(g,.75,.03,.55,x,.12,1);box(g,.75,.03,.55,x,.45,1);box(g,.15,.06,.15,x,.165,1);box(g,.15,.06,.15,x,.495,1);
   for(const sx of[-1,1])for(const sz of[-1,1])box(g,.02,.33,.02,x+sx*.33,.28,1+sz*.23,{noFill:true});
   seg(g,[[x,.12,.72],[x*.3,.12,-1],[x,.45,.72],[x*.3,.2,-1]])}
  box(g,1.4,.18,.45,0,.11,-1.2)},
 nas(g){for(let r=0;r<2;r++)for(let c=0;c<4;c++){const x=-1.62+c*.82,y=.24+r*.38;box(g,.76,.32,.05,x,y,F);box(g,.4,.03,.01,x,y-.08,F+.03,{noFill:true});led(g,x+.3,y+.1,F+.04,'disk')}
  box(g,.4,.2,.04,1.8,.6,F,{mat:shade});circle(g,.08,1.8,.25,F+.02);
  box(g,3.3,.75,1.2,-.2,.42,1.55,{noFill:true});for(let r=0;r<2;r++)for(let c=0;c<4;c++)box(g,.76,.3,1.1,-1.42+c*.82,.22+r*.37,1.55);
  box(g,3.6,.03,2,0,.05,-.6);box(g,.15,.4,1.2,.2,.25,-.6);box(g,.9,.7,1.4,1.55,.4,-1.5)},
 server(g){for(let r=0;r<2;r++)for(let c=0;c<6;c++){const x=-1.78+c*.48,y=.24+r*.38;box(g,.44,.32,.05,x,y,F);led(g,x+.15,y-.1,F+.04,'disk')}
  for(let i=0;i<6;i++)box(g,.03,.5,.02,1.05+i*.12,.42,F,{noFill:true});
  circle(g,.08,1.95,.6,F+.02);led(g,1.95,.3,F);
  box(g,3.6,.03,2.2,0,.05,-.4);box(g,3,.6,.7,-.5,.33,1.75);box(g,.6,.45,.6,-.9,.29,-.1);box(g,.6,.45,.6,.1,.29,-.1);
  for(let i=0;i<4;i++){box(g,.04,.32,1,-1.55+i*.08,.22,-.1);box(g,.04,.32,1,.5+i*.08,.22,-.1)}
  box(g,.9,.7,1.6,1.55,.4,-1.35);for(let i=0;i<4;i++)box(g,.5,.5,.14,-1.4+i*.62,.3,.95)},
 gpu(g){fan(g,-1.5,.66,F,.46);fan(g,-.3,.66,F,.46);fan(g,.9,.66,F,.46);
  for(let i=0;i<4;i++)led(g,1.9,.3+i*.22,F,i%2?'disk':'net');box(g,.5,.08,.02,1.6,1.1,F,{mat:shade});
  box(g,3.8,.03,3.6,0,.05,0);for(let i=0;i<4;i++)box(g,.2,.9,2.8,-1.5+i*.4,.5,-.1);
  box(g,.6,.6,.6,1.3,.35,.4);box(g,.9,1,1.2,1.5,.55,-1.6)},
 media(g){for(let i=0;i<4;i++)box(g,.5,.1,.04,-1.65+i*.55,.2,F);box(g,.8,.2,.04,1.3,.2,F,{mat:shade});led(g,1.9,.2,F);
  box(g,3.6,.03,3,0,.05,0);box(g,1,.25,1.4,-.9,.17,.6);box(g,1,.25,1.4,-.9,.17,-1);box(g,.5,.1,.5,.6,.1,-.4)},
 blank(g,h){circle(g,.05,-2.18,h/2,F);circle(g,.05,2.18,h/2,F);for(let i=0;i<10;i++)box(g,.18,.04,.02,-1+i*.22,h/2,F,{noFill:true})},
 ups(g){box(g,.9,.4,.04,1.2,.45,F,{mat:shade});for(let i=0;i<14;i++)box(g,.04,.5,.02,-2+i*.14,.42,F,{noFill:true});circle(g,.1,1.95,.45,F+.02);led(g,1.95,.7,F)}
};

const rack=new THREE.Group();S.add(rack);
box(rack,4.96,.2,5.3,0,.1,0);box(rack,4.96,.14,5.3,0,BASE+H+.07,0);
for(const sx of[-1,1])for(const sz of[-1,1])box(rack,.16,H,.16,sx*2.38,BASE+H/2,sz*2.5);
{const p=[];for(let i=0;i<=NU;i++){const y=BASE+i*UH;for(const sx of[-1,1])p.push([sx*2.3,y,2.59],[sx*2.46,y,2.59])}seg(rack,p)}
{const p=[];for(let i=-12;i<=12;i++){p.push(new THREE.Vector3(i,0,-12),new THREE.Vector3(i,0,12),new THREE.Vector3(-12,0,i),new THREE.Vector3(12,0,i))}S.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(p),gridMat))}
{const sh=new THREE.Mesh(new THREE.PlaneGeometry(5.2,5.6),shade);sh.rotation.x=-Math.PI/2;sh.position.set(-1.1,.003,-1.2);S.add(sh)}

const units=[];let top=BASE+H;
DEFS.forEach((d,i)=>{const y0=top-d.u*UH;top=y0;const h=d.u*UH-.03;const g=new THREE.Group();g.position.set(0,y0+.015,0);g.userData.unit=i;rack.add(g);
  const zc=FZ-D/2;
  const lid=new THREE.Group();g.add(lid);
  if(d.k==='empty')empty(g,h);else if(d.k==='pi')B.pi(g,h);else{
  if(d.id){box(g,W,.03,D,0,.015,zc);box(g,.03,h,D,-W/2,h/2,zc);box(g,.03,h,D,W/2,h/2,zc);box(g,W,h,.03,0,h/2,zc-D/2);{const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(W,D)),dashMat);e.rotation.x=-Math.PI/2;e.position.set(0,h,zc);e.computeLineDistances();lid.add(e)}}else box(g,W,h,D,0,h/2,zc);
  box(g,4.56,h,.06,0,h/2,FZ+.03);B[d.k](g,h)}
  units.push({d,g,lid,h,y0,out:0,ub:Math.round((y0-BASE)/UH)+1});
});

const clock={t:0};
const outlineMat=new THREE.MeshBasicMaterial({side:THREE.BackSide});
const cat=new THREE.Group();S.add(cat);const CT=BASE+H+.14,CS=.025;
const CAT={v:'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',i:'AAABAAIAAgABAAMABAABAAAAAwAFAAIABgAAAAIABwABAAQAAAAGAAQABQADAAgABQAJAAIABAAKAAsABgACAAkABAAGAAoAAwABAAwACAADAA0ABgAJAA4ADwAFAAgABgAOAAoAEAARABIAEwAFAA8AFAAIAA0AFQAWABAAEAASABUAAwAMAA0AFwAYABYAGQAQABYAEQAQABoAGAAXABsAFgAYABkAFgAVABwACQATAB0ACQAdAA4AHgASABEABQATAAkAHAAXABYAGgAQABkADwAfABMAIAARABoABAALAAcAGwAhABgABwAMAAEACgAiAAsAHgARACMAGwAXACQAGAAlABkAGAAhACUAJgAnACgAJwApACgAKgArACcAJwArACkAHAAsABcALAAkABcAIAAjABEAKgAnAC0AKQAuAC8ADwAIABQAEwAwAB0AHgAVABIAJAAxABsAGgAyACAAGQAzABoALQAnACYAKAApADQAKQAvADQAKgA1ACsAKwAuACkACgAOAB0AGQAlADYANwA1ACoAOAAkACwAOAA5ACQAMwAyABoAJgAoADoAOwAqAC0ANQA8ACsAHwAvABMALwAuABMAMQAkADkAGwAxACEANwA9ADUAPAAuACsAHQAwAAoAFQAeAD4AHAA/ACwAMgAjACAAKAA0ADoAHwA0AC8ADwAUAEAAQQAKADAAQgA4ACwAMwAZADYAQwAtACYAOwA3ACoAPwBCACwAOABEADkAJgA6AEMAPABFAC4ARgATAC4AMQA5AEcAMQBHACEASAAtAEMANAAfAEAAQAAfAA8ARgAwABMASAA7AC0AOgA0AEkARQBGAC4AQQAwAEoAQQBLAAoATAAeACMAQgBEADgASgAwAEYAHAAVAE0AHgBMAD4ATgA5AEQANwA7AE8ANABAAFAABwALAFEAUgBJADQANQBTADwAVABKAEYAOQBVAEcAQwA6AFYASABXADsAOwBXAE8ARgBFAFQAHABNAD8AOQBOAFUANABQAFIAFABQAEAAUwBYADwARQA8AFgATwBZADcAPQBTADUAWgBWADoACgBbACIAFQA+AE0AIQBcACUAXAAhAEcAWgA6AEkAQQBKAFQAXABDAFYASABDAFwAXQA9ADcAPQBdAFMAVABFAFgAWwAKAEsAIwBeAEwAMwBfADIAYABPAFcAYQBBAFQATABiAD4ARABCAGMAZABlAGYAIwAyAGcAUAAUAGgAaQBCAD8AagBmAGsAagBrAGMAawBsAGMAbQBkAGYAbgBsAGsARwBvAFwAXABwAEgASQBSAFoANwBZAF0AawBmAG4AZgBlAG4ATgBEAHEAcgBsAG4AUwBzAFgAYQBUAHQAWAB0AFQACwAiAHUAaQBjAEIARABjAHEAdgBlAGQANgAlAFwAWgB3AFYAYABXAHgATwB5AFkATABeAGIAYwBsAHEAbQB2AGQAZwBeACMAMgBfAGcAVQBvAEcAYAB4AHoATwBgAHoAaAAUAA0ABwBRAAwACwB1AFEAewBtAGYAXwAzAHcANgB3ADMAfABSAFAAUABoAHwAWQB9AF0APwB+AGkAbQB/AHYAdwBcAFYATwB6AHkAagB7AGYAgAA+AGIAfwBtAIEAfwCCAHYANgBcAHcAXABvAHAASwBBAGEAagBjAGkAgQCDAH8AgwCCAH8ATgBvAFUAcABXAEgAfQBZAHkAhAANAAwAewCBAG0AhQBlAHYAeACGAHoAUwBdAIcAUQCEAAwAYQB0AEsAWwB1ACIAPwBNAH4AaQCIAGoAcgCJAGwAWgCKAHcAfACLAFIAhwBdAH0AcQBsAIwAcQBvAE4AbwCNAHAAcACOAFcAPgCAAE0AagCIAHsAjwCDAIEAkACFAHYAegCGAJEAeQB6AJIAaAANAIQAkwB0AFgAWgCLAIoAiwBaAFIAeQCUAH0AUQB1AJUAgwCPAIIAbwBxAIwAbgCNAHIAjQCOAHAAUQCVAJYAiQCMAGwAeQCSAJQAUwCHAJcAWwBLAHUAaQB+AJgAjwCZAIIAZQCNAG4AVwCOAHgAcwCTAFgAmgCIAGkAYgBeAJsAdgCcAJAAcgCNAIkAXwB3AJ0AdACeAEsATQCYAH4AmACaAGkAjwCfAKAAoQCPAKAAmQCPAKEAdgCCAJwAZQCFAI0AjQBvAIkAkQCSAHoASwCeAHUAgQCfAI8AeACiAIYAlACSAKMAlACkAH0AfQClAIcAdQCeAJUAewCIAJoAiwB8AKYAfQCkAKUAgQB7AJoAoQCnAJkAiQCoAIwAdwCKAJ0AkQCpAJIAkgCpAKMAlACjAKQAaACqAHwAUQCWAKsAnwCBAJoAbwCsAIkArQCHAKUArQCXAIcArgCEAFEAqACJAKwArwCGAKIAUwCXAHMAgACwAE0AqACxAIwAggCZALIAbwCMALMAhQCQAI0AtACRAIYAqgBoAIQAmgCYALUAnwCaALUAmQCnALIAsgCcAIIAswCsAG8AjAC2ALMAeACOAKIAhgCvALQAcwC3AJMAnwC1AKAAnQC4AF8AuACdAIoAiwCmAIoAqQC5AKMAlwC3AHMAkwC6AHQAsQC2AIwAtAC7AJEAuQCkAKMAoQC8AKcAkAC9AI0AkACcAL0AkQC7AKkAlgC+AKsAvwCAAGIAoADAAKEAwAC8AKEAjgCNAL0AXwDBAGcAXwC4AMEAqQDCALkAqgCmAHwAqQDDAMIAlwDEALcArADFAKgAxgCXAK0AtwDHAJMAkwDHALoAdADIAJ4AxQCxAKgAvQCcALIAuwC0AK8AuwDDAKkApAC5AMkAgAC/AMoAvQCiAI4AwgDJALkAywCkAMkArgBRAKsAXgDMAJsArACzAMUAngDNAJUAogDOAM8ArwDQALsApQCkAMsAlgCVAL4AoAC1ANEAYgCbAL8ApwC8ANIAzABeAGcAtgDFALMAsgDOAL0ApwDOALIAwQDMAGcAogC9AM4AogDPAK8A0wCKAKYATQCwAJgAuwDQANQApgDVANMAgADKALAAmADWALUAtQDXANEAxQC2ALEAzwDQAK8AwwC7ANQApgCqANUAvADAANIA2ADOAKcAlQDZAL4AngDIAM0AugDIAHQA2gDAAKAAuACKANsArQDcAMYA0QDaAKAAwQC4ANsAwgDdAMkApQDLANwApQDcAK0AlwDGAMQAwgDDAN4AtwDEAMcA2wCKANMApwDSANgAzgDYAM8A0ADfANQA3QDCAN4AyQDgAMsAqgCEAOEAhACuAOEAugDHAOIAywDjANwA5ADlALoAugDlAMgAtQDWANcA3gDDANQAzQDZAJUA4gDkALoA2gDRAOYAwQDnAMwA1ADfAN4A6ADEAMYA4ADJAN0A4wDpANwArgCrAOoA0ADPAN8A0wDrANsA3ADoAMYAmwDsAL8AwQDbAOcA4ADjAMsA6gCrAL4A5ADtAOUAmwDMAO4A5wDuAMwAqgDhAO8AwADaAOYAvgDwAOoAsADWAJgA2ADSAPEA8gDPANgA5QDNAMgA5QDzAM0A5AD0AO0A1gD1ANcA0QDXAPUA8gDfAM8A6ADcAPYA9wDHAMQA5ADiAPQA0QD1AOYA2wDrAPgA4ADdAN4A+QDeAN8AwAD6ANIA+ADnANsA0wDVAO8A4QCuAOoAvgDZAPsAmwDuAPwA8QDSAP0A/gDTAO8A3gD/AOAA1QCqAO8A3ADpAPYA9wAAAccAvgD7APAA5gD6AMAA0gD6AP0AAQHrANMA/wDjAOAA4gDHAAAB9AACAe0A8wDlAAMBBAHKAL8AmwD8AOwA6wABAfgA8gD5AN8A/wDeAPkAxAAFAfcA2QDNAAYB7QADAeUA7AAEAb8A8QAHAdgA6AAFAcQA5gD1AAgB2AAHAQkBBwHxAP0A6QAKAfYAzQDzAAYBCwHtAAIB4gAMAfQA7QALAQMBDQH5APIA6QDjAA4B4QDqAA8B2QAGARABAgH0ABEB2AAJAfIA0wD+AAEB4QAPAe8ACgHoAPYAEgEHAf0A8wATAQYB/wAOAeMAAAH3ABQBFQH7ANkAFgECAREBEAEVAdkACwECARYBBQHoAAoBDAERAfQABwESAQkB/gDvABcBDAHiAAABEwHzAAMBsAAYAdYAAQEZAfgADwHqABoBGgHqAPAAEAEGARMBCwEWARsB5gAcAfoAHQH/APkA6QAOAQoBAwELAR4BsADKAB8BIAHWABgBGQEBAf4AHQH5AA0BFQEhAfsACwEbAR4B1gAgAfUADQHyACIB+wAhAfAAAwEeARMBsAAfARgBHAHmACMBDgH/AB0BIwHmAAgBHAEkAfoA8gAlASIBEQEmARYBJgEbARYBJQHyAAkB/gAXARkB7AD8ACcB/ADuACcB/QD6ACQBKAHvAA8BBQEUAfcAEAETASkBEgEqAQkBDgErAQoBJwEsAewALQESAf0AKwEFAQoBKQEuARABKQETAR4B9QAgAS8BDgEwASsBKAEPARoBDAEAARQBGQExAfgAIQEVATIBDAEzAREBGwEmAR4BygAEAR8BLAEEAewAFwHvACgBDgEdATABNAEaAfAAMQEZARcBKwE1AQUB9QAvAQgBLwEjAQgB5wA2Ae4AKgESATcBHgEmASkBHAEjATgBHQENATkBJAEcAToBLQH9ACQB+AA2AecAEgEtATcB+AAxATYBBQE1ARQB8AAhATQBFAEzAQwBFQEuATIBEAEuARUBKgE7ATwBCQEqASUBNwE7ASoBKAE9ARcBEQE+ASYBPQEoAT8BGgFAASgBNgExAUEBQAE/ASgBQgERATMBLAFDAQQBPQExARcBIQFEATQBKQEmAUUBIgE5AQ0BGAEfAUYBPAElASoBRwEuASkBLQFIATcBJQE8AUkBIQEyAUQBQgE+AREBSgE6ARwBOwFJATwBGgFLAUABJAE6AS0BPQFMATEBHQE5ATABFAFNATMBRwEpAU4BPgFFASYBJwFPASwBUAEUATUBMgEuAVEBUQEuAUcBBAFDAR8BNgFSAe4AIgFTATkBKQFFAU4BOAFKARwBTAE9AT8BGgE0AVQBTQEUAVABMwFNAUIBMAE1ASsBRwFOAVUBHwFDAVYBIgElAVcBGgFUAUsBTgFFAT4BLAFPAVgBJwHuAFIBQQExAUwBVwFTASIBWQFMAT8BJQFJAVoBJwFSAU8BNgFBAVsBXAFJATsBPgFVAU4BWwFBAUwBXQE1ATABRAFUATQBXgFfAVEBVQFRAUcBLwEgAWABLwFhASMBQAFZAT8BMgFRAV8BQgFiAT4BWgFJAWMBRgEfAVYBGAFGASABNgFkAVIBMAE5AWUBYgFVAT4BSgFmAToBQwEsAVgBZAE2AVsBNwFIATsBXAFjAUkBWgFXASUBUwFlATkBNQFdAVABUQFiAV4BRAFnAVQBOwFIAVwBWwFMAWgBaQFZAUABQAFLAWkBYgFRAVUBIAFqAWABWQFoAUwBVwFrAVMBbAFZAWkBVAFnAUsBXwFEATIBQgFNAW0BbgFfAV4BWgFvAVcBUAFwAU0BRgFWAXEBLwFgAWEBZQFTAWsBXQEwAWUBIwFhATgBbQFiAUIBIAFGAWoBaAFkAVsBcgFQAV0BUAFyAXABcAFtAU0BcAFeAW0BWgFzAW8BbwFrAVcBaAFZAWwBXwFnAUQBcAFuAV4BZgEtAToBYwFzAVoBSwF0AWkBXgFiAW0BYwFcAXUBXQFlAXYBdwFnAV8BTwFSAXgBSAF1AVwBdgFyAV0BVgFDAXkBWAF5AUMBZQFrAXYBcAFyAW4BZwF6AUsBOAFhAUoBbgF7AV8BWAFPAXwBbwFzAWsBewF3AV8BYwF9AXMBSwF6AXQBaQF0AX4BcgF7AW4BUgFkAXgBdgFrAX8BcgF/AXsBbAFpAX4BdgF/AXIBdQF9AWMBdwF6AWcBcQFWAYABgQFmAUoBggFkAWgBcwF/AWsBaAFsAYMBewGEAXcBfAF5AVgBTwF4AYUBcwGGAX8BewF/AYQBdwGEAXoBgQFKAWEBggFoAYcBbAF+AYMBRgFxAWoBeAGIAYUBSAEtAYkBSAGJAXUBgQEtAWYBfAFPAYUBaAGDAYcBYQFgAYoBiQF9AXUBLQGBAYkBiAFkAYIBfQGLAXMBhgGMAX8BeAFkAYgBfwGMAYQBdAF6AY0BgAGOAXEBcwGLAYYBYAFqAY8BVgF5AYABYQGQAYEBhQGIAZEBggGHAYgBhAGMAZIBfAGTAXkBfQGJAYsBegGUAY0BcQGPAWoBfAGFAZMBkQGIAZUBdAGNAZYBigGQAWEBiAGHAZcBdAGWAX4BgwF+AZgBfgGWAZgBkgF6AYQBgAF5AZkBkwGFAZEBkQGVAZoBiwGbAYYBgwGXAYcBigFgAY8BlQGIAZwBiAGXAZwBlAF6AZIBlwGDAZgBhgGbAYwBmgGTAZEBmgGVAZ0BeQGTAZkBngGTAZoBnwGaAZ0BgQGbAYkBmwGLAYkBnwGeAZoBgQGQAZsBnQGVAZwBkwGgAZkBjAGhAZIBmAGiAZcBlgGNAaMBjwFxAY4BigGkAZABoQGMAZsBpQGKAY8BkwGeAaABpgGeAZ8BgAGnAY4BnQGcAagBnAGXAagBmAGpAaIBqgGUAZIBjQGUAasBpQGkAYoBngGmAawBoQGtAZIBmAGWAakBrAGgAZ4BnwGdAa4BrwGhAZsBqAGXAaIBlgGjAakBpgGfAbABoAGxAZkBoAGsAbEBqgGrAZQBjQGyAaMBrgGwAZ8BrwGzAaEBrAGmAbEBnQGoAa4BtAG1AZsBtQGvAZsBtgGoAaIBmQGxAbcBpQGPAbgBkAGkAbQBtAGbAZABqwGyAY0BuQGqAZIBjwGOAbgBuAGkAaUBsQGmAbABtQGzAa8BtgGiAboBqAG7Aa4BmQG3AYABpAG8AbQBtAG9AbUBtAG+Ab0BrQGhAb8BpwGAAcABsQGwAbcBvgHBAcIBvQG+AcIBswG/AaEBvgG0AbwBugGiAcMBwQHEAcIBkgGtAbkBgAG3AcABxQGkAbgBxQHGAaQBvAGkAcYBqAG2AbsBogGpAcMBvgHHAcEByAGzAbUBuAGOAckBxQG4AckBygHLAcwBzQHOAcsBvgG8AccByAG1Ab0BzwGrAaoBzAHLAdABywHOAdEBygHNAcsBqQGjAdIBjgHTAckBywHRAdQBsAHVAdYBvAHGAccBuwG2AdcB0AHLAdQBxwHYAcEByAG/AbMBzwGqAbkBxQHZAcYBzQHKAdoBrgHVAbABrgG7AdUBjgGnAdMBxAHBAdgBzQHbAc4ByAG9AdwBrQG/Ad0BrQHdAbkBzwHeAasByQHfAcUB2wHRAc4BuwHXAeABowGyAeEBqwHeAbIBzAHQAeIBxgHjAccB4wHYAccB3AG9AcIBowHkAdIB0wHlAckBzAHmAcoBygHnAdoB2QHjAcYB3AHCAcQB0gHDAakB1AHoAdAB6QHUAdEBygHmAecB3wHZAcUB6gHEAdgB3QHPAbkBowHhAeQB3wHJAeUB6wHbAc0BzAHiAeYBtwGwAdYBwAG3AewB0AHoAeIB2gHrAc0BxAHqAdwB1AHpAegBuwHgAdUBvwHtAd0B1wG2Ae4B6wHvAdsB8AHIAdwB4gHxAeYB5gHxAecB3wHyAdkB2QHzAeMB1wHuAfQByAHwAb8B8gHpAdEB5wH1AdoB4AHXAfYB1wH0AfYB4AH3AdUB5QH4Ad8B2AHjAfkB9QHrAdoBvwHwAe0B7gG2AfoB4gHoAfsB8gHfAekB/AHWAdUB9AHuAf0B+gG2AboBzwHdAf4BpwHAAf8B8gHzAdkB8wHyAdEB8wHRAdsB9wHgAfYBpwH/AdMB6AEAAvsB/AHVAQEC5wHxAfUB+QHjAfMBAgL0Af0B3gHhAbIBtwHWAQMC+AHpAd8B1QH3AQEC9gH0AQIC2wHvAQQC7gH6Af0B/gHdAQUCBgLDAdIB0wEHAuUB6AHpAQAC1gH8AQMC7QEFAt0BugHDAQgC7AG3AQMCAALpAfgBAQL3AfYB2wEEAgkCCgLtAfABCgILAu0BDAILAgoC7QELAgUC4gENAvEB2AH5AQ4CDwL9AfoBCwIMAhACCQLzAdsB9QERAusB6gESAtwBEQLvAesBEgLwAdwBugEIAvoBBQILAhMCzwEUAt4B8QEVAvUBAgL9AQ8CEAITAgsC/gEFAhYC4QHeARcC4gH7AQ0CBwL4AeUB2AEOAuoBGAISAuoBCgLwARICGQIMAgoCEwIWAgUCCQL5AfMB9gEaAgEC/AEBAhsCHAL2AQIC9QEdAhECDgIKAhICHgIZAgoCEAIMAh8CwwEGAggCAQIaAhsC6gEOAhgCGQIfAgwCCAIPAvoB4QEXAiAC8QENAhUCCQIOAvkBHgIKAg4CwAHsAf8BHgIhAhkCIgL7AQACDgISAhgCzwH+ARQCBwLTAf8B+AEjAgACJAIlAgICDwIkAgICGQIhAiYCHwInAhAC/gEWAigCFAIXAt4BFQIdAvUBGQImAh8CIwL4AQcCIwIpAgACKgIJAgQCJAIPAisCEAIsAhMC9gEcAhoCCQItAg4C7wEuAgQCEwIvAhYC4QEwAuQBHgIOAi0C7wERAi4CIQIeAi4CDwIIAisC0gHkATECMgIVAg0CCQIqAi0CDQL7ASICIgIyAg0CHgItAioCHAICAiUCLwITAiwCFgIvAigC/AEbAjMC/wHsATQCFQI1Ah0CBgLSATYCNwIhAi4CHgIqAjgC/gEoAhQCAwL8ATkC7AEDAjkCOgIbAhoCBAI4AioCJwIfAjsCLAIQAicCPAIXAhQCFwI9AiAC/AEzAjkCFQIyAjUCOAIEAi4CAAIpAiICEQIdAj4CLgIeAjgCCAI/AisCMQLkATACQAIyAiIC4QEgAjACQQIaAhwCQQIcAiUCJgJCAh8CNALsAUMCNQJEAh0CEQI+Ai4CKAI8AhQCNwImAiECMQI2AtIBLgJFAjcCJQIkAkYCJAIrAkcCNQIyAkACGgJBAjoCRAI1AkgCJQJGAkECPgJFAi4CLwJJAigCLAJJAi8CPAI9AhcCRgIkAkcCIgIpAkoCOwIfAkICCAIGAj8CNAIHAv8BHQJLAj4COwIsAicCMAIgAkwCOgIzAhsCRAJLAh0CIwIHAjQCNQJAAkgCQQJGAk0CNwJOAiYCQgImAk4CTwIGAjYCPQJMAiACUAIjAjQCPwIGAk8CUQIoAkkCKQIjAlICOwJTAiwCKAJUAjwCPwJHAisCUQJUAigCTQI6AkECSgJVAiICRQI+AksCRgJHAlYCOgJXAlgCPQI8AlkCMwI6AlgCQAJaAkgCRAJIAlsCLAJcAkkCRQJLAl0CNwJFAl4CXgJOAjcCOwJCAl8CMAJMAjECPQJgAkwCKQJSAkoCYQJGAlYCUwI7Al8CUwJcAiwCMwJiAjkCIgJVAkACSwJEAlsCRwI/AmMCPAJUAlkC7AE5AkMCIwJQAlICOgJNAlcCRgJhAk0CMQJkAjYCPwJPAmMCUAI0AlICTQJlAlcCWwJIAloCQgJOAmYCQgJmAl8CMQJMAmQCQAJVAloCSwJnAl0CRQJdAl4CZAJoAjYCXgJpAk4CYwJqAkcCPQJZAmACMwJYAmICRwJqAlYCSQJcAlECTQJhAmsCTwI2AmgCTAJsAmQCSgJSAm0CVAJuAlkCQwI5Am8CZQJNAmsCawJhAnACZgJOAnECVAJyAm4CYAJsAkwCZAJsAnMCSwJ0AmcCVgJwAmECXwJ1AlMCdQJcAlMCZAJzAmgCYAJZAnYCXQJnAncCYwJPAmgCWAJXAngCeQJRAlwCWwJaAnoCVQJ7AloCTgJpAnECZgJ1Al8CWAJ4AmICNAJDAnwCVgJqAnACeQJcAnUCUQJyAlQCOQJiAm8CfAJDAm8CNAJtAlICVwJlAn0CfgJ3AmcCZwJ0An4CbwJiAn8CWgJ7AnoCegJLAlsCSgJtAoACNAJ8Am0CVQJKAoACcAKBAmsCUQJ5AnICbAJgAoICdgKCAmACgwJVAoACaQJeAoQCdQKFAnkCewJVAoMCSwJ6AnQCdQJmAoUCWQJuAnYCfQJlAoYCagJjAocCVwJ9AngChAJdAncCcgJ5AogCdwJ+AokCXgJdAoQCeQKFAogCaAKKAmMCYgKLAn8ChgJlAmsCcwKKAmgCawKBAowCewKNAnoChwJjAo4CcAJqAoECbgJyAo8CawKQAoYCjgJjAooCkQJ9AoYCegKSAnQCfgKTAokCggKUAmwCiwJiAngCjAKQAmsCkwJ3AokCdwKTAoQClQJuAo8CdgJuApYClwJ4An0ClwJ9ApECagKHAoECmAJmAnECZgKYAoUCbAKUAnMClgJuApUClgKCAnYCmQJ7AoMCjQKSAnoCbwJ/AnwCjAKBAocCkQKGApoChwKOApsChQKcAogCiAKPAnIChgKQApoCggKWApQCgwKAApkCnQKNAnsCngJzApQCmQKdAnsCigJzAp4CiAKcAp8CdAKgAn4CjAKHApsChQKYApwCbQJ8AqEClwKRAngCkQKiAngCmgKQAqMCpAKEApMCnwKPAogCfgKkApMCmwKOAqUCfgKgAqYCkAKMAqMCigKeAqcCfwKoAnwCfgKmAqQCqQKeApQCbQKhAoACjQKqApICpwKOAooClgKrApQCfwKLAqwCnQKqAo0ChAKkAq0CrgKRApoCrgKaAq8CrwKaAqMCmwKjAowCnwKwAo8CdAKSAqAClQKPArACsQJxAmkCqwKWApUCowKbAqUCnAKyAp8CpQKOAqcCnwKyArAClAKrAqkCpAKmAq0CrQKzAoQCcQKxApgCmAKyApwCqQK0Ap4CowKlAq8CswJpAoQCpwKeArQCqwKVArUCfwKsAqgCpQKnArYCsAK1ApUCgAKhArcCmQK4Ap0CkQKuAqICrQK5ArMCsQKyApgCmQK3ArgCnQK6AqoCrwKlArsCswKxAmkCpwK0ArYCuAK6Ap0CoAKSArwCeAKiAr0CmQKAArcCvAKSAqoCvgK0AqkCvwK5Aq0CrQKmAr8CtgK7AqUCeAK9AosCrgKvAsACvgKpAqsCvQKiAq4CiwLBAqwCwgLAAq8CsQLDArICqgK6ArwCoALEAqYCuwLCAq8CtALFArYCoQJ8AsYCxwK1ArACiwK9AsgCswLJArECsgLDAsoCsgLKArACxQK7ArYCqwLLAr4CtQLLAqsCyQKzArkCyQLDArECvwLMArkCxgJ8AqgCvQKuAs0CzALJArkCuwLOAsICpgLPAr8CpgLEAs8CxAKgArwCyQLMAsMCxQLOArsCugK4AtACwALNAq4CygLHArACiwLIAsECtwLQArgCygLRAscCxQK0Ar4CtQLHAssCzAK/As8CqALSAsYCtwKhAtMCwALCAtQCwALUAs0C1QLFAr4CyAK9As0C1gK8AroCvALXAsQC1ALCAs4CxwLYAssC2QKoAqwCtwLTAtAC0ALWAroCvALWAtcCwwLMAtoCzgLFAtUC2AK+AssCwQLZAqwCzQLbAsgCwwLaAsoC3ALSAqgCxwLRAtgC0wKhAt0CwQLIAt4C2wLeAsgCzALPAtoC1ALbAs0C3wLOAtUC2ALVAr4CoQLGAt0C3AKoAtkC2QLBAt4C1ALOAt8C2gLgAsoC0ALTAtYC4QLUAt8C4ALRAsoC2wLUAuECxgLSAt0C1wLiAsQC4wLfAtUC0QLjAtgC2ALjAtUC2QLeAuQC4QLeAtsC4gLaAs8C5QLTAt0C4ALjAtEC5QLWAtMC2QLkAuYCzwLEAuIC5wLdAtIC0gLcAucC3gLhAuQC4QLoAuQC4ALaAuIC6ALhAuMC4wLhAt8C5gLcAtkC1gLiAtcC6QLoAuMC4ALpAuMC5ALoAuYC3QLqAuUC6wLiAtYC7ALgAuIC7ALpAuAC3QLnAuoC1gLlAusC7QLnAtwC3ALmAu0C7gLoAukC7wLsAuIC7ALuAukC6gLnAu0C5QLqAusC6wLvAuIC5gLoAu4C6gLvAusC7QLmAu4C7wLuAuwC6gLtAu8C7wLtAu4C',mn:[-22.061, 0.0, -39.99],sz:[44.122, 39.086, 79.979]};
const b64=t=>{const r=atob(t),u=new Uint8Array(r.length);for(let i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u.buffer};
let catBody;{const q=new Uint16Array(b64(CAT.v)),ix=new Uint16Array(b64(CAT.i)),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=CAT.mn[i%3]+q[i]/65535*CAT.sz[i%3];
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeVertexNormals();
  const hp=P.slice(),hn=g.attributes.normal.array;for(let i=0;i<hp.length;i++)hp[i]+=hn[i]*.45;const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.BufferAttribute(hp,3));hg.setIndex(g.index);
  const hm=new THREE.MeshBasicMaterial({side:THREE.BackSide});hm.color=lineMat.color;g=g.toNonIndexed();g.computeVertexNormals();
  catBody=new THREE.Mesh(g,fill);catBody.scale.setScalar(CS);catBody.rotation.y=5.04;catBody.position.set(-.7,CT,.9);cat.add(catBody);
  const ep=new THREE.EdgesGeometry(g,24).attributes.position.array,ek=[];
  for(let i=0;i<ep.length;i+=6){const x=(ep[i]+ep[i+3])/2,y=(ep[i+1]+ep[i+4])/2,z=(ep[i+2]+ep[i+5])/2;if(!(x>10&&y>9&&y<28&&z>8&&z<31))for(let k=0;k<6;k++)ek.push(ep[i+k])}
  const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(ek,3));
  const rc=new THREE.Raycaster(),fm=new THREE.Mesh(g),fp=[],FACE=[[[11,21.2],[12.5,20.2],[14,19.9],[15.5,20.2],[17,21.2]],[[24,20.2],[25.5,19.2],[27,18.9],[28.5,19.2],[30,20.2]],[[20,15.4],[23.4,15.4],[21.7,13.6],[20,15.4]],[[21.7,13.6],[21.7,12.4]],[[19.2,11.9],[20.4,11.6],[21.7,12.4],[23,11.6],[24.2,11.9]]];
  for(const l of FACE){const q=l.map(([z,y])=>{rc.set(new THREE.Vector3(40,y,z),new THREE.Vector3(-1,0,0));const h=rc.intersectObject(fm)[0];return h.point.add(h.face.normal.multiplyScalar(.25))});for(let i=1;i<q.length;i++)fp.push(q[i-1],q[i])}
  catBody.add(new THREE.Mesh(hg,hm),new THREE.LineSegments(eg,lineMat),new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(fp),lineMat))}
const hd=new THREE.Vector3(6.539,39.086,13.663).multiplyScalar(CS).applyAxisAngle(new THREE.Vector3(0,1,0),5.04).add(new THREE.Vector3(-.7,CT-.25,.9));
const catL=new THREE.Vector3(0,.3,1.05).applyAxisAngle(new THREE.Vector3(0,1,0),5.04).add(new THREE.Vector3(-.7,CT,.9));
const tags={};
units.forEach(u=>{if(!u.d.id)return;const b=document.createElement('button');b.className='tag px';b.textContent='U'+String(u.ub).padStart(2,'0')+' · '+u.d.tag;b.onclick=()=>go(u.d.id);$('#tags').append(b);tags[u.d.id]=b});

const secs=[...document.querySelectorAll('.sec')];
function go(i){secs[i].scrollIntoView({behavior:reduce?'auto':'smooth'})}
const CP=[['main','THE RACK'],['v0.1','NETWORK'],['v0.2','PYTHON APP'],['v0.3','NEURAL NET'],['v0.4','VIDEO'],['v0.5','PI SHELF'],['HEAD','NEXT SLOT']];
$('#rail').innerHTML=CP.map((c,i)=>'<button data-i="'+i+'" aria-label="Checkpoint '+c[0]+': '+c[1].toLowerCase()+'"><i></i><b>'+c[1]+'</b></button>').join('');
$('#rail').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)});
function rail(){[...$('#rail').children].forEach((b,i)=>{if(i===active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.classList.toggle('done',i<active)})}
function onScroll(){const c=innerHeight/2;let a=0;secs.forEach((s,i)=>{const r=s.getBoundingClientRect();if(r.top<=c&&r.bottom>c)a=i});if(a!==active){active=a;dirty=true}rail()}
addEventListener('scroll',onScroll,{passive:true});

const mq=matchMedia('(prefers-color-scheme: dark)');
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':mq.matches};
function renderPal(){$('#pal').innerHTML=PAL.map((p,i)=>'<button aria-label="Ink '+(i+1)+': '+p[0].toLowerCase()+'" aria-pressed="'+(i===pi)+'" data-i="'+i+'"><span style="background:'+p[1]+'"></span><b>'+String(i+1).padStart(2,'0')+'</b></button>').join('');$('#inkname').textContent='INK '+String(pi+1).padStart(2,'0')+' · '+PAL[pi][0]}
function applyColors(){const dk=isDark();const a=new THREE.Color(PAL[pi][1]);if(dk)a.lerp(new THREE.Color('#ffffff'),.4);
  uP.value.set(dk?'#12141a':'#f7f7f9');uA.value.copy(a);lineMat.color.copy(a);ledMat.color.copy(a);outlineMat.color.copy(a);dashMat.color.copy(a);gridMat.color.copy(a);
  document.documentElement.style.setProperty('--a','#'+a.getHexString());renderPal();dirty=true}
$('#pal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pi=+b.dataset.i;try{localStorage.setItem('ink',pi)}catch(_){}applyColors()});
new MutationObserver(applyColors).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
mq.addEventListener('change',applyColors);

let vw=1,vh=1,narrow=false;
function resize(){vw=innerWidth;vh=innerHeight;narrow=vw<900;R.setSize(vw,vh,false);cam.aspect=vw/vh;
  if(narrow)cam.setViewOffset(vw,vh,0,vh*.2,vw,vh);else cam.setViewOffset(vw,vh,-vw*.2,0,vw,vh);
  cam.updateProjectionMatrix();$('#ov').setAttribute('viewBox','0 0 '+vw+' '+vh);dirty=true}
addEventListener('resize',resize);

const cur={x:0,y:3.7,z:.4,yaw:.62,pitch:.28,dist:23};let yawOff=0;
function tgt(){const u=units.find(u=>u.d.id===active);const m=narrow?1.45:1;
  if(u)return{x:-.4,y:u.y0+u.h/2+.6,z:2.4,yaw:.78,pitch:.5,dist:21*m};
  return{x:0,y:BASE+H/2+.5,z:.4,yaw:.62,pitch:.28,dist:23.5*m}}

let drag=null;const ray=new THREE.Raycaster(),m2=new THREE.Vector2();
function hitUnit(e){m2.set(e.clientX/vw*2-1,-(e.clientY/vh)*2+1);ray.setFromCamera(m2,cam);const h=ray.intersectObjects(picks,false)[0];
  let o=h&&h.object;while(o&&o.userData.unit===undefined)o=o.parent;return o?units[o.userData.unit]:null}
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,moved:0}});
cv.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x;drag.x=e.clientX;drag.moved+=Math.abs(dx);yawOff=Math.max(-1.2,Math.min(1.2,yawOff-dx*.006));dirty=true}
  else if(e.pointerType==='mouse'){const u=hitUnit(e);cv.style.cursor=u&&u.d.id?'pointer':'grab'}});
addEventListener('pointerup',e=>{if(drag&&drag.moved<6&&e.target===cv){const u=hitUnit(e);if(u&&u.d.id)go(u.d.id===active?0:u.d.id)}drag=null});
addEventListener('pointercancel',()=>{drag=null});

const v3=new THREE.Vector3();
function toS(g,x,y,z){v3.set(x,y,z);g.localToWorld(v3);v3.project(cam);return[(v3.x+1)/2*vw,(1-v3.y)/2*vh]}
function labels(){let s='';
  const over=!units.some(u=>u.d.id===active);
  units.forEach(u=>{if(u.d.k==='empty'&&over){const[ax,ay]=toS(u.g,-2.2,u.h/2,F);s+='<circle cx="'+ax+'" cy="'+ay+'" r="2.5"/><line x1="'+ax+'" y1="'+ay+'" x2="'+(ax-36)+'" y2="'+ay+'"/><text x="'+(ax-42)+'" y="'+(ay+4)+'" text-anchor="end">EMPTY · U'+String(u.ub).padStart(2,'0')+'</text>'}
    if(!u.d.id)return;const t=tags[u.d.id];const show=over&&u.out<.3;t.hidden=!show;if(!show)return;
    const[ax,ay]=toS(u.g,2.28,u.h/2,F);const lx=Math.min(ax+44,vw-t.offsetWidth-12);
    t.style.transform='translate('+lx+'px,'+(ay-18)+'px)';s+='<circle cx="'+ax+'" cy="'+ay+'" r="2.5"/><line x1="'+ax+'" y1="'+ay+'" x2="'+lx+'" y2="'+ay+'"/>'});
  const u=units.find(u=>u.d.id===active);
  {const h=toS(cat,hd.x,hd.y+.25,hd.z);for(let i=0;i<3;i++){const ph=(clock.t*.3+i/3)%1;s+='<text x="'+(h[0]+12+ph*26)+'" y="'+(h[1]-8-ph*44)+'" style="font-size:'+(9+ph*8)+'px;opacity:'+Math.sin(ph*Math.PI).toFixed(2)+'">Z</text>'}
   if(over){const b=toS(cat,catL.x,catL.y,catL.z);s+='<circle cx="'+b[0]+'" cy="'+b[1]+'" r="2.5"/><line x1="'+b[0]+'" y1="'+b[1]+'" x2="'+(b[0]-36)+'" y2="'+b[1]+'"/><text x="'+(b[0]-42)+'" y="'+(b[1]+4)+'" text-anchor="end">SLEEPING CAT · DO NOT DISTURB</text>'}}
  if(u&&u.out>.8){const zc=FZ-D/2;const cs=[[W/2,u.h,FZ],[W/2,u.h,zc-D/2],[-W/2,u.h,FZ],[-W/2,u.h,zc-D/2],[W/2,0,FZ]].map(c=>toS(u.g,c[0],c[1],c[2]));
    const rx=Math.max(...cs.map(c=>c[0]))+36,lx=Math.min(...cs.map(c=>c[0]))-36;const right=!narrow||rx+130<vw||lx<130;
    const it=u.d.parts.map(p=>{const[x,y]=toS(u.g,p[1],p[2],p[3]);return{t:p[0],x,y,ly:y}}).sort((a,b)=>a.y-b.y);
    for(let i=1;i<it.length;i++)if(it[i].ly<it[i-1].ly+24)it[i].ly=it[i-1].ly+24;
    it.forEach(p=>{const X=right?Math.min(rx,vw-130):Math.max(lx,130);const ex=right?X-6:X+6;
      s+='<circle cx="'+p.x+'" cy="'+p.y+'" r="2.5"/><path d="M'+p.x+' '+p.y+'L'+(right?ex-14:ex+14)+' '+p.ly+'H'+ex+'"/><text x="'+X+'" y="'+(p.ly+4)+'" text-anchor="'+(right?'start':'end')+'">'+p.t+'</text>'})}
  $('#ov').innerHTML=s}

let last=performance.now(),acc=0;
function step(dt){const k=reduce?1:1-Math.exp(-dt*4.5);let moving=false;
  units.forEach(u=>{const t=u.d.id===active?1:0;const d=t-u.out;if(Math.abs(d)>.001)moving=true;u.out=Math.abs(d)<.001?t:u.out+d*k;
    const e=u.out*u.out*(3-2*u.out);u.g.position.z=e*3.2});
  const T=tgt();for(const key in T){const d=T[key]-cur[key];if(Math.abs(d)>.001)moving=true;cur[key]+=d*k}
  if(!reduce){fans.forEach(f=>f.rotation.z-=dt*7);moving=true}
  clock.t+=dt;if(!reduce)leds.forEach(L=>tick(L,clock.t));moving=true;
  return moving}
function draw(){const y=cur.yaw+yawOff+(reduce?0:Math.sin(clock.t*.22)*.05),p=cur.pitch;cam.position.set(cur.x+cur.dist*Math.sin(y)*Math.cos(p),cur.y+cur.dist*Math.sin(p),cur.z+cur.dist*Math.cos(y)*Math.cos(p));
  cam.lookAt(cur.x,cur.y,cur.z);cam.updateMatrixWorld();R.render(S,cam);labels()}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.12,(t-last)/1000);last=t;acc+=dt;
  catBody.scale.y=CS*(1+(reduce?0:.03*Math.sin(clock.t*1.7)));const mv=step(acc);acc=0;if(mv||dirty){draw();dirty=false}}

applyColors();resize();onScroll();step(1);draw();requestAnimationFrame(frame);
}
}
