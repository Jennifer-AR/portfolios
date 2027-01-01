/* mobile sheet */
const menuBtn=document.querySelector('.menu-btn'),sheet=document.querySelector('.sheet');
if(menuBtn&&sheet){menuBtn.addEventListener('click',()=>{const o=sheet.classList.toggle('open');menuBtn.textContent=o?'close':'menu';});}

/* scroll reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* videos keep playing */
document.querySelectorAll('video[autoplay]').forEach(v=>{
  const go=()=>{const p=v.play();if(p&&p.catch)p.catch(()=>{});};
  go();['loadeddata','canplay'].forEach(e=>v.addEventListener(e,go));
});

/* home carousel */
(()=>{
  const root=document.querySelector('[data-carousel]');if(!root)return;
  const slides=[...root.querySelectorAll('.slide')],n=slides.length;
  const count=document.querySelector('.cap-count'),title=document.querySelector('.cap-title'),cat=document.querySelector('.cap-cat'),link=document.querySelector('.cap-link');
  const ticks=[...document.querySelectorAll('.ticks button')];
  let idx=0,timer;
  const cw=()=>slides[0].getBoundingClientRect().width/ (slides[0].dataset.s||1);
  function layout(){
    const w=parseFloat(getComputedStyle(root).getPropertyValue('--cw'))||0;
    const width=slides[0].offsetWidth,step=width*1.0;
    slides.forEach((s,i)=>{
      let o=((i-idx+n+n/2)%n)-n/2;o=Math.round(o);const a=Math.abs(o);
      const sc=o===0?1:Math.max(.55,.8-(a-1)*.12);
      s.style.transform=`translate(-50%,-50%) translateX(${o*step}px) scale(${sc})`;
      s.style.filter=o===0?'none':`blur(${5+a*3}px)`;
      s.style.opacity=a>2?0:o===0?1:a===1?.78:.4;
      s.style.zIndex=10-a;s.style.pointerEvents=a>2?'none':'auto';
    });
    const a=slides[idx];
    title.textContent=a.dataset.title;cat.textContent=a.dataset.cat;link.href=a.getAttribute('href');
    count.textContent=String(idx+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
    ticks.forEach((t,i)=>t.classList.toggle('on',i===idx));
  }
  const go=i=>{idx=(i+n)%n;layout();restart();};
  function restart(){clearInterval(timer);timer=setInterval(()=>go(idx+1),5200);}
  slides.forEach((s,i)=>s.addEventListener('click',e=>{if(i!==idx){e.preventDefault();go(i);}}));
  ticks.forEach((t,i)=>t.addEventListener('click',()=>go(i)));
  addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(idx+1);if(e.key==='ArrowLeft')go(idx-1);});
  let sx=null,moved=0;
  root.addEventListener('pointerdown',e=>{sx=e.clientX;moved=0;});
  addEventListener('pointerup',e=>{if(sx===null)return;const d=e.clientX-sx;if(Math.abs(d)>40)go(idx+(d<0?1:-1));sx=null;});
  let wl=0;root.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Date.now()-wl>500){wl=Date.now();go(idx+(e.deltaX>0?1:-1));}},{passive:true});
  root.addEventListener('mouseenter',()=>clearInterval(timer));root.addEventListener('mouseleave',restart);
  addEventListener('resize',layout);
  window.addEventListener('load',layout);layout();restart();
})();

/* draggable case strip */
document.querySelectorAll('.case-strip, .board').forEach(el=>{
  let down=false,sx=0,sl=0;
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;down=true;sx=e.clientX;sl=el.scrollLeft;el.classList.add('drag');});
  addEventListener('pointerup',()=>{down=false;el.classList.remove('drag');});
  addEventListener('pointermove',e=>{if(down)el.scrollLeft=sl-(e.clientX-sx);});
});

/* audio toggles */
document.querySelectorAll('[data-audio-target]').forEach(b=>{
  const v=document.getElementById(b.dataset.audioTarget);if(!v)return;
  const sync=()=>b.textContent=v.muted?'turn on sound':'mute sound';
  b.addEventListener('click',()=>{v.muted=!v.muted;if(!v.muted)v.play().catch(()=>{});sync();});sync();
});

/* archive: sacrifice opens with sound */
(()=>{const row=document.getElementById('sacrifice-row'),v=document.getElementById('sacrifice-audio-video');if(!row||!v)return;
  row.addEventListener('toggle',()=>{if(row.open){v.muted=false;const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;});}else v.muted=true;});})();

/* wrap media for noise hover-reveal */
(function(){
  var sel='.about .photo, .case-card > img, .case-card > video, .case-card--visual img, .archive-gallery img, .archive-gallery video, .case-hero img, .case-hero video';
  document.querySelectorAll(sel).forEach(function(el){
    var box=el;
    if(!(el.classList.contains('slide')||el.classList.contains('photo'))){
      box=document.createElement('span');box.className='nz';
      el.parentNode.insertBefore(box,el);box.appendChild(el);
    } else el.classList.add('nz');
  });
  if(window.matchMedia('(hover:none)').matches){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('on',e.intersectionRatio>.6)})},{threshold:[.6]});
    document.querySelectorAll('.nz:not(.slide)').forEach(function(n){io.observe(n)});
  }
})();

