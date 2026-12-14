(()=>{
 const frame=document.querySelector('.landscape');
 const canvas=frame.querySelector('canvas'),ink=canvas.getContext('2d'),control=frame.querySelector('button');
 if(!ink)return;
 const pref=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=pref.matches,onScreen=true,t=0,last=0,raf=0,seed=24813;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const bell=()=>rand()+rand()+rand()-1.5;
 const {sin,cos,exp,PI}=Math;
 const colors=['--pine','--gold','--rust','--paper'];
 let palette;
 const g=x=>exp(-x*x),rows=40;
 const mesh=Array.from({length:rows+1},()=>new Float32Array(217));
 const grains=[],halo=[],scatter=[],traces=[],sky=document.createElement('canvas');
 function spot(c,x,y,r,hue,a){
   c.fillStyle=palette[hue];c.globalAlpha=a;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
 }
 // Keep the ink in the sun and sky still while the observations move.
 for(let i=0;i<3400;i++){
   const angle=rand()*2*PI,dist=Math.sqrt(rand())*63.8;
   halo.push([650+dist*cos(angle),87+dist*sin(angle),.34+.97*rand(),rand()>.72?1:3,.08+.34*rand()]);
 }
 for(let i=0;i<3900;i++){
   const x=4+1072*rand(),u=rand();
   const f=Math.min(1,x/214,(1080-x)/188)*(.65+.31*cos((x-255)/122));
   if((x<385||x>688)&&rand()<.27+f)scatter.push([x,u,bell()*12,bell()*26,.35+1.27*rand(),rand()>.8?1:2,f]);
 }
 for(let j=0;j<=rows;j++){
   const row=[];
   for(let i=0;i<425;i++){
     const x=3+1074*rand(),spread=rand()**3;
     row.push([x,bell()*(2+24*spread),.45+1.3*rand()**2,.19+.5*rand(),bell(),rand()]);
   }
   grains.push(row);
   if(j%2===0)traces.push([j,rand(),.017+rand()*.022]);
 }
 function paintSky(){
   sky.width=canvas.width;sky.height=canvas.height;
   const c=sky.getContext('2d');c.setTransform(sky.width/1080,0,0,sky.height/248,0,0);
   spot(c,650,87,64,2,.98);
   for(const [x,y,size,hue,a] of halo){
     c.globalAlpha=a;c.fillStyle=palette[hue];c.fillRect(x,y,size,size)
   }
   c.globalAlpha=.86;c.strokeStyle=palette[3];
   for(let y=82;y<151;y+=6){
     const half=Math.sqrt(64*64-(y-87)**2);
     c.lineWidth=.6+(y-82)/19;c.beginPath();c.moveTo(650-half,y);c.lineTo(650+half,y);c.stroke()
   }
 }
 function at(row,x){
   const i=Math.floor(x*.2),w=x*.2-i;
   return row[i]*(1-w)+row[i+1]*w;
 }
 // Keep input in the drawing's coordinate system, independent of pixel density.
 const W=1080,H=248,clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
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
   c.globalAlpha=1;c.clearRect(0,0,1080,248);c.drawImage(sky,0,0,1080,248);
   const breathe=sin(t*.39),roll=sin(t*.51),drift=sin(t*.32);
   for(const [x,u,dx,dy,r,hue,a] of scatter){
     const xx=x+dx*(1-a)+7*sin(t*.39+u*3+x*.011);
     const y=112+66*u-51*g((x-297+91*u+10*roll)/118)-38*g((x-763+5*u)/100)+10*sin(x*.024+4*u-t*.38)+dy*(1.32-a);
     spot(c,xx,y,r,hue,a*.95)
   }
   const focus=tip.gain,fx=tip.x,fy=tip.y;
   const wavefronts=waves.map(p=>({x:p.x,y:p.y,r:250*p.age,amp:Math.exp(-1.25*p.age)*Math.min(1,p.age*9)*(1-p.age/2.6)}));
   // A height field sampled in depth order. Occlude lower slopes as the ridge rolls.
   let lastLeft=0,lastRight=1080;
   for(let j=0;j<=rows;j++){
     const u=j/rows,row=mesh[j];
     const lift=(111+8*roll)*g((u-.32)/.31),far=(64+9*breathe)*g((u-.17)/.39),near=(56-8*roll)*g((u-.8)/.35);
     const west=63*g((u-.18)/.36),south=35*g((u-.98)/.29);
     for(let i=0;i<row.length;i++){
       const x=i*5;
       row[i]=135+78*u+11*sin(x*.015-4*u+.7*drift)+6*cos(.023*x+u*6-.9*breathe)
        -lift*g((x-469+64*u+13*breathe)/106)-far*g((x-804-66*u-12*roll)/112)
        -west*g((x-254-50*u-10*drift)/104)-near*g((x-604-85*u+21*drift)/114)
        -south*g((x-392-30*u)/140)+12*sin(x*.025+u*7-t*.38)*g((x-554)/390)
     }
     if(focus||wavefronts.length){
       for(let i=0;i<=216;i++){
         const x=i*5,y=row[i],dx=x-fx,dy=y-fy;
         const strength=g(dx/106)*g(dy/105);
         let dz=focus*strength*(.34*dy+26);
         for(const wave of wavefronts){
           const dist=Math.sqrt((x-wave.x)**2+((u-.5)*210+(126-wave.y)*.93)**2);
           const phase=dist-wave.r;
           if(Math.abs(phase)<120)dz+=32*wave.amp*cos(phase*.048)*g(phase/58)
         }
         row[i]=y-42*Math.tanh(dz/42)*Math.min(1,(y-6)/44,(241-y)/44)
       }
     }
     const left=300+69*sin(4*u+1.5)+30*sin(8*u)+11*sin(t*.42+u*2);
     const right=907+98*sin(4*u-.3)+13*sin(t*.36+u*4);
     c.globalAlpha=1;c.fillStyle=palette[3];c.beginPath();c.moveTo(left,at(row,left));
     for(let i=Math.ceil(left/5);i*5<right;i++)c.lineTo(i*5,row[i]);
     c.lineTo(right,at(row,right));c.lineTo(right,245);c.lineTo(left,245);c.closePath();c.fill();
     c.beginPath();c.moveTo(left,at(row,left));
     for(let i=Math.ceil(left/5);i*5<right;i++)c.lineTo(i*5,row[i]);
     c.lineTo(right,at(row,right));
     c.globalAlpha=.62+.16*cos(7*u);c.strokeStyle=palette[0];c.lineWidth=.92;c.stroke();
     if(j){
       c.lineWidth=.78;c.globalAlpha=.4;c.beginPath();
       for(let x=10+42*u;x<Math.min(right,lastRight)-3;x+=15){
         if(x<Math.max(left,lastLeft)+2)continue;
         c.moveTo(x-42/rows,at(mesh[j-1],x-42/rows));c.lineTo(x,at(row,x))
       }
       c.stroke()
     }
     for(const wave of wavefronts){
       const z=(u-.5)*210+(126-wave.y)*.93;
       if(Math.abs(z)>wave.r)continue;
       const width=Math.sqrt(wave.r*wave.r-z*z);
       for(const x of [wave.x-width,wave.x+width]){
         if(x<7||x>1073)continue;
         spot(c,x,at(row,x),1.85,2,Math.min(.95,wave.amp*2.2))
       }
     }
     c.fillStyle=palette[0];
     for(const [x,dy,size,alpha,dx,phase] of grains[j]){
       const distance=Math.max(0,left-x,x-right),fade=1-distance/(x<left?left:1080-right);
       const xx=x+dx*distance*.045+distance*.035*sin(t*.61+x*.02+phase*5);
       const y=at(row,x)+dy*(.58+distance*.005)+distance*.047*cos(t*.72+phase*5+u*2);
       if(xx<2||xx>1077||y<2||y>245)continue;
       const r=distance>0?size*1.1:size;
       c.globalAlpha=alpha*fade;c.fillRect(xx,y,r,r)
     }
     if(j%2===0)for(let x=8;x<1075;x+=8){
       if(x>left-2&&x<right+2)continue;
       const factor=x<left?x/left:(1080-x)/(1080-right);
       const wind=(1-factor)*sin(.58*t+u*6+x*.03);
       spot(c,x+wind*9,at(row,x)+wind*14,1.5*factor+.23,0,.81*factor)
     }
     lastLeft=left;lastRight=right;
   }
   for(const [j,start,speed] of traces){
     const f=(start+t*speed)%1,x=200+740*f;
     spot(c,x,at(mesh[j],x),1.65,0,.85*Math.min(1,8*f,8*(1-f)))
   }
   for(const [x,j] of [[329,28],[447,13],[606,31],[788,26],[913,34]]){
     const y=at(mesh[j],x);
     spot(c,x,y,5,3,1);spot(c,x,y,3.4,2,1)
   }
   c.globalAlpha=1;marker()
 }
 function resize(){
   const style=getComputedStyle(frame);
   palette=colors.map(key=>style.getPropertyValue(key).trim());
   const w=Math.max(1080,Math.min(2400,Math.round(frame.clientWidth*devicePixelRatio*1.4)));
   canvas.width=w;canvas.height=Math.round(w*248/1080);
   ink.setTransform(w/1080,0,0,canvas.height/248,0,0);paintSky();draw()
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
