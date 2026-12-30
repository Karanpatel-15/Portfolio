const cv=document.querySelector('canvas'),g=cv.getContext('2d');
const bg={day:new Image(),sunset:new Image()};
bg.day.src='img/banff-day.png?v=6'; bg.sunset.src='img/banff-sunset.png?v=6';
const LOOK={hair:'#1b1513',skin:'#cb9270',shirt:'#a9c6ea'};
const $=id=>document.getElementById(id);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mode='day',x=240,y=214,vx=0,vy=0,face=1,target=null,stroke=0,last=0;
const keys={},wake=[];
const arrows={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]};
addEventListener('keydown',e=>{const k=e.key.length>1?e.key:e.key.toLowerCase(); const scrolls=(k==='ArrowUp'||k==='ArrowDown')&&document.activeElement!==cv; if(arrows[k]&&!scrolls&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&scrollY<40){keys[k]=1;target=null;auto=false;e.preventDefault();}});
addEventListener('keyup',e=>{delete keys[e.key.length>1?e.key:e.key.toLowerCase()];});
addEventListener('blur',()=>{for(const k in keys)delete keys[k];});
let pan=.5;
function view(){const s=Math.max(cv.clientWidth/480,cv.clientHeight/270);return{s,ox:(cv.clientWidth-480*s)*pan,oy:cv.clientHeight-270*s};}
function follow(dt){const v=view(),spare=480*v.s-cv.clientWidth;const want=spare>1?clamp((x*v.s-cv.clientWidth/2)/spare,0,1):.5;pan+=(want-pan)*Math.min(1,dt*3);cv.style.objectPosition=(pan*100).toFixed(2)+'% bottom';}
let held=null,auto=false,rest=1;
const aim=e=>{const v=view();target={x:clamp((e.clientX-v.ox)/v.s,125,290),y:clamp((e.clientY-v.oy)/v.s,188,226)};};
cv.addEventListener('pointerdown',e=>{auto=false;held=e.pointerId;cv.setPointerCapture(held);aim(e);});
cv.addEventListener('pointermove',e=>{if(e.pointerId===held)aim(e);});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>held=null);
function setMode(m){mode=m;document.body.classList.toggle('sunset',m==='sunset');$('time').textContent=m==='day'?'Sunset':'Day';$('time').setAttribute('aria-label',`Switch to the ${m==='day'?'sunset':'day'} scene`);}
$('time').onclick=()=>setMode(mode==='day'?'sunset':'day');
const hour=new Date().getHours();
if(hour<6||hour>=18)setMode('sunset');
$('signoff').textContent=hour>=5&&hour<19?'Have a nice day':hour>=19&&hour<22?'Have a nice evening':'Have a good night';
$('copy').onclick=async()=>{let msg='Email copied';try{await navigator.clipboard.writeText('inbox.kpatel@gmail.com');}catch{msg='Could not copy. Select the address above.';}$('copied').textContent=msg;setTimeout(()=>$('copied').textContent='',3000);};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function update(dt,t){
  let ax=0,ay=0;
  const driving=held!==null||Object.keys(keys).length>0;
  if(driving&&auto){auto=false;target=null;}
  if(driving||(target&&!auto))rest=3;                 // wait 3s after the visitor stops
  else if(!target&&!still&&(rest-=dt)<=0){auto=true;rest=1;target={x:x<208?232+Math.random()*55:125+Math.random()*60,y:188+Math.random()*38};}
  for(const k in keys){ax+=arrows[k][0];ay+=arrows[k][1];}
  if(target){const dx=target.x-x,dy=target.y-y,m=Math.hypot(dx,dy); if(m<4)target=null; else{const pace=auto?.45:1;ax=dx/m*pace;ay=dy/m*pace;}}
  vx+=(ax*55-vx)*Math.min(1,dt*2.2); vy+=(ay*30-vy)*Math.min(1,dt*2.2);
  // stay on the water, clear of the shore and of the screen edges
  const nx=clamp(x+vx*dt,125,290),ny=clamp(y+vy*dt,188,226);
  if((target)&&Math.abs(nx-x)<.01&&Math.abs(ny-y)<.01&&Math.hypot(vx,vy)>5)target=null;
  x=nx;y=ny;
  if(Math.abs(vx)>4)face=Math.sign(vx);
  const moving=ax||ay;
  stroke=moving?stroke+dt*5:0;
  if(Math.hypot(vx,vy)>12&&(!wake.length||t-wake[wake.length-1].t>.18))wake.push({x:x-face*24,y:y+4,t});
  while(wake.length&&t-wake[0].t>1.6)wake.shift();
}
const inkC={},edge=document.createElement('canvas');
function tint(c){const o=inkC[c]||(inkC[c]=document.createElement('canvas')),w=me.canvas.width,h=me.canvas.height,q=o.getContext('2d');
  o.width=w;o.height=h;q.drawImage(me.canvas,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,w,h);return o;}