/* case studies: size each asset by its own proportions (horizontal) */
(function(){
  var strip=document.querySelector('.case-strip, .board'); if(!strip) return;
  var n=0;
  function size(card,r){
    var c=r>=1.7?'sz-wide':r>=1.15?'sz-land':r>=.8?'sz-sq':'sz-port';
    card.classList.add(c);
    if(c==='sz-land'&&(n++%2))card.classList.add('alt');
  }
  [].slice.call(strip.querySelectorAll('.case-card')).forEach(function(card){
    if(card.classList.contains('case-card--copy')||card.classList.contains('case-card--visual'))return;
    var m=card.querySelector('img,video'); if(!m)return;
    var done=false;function go(){if(done)return;done=true;var w=m.naturalWidth||m.videoWidth,h=m.naturalHeight||m.videoHeight;size(card,w&&h?w/h:1.5);}
    if(m.tagName==='IMG'){m.complete&&m.naturalWidth?go():m.addEventListener('load',go);}
    else{m.readyState>=1?go():m.addEventListener('loadedmetadata',go);}
    setTimeout(function(){if(!done){done=true;size(card,1.5);}},2500);
  });
  strip.addEventListener('wheel',function(e){
    if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&strip.scrollWidth>strip.clientWidth){
      var max=strip.scrollWidth-strip.clientWidth;
      if((e.deltaY>0&&strip.scrollLeft<max-1)||(e.deltaY<0&&strip.scrollLeft>0)){strip.scrollLeft+=e.deltaY;e.preventDefault();}
    }
  },{passive:false});
})();

/* intro: ghost grain wipe (home only, once per session) */
(function(){
  if(!document.querySelector('.carousel'))return;
  try{if(sessionStorage.getItem('intro'))return;sessionStorage.setItem('intro','1');}catch(e){}
  var ns='http://www.w3.org/2000/svg';
  var svg='<svg width="0" height="0" style="position:absolute"><filter id="dither" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="na"/><feComposite in="SourceGraphic" in2="na" operator="arithmetic" k1="0" k2="6" k3="-3" k4="-1"/></filter></svg>';
  document.body.insertAdjacentHTML('beforeend',svg+'<div class="intro"></div><div class="intro-txt"><div>Jennifer Alexander<small>design portfolio</small></div></div>');
  var i=document.querySelector('.intro'),t=document.querySelector('.intro-txt');
  function end(){i.classList.add('done');t.classList.add('done');}
  i.addEventListener('animationend',end);
  i.addEventListener('click',end);
  setTimeout(end,6000);
})();

