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

/* CASE STUDIES on phones: media filter, labels, lighter images */
(function(){
  if(!document.body.classList.contains('board-page')||innerWidth>700)return;
  var f=(location.pathname.split('/').pop()||'').replace('.html','');
  var st=document.querySelector('.board .stage');if(!st)return;
  var ib=document.querySelector('.infobar');if(ib)ib.remove();
  function rm(e){if(e&&e.parentNode)e.parentNode.removeChild(e)}
  function media(){return [].slice.call(st.querySelectorAll(':scope>img,:scope>video'))}
  function src(e){return decodeURI(e.getAttribute('src')||'')}
  function drop(arr){media().forEach(function(e){var s=src(e);if(arr.some(function(k){return s.indexOf(k)>-1}))rm(e)})}
  function keep(arr){media().forEach(function(e){var s=src(e);if(!arr.some(function(k){return s.indexOf(k)>-1}))rm(e)})}
  var SUM={"going-dark": "Going Dark explores works that present and obscure the body at once, so I studied how the exhibition presented itself: suspenseful, blurred, and built around moments of pause. I pushed four poster directions toward illegibility, slicing letters into bands and fading blackletter into the dark, to mirror how easily marginalized people get overlooked. The rotunda shaped the system, since you never see the whole spiral at once. This project taught me that a designer shouldn't let the viewer be lazy. The versions that worked gave people a path and asked them to do a little work to follow it.", "phase": "Phase began with a question from my own experience: why do motivated students still feel lost about internships, money, and life after graduation? After reviewing job-search anxiety and access data and comparing existing career apps, I found students hear “network, get experience, have a plan” without knowing the realistic steps. I designed a website and app that bring students in with relatable quotes, then break the overwhelming question of what comes after college into small, doable steps. Next time I’d design both devices at once so their visual systems feel more unified.", "overthefence": "Over the Fence is an editorial book about how the American suburb was sold as the ideal life and how far that image was from reality. I began with Ebenezer Howard’s Garden City diagrams, then narrowed my research to one source per section, from suburban histories and 1950s advertising to Bill Owens’s photography and contemporary artists. Instead of imitating period magazines, I relied on photography to build my own visual style across six sections. My professor praised the research and grid, so next time I’d keep the scope tighter and iterate more within the system.", "staticpulse": "Static Pulse Agency is built around the dance marathons of the 1920s and ’30s, where couples danced for weeks during the Depression while promoters sold their exhaustion as entertainment. “Static” is how delirious dancers look from the outside, pixelated and seemingly still but constantly moving, and “pulse” is the repetition and short bursts of energy. I made a logo system, then a promotional teaser and a billboard that grabs attention without sound. This project taught me to keep the audience and purpose in view, because I almost got lost in my own ideas.", "counterpoint": "Counterpoint is a furniture brand centered on lasting relationships between objects, makers, and the people who live with them. After studying competitors from niche studios to DTC sites, I found furniture no longer feels like an extension of someone’s taste, so I built a warm, collaborative identity around a modular wordmark and tested it through rounds of deliverables. My research and concept were strong, but early visuals leaned on borrowed editorial imagery and read like a moodboard. Rebuilding around concrete assets taught me to put clarity, product, and consistency ahead of my visual preferences.", "ethics": "Ethics of Admiration pairs two texts in one book. After studying Emigre’s layered, overlapping type, I planned to print on vellum to carry themes of fragility and distortion. Giving each text its own grid got messy and hid the contrast I wanted, so I switched to one shared grid and let type separate the voices: sharp, condensed faces for Monstrous Men and a softer serif with cursive for The Necklace. This project taught me how far I can push type before it stops being readable, and that holding back often works better."};
  if(SUM[f]){
    var secs=st.querySelectorAll(':scope>.fx-sec');var first=secs[0];
    var d=document.createElement('div');d.className='a fx-sec';d.innerHTML='<p class="fx-t"></p>';d.firstChild.textContent=SUM[f];
    if(first)st.insertBefore(d,first);else st.appendChild(d);
    secs.forEach(rm);
  }
  if(f==='going-dark'){keep(['gugg.jpg','final.jpg','Final Going Dark'])}
  if(f==='phase'){
    keep(['phase-final-web','phase-mobile-crop']);
    st.querySelectorAll('.pc').forEach(rm);
  }
  if(f==='overthefence'){keep(['final-book'])}
  if(f==='staticpulse'){
    var v1=document.getElementById('logoV');rm(v1);
    keep(['research.jpg','logo-final','teaser','billboard']);
  }
  if(f==='counterpoint'){
    drop(['logoiter','finallogo','round1','round2','final.jpg','f4.jpg','f5.jpg','f6.jpg','poster-1','poster-2','poster-3']);
    rm(document.getElementById('car2'));
    var anchor=media()[0];
    ['logos','finals'].forEach(function(n){
      var im=document.createElement('img');im.className='a';im.alt='Counterpoint';im.loading='lazy';
      im.src='./counterpoint/fig/m/'+n+'.png';st.insertBefore(im,anchor||null);
    });
  }
  if(f==='ethics'){
    media().filter(function(e){return e.tagName==='IMG'||src(e).indexOf('first-edition')>-1}).forEach(rm);
    rm(document.getElementById('car'));
  }
  /* videos: show a first frame and play when scrolled into view (the desktop observer is tied to the sideways board) */
  var vids=[].slice.call(st.querySelectorAll('video'));
  vids.forEach(function(v){
    v.muted=true;v.defaultMuted=true;v.loop=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';
    var s=v.getAttribute('src');if(s&&s.indexOf('#t=')<0)v.setAttribute('src',s+'#t=0.1');
    v.addEventListener('click',function(){if(v.paused){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()});
  });
  function go(v,on){if(on){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()}
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){go(e.target,e.isIntersecting)})},{threshold:.2});
    vids.forEach(function(v){io.observe(v)});
  }else vids.forEach(function(v){go(v,true)});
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
