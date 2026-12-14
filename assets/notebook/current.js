(()=>{
 const frame=document.querySelector('.current');
 const canvas=frame.querySelector('canvas'),ink=canvas.getContext('2d'),control=frame.querySelector('button');
 if(!ink)return;
 const pref=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=pref.matches,onScreen=true,t=0,last=0,raf=0,seed=9527;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const bell=()=>rand()+rand()+rand()-1.5;
 const {sin,cos,PI}=Math;
 const colors=['--pine','--gold','--rust','--paper'];
 let palette;
 const lanes=27,steps=300;
 const curves=Array.from({length:lanes},()=>new Float32Array(steps*2+2));
 const flecks=[],dust=[],lights=[];
 for(let j=0;j<lanes;j++){
  const hue=j<16?0:j<19?1:2;
  for(let k=0;k<600;k++){
   let w=rand(),spread=rand()**3;
   flecks.push([j,2*Math.floor(steps*w),bell()*(1.4+spread*16),bell()*(1.3+spread*24),.44+rand()**3*1.25,hue,.15+rand()*.58]);
  }
  for(let k=0;k<48;k++)dust.push([j,rand(),bell(),bell(),.6+rand()*2,hue,rand()]);
  for(let k=0;k<3;k++)lights.push([j,rand(),.028+rand()*.032,hue,.8+rand()*1.05]);
 }
 // Keep input in the drawing's coordinate system, independent of pixel density.
 const W=960,H=220,clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const tip={x:W*.51,y:H*.55,tx:W*.51,ty:H*.55,gain:0,goal:0};
 let held=null,keyMode=false,grip=0,redraw=0;
 const waves=[];
 function resetInput(){
   tip.goal=0;held=null;keyMode=false;grip=0;
   if(paused){tip.gain=0;draw()}
 }
 function advance(dt){
   const k=1-Math.exp(-dt*16);
   tip.x+=(tip.tx-tip.x)*k;tip.y+=(tip.ty-tip.y)*k;
   tip.gain+=(tip.goal-tip.gain)*(1-Math.exp(-dt*(tip.goal?12:4.8)));
   if(tip.gain<.001&&!tip.goal)tip.gain=0;
   for(let i=waves.length-1;i>=0;i--){
     waves[i].age+=dt;
     if(waves[i].age>2.6)waves.splice(i,1);
   }
 }
 function aim(x,y,goal){
   if(!tip.goal&&tip.gain<.03){tip.x=x;tip.y=y}
   tip.tx=clamp(x,0,W);tip.ty=clamp(y,0,H);tip.goal=goal;
   if(paused){
     tip.x=tip.tx;tip.y=tip.ty;tip.gain=goal;
     if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;draw()})
   }
 }
 function locate(e,goal){
   const r=canvas.getBoundingClientRect();
   aim((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,goal)
 }
 function release(x,y){
   if(paused)return;
   waves.push({x,y,age:0});
   if(waves.length>3)waves.shift();
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   keyMode=false;held=e.pointerId;grip=0;
   canvas.setPointerCapture(held);locate(e,1)
 });
 canvas.addEventListener('pointermove',e=>{
   if(!e.isPrimary)return;
   if(held===null&&(paused||pref.matches||e.pointerType==='touch'))return;
   keyMode=false;locate(e,held===null ? .52 : 1);
   if(held!==null&&!paused&&t-grip>.29){release(tip.tx,tip.ty);grip=t}
 });
 canvas.addEventListener('pointerup',e=>{
   if(e.pointerId!==held)return;
   locate(e,1);release(tip.tx,tip.ty);held=null;
   if(!paused)tip.goal=e.pointerType==='mouse'&&!pref.matches ? .42 : 0;
 });
 canvas.addEventListener('pointerleave',()=>{if(held===null&&!keyMode&&!paused)tip.goal=0});
 canvas.addEventListener('pointercancel',resetInput);
 canvas.addEventListener('lostpointercapture',e=>{if(held===e.pointerId)resetInput()});
 canvas.addEventListener('blur',resetInput);
 canvas.addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey)return;
   if(e.key==='Escape'){waves.length=0;resetInput();return}
   const step=e.shiftKey?12:42;
   const d={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step*.5],ArrowDown:[0,step*.5]}[e.key];
   if(!d&&e.key!=='Enter'&&e.key!==' ')return;
   e.preventDefault();keyMode=true;
   if(d)aim(tip.tx+d[0],tip.ty+d[1],1);
   else if(!e.repeat){
     if(paused&&tip.goal){resetInput();return}
     aim(tip.tx,tip.ty,1);release(tip.tx,tip.ty);
   }
 });
 // Screen readers may dispatch click without a pointer or keyboard event.
 canvas.addEventListener('click',e=>{
   if(e.detail!==0)return;
   if(paused&&tip.goal){resetInput();return}
   aim(W*.51,H*.55,1);release(tip.tx,tip.ty);if(!paused)tip.goal=0
 });
 function marker(){
   if(!keyMode||!tip.goal)return;
   ink.save();ink.globalAlpha=.9;ink.strokeStyle=palette[2];ink.lineWidth=1.5;
   ink.beginPath();ink.arc(tip.x,tip.y,8,0,2*PI);ink.stroke();ink.restore()
 }

 function draw(){
  const c=ink;
  c.clearRect(0,0,960,220);
  function spot(x,y,r,hue,alpha){
   c.fillStyle=palette[hue];c.globalAlpha=alpha;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
  }
  c.lineWidth=.88;c.globalAlpha=.65;c.strokeStyle=palette[1];c.setLineDash([1.4,4.2]);
  for(const x of [276,653]){c.beginPath();c.moveTo(x,26);c.lineTo(x,194);c.stroke()}
  c.setLineDash([]);
  for(let j=0;j<lanes;j++){
   const arr=curves[j],u=2*j/(lanes-1)-1;
   let x=106+25*cos(u*3.6+.38*sin(t*.43)),y=102+59*u+6*sin(t*.54+3*u);
   arr[0]=x;arr[1]=y;
   const f=488+16*sin(t*.42+u),g=103-54*u+10*sin(t*.64+u),p=427+17*u+11*cos(t*.62),q=25-43*u+9*cos(.48*t+u);
   const end=852+23*sin(3*u+1.5+.54*cos(t*.4)),ey=112+56*u+7*cos(t*.6-3*u);
   let idx=2;
   function arc(bx,by,cx,cy,ex,ey,n){
    for(let k=1;k<=n;k++){
     let a=k/n,b=1-a,bb=b*b,aa=a*a;
     arr[idx++]=bb*b*x+3*a*bb*bx+3*aa*b*cx+aa*a*ex;
     arr[idx++]=bb*b*y+3*a*bb*by+3*aa*b*cy+aa*a*ey;
    }
    x=ex;y=ey;
   }
   arc(x+60,y,207,157+64*u+11*sin(.54*t+u),276,126,69);
   arc(345+55*u,95-64*u-11*sin(.54*t+u),p,q,f,g,79);
   arc(2*f-p,2*g-q,589+24*u,107-73*u+12*sin(t*.45-u),653,82,76);
   arc(717,57+73*u-12*sin(t*.45-u),end-75,ey,end,ey,76);
   // Draw the field through a local lens. The two shared knots have zero displacement.
   if(tip.gain||waves.length){
     for(let k=0;k<arr.length;k+=2){
       const x=arr[k],y=arr[k+1],dx=x-tip.x,dy=tip.y-y;
       const pin=Math.min(1,Math.abs(x-276)/70,Math.abs(x-653)/70);
       const weight=pin*pin*(3-2*pin);
       let shift=tip.gain*(dy*.88-13)*Math.exp(-(dx*dx/15500+dy*dy/29500));
       for(const p of waves){
         const d=Math.abs(x-p.x)-235*p.age;
         if(Math.abs(d)<170)shift+=33*Math.sin(.033*d+u*1.9)*Math.exp(-d*d/5400-1.35*p.age)*(1-p.age/2.6)
       }
       arr[k+1]=y+weight*57*Math.tanh(shift/57)*Math.min(1,(y-4)/56,(216-y)/56);
     }
   }
   c.strokeStyle=palette[j<16?0:j<19?1:2];c.lineWidth=j%4===0?1.04:.68;c.globalAlpha=j%4===0?.55:.33;
   c.beginPath();c.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;i+=2)c.lineTo(arr[i],arr[i+1]);c.stroke();
  }
  // Sample the same grain on the moving fibers to avoid frame-to-frame flicker.
  for(const [j,k,dx,dy,size,hue,opacity] of flecks){
   const a=curves[j];
   c.fillStyle=palette[hue];c.globalAlpha=opacity;c.fillRect(a[k]+dx,a[k+1]+dy,size,size)
  }
  for(const [j,w,dx,dy,size,hue,phase] of dust){
   const a=curves[j],v=w+.03*sin(t*.6+phase*5);
   let x=a[0]-v*105+dx*15*v,y=a[1]+v*(dy*26+9*sin(t*.45+4*w+j*.14));
   if(x>3)spot(x,y,size*.56,hue,.73*(1-w*.83));
   const r=Math.max(.7,size*1.17);
   x=a[steps*2]+w*105+dx*10;y=a[steps*2+1]+dy*(w*21+6)+4*sin(t*.55+w*6);
   if(x<955){c.fillStyle=palette[hue];c.globalAlpha=.45*(1-w*.7);c.fillRect(x,y,r,r)}
  }
  for(let j=0;j<lanes;j+=2){
   const a=curves[j],hue=j<16?0:j<19?1:2;
   spot(a[0],a[1],1.8,hue,.93);
   for(let k=0;k<11;k++){
    const x=a[steps*2]+k*9.7;
    const r=4.3-k*.16+sin(t*.65-k*.7+j)*.43;
    if(x>953)continue;
    c.fillStyle=palette[hue];c.globalAlpha=(1-k*.085)*(.74+.2*cos(.7*t-k*.8+j));c.fillRect(x-r/2,a[steps*2+1]-r/2,r,r)
   }
  }
  for(const [j,w,speed,hue,r] of lights){
   let u=(w+t*speed)%1,fr=u*steps,i=Math.floor(fr)*2,b=fr%1,a=curves[j];
   spot(a[i]*(1-b)+a[i+2]*b,a[i+1]*(1-b)+a[i+3]*b,r,hue,Math.min(1,12*u,12*(1-u))*.9)
  }
  for(const [x,y] of [[276,126],[653,82]]){spot(x,y,9,3,1);spot(x,y,6.1,2,1)}
  c.globalAlpha=1;marker();
 }
 function resize(){
  const style=getComputedStyle(frame);
  palette=colors.map(key=>style.getPropertyValue(key).trim());
  const w=Math.max(960,Math.min(2200,Math.round(frame.clientWidth*devicePixelRatio*1.45)));
  canvas.width=w;canvas.height=Math.round(w*220/960);ink.setTransform(w/960,0,0,canvas.height/220,0,0);draw()
 }
 function tick(now){
  if(!last||now-last>=1000/30-1){
   const dt=last?Math.min((now-last)/1000,.075):0;t+=dt;advance(dt);
   last=now;draw()
  }
  raf=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(raf);last=0;
  const label=paused?'Play artwork':'Pause artwork';
  control.title=label;control.setAttribute('aria-label',label);control.dataset.state=paused?'paused':'playing';
  if(!paused&&onScreen&&!document.hidden)raf=requestAnimationFrame(tick)
 }
 resize();frame.classList.add('ready');
 control.onclick=()=>{paused=!paused;sync()};
 pref.addEventListener('change',()=>{paused=pref.matches;waves.length=0;resetInput();sync()});
 document.addEventListener('visibilitychange',sync);
 new ResizeObserver(resize).observe(frame);
 new MutationObserver(resize).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;sync()}).observe(frame);
 sync()
})();
