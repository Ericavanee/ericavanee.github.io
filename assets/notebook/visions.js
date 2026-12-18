// Each question owns its animation, clock and controls.
document.querySelectorAll('figure[data-vision]').forEach(fig => {
  const canvas = fig.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const toggle = fig.querySelector('.vision-play');
  const range = fig.querySelector('input');
  const caption = fig.querySelector('figcaption');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const W = 720, H = 288, tau = 2*Math.PI;
  const {sin, cos, exp, abs, floor} = Math;
  const mix = (a,b,t) => a+(b-a)*t;
  const clamp = x => Math.min(1,Math.max(0,x));
  const smooth = (a,b,x) => {
    const t = clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  };
  const list = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  let seed = 34277;
  const random = () => (seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296;
  const normal = () => random()+random()+random()-1.5;
  let pine, rust, gold, paper, muted;
  function palette() {
    const style = getComputedStyle(fig);
    [pine,rust,gold,paper,muted] = ['pine','rust','gold','paper','muted'].map(key=>style.getPropertyValue('--'+key).trim());
  }
  function dot(x,y,r,c,alpha=1) {
    ctx.globalAlpha=alpha;
    ctx.fillStyle=c;
    ctx.beginPath(); ctx.arc(x,y,r,0,tau); ctx.fill();
  }
  function ring(x,y,r,c,alpha=1,weight=1) {
    ctx.beginPath(); ctx.arc(x,y,r,0,tau); stroke(c,weight,alpha);
  }
  function stroke(c,width,opacity) {
    ctx.globalAlpha=opacity; ctx.strokeStyle=c; ctx.lineWidth=width; ctx.stroke();
  }
  function line(points,c,width=1,alpha=1) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    stroke(c,width,alpha);
  }
  function label(x,y,text,c=muted) {
    ctx.font='italic '+Math.max(17,Math.min(28,12*W/canvas.clientWidth))+'px Georgia,serif';
    ctx.textAlign='center'; ctx.fillStyle=c; ctx.globalAlpha=1;
    ctx.fillText(text,x,y);
  }
  function bead(x,y,r,c,a=1) {
    dot(x,y,r+1.65,paper,a); dot(x,y,r,c,a);
  }
  // Reuse a stipple of pigment in the coordinate system of each moving cluster.
  const pigment=list(220,()=>[normal(),normal(),random()*1.4+.45,random()]);
  function cloud(x,y,rx,ry,c,opacity) {
    ctx.fillStyle=c;
    for(const [u,v,w,a] of pigment){
      ctx.globalAlpha=a*opacity; ctx.fillRect(x+rx*u,y+ry*v,w,w);
    }
  }
  // Keep the same six groups throughout, varying the connections between them.
  const groups=[[76,144],[224,60],[496,60],[644,144],[496,228],[224,228]];
  const members=groups.map(([x,y],i)=>list(14,j=>{
    const a=j*2.4+i, r=12+32*Math.sqrt(j/14);
    return [r*cos(a),r*sin(a),j%4===0?4:2+random()*1.5];
  }));
  function route(a,b,bend,t,color,strength,phase) {
    if(strength<.005) return;
    const [x,y]=a,[u,v]=b;
    const cx=(x+u)/2+(y-v)*bend, cy=(y+v)/2+(u-x)*bend;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(cx,cy,u,v);
    stroke(color,1.15,.53*strength);
    const pos=f=>[(1-f)**2*x+2*f*(1-f)*cx+f*f*u,(1-f)**2*y+2*f*(1-f)*cy+f*f*v];
    for(let i=0;i<2;i++){
      const f=(phase+i*.5+t*4.1)%1;
      const alpha=strength*smooth(0,.09,f)*smooth(1,.88,f);
      for(let k=1;k<8;k++)dot(...pos(f-k*.008),1.7-.16*k,color,alpha*(1-k/8));
      bead(...pos(f),3.1,color,alpha);
    }
  }
  function markets(t) {
    const colors=[pine,gold,rust,pine,gold,rust];
    const hubs=groups.map(([x,y],i)=>[x+5*sin(t*tau+i*3),y+4*cos(t*tau+i*2)]);
    const nearby=smooth(.1,.39,t), across=smooth(.39,.75,t);
    hubs.forEach((h,i)=>{
      const c=colors[i];
      route(h,hubs[(i+1)%6],-.16,t,c,nearby,i*.37);
      route(h,hubs[(i+2)%6],.13,t,c,across,.15*i);
      route(h,hubs[(i+3)%6],.18,t,c,smooth(.55,.86,t),.23*i);
    });
    hubs.forEach(([x,y],i)=>{
      const c=colors[i], angle=.4*sin(t*tau+i);
      const region=members[i].map(([dx,dy,r])=>[x+dx*cos(angle)-dy*sin(angle),y+dy*cos(angle)+dx*sin(angle),r]);
      cloud(x,y,46,43,c,.34);
      region.forEach(([u,v,r],j)=>{
        line([[u,v],region[(j+5)%region.length]],c,.88,.45);
        if(j<6)line([[u,v],[x,y]],c,1,.61);
      });
      region.forEach(([u,v,r])=>bead(u,v,r,c));
      ring(x,y,12+2*sin(t*tau*3+i),c,.56,1.1);
      bead(x,y,7,c);
    });
    return t<.26?'Each group starts with its own set of skills.':
      t<.62?'The same specialists begin working across groups.':
      'How much more can they achieve together?';
  }

  // A smooth prior bends in response to local residuals as measurements arrive.
  const prior=x=>128+52*cos(x*Math.PI*1.35+.2);
  const samples=list(17,i=>{
    const x=(i+.45)/17;
    return {x, delta:62*sin(x*6.5-.65)+normal()*24, time:.22+.48*((i*7)%17)/17};
  });
  const words=list(12,()=>list(4,()=>5+random()*20));
  const cells=list(12,()=>list(10,()=>random()));
  function knowledge(t) {
    const ink=smooth(.02,.22,t);
    const evidence=samples.map(d=>smooth(d.time,d.time+.11,t));
    const curve=list(95,i=>{
      const x=i/94;
      let sum=0, weight=.19;
      samples.forEach(({x:q,delta},j)=>{
        const k=exp(-((x-q)**2)*85)*evidence[j];
        weight+=k; sum+=k*delta;
      });
      return [212+296*x, prior(x)+sum/weight, 34/Math.sqrt(weight+.85)];
    });
    for(let i=0;i<12;i++){
      const y=47+i*14, f=(i*.43+t*3)%1;
      const glow=exp(-((i/12-(t*2.1)%1)**2)*85);
      let x=12;
      for(const size of words[i]){
        line([[x,y],[x+size,y]],rust,5,.36+glow*.55); x+=size+7;
      }
      cells[i].forEach((v,j)=>{
        ctx.fillStyle=pine; ctx.globalAlpha=.1+.66*v+.22*glow;
        ctx.fillRect(600+j*11,y-4,8,8);
      });
      for(const left of [true,false]){
        const c=left?rust:pine;
        const [start,end]=left?[128,212]:[590,508];
        const dest=curve[left?0:94][1]+(i-5.5)*2;
        const at=u=>[mix(start,end,u),mix(y,dest,u*u*(3-2*u))];
        line(list(27,k=>at(k/26)),c,.95,.38);
        dot(...at(f),1.1+1.5*glow,c,.88);
      }
    }
    // Stipple the uncertainty band rather than painting an opaque fill.
    for(let i=0;i<curve.length;i++){
      const [x,y,spread]=curve[i];
      for(let j=0;j<18;j++){
        const [u,v,w,a]=pigment[(i*19+j)%pigment.length];
        ctx.fillStyle=pine;ctx.globalAlpha=.4*a;
        ctx.fillRect(x+u*4,y+v*spread*1.65,w,w);
      }
    }
    for(let i=-5;i<=5;i++){
      line(curve.map(([x,y,w])=>[x,y+i*w*.24]),pine,i===0?2.1:.7,i===0 ? .99 : .26);
    }
    ctx.setLineDash([3,5]);
    line(curve.map(([x])=>[x,prior((x-212)/296)]),rust,1.65,.84);
    ctx.setLineDash([]);
    samples.forEach(({x,delta},i)=>{
      const a=evidence[i];
      const px=212+x*296, py=prior(x)+delta;
      const rise=1-smooth(0,.7,a);
      if(a>0){
        ring(px,py,5+rise*10,gold,rise,1.4);
        bead(px,py,4.4,rust,a);
      }
    });
    const [x,y]=curve[Math.floor(94*((t*1.7)%1))];
    bead(x,y,4,pine,ink);
    label(72,260,'Language',rust);
    label(360,260,'Prediction',pine);
    label(650,260,'Data',pine);
    return t<.28?'Knowledge expressed in words suggests a relationship.':
      t<.7?'Data reveal where that expectation breaks down.':
      'The learner revises its predictions as evidence arrives.';
  }

  // Each point (a,b) on the left corresponds to the line y = ax + b on the right.
  // A binary label at (x,y) constrains ax + b, clipping the current feasible region.
  const square=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const left=([a,b])=>[177+132*a,126-99*b];
  const right=([x,y])=>[541+133*x,126-69*y];
  const rules=[[-.8,.08,-1],[.78,.14,1],[-.37,-.45,1],[.35,.56,-1],[.96,.7,-1]];
  const margin=([a,b],[x,y,s])=>s*(a*x+b-y);
  function clip(poly,rule) {
    const output=[];
    poly.forEach((q,i)=>{
      const p=poly[(i+poly.length-1)%poly.length];
      const l=margin(p,rule),r=margin(q,rule);
      if((l>=0)!==(r>=0)){
        const t=l/(l-r);
        output.push([mix(p[0],q[0],t),mix(p[1],q[1],t)]);
      }
      if(r>=0)output.push(q);
    });
    return output;
  }
  const regions=[square];
  for (const rule of rules) regions.push(clip(regions.at(-1),rule));
  const candidates=list(270,()=>[random()*2-1,random()*2-1]);
  function geometry(t) {
    const step=clamp((t-.08)/.92)*5.65;
    const n=Math.min(4,floor(step));
    const t0=clamp(step-n);
    const reveal=smooth(.25,.71,t0);

    const closed=p=>[...p,p[0]];
    const poly=(points,opacity)=>{
      ctx.beginPath();
      points.map(left).forEach(([x,y])=>ctx.lineTo(x,y));
      ctx.closePath(); ctx.globalAlpha=opacity*.08;ctx.fillStyle=pine;ctx.fill();
      stroke(pine,1.4,opacity*.88);
    };
    for(const project of [left,right]){
      const [l,top]=project([-1,project===left?1:99/69]);
      ctx.save();ctx.beginPath();ctx.rect(l-1,top-1,268,200);ctx.clip();
      for(let i=0;i<13;i++){
        line([[l+i*22,top],[l+i*22,top+198]],muted,.68,.15);
        line([[l,top+i*16.5],[l+264,top+i*16.5]],muted,.68,.15);
      }
      if(project===left){
        for(let i=0;i<n;i++)line(closed(regions[i]).map(left),pine,1,.35);
        poly(regions[n],1-.78*reveal);
        poly(regions[n+1],reveal);
      }
      const earlier=rules.slice(0,n);
      candidates.forEach(([a,b])=>{
        const previous=earlier.some(rule=>margin([a,b],rule)<0);
        const removed=margin([a,b],rules[n])<0;
        const hot=removed && !previous;
        const weight=previous?0:hot?1-reveal:1;
        const c=hot&&t0>.16?rust:pine;
        if(project===left){
          const [u,v]=left([a,b]);
          dot(u,v,1.55+weight*.65,c,.09+.78*weight);
        }else if(weight>0){
          line([right([-1,b-a]),right([1,b+a])],c,.98,weight*(.12+.055*n));
        }
      });
      ctx.restore();
    }
    // Show the new observation and its corresponding cut in the same ink.
    const pulse=smooth(0,.18,t0)*(1-smooth(.68,.98,t0));
    const cut=regions[n+1].filter(q=>abs(margin(q,rules[n]))<1e-6).map(left);
    if(cut.length===2){
      line(cut,rust,2.4,pulse);
      for(const q of cut)dot(...q,3,rust,pulse);
    }
    for(let i=0;i<=n;i++){
      const [u,v]=right(rules[i]);
      const a=i<n?1:smooth(0,.14,t0);
      if(i===n)ring(u,v,11+4*pulse,rust,pulse,1.4);
      bead(u,v,6,i===n?rust:gold,a);
      line([[u-2.5,v],[u+2.5,v]],paper,1.4,a);
      if(rules[i][2]<0)line([[u,v-2.5],[u,v+2.5]],paper,1.4,a);
    }
    label(177,260,'Possible models');
    label(541,260,'Decision boundaries');
    return t<.21?'Each point on the left represents a line on the right.':
      t<.7?'Each new label rules out the lines that misclassify it.':
      'The remaining models agree over more of the space.';
  }

  const scene = {knowledge, scale:geometry, economy:markets}[fig.dataset.vision];
  const name = fig.getAttribute('aria-label');
  const descriptions = {
    knowledge: 'Written knowledge and measured data shape a prediction together. New observations pull a green curve away from its dashed initial estimate.',
    scale: 'Each point represents one possible decision boundary. Labels cut away regions of models, narrowing the range of possible boundaries.',
    economy: 'Six groups of specialists work separately at first. Curved paths gradually connect the groups, with dots moving between them as they work together.'
  };
  canvas.setAttribute('aria-label', descriptions[fig.dataset.vision]);
  const duration=14000;
  let progress=reduced.matches ? .5 : 0, playing=!reduced.matches, visible=false, frame=0, last=0;
  function render() {
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.clearRect(0,0,W,H);
    ctx.lineCap='round';ctx.lineJoin='round';
    const text=scene(progress);
    if(caption.textContent!==text) caption.textContent=text;
    const position=Math.round(progress*1000);
    range.value=position;
    range.setAttribute('aria-valuetext',Math.round(position/10)+' percent');
    canvas.style.opacity=playing&&!reduced.matches ? 1-.85*smooth(.974,1,progress) : 1;
    fig.style.setProperty('--progress',position/10+'%');
  }
  function tick(now) {
    if(!last) last=now;
    const elapsed=now-last;
    if(elapsed>=32){
      last=now;
      progress+=Math.min(elapsed,100)/duration;
      if(progress>=1) {
        progress=0;
        if(!reduced.matches && canvas.animate) canvas.animate([{opacity:.15},{opacity:1}],{duration:360});
      }
      render();
    }
    frame=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(frame);
    last=0;
    if(visible && playing && !document.hidden)frame=requestAnimationFrame(tick);
  }
  function play(next){
    playing=next;
    if(!playing) canvas.style.opacity=1;
    const action=playing?'Pause animation':'Play animation';
    toggle.setAttribute('aria-label',action+' for '+name);
    toggle.title=action;
    toggle.querySelector('path').setAttribute('d',playing?'M3 2h3.4v12H3zm6.6 0H13v12H9.6z':'M4 1.5 14 8 4 14.5Z');
    schedule();
  }
  toggle.addEventListener('click',()=>play(!playing));
  range.addEventListener('input',()=>{
    play(false);
    progress=range.valueAsNumber/1000;
    render();
  });
  let drag;
  function scrub(event) {
    const rect=canvas.getBoundingClientRect();
    progress=clamp((event.clientX-rect.left)/rect.width);
    render();
  }
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0)return;
    drag=[event.pointerId,event.clientX,playing];
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(!drag || drag[0]!==event.pointerId)return;
    if(abs(event.clientX-drag[1])<4&&!drag[3])return;
    if(!drag[3])play(false);
    drag[3]=true;
    scrub(event);
  });
  canvas.addEventListener('pointerup',event=>{
    if(!drag || drag[0]!==event.pointerId)return;
    if(drag[3])scrub(event);
    else play(!drag[2]);
    drag=null;
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null});
  reduced.addEventListener('change',()=>{if(reduced.matches) play(false)});
  document.addEventListener('visibilitychange',schedule);
  new MutationObserver(()=>{palette();render()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    schedule();
  }).observe(fig);
  new ResizeObserver(()=>render()).observe(canvas);
  palette();
  fig.hidden=false;
  render();
  play(playing);
});