/* WORK PAGE: thumbnails scatter then gather; covers rise in with a bottom-up wipe (Paparazza reference) */
(function(){
  var col=document.querySelector('.wk-col');if(!col||!window.Element||!Element.prototype.animate)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var EASE='cubic-bezier(.22,1,.36,1)',WIPE='cubic-bezier(.77,0,.18,1)';
  var ths=[].slice.call(document.querySelectorAll('.wk-th .th')),W=innerWidth,H=innerHeight;
  /* from the reference: the row fades up from slightly below as a staircase wave, left to right, then the caption fades in */
  ths.forEach(function(t,i){
    t.style.willChange='transform';
    var a=t.animate([
      {transform:'translate3d(0,'+(150+i*16)+'px,0)'},
      {transform:'translate3d(0,0,0)'}
    ],{duration:1300,delay:250+i*45,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
    a.onfinish=function(){t.style.willChange=''};
  });
  var cap=document.querySelector('.wk-cap');
  if(cap)cap.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:900,delay:250+ths.length*45+700,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
  /* first big cover slides UP from the bottom (Paparazza style) */
  var first=document.querySelector('.wk-it .im');
  if(first){
    first.style.clipPath='inset(100% 0 0 0)';
    var fi=first.querySelector('img'),D=700;
    var c=first.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)'}],{duration:1600,delay:D,easing:'cubic-bezier(.77,0,.18,1)',fill:'both'});
    if(fi)fi.animate([{transform:'translateY(14%) scale(1.12)'},{transform:'none'}],{duration:1900,delay:D,easing:'cubic-bezier(.77,0,.18,1)',fill:'backwards'});
    c.onfinish=function(){first.style.clipPath='';c.cancel()};
  }
})();



/* CASE STUDIES: first heading blurs in letter by letter on load */
(function(){
  var h=document.querySelector('.board .fx-title h1');if(!h||!Element.prototype.animate)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var t=h.textContent,lines=h.innerHTML.split(/<br\s*\/?>/i).map(function(l){return l.replace(/<[^>]*>/g,'')});
  h.setAttribute('aria-label',t);
  h.innerHTML=lines.map(function(line){return line.split(' ').map(function(w){return '<span style="white-space:nowrap" aria-hidden="true">'+w.split('').map(function(c){return '<span class="bl" style="display:inline-block">'+c+'</span>'}).join('')+'</span>'}).join(' ')}).join('<br>');
  [].forEach.call(h.querySelectorAll('.bl'),function(u){
    u.animate([{opacity:0,filter:'blur(14px)'},{opacity:1,filter:'blur(0)'}],{duration:1000,delay:250+Math.random()*750,easing:'ease-out',fill:'backwards'});
  });
})();

/* CASE STUDIES: end-of-board project row — hover updates the caption, default is the next project */
(function(){
  var row=document.querySelector('.fx-row');if(!row)return;
  var ths=[].slice.call(row.querySelectorAll('.th')),n=row.querySelector('.fr-cap b'),t=row.querySelector('.fr-cap span');
  var def=ths.filter(function(a){return a.classList.contains('on')})[0];
  function show(a){ths.forEach(function(b){b.classList.toggle('on',b===a)});n.textContent=a===def?'Next project':a.dataset.n;t.textContent=a.dataset.name}
  ths.forEach(function(a){a.addEventListener('mouseenter',function(){show(a)})});
  row.addEventListener('mouseleave',function(){show(def)});
})();

/* SITE INTRO — runs once per session on whatever page is opened first.
   Uses the pattern frames exactly as drawn (dark line art on off-white). The calm "open circle" patterns
   carry the two caption scenes; the heavy "burst" frames only play as quick transitions between them
   (opening, middle, exit). Frame numbers below are file numbers in intro/ (f00 = Desktop 75, f01 = 77, f02 = 78 ...). */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  try{if(sessionStorage.getItem('introPlayed'))return;sessionStorage.setItem('introPlayed','1')}catch(e){}
  var N=53,IW=1600,IH=867;
  var BG='#fcfdfd',INK='#0b0d10';  /* BG matches the frames' own off-white */
  /* [time(s), frame] — the pattern glides between these frames */
  var KEYS=[[0,7],[1.8,10],[4.0,11],[4.8,13],[5.2,14],[7.0,18],[7.4,20],[8.8,25],[9.8,28]]; /* file idx = Desktop number - 76 */
  var SC=[
    {t:.2, d1:250, d2:1000,l1:'Jennifer Alexander',l2:'Graphic designer'},
    {t:5.6,d1:900, d2:1650,l1:'Specializes in',l2:'Motion, web and editorial design'}
  ],END=10.8;
  var root=document.createElement('div');root.id='intro';
  root.style.setProperty('--bg',BG);root.style.setProperty('--ink',INK);root.style.backgroundColor=BG;
  root.innerHTML='<canvas></canvas><div class="in-txt"><h2 class="l1"></h2><p class="l2"></p></div><button class="in-skip" type="button">Skip</button>';
  document.body.appendChild(root);document.documentElement.style.overflow='hidden';
  var cv=root.querySelector('canvas'),cx=cv.getContext('2d'),l1=root.querySelector('.l1'),l2=root.querySelector('.l2');
  var dpr=Math.min(window.devicePixelRatio||1,1.5);
  function size(){cv.width=Math.round(innerWidth*dpr);cv.height=Math.round(innerHeight*dpr)}size();addEventListener('resize',size);
  var imgs=[],loaded=0,FIRST=7,LAST=28,want=LAST-FIRST+1;
  for(var i=FIRST;i<=LAST;i++){(function(i){var im=new Image();im.onload=im.onerror=function(){loaded++};im.src='./intro/f'+(i<10?'0':'')+i+'.webp';imgs[i]=im})(i)}
  function c(x){return Math.max(0,Math.min(1,x))}
  function sm(x){x=c(x);return x*x*(3-2*x)}
  function ease(x){return 1-Math.pow(1-x,3)}
  function pAt(t){
    if(t<=KEYS[0][0])return KEYS[0][1];
    for(var k=1;k<KEYS.length;k++){if(t<=KEYS[k][0]){var a=KEYS[k-1],b=KEYS[k];return a[1]+(b[1]-a[1])*sm((t-a[0])/(b[0]-a[0]))}}
    return KEYS[KEYS.length-1][1];
  }
  function layer(p,grow){
    var a=Math.floor(p),f=p-a;
    cx.save();cx.translate(cv.width/2,cv.height/2);cx.scale(grow,grow);cx.translate(-cv.width/2,-cv.height/2);
    [[a,1],[Math.min(LAST,a+1),f]].forEach(function(q){
      var im=imgs[q[0]];if(!im||!im.complete||!im.naturalWidth||q[1]<=0)return;
      var s=Math.max(cv.width/IW,cv.height/IH),w=IW*s,h=IH*s;cx.globalAlpha=q[1];cx.drawImage(im,(cv.width-w)/2,(cv.height-h)/2,w,h)});
    cx.restore();cx.globalAlpha=1;
  }
  function render(t){
    cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='source-over';cx.clearRect(0,0,cv.width,cv.height);
    layer(pAt(t),1.34+.03*sm(t/END));   /* base size, slightly oversized so the edges of the frames never show */
    cv.style.opacity=ease(c(t/.9))*(1-sm((t-8.4)/2.0));   /* the pattern dissolves into the page's white before the overlay lifts, so there is no hard cut */
  }
  var done=false,t0=0,cur=-1,timers=[],begun=false;
  function say(s){
    l1.textContent=s.l1;l2.textContent=s.l2;
    var E='cubic-bezier(.22,1,.36,1)';
    l1.animate([{opacity:0,filter:'blur(16px)'},{opacity:1,filter:'blur(0)'}],{duration:1100,delay:s.d1,easing:E,fill:'both'});
    l2.animate([{opacity:0,filter:'blur(8px)'},{opacity:.7,filter:'blur(0)'}],{duration:1000,delay:s.d2,easing:E,fill:'both'});
    timers.push(setTimeout(function(){
      l1.animate([{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(10px)'}],{duration:520,fill:'forwards'});
      l2.animate([{opacity:.7},{opacity:0}],{duration:420,fill:'forwards'});
    },3400));
  }
  function finish(){
    if(done)return;done=true;timers.forEach(clearTimeout);
    var a=root.animate([{opacity:1},{opacity:0}],{duration:700,easing:'ease',fill:'forwards'});
    a.onfinish=function(){root.remove();document.documentElement.style.overflow=''};
  }
  root.addEventListener('click',finish);addEventListener('keydown',function(e){if(e.key==='Escape')finish()});
  function frame(now){
    if(done)return;
    if(!begun){if(loaded>=want||now>3000){begun=true;t0=now}else{requestAnimationFrame(frame);return}}
    var t=(now-t0)/1000,si=-1;SC.forEach(function(s,k){if(t>=s.t)si=k});
    if(si!==cur&&si>=0){cur=si;say(SC[si])}
    render(t);
    if(t>=END){finish();return}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* WORK PAGE BACKGROUND — the pattern shows through a grainy, dithered ripple that follows the cursor and disperses as it spreads
   (reference: Screen Recording 11.55.38 PM). Uses the same pattern frames as the intro. Work page only. */
(function(){
  if(!document.body.classList.contains('wk-page'))return;
  if(window.matchMedia&&(matchMedia('(prefers-reduced-motion:reduce)').matches||!matchMedia('(hover:hover) and (pointer:fine)').matches))return;
  var FR=[10,11,13,14,18,20,25,28],imgs=[],ready=0;   /* calm open-circle frames (file idx = Desktop number - 76) */
  var cv=document.createElement('canvas');cv.id='hs-bg';
  cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;filter:blur(.3px);opacity:0;transition:opacity 1.6s ease';
  document.body.appendChild(cv);
  var cx=cv.getContext('2d'),W=0,H=0,S=1,out,od,data=[],noise;   /* S = css px per dither cell */
  function size(){W=Math.ceil(innerWidth/S);H=Math.ceil(innerHeight/S);cv.width=W;cv.height=H;out=cx.createImageData(W,H);od=out.data;
    noise=new Float32Array(W*H);for(var i=0;i<noise.length;i++)noise[i]=Math.random();
    data=[];prep()}
  function prep(){
    var oc=document.createElement('canvas');oc.width=W;oc.height=H;var ox=oc.getContext('2d');
    FR.forEach(function(f,k){var im=imgs[k];if(!im||!im.naturalWidth){data[k]=null;return}
      var s=Math.max(W/im.naturalWidth,H/im.naturalHeight)*1.25,w=im.naturalWidth*s,h=im.naturalHeight*s;
      var sw=Math.ceil(W/4),sh=Math.ceil(H/4),sc=document.createElement('canvas');sc.width=sw;sc.height=sh;var sx=sc.getContext('2d');
      sx.fillStyle='#fff';sx.fillRect(0,0,sw,sh);sx.drawImage(im,(sw-w/4)/2,(sh-h/4)/2,w/4,h/4);   /* shrink then enlarge = soft, diffused pattern */
      ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high';ox.fillStyle='#fff';ox.fillRect(0,0,W,H);ox.drawImage(sc,0,0,W,H);
      var d;try{d=ox.getImageData(0,0,W,H).data}catch(err){console.warn('home background: cannot read pattern pixels (open the site over http/https, not file://)',err);data[k]=null;return}
      var a=new Float32Array(W*H);
      for(var i=0;i<a.length;i++){var l=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;a[i]=Math.max(0,Math.min(1,(.99-l)/.42))}
      data[k]=a})
  }
  FR.forEach(function(f,k){var im=new Image();im.onload=function(){ready++;if(ready===FR.length){prep();cv.style.opacity=1;console.log('home background ready')}};im.src='./intro/f'+(f<10?'0':'')+f+'.webp';imgs[k]=im});
  size();addEventListener('resize',size);
  var rip=[],mx=-9999,my=-9999,lx=-9999,ly=-9999,lt=0,dist=0,fr=0,have=false;
  addEventListener('mousemove',function(e){
    mx=e.clientX/S;my=e.clientY/S;have=true;var now=performance.now();
    if(lx>-9999){var d=Math.hypot(mx-lx,my-ly);dist+=d*S;
      if(d*S>46&&now-lt>70){rip.push({x:mx,y:my,t:now});if(rip.length>8)rip.shift();lt=now;lx=mx;ly=my}}
    else{lx=mx;ly=my;lt=now}
    fr=Math.floor(dist/700)%FR.length;
  },{passive:true});
  var last=0,dots=[];for(var q=0;q<9;q++)dots.push({x:Math.random(),y:Math.random(),vx:(Math.random()-.5)*.004,vy:(Math.random()-.5)*.004,a:.25+Math.random()*.4});
  function tick(now){
    requestAnimationFrame(tick);
    if(now-last<33||document.hidden)return;last=now;
    var a=data[fr]||data[0];if(!a)return;
    for(var i=0;i<rip.length;i++)if(now-rip[i].t>2600){rip.splice(i,1);i--}
    var k0=have?1:0,n=W*H,p=0,sh=(Math.floor(now/60)*977)%n;   /* noise slides slowly so the grain shimmers and flows */
    for(var y=0;y<H;y++)for(var x=0;x<W;x++,p++){
      if(a[p]<.02){od[p*4+3]=0;continue}   /* nothing to draw where the pattern is blank */
      var m=0;
      if(k0){var dx=x-mx,dy=y-my,r=Math.sqrt(dx*dx+dy*dy)*S;m+=Math.max(0,1-r/260)*.95}   /* soft core under the cursor */
      for(var j=0;j<rip.length;j++){var q=rip[j],age=(now-q.t)/1000,dx2=x-q.x,dy2=y-q.y,R=30+age*190,wd=60+age*70;if(Math.abs(dx2)*S>R+wd||Math.abs(dy2)*S>R+wd)continue;var rr=Math.sqrt(dx2*dx2+dy2*dy2)*S,
        e=Math.max(0,1-Math.abs(rr-R)/wd)*Math.max(0,1-age/2.6);m+=e*1.1}
      var v=a[p]*Math.min(1,m);   /* pattern line darkness x ripple strength */
      var on=v*.78>noise[(p+sh)%n]&&v>.02;   /* never fully solid: grey comes from a mix of dark specks and white gaps */   /* dither: probability of a dot = strength */
      var o=p*4;if(on){od[o]=222;od[o+1]=222;od[o+2]=222;od[o+3]=255   /* fine dark specks -> reads as grey grain */}else{od[o+3]=0}
    }
    cx.putImageData(out,0,0);
    cx.fillStyle='#dedede';
    dots.forEach(function(d){d.x+=d.vx;d.y+=d.vy;if(d.x<0||d.x>1)d.vx*=-1;if(d.y<0||d.y>1)d.vy*=-1;cx.globalAlpha=d.a;cx.fillRect(Math.round(d.x*W),Math.round(d.y*H),1,1)});cx.globalAlpha=1;
  }
  requestAnimationFrame(tick);
})();


/* CASE STUDIES on phones: keep the point only — one sentence per section, no iteration notes */
(function(){
  if(!document.body.classList.contains('board-page')||innerWidth>700)return;
  function first(t){t=t.replace(/\s+/g,' ').trim();var m=t.match(/^.*?[.!?](?=\s|$)/);return m?m[0]:t}
  document.querySelectorAll('.board .stage>.fx-sec .stat').forEach(function(e){e.remove()});
  document.querySelectorAll('.board .stage>.fx-sec, .board .stage>.fx-title').forEach(function(sec){
    var hh=sec.querySelector('h2');if(hh&&/reflect/i.test(hh.textContent))return;sec.querySelectorAll('p.fx-t').forEach(function(p,i){if(i>0){p.remove();return}p.textContent=first(p.textContent)});
  });
})();

/* MOBILE CASE STUDIES: rebuilt single-column layouts */
(function(){
  if(!document.body.classList.contains('board-page')||innerWidth>700)return;
  var f=(location.pathname.split('/').pop()||'').replace('.html','');
  var CS={"going-dark": {"title": "Going Dark", "tags": ["school 5 weeks", "poster & motion design"], "desc": "A poster and motion teaser for Guggenheim's Going Dark: The Contemporary Figure at the Edge of Visibility, centered around erasure.", "blocks": [["i", "gd-a"], ["t", "It was showcased in 2023–24 which arrived amid heightened debates around <b>surveillance, social media exposure, racial justice, and the politics of visibility.</b>"], ["i", "gd-b"], ["t", "The rotunda shaped the system. You never see the whole spiral at once, so the type shouldn't be fully readable from one angle."], ["t", "This project taught me that a designer shouldn't let the viewer be lazy. Striving for a perfect, one-size-fits-all layout is the easy way out. My early iterations had everything visible, but the endless repetition and overload meant nobody knew where to look. The versions that worked gave the viewer a path, and asked them to do a little work to follow it."], ["v", "gd-c"], ["i", "gd-d"], ["v", "gd-e"]], "media": {"gd-a": {"src": "./mob/gd-a.jpg", "w": 92.6, "ar": 1.5049}, "gd-b": {"src": "./mob/gd-b.jpg", "w": 92.6, "ar": 2.1821}, "gd-c": {"src": "./mob/gd-c.jpg", "w": 75.7, "ar": 0.6991, "vid": "./going%20dark/motio-poster.mov"}, "gd-d": {"src": "./mob/gd-d.jpg", "w": 76.0, "ar": 0.7088}, "gd-e": {"src": "./mob/gd-e.jpg", "w": 75.8, "ar": 0.5634, "vid": "./going%20dark/Final%20Going%20Dark.mp4"}}}, "ethics": {"title": "Ethics of Admiration", "tags": ["school 5 weeks", "editorial design"], "desc": "Ethics of Admiration Typography II editorial book project that pairs Claire Dederer’s essay on “Monstrous Men” with Maupassant’s The Necklace to explore how admiration, guilt, and desire overlap.", "blocks": [["v", "eth-1"], ["v", "eth-2"], ["t", "This project taught me how far I can push type before it stops being readable, and that holding back often works better. Next time I'd test the type-as-image earlier."], ["v", "eth-rec"], ["i", "eth-3"], ["v", "eth-4"]], "media": {"eth-1": {"src": "./mob/eth-1.jpg", "w": 92.5, "ar": 1.7721, "vid": "./mob/v/eth-first.mp4", "cover": "./mob/eth-cover1.jpg"}, "eth-2": {"src": "./mob/eth-2.jpg", "w": 92.0, "ar": 1.8027, "vid": "./mob/v/eth-second.mp4", "cover": "./mob/eth-cover2.jpg"}, "eth-3": {"src": "./mob/eth-3.jpg", "w": 90.2, "ar": 1.9366}, "eth-4": {"src": "./mob/eth-4.jpg", "w": 72, "ar": 1.193, "vid": "./mob/v/eth-cover.mp4", "end": "./mob/eth-cover-end.jpg"}, "eth-rec": {"src": "./mob/eth-3.jpg", "w": 92, "ar": 1.18, "vid": "./mob/v/eth-record.mp4"}}}, "phase": {"title": "Phase", "tags": ["school 5 weeks", "web design"], "desc": "Career readiness website and app that helps students achieve their goals and gain clarity on what they want to do in the future.", "blocks": [["h", "User persona"], ["i", "ph-persona"], ["t", "I started from my own experience and asked: why do motivated students still feel lost about internships, money, and life after graduation. After research I realized students hear “network, get experience, have a plan” but don’t know realistic steps to achieve it."], ["v", "ph-v1"], ["v", "ph-v2"], ["t", "This project taught me how to take an overwhelming question, 'What do I do after college?', and break it into small steps that feel doable instead of paralyzing. Designing for two devices also sharpened how I think about hierarchy and pacing. I'm proud of what I built, because it's what I wish I'd had as a student."]], "media": {"ph-persona": {"src": "./mob/ph-persona.jpg", "w": 84.5, "ar": 1.2458}, "ph-v1": {"src": "./mob/ph-v1.jpg", "w": 83.6, "ar": 1.103, "vid": "./mob/v/phase-final-web.mp4"}, "ph-v2": {"src": "./mob/ph-v2.jpg", "w": 88.5, "ar": 0.4642, "vid": "./mob/v/phase-mobile-crop.mp4"}}}, "overthefence": {"title": "Over the Fence", "tags": ["editorial design", "school 5 weeks"], "desc": "Over the Fence is about the American suburb, built around the idea that the grass is always greener on the other side. It moves from the first suburbs to 1950s advertising, sociology, documentary photography and the present to show how the suburb was built and sold.", "blocks": [["i", "of-1"], ["t", "I started with something satirical. However, as the research grew, I realized the facts were strong enough without a punchline, so the book became more informational."], ["i", "of-2"], ["t", "This was one of the most intense projects I've done. Collage and image manipulation are my strength, so editing over 100 photos was exhausting but rewarding."], ["v", "of-3"], ["t", "The final book has six sections. The Other Side covers how the suburb began, from the first settlements outside cities to the writers who shaped the American home. Over the Fence uses aerial photos to show farmland turned into tract housing, from the postwar boom to today. Populuxe looks at how 1950s advertising sold the suburban lifestyle. Bill Owens's Suburbia shows the people who actually lived there, in their own words. The Myth of Suburbia follows Bennett Berger's study of whether moving to the suburbs really changed how people lived. Suburbia of the Present ends with contemporary artists who look back at the suburb's image."]], "media": {"of-1": {"src": "./mob/of-1.jpg", "w": 86.4, "ar": 1.3881}, "of-2": {"src": "./mob/of-2.jpg", "w": 90.5, "ar": 0.423}, "of-3": {"src": "./mob/of-3.jpg", "w": 91.7, "ar": 2.283, "vid": "./mob/v/final-book-c.mp4"}}}, "staticpulse": {"title": "Static Pulse", "tags": ["school 6 weeks", "motion graphics"], "desc": "Static Pulse Agency is a brand and motion identity based on the dance marathons of the 1920s and '30s, told from the side of the promoters who profited from them.", "blocks": [["i", "sp-1"], ["t", "I chose Static Pulse Agency because the agencies and organizers were the only ones who really benefited, taking advantage of the dancers' desperation. After 20 hours or more, dancers fell into delirium. \"Static\" is how that looks from the outside: pixelated and seemingly still, but constantly moving. \"Pulse\" is the repetition and short bursts of energy."], ["v", "sp-2"], ["v", "sp-3"], ["v", "sp-4"], ["t", "This project taught me how important it is to consider the audience of your work and what you want it to communicate. I was so enraptured by my many ideas that I got lost in the design and lost sight of the purpose."], ["v", "sp-5"], ["v", "sp-6"]], "media": {"sp-1": {"src": "./mob/sp-1.jpg", "w": 89.8, "ar": 2.4916}, "sp-2": {"src": "./mob/sp-2.jpg", "w": 90.0, "ar": 1.7865, "vid": "./staticpulse/pixels.mp4"}, "sp-3": {"src": "./mob/sp-3.jpg", "w": 90.1, "ar": 1.7799, "vid": "./staticpulse/static.mp4"}, "sp-4": {"src": "./mob/sp-4.jpg", "w": 89.8, "ar": 1.782, "vid": "./staticpulse/motion_3_2.mp4"}, "sp-5": {"src": "./mob/sp-5.jpg", "w": 89.8, "ar": 2.556, "vid": "./staticpulse/logo-final.mp4"}, "sp-6": {"src": "./mob/sp-6.jpg", "w": 90.3, "ar": 0.5639, "vid": "./mob/v/billboard.mp4"}}}, "counterpoint": {"title": "Counterpoint", "tags": ["brand identity", "school 5 weeks"], "desc": "Counterpoint is a furniture brand centered on lasting relationships between objects, makers, and the people who live with them.", "blocks": [["i", "cp-stack"], ["i", "cp-mark"], ["t", "I created multiple logos because of the idea of modularity."], ["t", "My research, process, and concept were strong, but the visuals didn't match them. Early on I leaned too hard on imagery, that unintentionally looked like a moodboard instead of a furniture brand with real products. Rebuilding the system around concrete assets taught me to put clarity, product, and consistency ahead of my visual preferences."], ["i", "cp-fin"]], "media": {"cp-stack": {"src": "./counterpoint/fig/m/hi-stack.jpg", "w": 74, "ar": 1.639}, "cp-mark": {"src": "./counterpoint/fig/m/hi-mark.jpg", "w": 50, "ar": 1.757}, "cp-fin": {"src": "./counterpoint/fig/m/hi-finals.jpg", "w": 94, "ar": 0.3515}}}};
  var D=CS[f],st=document.querySelector('.board .stage');if(!D||!st)return;
  var ib=document.querySelector('.infobar');if(ib&&ib.parentNode)ib.parentNode.removeChild(ib);
  var m=document.createElement('main');m.className='mcs';
  var h='<div class="mc-tags'+(D.row?' row':'')+'">'+D.tags.map(function(t){return '<span>'+t+'</span>'}).join('')+'</div><h1 class="mc-title">'+D.title+'</h1><p class="mc-t">'+D.desc+'</p>';
  D.blocks.forEach(function(b){
    if(b[0]==='t')h+='<p class="mc-t">'+b[1]+'</p>';
    else if(b[0]==='h')h+='<h2 class="mc-h">'+b[1]+'</h2>';
    else{var x=D.media[b[1]];if(!x)return;
      var w='style="width:'+x.w+'%;aspect-ratio:'+x.ar+'"';
      if(b[0]==='v'&&x.vid&&x.end)h+='<div class="mc-pair two" style="width:'+x.w+'%"><img src="./mob/eth-cover-left.jpg" alt="" loading="lazy"><video class="mc-m" src="'+x.vid+'" autoplay muted loop playsinline webkit-playsinline preload="auto"></video></div>';
      else if(b[0]==='v'&&x.vid&&x.cover)h+='<div class="mc-pair" style="width:'+x.w+'%;aspect-ratio:'+x.ar+'"><img src="'+x.cover+'" alt="" loading="lazy"><video class="mc-m" src="'+x.vid+'" autoplay muted loop playsinline webkit-playsinline preload="auto"></video></div>';
      else if(b[0]==='v'&&x.vid)h+=(/mob\/v\/(phase|final-book|billboard)/.test(x.vid)?'<p class="mc-hint">Tap video to pause</p>':'')+'<video class="mc-m" '+w+' src="'+x.vid+'" poster="'+x.src+'" autoplay muted loop playsinline webkit-playsinline preload="auto"></video>';
      else h+='<img class="mc-m" '+w+' src="'+x.src+'" alt="" loading="lazy">';}
  });
  m.innerHTML=h;
  [].slice.call(st.children).forEach(function(e){e.style.display='none'});
  st.insertBefore(m,st.firstChild);
  var vids=[].slice.call(m.querySelectorAll('video'));
  function go(v,on){if(on){if(v.dataset.man==='1')return;var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()}
  vids.forEach(function(v){
    v.muted=true;v.defaultMuted=true;v.setAttribute('muted','');
    v.addEventListener('click',function(){if(v.paused){v.dataset.man='0';var p=v.play();if(p&&p.catch)p.catch(function(){})}else{v.dataset.man='1';v.pause()}});
    v.addEventListener('canplay',function(){var r=v.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)go(v,true)});
  });
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){go(e.target,e.isIntersecting)})},{threshold:.15});vids.forEach(function(v){io.observe(v)})}
  else vids.forEach(function(v){go(v,true)});
  document.addEventListener('touchstart',function k(){vids.forEach(function(v){var r=v.getBoundingClientRect();if(v.paused&&v.dataset.man!=='1'&&r.bottom>0&&r.top<innerHeight)go(v,true)});document.removeEventListener('touchstart',k)},{passive:true});
  /* title: letter blur-in like desktop */
  (function(){var h=m.querySelector('.mc-title');if(!h||!h.animate)return;var t=h.textContent;h.setAttribute('aria-label',t);
    h.innerHTML=t.split(' ').map(function(w){return '<span style="white-space:nowrap" aria-hidden="true">'+w.split('').map(function(c){return '<span class="bl" style="display:inline-block">'+c+'</span>'}).join('')+'</span>'}).join(' ');
    [].forEach.call(h.querySelectorAll('.bl'),function(u){u.animate([{opacity:0,filter:'blur(14px)'},{opacity:1,filter:'blur(0)'}],{duration:1000,delay:250+Math.random()*750,easing:'ease-out',fill:'backwards'})})})();
  /* next project: same thumbnail strip as the home page, plus a button */
  (function(){var r=st.querySelector('.fx-row');if(!r)return;
    var order=['Going Dark','Static Pulse','Ethics of Admiration','Over the Fence','Counterpoint','Phase'];
    var src={},def=null;[].forEach.call(r.querySelectorAll('.th'),function(a){var n=a.dataset.name;src[n]={href:a.getAttribute('href'),i1:a.querySelector('img:not(.o)').getAttribute('src'),i2:a.querySelector('img.o').getAttribute('src')};if(a.classList.contains('on'))def=n});
    var seq=['Phase','Over the Fence','Static Pulse','Counterpoint','Ethics of Admiration','Going Dark'],ci=seq.indexOf(D.title);
    var names=ci<0?order.filter(function(n){return src[n]}):seq.slice(ci+1).concat(seq.slice(0,ci+1)).filter(function(n){return src[n]});order=names.slice();def=names[0];
    var e=document.createElement('div');e.className='mc-end';
    e.innerHTML='<div class="wk-th">'+names.map(function(n){return '<button type="button" class="th'+(n===def?' on':'')+'" data-n="'+n+'" aria-label="'+n+'"><img src="'+src[n].i1+'" alt=""><img class="o" src="'+src[n].i2+'" alt=""></button>'}).join('')+'</div><div class="wk-cap"><b></b><a class="mc-next">Next project</a></div>';
    var ths=[].slice.call(e.querySelectorAll('.th')),nb=e.querySelector('.wk-cap b'),btn=e.querySelector('.mc-next'),num={};
    order.forEach(function(n,k){num[n]=('0'+(k+1)).slice(-2)+'/'});
    function sel(n){ths.forEach(function(b){b.classList.toggle('on',b.dataset.n===n)});nb.textContent='Selected: '+n;btn.href=src[n].href}
    ths.forEach(function(b){b.addEventListener('click',function(){sel(b.dataset.n)})});
    sel(def);r.style.display='none';m.appendChild(e)})();
})();

/* DARK MODE toggle (desktop) */
(function(){
  var h=document.documentElement,k='ja-theme';
  function get(){try{return localStorage.getItem(k)}catch(e){return null}}
  function set(d){h.classList.toggle('dark',d);try{localStorage.setItem(k,d?'dark':'light')}catch(e){}
    document.querySelectorAll('.themesw button').forEach(function(b){b.classList.toggle('on',(b.dataset.m==='dark')===d)})}
  if(get()==='dark')h.classList.add('dark');
  function mk(){
    var nav=document.querySelector('.site-head nav.r');if(!nav||nav.querySelector('.themesw'))return;
    var w=document.createElement('span');w.className='themesw';
    w.innerHTML='<button type="button" data-m="light" aria-label="Light mode"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><button type="button" data-m="dark" aria-label="Dark mode"><svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></button>';
    w.addEventListener('click',function(e){var b=e.target.closest('button');if(b)set(b.dataset.m==='dark')});
    nav.appendChild(w);set(h.classList.contains('dark'));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mk);else mk();
})();
