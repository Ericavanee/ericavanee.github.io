(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = t => Math.min(1, Math.max(0, t));
  const set = (el, attrs) => {
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  };
  function add(parent, tag, attrs) {
    const el = document.createElementNS(parent.namespaceURI, tag);
    parent.appendChild(el);
    return set(el, attrs);
  }

  // Follow the two sides along the actual curves, revealing the rounds in order.
  function negotiation(layer) {
    const tracks = Array.from(layer.querySelectorAll('path')).slice(10, 12);
    const points = tracks.map(path => {
      const length = path.getTotalLength();
      return Array.from({length:161}, (_,i) => path.getPointAtLength(length*i/160));
    });
    const shade = add(layer,'rect',{y:0,height:106,width:160,fill:'var(--paper)',opacity:.79});
    const guide = add(layer,'path',{stroke:'var(--ochre)','stroke-dasharray':'2 5','stroke-width':1.6});
    const heads = tracks.map(path => add(layer,'circle',{r:6.4,fill:path.getAttribute('stroke'),stroke:'var(--paper)','stroke-width':1.7}));
    const ring = add(layer,'circle',{cx:132,cy:53,stroke:'var(--ochre)','stroke-width':2});
    return p => {
      const x=12+120*clamp(p/.84);
      set(shade,{x:x+1,opacity:.79*clamp((.84-p)*9)});
      set(guide,{d:'M'+x+' 8V98',opacity:clamp((.82-p)*10)});
      heads.forEach((dot,i) => {
        const a=points[i], k=a.findIndex(v=>v.x>=x);
        const b=a[k<0?160:k], prev=a[Math.max(0,k-1)];
        const y=prev.y+(b.y-prev.y)*(x-prev.x)/(b.x-prev.x||1);
        set(dot,{cx:x,cy:y,opacity:clamp((.84-p)*12)});
      });
      const finish=clamp((p-.8)*5);
      set(ring,{r:8+finish*18,opacity:Math.sin(Math.PI*finish)});
    };
  }

  // Illustrate bounded influence: one observation moves much further than the fit.
  function prediction(layer) {
    const [band,line]=layer.querySelectorAll('path');
    const dot=layer.querySelectorAll('circle')[5];
    const stem=add(layer,'path',{stroke:'var(--oxide)','stroke-dasharray':'2 2','stroke-width':1.2});
    const origin=add(layer,'circle',{cx:64,cy:12,r:2.4,stroke:'var(--oxide)',fill:'var(--paper)'});
    dot.setAttribute('fill','var(--oxide)');layer.appendChild(dot);
    return p => {
      const offset=42*Math.sin(Math.PI*p);
      const bend=7.5*Math.tanh(offset/20);
      set(dot,{cy:12+offset,r:2.4+1.65*clamp(offset/18)});
      set(stem,{d:'M64 12v'+offset,opacity:clamp(offset/18)*.86});
      set(origin,{opacity:clamp(offset/18)});
      set(line,{d:'M5 53Q28 46 48 '+(29+bend*.52)+'Q68 '+(12+bend*1.5)+' 95 16'});
      set(band,{d:'M5 48Q28 41 44 '+(24+bend*.45)+'Q60 '+(7+bend*1.5)+' 95 9L95 24Q66 '+(20+bend*1.5)+' 52 '+(35+bend*.63)+'T5 58'});
    };
  }

  function clip(corners,side) {
      const polygon=[];
      corners.forEach((a,i)=>{
        const b=corners[(i+1)%corners.length], u=side(a), v=side(b);
        if (u<=0) polygon.push(a);
        if ((u<=0)!==(v<=0)) polygon.push(a.map((z,j)=>z+(b[j]-z)*u/(u-v)));
      });
      return polygon;
  }
  // Clip the polygon to the half-plane on one side of a pivoting line.
  function geometry(layer) {
    const [,region,,cut]=layer.querySelectorAll('path');
    const corners=[[13,35],[24,11],[62,5],[88,24],[75,52],[38,57]];
    return p => {
      const angle=.68+Math.PI*(p-.5)*1.12;
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const side=([x,y])=>dx*(y-33)-dy*(x-50);
      const polygon=clip(corners,side);
      set(region,{d:'M'+polygon.join('L')+'Z',stroke:'none',fill:'var(--sage)'});
      layer.insertBefore(region,layer.firstChild);
      const point=s=>[50+s*dx,33+s*dy];
      set(cut,{d:'M'+point(-Math.min(45,29/Math.abs(dy)))+'L'+point(Math.min(45,26/Math.abs(dy))),'stroke-width':2.35});
    };
  }

  const labels=['Trace offers converging in a negotiation','Move an outlier to see its effect on the fitted curve','Rotate a cutting plane through a convex polygon'];
  const renderers=[negotiation,prediction,geometry];
  document.querySelectorAll('#questions .work-row').forEach((row,i) => {
    const svg=row.querySelector('svg');
    const button=document.createElement('button');
    button.className='question-art';
    svg.replaceWith(button);
    button.append(svg);
    wire(row,button,labels[i],layers(svg,renderers[i]));
  });

  function layers(svg,renderer) {
    const rest=document.createElementNS(svg.namespaceURI,'g');
    rest.append(...Array.from(svg.children).filter(el=>el.localName!=='defs'));
    const active=rest.cloneNode(true);
    svg.append(rest,active);
    const render=renderer(active);
    active.style.display='none';
    return (p,opacity)=>{
      if(opacity)render(p);
      active.style.display=opacity?'':'none';
      active.style.opacity=opacity;
      rest.style.opacity=1-opacity;
    };
  }
  function wire(row,button,label,paint) {
    button.type='button';
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-describedby','question-art-help');
    let frame=0, position=.5, drag=null, moved=false, stage=-1;
    function draw(p,opacity=1) {
      position=clamp(p);
      paint(position,opacity);
    }
    function reset() {
      cancelAnimationFrame(frame);
      paint(.5,0);
      stage=-1;position=.5;
    }
    function play() {
      cancelAnimationFrame(frame);
      if (motion.matches) {
        stage=(stage+1)%4;
        if(stage===3) reset();
        else draw([.22,.5,.75][stage]);
        return;
      }
      const start=performance.now();
      function tick(now) {
        const t=clamp((now-start)/1950);
        if(t>=1) { reset();return; }
        const p=clamp((t-.06)/.83);
        draw(p*p*(3-2*p),Math.min(1,t/.07,(1-t)/.14));
        frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
    row.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse'&&!motion.matches&&!e.buttons) play();
    });
    row.addEventListener('focusin',e=>{
      if(!motion.matches&&e.target.matches('a:focus-visible')) play();
    });
    button.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      moved=false;
      drag={id:e.pointerId,start:e.clientX,box:button.getBoundingClientRect()};
      button.setPointerCapture(drag.id);
    });
    button.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      if(!moved&&Math.abs(e.clientX-drag.start)<3)return;
      moved=true;
      cancelAnimationFrame(frame);
      draw((e.clientX-drag.box.left)/drag.box.width);
    });
    button.addEventListener('lostpointercapture',()=>{drag=null});
    button.addEventListener('pointercancel',()=>{drag=null;reset()});
    button.addEventListener('click',e=>{
      if(!moved||e.detail===0)play();
      moved=false;
    });
    button.addEventListener('keydown',e=>{
      if(e.key==='Escape'){reset();return}
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();
      cancelAnimationFrame(frame);
      draw(position+(e.key==='ArrowRight' ? .08 : -.08));
    });
    button.addEventListener('blur',reset);
    motion.addEventListener('change',reset);
  }

  // Each small study follows the visual encoding already used in its SVG.
  function traveler(layer,path,r=4.6,color=path.getAttribute('stroke')) {
    const length=path.getTotalLength();
    const dot=add(layer,'circle',{r,fill:color,stroke:'var(--paper)','stroke-width':1.4});
    return p=>{
      const pt=path.getPointAtLength(length*clamp(p));
      set(dot,{cx:pt.x,cy:pt.y,opacity:p<0||p>1?0:1});
    };
  }
  function market(layer) {
    const cells=Array.from(layer.children).slice(0,77);
    const box=add(layer,'rect',{x:8,width:14,height:87,y:10,fill:'none',stroke:'var(--ochre)','stroke-width':1.7});
    const meeting=add(layer,'circle',{r:6.6,stroke:'var(--paper)','stroke-width':2,fill:'var(--ochre)'});
    return p=>{
      const col=Math.round(10*p),row=Math.max(0,Math.min(6,7-col));
      cells.forEach((cell,k)=>cell.style.opacity=Math.floor(k/7)===col?1:.3);
      set(box,{x:8+13*col});set(meeting,{cx:15+13*col,cy:15+13*row});
    };
  }
  function offers(layer) {
    const paths=Array.from(layer.children).filter(el=>el.getAttribute('d')?.includes('C'));
    const dots=paths.map(path=>traveler(layer,path,5.2));
    return p=>dots.forEach((move,i)=>{
      const t=p*dots.length-i;
      move(t);paths[i].style.opacity=t<0 ? .2 : 1;
      paths[i].style.strokeWidth=t>=0&&t<=1?3:1.5;
    });
  }
  function dataset(layer) {
    const cells=Array.from(layer.children).filter(el=>el.getAttribute('d')?.includes('h'));
    const downstream=cells.length===30;
    const paths=Array.from(layer.children).filter(el=>el.getAttribute('d')?.includes('C'));
    const dots=paths.map(path=>traveler(layer,path,4.1));
    return p=>{
      dots.forEach((move,i)=>move(clamp((downstream?p:p-.24)*1.65-i*.027)));
      cells.forEach((cell,k)=>{
        const time=downstream?p-.52:p;
        const v=clamp(1+(time*10-Math.floor(k/6)-k%6*.12));
        cell.style.opacity=.12+.84*v;
        cell.setAttribute('transform','translate(0 '+(1-v)*6+')');
      });
    };
  }
  function prior(layer) {
    const [band,prior,fit]=layer.children;
    const data=Array.from(layer.querySelectorAll('circle'));
    const compare=[traveler(layer,prior,4.4),traveler(layer,fit,5)];
    return p=>{
      compare.forEach(move=>move(p));
      data.forEach((dot,i)=>set(dot,{r:3.4+3*Math.exp(-((i-15*p)**2)),opacity:.35+.65*clamp(15*p-i+1)}));
    };
  }
  function minima(layer) {
    const paths=Array.from(layer.children);
    const heads=[traveler(layer,paths[10],4),traveler(layer,paths[11],5.3)];
    return p=>{
      heads.forEach(move=>move(p));
      for(let i=0;i<10;i++)paths[i].style.opacity=.24+.72*Math.exp(-(((i<5?p:1-p)*9-i%5)**2)/3);
    };
  }
  function cut(layer) {
    const [,area,texture,,edges,line]=layer.children;
    const vertices=[[18,60],[37,20],[101,8],[144,36],[128,81],[68,97]];
    edges.style.opacity=.25;
    return p=>{
      const angle=-.85+2.45*(p-.5),x=Math.cos(angle),y=Math.sin(angle);
      const poly=clip(vertices,([a,b])=>x*(b-49)-y*(a-80));
      const d='M'+poly.join('L')+'Z';
      set(area,{d});set(texture,{d});
      const r=Math.min(70,44/Math.abs(y));
      set(line,{d:'M'+[80-x*r,49-y*r]+'L'+[80+x*r,49+y*r],'stroke-width':3});
    };
  }
  function sparse(layer) {
    const cells=Array.from(layer.children).slice(0,-1);
    const cols=cells.map(el=>Math.round((el.getBBox().x+el.getBBox().width/2-16.5)/13));
    return p=>cells.forEach((el,i)=>{
      const col=cols[i], selected=[1,4,6].includes(col);
      el.style.opacity=selected ? .98 : 1-.93*clamp(p*3-col*.22);
      if(el.tagName==='circle')el.setAttribute('r',selected?5.6:3);
    });
  }
  function branches(layer) {
    const a=Array.from(layer.children);
    return p=>{
      [9,14,20,25].forEach((k,i)=>{
        const origin=i<2?30:76;
        const y=origin+(i%2?19:-19)+(i<2?8:-8)*(1-p);
        set(a[k],{d:'M75 '+origin+'L146 '+y});
        set(a[k+4],{cy:y,r:4.4});
      });
    };
  }
  function glyph(layer) {
    const [,,,eye,pupil]=layer.children;
    const length=eye.getTotalLength();
    return p=>{
      set(eye,{'stroke-dasharray':length,'stroke-dashoffset':length*(1-clamp(p*1.32)),'fill-opacity':clamp(3*p-2)});
      set(pupil,{r:4.3*clamp(p*4-2.6)});
    };
  }
  function spread(layer) {
    const paths=[1,3,6,8,11,13].map(i=>traveler(layer,layer.children[i],4.8));
    return p=>paths.forEach(move=>move(p));
  }
  function payoff(layer) {
    const [ ,area,pattern,,chord,guides,left,right,mean]=layer.children;
    return p=>{
      const s=.18+.82*p, x=86-63*s, y=84-(86-x)*71/78;
      const u=86+53*s, v=84-(u-86)*49/66;
      const center=y+(v-y)*(86-x)/(u-x);
      const d='M'+[x,y]+'L'+[u,v];
      set(chord,{d});set(area,{d:d+'L86 84Z'});set(pattern,{d:d+'L86 84Z'});
      set(guides,{d:'M'+[x,y]+'V94M'+[u,v]+'V94M86 '+center+'V94'});
      set(left,{cx:x,cy:y});set(right,{cx:u,cy:v});set(mean,{cy:center});
    };
  }
  // The small Notes illustration keeps its grain. Only its sun and ridge markers move.
  function landscape(svg) {
    const nodes=Array.from(svg.children);
    const sun=add(svg,'g',{});
    svg.insertBefore(sun,nodes[0]);
    sun.append(...nodes.slice(0,10));
    const pins=nodes.slice(-8);
    return (p,opacity)=>{
      const offset=opacity*Math.sin(Math.PI*p);
      set(sun,{transform:'translate('+(-95*offset)+' '+(-15*offset)+')'});
      pins.forEach((dot,i)=>{
        const pulse=offset*Math.exp(-((p*5-Math.floor(i/2)-1)**2)*2);
        dot.style.transformOrigin='center';dot.style.transformBox='fill-box';
        dot.style.transform='scale('+(1+1.65*pulse)+')';
      });
    };
  }


  const outlookStudies = {
    delegate(g) {
      const path=g.querySelector('[data-part=trace] path'), point=traveler(g,path,4.2,'var(--oxide)');
      const n=path.getTotalLength(), pulse=g.querySelector('[data-part=pause]');
      return p=>{
        set(path,{'stroke-dasharray':n,'stroke-dashoffset':n*(1-p)});
        point(p);
        const r=1+.25*Math.sin(p*Math.PI);
        pulse.setAttribute('transform','translate(66 34) scale('+r+') translate(-66 -34)');
      };
    },
    specialize(g) {
      const lines=[...g.querySelectorAll('path')];
      const move=lines.map(l=>traveler(g,l,2.9));
      const out=[...g.querySelectorAll('g[data-part]')];
      return p=>{
        move.forEach((fn,k)=>fn(p*1.42-.14*(k%3)-.065*Math.floor(k/3)));
        out.forEach((o,k)=>o.style.opacity=.22+.78*clamp(6*p-3.2-.62*k));
      };
    },
    institutions(g) {
      const leaves=g.querySelectorAll('[data-part=door] path'), entrant=g.querySelector('[data-part=new]');
      return p=>{
        const a=clamp(p*3);
        leaves[0].setAttribute('transform','rotate('+(-91*a)+' 65.4 20.5)');
        leaves[1].setAttribute('transform','rotate('+(91*a)+' 65.4 47.5)');
        entrant.setAttribute('transform','translate('+(-48*clamp((p-.17)/.83))+' 0)');
      };
    },
    knowledge(g) {
      const paths = [...g.querySelectorAll('[data-part=exchange] path')];
      const values = g.querySelectorAll('[data-part=values]');
      const words = g.querySelectorAll('[data-part=words]');
      const moves = paths.map(path => traveler(g, path, 3.2));
      const fade = u => .42 + .58*Math.exp(-7*u*u);
      return p => {
        paths.forEach((path, i) => {
          const t = 1.58*p - (i%3)*.17 - (i%2)*.22;
          const strength = Math.sin(Math.PI*clamp(t));
          moves[i](i%2 ? 1-t : t);
          path.style.opacity = .32 + strength*.68;
          path.style.strokeWidth = 1.3 + strength;
          const row = path.dataset.row;
          values[i].style.opacity = fade(i%2 ? 1-t : t);
          words[row].style.opacity = fade(i%2 ? t : 1-t);
        });
      };
    },
    scale(g) {
      const cuts = [...g.querySelectorAll('[data-part=slice]')].map(slice => {
        const [region, edge] = slice.querySelectorAll('path');
        const length = edge.getTotalLength();
        edge.setAttribute('stroke-dasharray', length);
        return t => {
          edge.setAttribute('stroke-dashoffset', length*(1-clamp(t*1.6)));
          region.style.opacity = clamp(2*t-1);
        };
      });
      const center = g.querySelector('circle');
      return p => {
        cuts.forEach((draw,i) => draw(p*cuts.length-i));
        center.style.opacity = clamp(10*p-9);
      };
    },
    economy(g) {
      const links = [...g.querySelectorAll('[data-part=trade] path')];
      const exchanges = links.map(path => traveler(g, path, 3.35));
      return p => {
        exchanges.forEach((move,i) => {
          const t = 2*p - (i%3)*.17 - (i<3 ? 0 : .65);
          move(t);
          links[i].style.opacity = .2 + .8*Math.sin(Math.PI*clamp(t));
        });
      };
    }
  };
  document.querySelectorAll('[data-outlook]').forEach(row=>{
    const button=row.querySelector('button'), svg=button.querySelector('svg');
    wire(row,button,button.getAttribute('aria-label'),layers(svg,outlookStudies[row.dataset.outlook]));
  });

  const effects={market,offers,dataset,negotiation,prior,minima,cut,sparse,branches,glyph,spread,payoff};
  document.querySelectorAll('a.plate[data-study]').forEach(link=>{
    const row=link.closest('.illustrated');
    const svg=link.querySelector('svg');
    const title=row.querySelector('em.work-title');
    if(title){
      const anchor=document.createElement('a');
      anchor.className='work-title';anchor.href=link.href;
      anchor.append(...title.childNodes);title.replaceWith(anchor);
    }
    const button=document.createElement('button');
    button.className='plate';
    link.replaceWith(button);button.append(svg);
    wire(row,button,link.title.replace('Illustration — ','Explore '),layers(svg,effects[link.dataset.study]));
  });
  const note=document.querySelector('a.note-preview');
  if(note){
    const row=document.createElement('div');
    const button=document.createElement('button');
    const svg=note.querySelector('svg');
    note.replaceWith(row);row.className='note-preview';
    button.className='note-art';note.className='note-copy';
    button.append(svg);row.append(button,note);
    wire(row,button,'Move the sun over the ridges',landscape(svg));
  }
})();