// the top and sunward pixels of the head and shoulders
function rimLight(glow){const w=glow.width,h=glow.height,q=edge.getContext('2d');edge.width=w;edge.height=h;
  q.drawImage(glow,0,0);q.globalCompositeOperation='destination-out';q.drawImage(me.canvas,1,1);
  q.globalCompositeOperation='destination-in';q.fillRect(0,0,w,h*.6);}
function mirror(t,px,axis){
  const c=me.canvas,w=c.width,top=axis-Math.round((y+(still?0:Math.sin(t*2.2)*.8)-58*size())*1.5),dim=tint('#0d1430'),beat=still?0:t;
  for(let d=0;d<42&&top-d-3>=0;d+=3){const off=Math.round(Math.sin(beat*2.4+d*.55)*(1+d/12)),fade=1-d/45;
    g.globalAlpha=.42*fade;g.drawImage(c,0,top-d-3,w,2,px+off,axis+d,w,2);
    g.globalAlpha=.3*fade;g.drawImage(dim,0,top-d-3,w,2,px+off,axis+d,w,2);
    if(d%9===0){g.globalAlpha=.8*fade;g.fillStyle='#ffd58a';g.fillRect(Math.round(x*1.5)+off*4-14+d%18,axis+d+2,18-d/4,1);}}
  g.globalAlpha=1;
}
function ripples(t,k,bob){
  g.setTransform(1.5,0,0,1.5,0,0);
  const cy=y+5*k+bob,foam=mode==='day'?'#ffe6b8':'#c4cfff',beat=still?0:t;
  for(let i=0;i<7;i++){const s=(beat*.6+i/7)%1,side=i%2?1:-1,len=(5+(i*5)%9)*k;
    g.globalAlpha=.75*(1-s);r(Math.round(x+side*(22+s*20)*k-len/2),Math.round(cy+(i%3)*2+s*4),Math.round(len),1,foam);}
  g.globalAlpha=.55;r(Math.round(x-27*k),Math.round(cy),Math.round(18*k),1,foam);r(Math.round(x+8*k),Math.round(cy+1),Math.round(20*k),1,foam);
  const dip=stroke?Math.max(0,Math.sin(stroke)):0,bx=x+face*14*k;
  if(dip>.2){g.globalAlpha=dip*.8;r(Math.round(bx-7*k),Math.round(y+13*k),Math.round(14*k),1,foam);r(Math.round(bx-4*k),Math.round(y+16*k),Math.round(8*k),1,foam);}
  g.globalAlpha=1;
}
const size=()=>1.2*(.8+(y-196)/120);
function r(px,py,w,h,c){g.fillStyle=c;g.fillRect(px,py,w,h);}
function draw(t){
  g.setTransform(1.5,0,0,1.5,0,0);g.imageSmoothingEnabled=false;
  g.drawImage(bg[mode],0,0,480,270);
  for(const w of wake){const a=t-w.t,s=Math.round(4+a*10);g.globalAlpha=Math.max(0,1-a/1.6);r(Math.round(w.x)-s,Math.round(w.y+a*4),s*2,1,'#e6fffb');}
  g.globalAlpha=1;
  const bob=still?0:Math.round(Math.sin(t*2.2)*.8);
  if(me){const k=size();me.fit(Math.round(168*k),Math.round(120*k));me.render(t);
    g.globalAlpha=.3;r(Math.round(x-30*k),Math.round(y+5*k),Math.round(60*k),2,'#08333b');g.globalAlpha=1;
    g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
    const px=Math.round((x-56*k)*1.5),py=Math.round((y+bob-58*k)*1.5),ink=tint('#141a30'),glow=tint(mode==='day'?'#ffc88a':'#e98f72');
    mirror(t,px,Math.round((y+bob+4*k)*1.5));
    for(const[dx,dy]of[[-1,0],[1,0],[0,1],[0,-1],[-1,-1],[1,-1]])g.drawImage(ink,px+dx,py+dy);
    g.drawImage(me.canvas,px,py);
    rimLight(glow);g.drawImage(edge,px,py);
    ripples(t,k,bob);return;}
  g.save();g.translate(Math.round(x),Math.round(y)+bob);
  const k=.75+(y-196)/100; g.scale(face*k,k);
  g.globalAlpha=.3;r(-20,9,40,2,'#08333b');g.globalAlpha=1;
  // paddler
  r(-4,-10,9,11,LOOK.shirt);
  r(-3,-18,7,8,LOOK.skin); r(-4,-20,9,3,LOOK.hair); r(-4,-18,2,5,LOOK.hair); r(2,-15,1,2,'#1c2431');
  // hull, one row at a time so the pixels stay hard-edged
  r(-27,-1,54,1,'#7d1f2c');
  [[-26,52],[-23,46],[-21,42],[-19,38],[-16,32]].forEach(([l,w],i)=>r(l,i,w,1,'#c8313f'));
  r(-29,-3,3,3,'#7d1f2c'); r(26,-3,3,3,'#7d1f2c');
  // paddle swings while moving
  const sw=Math.sin(stroke),hx=5,hy=-7,ex=Math.round(8+sw*9),ey=Math.round(8-Math.max(0,Math.cos(stroke))*5);
  for(let i=-4;i<=16;i++){const q=i/16;r(Math.round(hx+(ex-hx)*q),Math.round(hy+(ey-hy)*q),1,1,'#8a5a34');}
  r(ex-1,ey-1,3,5,'#8a5a34'); r(3,-8,4,3,LOOK.skin);
  g.restore();
}
let me=null,look=0,tilt=0;
addEventListener('pointermove',e=>{const v=view();look=clamp(((e.clientX-v.ox)/v.s-x)/160,-1,1);tilt=clamp(((e.clientY-v.oy)/v.s-y)/160,-1,1);},{passive:true});
async function build(){
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const rn=new T.WebGLRenderer({antialias:false,alpha:true});rn.setPixelRatio(1);rn.setSize(168,120,false);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-56,56,58,-22,1,500);
  cam.position.set(0,45,160);cam.lookAt(0,0,0);
  scene.add(new T.HemisphereLight(0xffffff,0x44557a,1.9));
  const sun=new T.DirectionalLight(0xfff0d8,1.6);sun.position.set(-1,1.4,1);scene.add(sun);
  const M=c=>new T.MeshLambertMaterial({color:c});
  const m={hair:M('#4a2f1f'),skin:M('#e8b48c'),shirt:M('#2b3148'),red:M('#c8313f'),dark:M('#7d1f2c'),wood:M('#a5703f'),ink:M('#1c2431'),pants:M('#34466b'),white:M('#f5f1e4'),hairLit:M('#2f2624'),shade:M('#b07a5c'),fold:M('#86a3cc'),lip:M('#9c5449'),belt:M('#5a3a26'),cream:M('#f7e6c0')};
  const box=(p,w,h,d,x,y,z,mat)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),mat);b.position.set(x,y,z);p.add(b);return b;};
  const grp=(p,x,y,z)=>{const n=new T.Group();n.position.set(x,y,z);p.add(n);return n;};
  const boat=grp(scene,0,0,0);
  // canoe: cross-sections that narrow and lift toward both ends
  for(let i=-32;i<=32;i+=2){const q=Math.abs(i)/32,w=Math.max(2,Math.round(16*(1-q*q*q))),lift=Math.round(q*q*q*6);
    box(boat,2,2,w-4>2?w-4:2,i,lift-1,0,m.dark);box(boat,2,4,2,i,lift+2,w/2-1,m.red);box(boat,2,4,2,i,lift+2,1-w/2,m.red);
    box(boat,2,1.4,2.4,i,lift+4.7,w/2-1,m.cream);box(boat,2,1.4,2.4,i,lift+4.7,1-w/2,m.cream);box(boat,2,.8,2.2,i,lift+1.6,w/2-.9,m.dark);box(boat,2,.8,2.2,i,lift+1.6,.9-w/2,m.dark);if(q<.9)box(boat,2,1,w-2,i,.5,0,m.wood);}
  box(boat,3,9,2,-33,7,0,m.dark);box(boat,3,9,2,33,7,0,m.dark);
  const me3=grp(boat,-3,1,0);
  box(me3,8,4,10,1,2,0,m.pants);
  box(me3,8,11,10,0,9.5,0,m.shirt);
  // neck, open collar, placket, buttons, pocket, seams and belt
  box(me3,5,2.4,5,0,15.6,0,m.shade);box(me3,.6,3,2.6,4.1,13.8,0,m.skin);
  for(const s of[-1,1]){const c=box(me3,1.2,1.3,3.4,4.4,14.3,s*2.4,m.shirt);c.rotation.x=s*.45;box(me3,.5,.5,3,4.4,13.4,s*2.7,m.fold);}
  box(me3,.4,8.4,.5,4.15,8.2,.9,m.fold);for(const y of[11.2,9,6.8])box(me3,.5,.8,.8,4.3,y,0,m.white);
  box(me3,.4,.6,3,4.2,11.4,3,m.fold);box(me3,.4,2.6,.5,4.2,10,1.6,m.fold);box(me3,.4,2.6,.5,4.2,10,4.4,m.fold);
  for(const z of[-5.05,5.05]){box(me3,.5,9,.5,1.5,9,z,m.fold);box(me3,7,.6,.4,0,5,z,m.fold);}
  box(me3,8.3,1.2,10.3,0,4.2,0,m.belt);box(me3,.5,1,1.4,4.3,4.2,0,m.wood);
  const head=grp(me3,0,15.6,0);
  box(head,11,10,11,0,6.4,0,m.skin);box(head,9,1.6,9,.6,1,0,m.skin);
  // ears
  for(const s of[-1,1]){box(head,2.6,3.4,1,-.6,5.8,s*6,m.skin);box(head,1.2,1.8,.4,-.4,5.8,s*6.6,m.shade);}
  // eyes and brows
  for(const s of[-1,1]){box(head,.4,2,2.6,5.6,6.5,s*2.5,m.white);box(head,.5,2,1.5,5.8,6.5,s*2.3,m.ink);box(head,.4,.7,.6,6.1,7.1,s*2,m.white);
    box(head,.5,.5,2.8,5.7,7.8,s*2.5,m.shade);box(head,.8,.9,2.2,5.8,8.9,s*2.2,m.hair);box(head,.8,.8,1.2,5.7,8.6,s*3.8,m.hair);
    box(head,.3,.9,1.6,5.55,4.3,s*3.7,m.shade);}
  // nose and a closed smile
  box(head,.8,2.4,1,5.8,5.2,0,m.skin);box(head,1.2,1.1,1.8,6,4,0,m.shade);
  box(head,.5,.7,3,5.7,2.3,0,m.lip);for(const s of[-1,1])box(head,.5,.7,.9,5.7,2.9,s*1.9,m.lip);
  // wavy black hair: a base, then small overlapping curls with a few lit strands
  box(head,11.6,2.4,11.6,-.3,12,0,m.hair);box(head,3,8,11.8,-4.8,8,0,m.hair);
  for(const s of[-1,1]){box(head,6,3.4,1,-2.4,9.8,s*5.8,m.hair);box(head,2,3.4,1.1,1.6,9.8,s*5.8,m.hair);box(head,1.2,2.4,1,1.2,7.4,s*5.8,m.hair);}
  for(let i=0;i<6;i++)for(let n=0;n<6;n++){
    const cx=-5+i*2.05,cz=-5+n*2,wave=Math.sin(i*1.7+n*1.1);
    box(head,2.3,1.6+wave*.6,2.2,cx,13.4+wave*.7+(i>2?.5:0),cz+Math.sin(i*2.1)*.5,(i===3&&n>0&&n<5)||(i===1&&n>3)?m.hairLit:m.hair);}
  for(const[z,y,h,lit]of[[-4.8,10.8,2.6,0],[-3,11.4,2,1],[-1.3,11,2.4,0],[.5,11.7,1.6,0],[2.2,11.3,2,1],[3.9,11.6,1.8,0],[5,10.8,2.6,0]])box(head,1.6,h,1.9,5.6,y,z,lit?m.hairLit:m.hair);
  for(const s of[-1,1])for(let i=0;i<5;i++)box(head,1.6,1.4,.8,-4.6+i*2.3,11.2+Math.sin(i*2.4)*.7,s*6,i===2?m.hairLit:m.hair);
  const cap=grp(head,0,0,0);box(cap,13,4,13,0,13.5,0,m.red);box(cap,5,1.5,11,8,12,0,m.red);
  const gl=grp(head,0,0,0);for(const z of[-2.8,2.8]){box(gl,.6,.8,4.4,6.2,8.4,z,m.ink);box(gl,.6,.8,4.4,6.2,4.8,z,m.ink);box(gl,.6,3,.8,6.2,6.6,z-2,m.ink);box(gl,.6,3,.8,6.2,6.6,z+2,m.ink);}
  box(gl,.6,.8,1.6,6.2,7,0,m.ink);
  const bd=grp(head,0,0,0);box(bd,2,4,11.4,5,1.5,0,m.hair);box(bd,9,3,11.4,0,1,0,m.hair);
  const arms=grp(me3,0,13,0);
  const limbs=[[6.5,-1],[-6.5,6.5]].map(([z,grip])=>{
    const upper=box(arms,3.2,1,3,0,0,0,m.shirt),fore=box(arms,2.8,1,2.6,0,0,0,m.shirt),cuff=box(arms,3.2,1.2,3,0,0,0,m.fold),hand=box(arms,3,2.8,3,0,0,0,m.skin);
    return{shoulder:new T.Vector3(0,-.5,z),grip,side:Math.sign(z),upper,fore,cuff,hand};});
  for(const[x,y,z,w,h,d]of[[4.2,6.2,-2.4,.4,.5,3],[4.2,5.6,2.8,.4,.5,2.4],[4.2,12,-3.6,.4,2.4,.5]])box(me3,w,h,d,x,y,z,m.fold);
  const oar=grp(arms,8,-5,8);oar.rotation.x=-.25;box(oar,1.6,24,1.6,0,-4,0,m.wood);box(oar,4,9,1.2,0,-19,0,m.wood);box(oar,5,1.6,2,0,8,0,m.wood);
  const down=new T.Vector3(0,-1,0),to=new T.Vector3(),elbow=new T.Vector3(),dir=new T.Vector3();
  const span=(o,p,q)=>{dir.subVectors(q,p);o.scale.y=dir.length();o.position.addVectors(p,q).multiplyScalar(.5);o.quaternion.setFromUnitVectors(down,dir.normalize());};
  let yaw=-.45;
  me={canvas:rn.domElement,fit(w,h){if(rn.domElement.width!==w||rn.domElement.height!==h)rn.setSize(w,h,false);},render(t){
    for(const id of['hair','skin','shirt'])m[id].color.set(LOOK[id]);
    m.hairLit.color.set(LOOK.hair);m.shade.color.set(LOOK.skin).offsetHSL(0,0,-.09);m.fold.color.set(LOOK.shirt).offsetHSL(0,0,-.13);
    cap.visible=gl.visible=bd.visible=false;
    const going=Math.hypot(vx,vy)>6;
    yaw+=((face>0?-.45:-Math.PI+.45)-yaw)*.12;boat.rotation.y=yaw;
    boat.rotation.z=still?0:Math.sin(t*2.2)*.02;
    head.rotation.y+=((going?0:-look*face*.8-.35*face)-head.rotation.y)*.12;
    head.rotation.z+=((going?0:-tilt*.25)-head.rotation.z)*.12;
    const sw=stroke?Math.sin(stroke):0;oar.rotation.z=sw*.5;
    for(const l of limbs){to.set(0,l.grip,0).applyEuler(oar.rotation).add(oar.position);
      elbow.addVectors(l.shoulder,to).multiplyScalar(.5);elbow.y-=2.5;elbow.z+=l.side*1.5;
      span(l.upper,l.shoulder,elbow);span(l.fore,elbow,to);l.hand.position.copy(to);
      l.cuff.quaternion.copy(l.fore.quaternion);l.cuff.position.lerpVectors(elbow,to,.72);}me3.rotation.z=-sw*.07;
    rn.render(scene,cam);}};
}
build().catch(()=>{});
let onScreen=true;
new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;}).observe(cv);
const bubble=$('bubble');
function say(){
  const v=view(),px=v.ox+x*v.s,head=v.oy+(y-37*size())*v.s;
  const w=bubble.offsetWidth,h=bubble.offsetHeight,left=clamp(px-w/2,12,cv.clientWidth-w-12);
  bubble.style.transform='none';bubble.style.bottom='auto';
  bubble.style.left=Math.round(left)+'px';
  bubble.style.top=Math.round(Math.max(80,head-h-16))+'px';
  bubble.style.setProperty('--tail',clamp(px-left-3,18,w-24)+'px');
}
function frame(ms){const t=ms/1000,dt=Math.min(.05,t-last);last=t;if(onScreen){update(dt,t);follow(dt);draw(t);say();}requestAnimationFrame(frame);}
requestAnimationFrame(frame);
