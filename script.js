const nav=document.querySelector('.nav nav');const header=document.querySelector('.nav');window.addEventListener('scroll',()=>header.classList.toggle('scrolled',window.scrollY>24),{passive:true});document.querySelector('.menu').addEventListener('click',()=>nav.classList.toggle('open'));nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');observer.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
let activeModal=null;
function playModalVideos(modal){modal.querySelectorAll('video').forEach(v=>{v.muted=true;v.loop=true;const p=v.play();if(p&&p.catch)p.catch(()=>{});});}
function pauseModalVideos(modal){modal.querySelectorAll('video').forEach(v=>v.pause());}
document.querySelectorAll('[data-open]').forEach(trigger=>{trigger.addEventListener('click',()=>{const target=document.getElementById(`${trigger.dataset.open}-modal`);if(!target)return;activeModal=target;target.classList.add('open');target.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';playModalVideos(target);})});
function closeModal(){if(!activeModal)return;pauseModalVideos(activeModal);activeModal.classList.remove('open');activeModal.setAttribute('aria-hidden','true');activeModal=null;document.body.style.overflow=''}
document.querySelectorAll('.modal [data-close]').forEach(el=>el.addEventListener('click',closeModal));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
document.getElementById('contact-form').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget);const body=`${d.get('message')}\n\n— ${d.get('name')} (${d.get('email')})`;const url=`mailto:k.telasari@iitg.ac.in?subject=${encodeURIComponent(d.get('subject'))}&body=${encodeURIComponent(body)}`;document.getElementById('form-status').textContent='Opening your email app with the message prepared.';location.href=url});
const glow=document.querySelector('.cursor-glow');window.addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'});
// Right-side potential-flow visualization around a cylinder.
// Continuous streamlines are integrated through the analytical cylinder flow field;
// pointer movement adds a smooth, local vortex perturbation.
const canvas=document.getElementById('flow-canvas');
const ctx=canvas.getContext('2d');
let w=0,h=0,dpr=1,raf=0;
const pointer={x:-9999,y:-9999,px:-9999,py:-9999,vx:0,vy:0,active:false};
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resizeFlow(){
 dpr=Math.min(devicePixelRatio||1,2);
 w=canvas.clientWidth;h=canvas.clientHeight;
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
function pointerMove(e){
 const r=canvas.getBoundingClientRect();
 pointer.px=pointer.x;pointer.py=pointer.y;
 pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;
 pointer.vx=pointer.x-pointer.px;pointer.vy=pointer.y-pointer.py;
 pointer.active=pointer.x>=0&&pointer.x<=w&&pointer.y>=0&&pointer.y<=h;
}
window.addEventListener('pointermove',pointerMove,{passive:true});
window.addEventListener('pointerleave',()=>{pointer.active=false;},{passive:true});
function field(x,y,t){
 const cx=w*.57,cy=h*.59,R=Math.min(h*.165,w*.19),dx=x-cx,dy=y-cy;
 const r2=dx*dx+dy*dy+1,rr=R*R;
 // Uniform potential flow past a circular cylinder.
 let u=1-(rr*(dx*dx-dy*dy))/(r2*r2);
 let v=-(2*rr*dx*dy)/(r2*r2);
 // Cursor-driven vortex: tangential disturbance smoothly decays with distance.
 if(pointer.active){
  const qx=x-pointer.x,qy=y-pointer.y,d2=qx*qx+qy*qy+1;
  const fall=Math.exp(-d2/(190*190));
  const spin=Math.min(2.4,Math.hypot(pointer.vx,pointer.vy)*.035);
  u+=(-qy)*spin*fall/Math.sqrt(d2);
  v+=( qx)*spin*fall/Math.sqrt(d2);
  const wx=x-(pointer.x-pointer.vx*2.2),wy=y-(pointer.y-pointer.vy*2.2);
  const wake=Math.exp(-(wx*wx+wy*wy)/(250*250));
  u+=pointer.vx*.012*wake;v+=pointer.vy*.012*wake;
 }
 v+=Math.sin(x*.004+t*.00025+y*.002)*.012;
 return {u,v,cx,cy,R};
}
function streamline(seedY,t,color,width){
 let x=-12,y=seedY;
 ctx.beginPath();ctx.moveTo(x,y);
 for(let i=0;i<900;i++){
  const a=field(x,y,t),b=field(x+a.u*1.2,y+a.v*1.2,t);
  x+=b.u*2.35;y+=b.v*2.35;
  if((x-a.cx)*(x-a.cx)+(y-a.cy)*(y-a.cy)<(a.R+2)*(a.R+2))break;
  if(x>w+8||y<-8||y>h+8)break;
  ctx.lineTo(x,y);
 }
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function drawGrid(cx,cy,R){
 ctx.save();
 // Fine radial mesh, clipped naturally by the circular cylinder.
 ctx.strokeStyle='rgba(148,174,193,.12)';ctx.lineWidth=.8;
 for(let a=0;a<Math.PI*2;a+=Math.PI/18){
  ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*(R+2),cy+Math.sin(a)*(R+2));
  ctx.lineTo(cx+Math.cos(a)*Math.max(w,h)*1.2,cy+Math.sin(a)*Math.max(w,h)*1.2);ctx.stroke();
 }
 for(let rr=R+30;rr<Math.max(w,h)*1.1;rr+=36){
  ctx.beginPath();ctx.ellipse(cx,cy,rr,rr*.82,0,0,Math.PI*2);ctx.stroke();
 }
 // Horizontal centerline and subtle construction axes.
 ctx.strokeStyle='rgba(151,180,198,.15)';ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(w,cy);ctx.stroke();
 ctx.restore();
}
function drawFlow(){
 ctx.clearRect(0,0,w,h);
 const t=performance.now(),cx=w*.57,cy=h*.59,R=Math.min(h*.165,w*.19);
 // Radial engineering construction mesh behind the flow field.
 drawGrid(cx,cy,R);
 // Streamlines start across the right-hand visualization panel and bend around the cylinder.
 const step=Math.max(8,h/78);
 for(let y=-12;y<h+step;y+=step){
  const shade=(Math.sin(y*.017)+1)*.5;
  streamline(y,t,`rgba(44,218,220,${.22+shade*.22})`,.85+(shade*.35));
 }
 for(let y=step*.5;y<h+step;y+=step*2.3){
  streamline(y,t,'rgba(122,139,255,.22)',.75);
 }
 // Cylinder face and fine edge, matching the reference's dark technical schematic.
 const grad=ctx.createRadialGradient(cx-32,cy-42,5,cx,cy,R);
 grad.addColorStop(0,'rgba(26,35,49,.98)');
 grad.addColorStop(.72,'rgba(15,25,39,.99)');
 grad.addColorStop(1,'rgba(8,18,31,1)');
 ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.fillStyle=grad;ctx.fill();
 ctx.strokeStyle='rgba(45,214,219,.72)';ctx.lineWidth=1.3;ctx.stroke();
 ctx.fillStyle='rgba(173,190,204,.38)';ctx.font='10px monospace';ctx.textAlign='center';
 ctx.fillText('R = a',cx,cy+3);
 ctx.fillText('S₁',cx-R-18,cy-8);ctx.fillText('S₂',cx+R+18,cy-8);
 // Stagnation-point markers.
 ctx.fillStyle='rgba(58,222,226,.9)';
 ctx.beginPath();ctx.arc(cx-R,cy,3,0,Math.PI*2);ctx.fill();
 ctx.beginPath();ctx.arc(cx+R,cy,3,0,Math.PI*2);ctx.fill();
 if(!reduceMotion)raf=requestAnimationFrame(drawFlow);
}
resizeFlow();window.addEventListener('resize',resizeFlow,{passive:true});drawFlow();
