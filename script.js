(function(){
var S=JSON.parse(document.getElementById('state').textContent),$=function(i){return document.getElementById(i)},app=$('app'),au=$('au'),opened=false,tm,revealObserver,pageMode='countdown',typingTimer,stageTimer,typingGeneration=0;
var P=normalizePhotos({title:S.mem.title,hint:S.mem.hint,months:S.mem.items.map(function(item){return{month:item.m,photos:item.img?[{url:item.img,alt:item.m}]:[]}})});
var H='<svg class="hrt" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 4.5 6.3 4.5c2.1 0 3.7 1.1 5.7 3.3 2-2.2 3.6-3.3 5.7-3.3 3.6 0 5.4 3.9 3.9 7.3C19.5 16.4 12 21 12 21z"/></svg>';
function e(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function br(t){return e(t).replace(/\n/g,'<br>')}
function p2(n){return n<10?'0'+n:''+n}
function normalizePhotos(data){
 if(!data||typeof data.title!=='string'||typeof data.hint!=='string'||!Array.isArray(data.months))throw new Error('Photo JSON needs a title, hint, and months array.');
 return{title:data.title,hint:data.hint,months:data.months.map(function(month){
  if(!month||typeof month.month!=='string'||!Array.isArray(month.photos))throw new Error('Every month needs a month name and photos array.');
  return{month:month.month,photos:month.photos.map(function(photo){
   if(!photo||typeof photo.url!=='string')throw new Error('Every photo needs a URL string.');
   return{url:photo.url,alt:typeof photo.alt==='string'?photo.alt:month.month};
  })};
 })};
}
function photoUrlIsAllowed(url){return /^(https?:\/\/|data:image\/|\/_blob\/|\/(?!\/)|\.{1,2}\/|[^:/?#]+(?:\/|$))/i.test(url)}
async function loadPhotos(){
 if(location.protocol!=='file:'){
  try{
   var response=await fetch(new URL('photos.json',document.baseURI),{cache:'no-store'});
   if(!response.ok)throw new Error('Could not load photos.json (HTTP '+response.status+').');
   P=normalizePhotos(await response.json());return;
  }catch(error){console.warn('Could not load photos.json; using embedded photo data.',error)}
 }
 var embedded=$('photos-data');
 if(embedded){try{P=normalizePhotos(JSON.parse(embedded.textContent))}catch(error){console.error('Embedded photo data is invalid; using page defaults.',error)}}
}
function paintPhotoCards(){
 var cards=app.querySelectorAll('.polas .pola');
 cards.forEach(function(card,index){
  var month=P.months[index],old=card.querySelector('.ph'),strip=document.createElement('div');
  strip.className='month-photos';
  var photos=month.photos.filter(function(photo){return photo.url&&photoUrlIsAllowed(photo.url)});
  if(!photos.length)photos=[{url:'',alt:month.month}];
  photos.forEach(function(photo){
   var frame=document.createElement('div');frame.className='ph';
   if(photo.url){var image=document.createElement('img');image.src=photo.url;image.alt=photo.alt||month.month;frame.appendChild(image)}
   else{var label=document.createElement('span');label.textContent='Photo coming soon';frame.appendChild(label)}
   strip.appendChild(frame);
  });
  old.replaceWith(strip);
  card.querySelector('.m').textContent=month.month;
 });
}
function addVideoSection(){
 var page=$('page-content'),section=document.createElement('section');
 section.className='video-section';
 section.innerHTML='<h2 class="script">Moments in Motion</h2><p class="hint">Two little memories, ready to replay.</p><div class="video-grid"><figure class="video-card"><video controls playsinline preload="metadata" aria-label="First memory video"><source src="images/1.mp4" type="video/mp4">Your browser does not support MP4 video.</video><figcaption>Moment 1</figcaption></figure><figure class="video-card"><video controls playsinline preload="metadata" aria-label="Second memory video"><source src="images/2.mp4" type="video/mp4">Your browser does not support MP4 video.</video><figcaption>Moment 2</figcaption></figure></div>';
 page.insertBefore(section,page.querySelector('.letter').parentNode);
}
function openIt(){opened=true;var g=$('gate');if(g){g.classList.add('open');setTimeout(function(){g.remove()},1000)}document.body.classList.remove('locked');var stage=$('countdown-screen');if(stage)stage.classList.add('is-active');window.scrollTo(0,0);if(pageMode==='countdown'&&!tm){tick();if(pageMode==='countdown')tm=setInterval(tick,1000)}}
function animateSections(){
 var sections=app.querySelectorAll('.page-content section');
 if(revealObserver)revealObserver.disconnect();
 if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window)){
  sections.forEach(function(section){section.classList.add('is-visible')});
  return;
 }
 revealObserver=new IntersectionObserver(function(entries,observer){
  entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}});
 },{threshold:.12});
 sections.forEach(function(section){section.classList.add('reveal');revealObserver.observe(section)});
}
function typeLine(node,text,done,generation){
 var chars=Array.from(text),index=0,delay=matchMedia('(prefers-reduced-motion:reduce)').matches?24:65;
 node.classList.add('typing');
 function next(){
  if(generation!==typingGeneration)return;
  if(index>=chars.length){node.classList.remove('typing');done();return}
  node.textContent+=chars[index++];typingTimer=setTimeout(next,delay);
 }
 next();
}
function typeGreeting(){
 var first=$('hero-title-text'),second=$('hero-birthday-text');
 if(!first||!second)return;
 clearTimeout(typingTimer);
 var generation=++typingGeneration;
 first.textContent='';second.textContent='';
 typeLine(first,S.hero.l1,function(){
  typeLine(second,S.hero.l2,function(){
   if(generation!==typingGeneration)return;
   pageMode='complete';
   $('page-content').hidden=false;
   requestAnimationFrame(animateSections);
  },generation);
 },generation);
}
function startGreeting(){
 if(pageMode!=='countdown')return;
 pageMode='typing';clearInterval(tm);
 var stage=$('countdown-screen'),skip=$('skip-countdown');
 if(skip)skip.hidden=true;
 if(stage)stage.classList.add('is-leaving');
 stageTimer=setTimeout(function(){
  if(pageMode!=='typing')return;
  if(stage)stage.hidden=true;
  $('greeting-screen').hidden=false;
  typeGreeting();
 },350);
}
function render(){
 S.mem.title=P.title;S.mem.hint=P.hint;
 S.mem.items=P.months.map(function(month){return{m:month.month,img:month.photos.length?month.photos[0].url:''}});
 var c=S.cover,h=S.hero,d=S.cd,m=S.mem,l=S.letter,s=S.song;
 clearInterval(tm);clearTimeout(typingTimer);clearTimeout(stageTimer);typingGeneration++;
 app.innerHTML=(opened?'':'<div class="gate" id="gate" role="dialog" aria-label="'+e(c.btn)+'"><small>'+e(c.kicker)+'</small><h1 class="script">'+e(c.title)+'</h1><button class="gbtn" id="gopen" type="button">'+H+e(c.btn)+'</button></div>')
 +'<main><section class="countdown-screen" id="countdown-screen"><div class="yr">'+e(String(new Date(d.date).getFullYear()||''))+'</div><div class="sub">NEW YEAR</div><h1 class="script">Countdown</h1><div class="cd" role="timer" aria-label="Countdown to the new year"><div><b id="d">00</b><span>DAYS</span></div><div><b id="h">00</b><span>HOURS</span></div><div><b id="m">00</b><span>MINUTES</span></div><div><b id="s">00</b><span>SECONDS</span></div></div><p class="note" id="cdnote">'+e(d.note)+'</p><p class="script party" id="fin" hidden>'+e(d.final)+'</p><button class="skip-btn" id="skip-countdown" type="button" aria-label="Skip countdown and show greeting">Skip countdown</button></section>'
 +'<section class="hero" id="greeting-screen" hidden><h1 class="script"><span id="hero-title-text"></span></h1><h2 class="script bday"><span id="hero-birthday-text"></span> '+H+'</h2><p>'+e(h.tag)+'</p></section>'
 +'<div class="page-content" id="page-content" hidden><section><h2 class="script">'+e(m.title)+'</h2><p class="hint">'+e(m.hint)+'</p><div class="polas">'+m.items.map(function(x){return '<div class="pola"><div class="ph">'+(/^(\/_blob\/|https:)/.test(x.img)?'<img src="'+e(x.img)+'" alt="'+e(x.m)+'">':'<span>Photo coming soon</span>')+'</div><div class="m">'+e(x.m)+'</div></div>'}).join('')+'</div></section>'
 +'<section><div class="letter"><svg class="bow" viewBox="0 0 150 150" aria-hidden="true"><path d="M0 40 L100 0 L150 0 L40 150 L0 150Z" fill="#c92d73" opacity=".92"/><path d="M52 40 C20 8 8 52 40 62 C52 68 60 56 52 40Z" fill="#e0558f"/><path d="M60 52 C70 18 108 22 96 52 C90 66 66 66 60 52Z" fill="#d6407f"/><rect x="48" y="38" width="26" height="26" rx="8" fill="#a31f5c"/></svg><svg class="rib" viewBox="0 0 120 120" aria-hidden="true"><path d="M120 10 C80 40 110 70 60 120 L120 120Z" fill="#c92d73" opacity=".92"/></svg><p>'+br(l.text)+' '+H.replace('class="hrt"','class="hrt" style="width:.9em;height:.9em;fill:#e0558f;filter:none"')+'</p><span class="sign">'+e(l.sign)+'</span></div></section>'
 +'<section><p class="sub" style="margin-bottom:0">'+e(s.label)+'</p><div class="player"><div class="art" aria-hidden="true">'+(/^(\/_blob\/|https:)/.test(s.img)?'<img src="'+e(s.img)+'" alt="">':'🧸')+'</div><div class="pi"><h3>'+e(s.title)+'</h3><small>'+e(s.sub)+'</small><div class="bar"><i id="pg"></i></div><div class="ctl"><button class="btn" id="play" type="button">Play</button></div></div></div></section></div></main>';
 paintPhotoCards();
 addVideoSection();
 if(!s.img){var art=app.querySelector('.art'),cover=document.createElement('img');cover.src='images/musice.jpeg';cover.alt='Song cover';art.textContent='';art.appendChild(cover)}
 if($('gopen'))$('gopen').onclick=openIt;
 $('skip-countdown').onclick=startGreeting;
 if(s.src&&au.getAttribute('src')!==s.src)au.src=s.src;
 $('play').textContent=au.paused?'Play':'Pause';
 $('play').onclick=function(){if(!au.getAttribute('src')&&!au.src)return;au.paused?au.play():au.pause()};
 if(pageMode==='countdown'){if(opened){$('countdown-screen').classList.add('is-active');tick();if(pageMode==='countdown')tm=setInterval(tick,1000)}}
 else if(pageMode==='typing'){ $('countdown-screen').hidden=true;$('greeting-screen').hidden=false;typeGreeting() }
 else{$('countdown-screen').hidden=true;$('greeting-screen').hidden=false;$('hero-title-text').textContent=h.l1;$('hero-birthday-text').textContent=h.l2;$('page-content').hidden=false;animateSections()}
}
au.onplay=function(){if($('play'))$('play').textContent='Pause'};au.onpause=function(){if($('play'))$('play').textContent='Play'};
au.ontimeupdate=function(){if($('pg')&&au.duration)$('pg').style.width=(au.currentTime/au.duration*100)+'%'};
var boost=false;
function tick(){var end=new Date(S.cd.date).getTime();if(!$('d')||isNaN(end))return;
 var t=Math.max(0,end-Date.now()),s=Math.floor(t/1000);
 $('d').textContent=p2(Math.floor(s/86400));$('h').textContent=p2(Math.floor(s%86400/3600));$('m').textContent=p2(Math.floor(s%3600/60));$('s').textContent=p2(s%60);
 if(t===0){$('cdnote').textContent=S.cd.done;$('fin').hidden=false;boost=true;startGreeting()}}
// confetti
var cv=$('fx'),cx=cv.getContext('2d'),W,Hh,ps=[],cols=['#e8c987','#fff4f8','#ff7eb3','#b9a27a','#ffffff'];
function rs(){W=cv.width=innerWidth;Hh=cv.height=innerHeight}rs();addEventListener('resize',rs);
function mk(y){return{x:Math.random()*W,y:y,w:2+Math.random()*5,h:6+Math.random()*10,v:.4+Math.random()*1.2,r:Math.random()*6,vr:(Math.random()-.5)*.06,c:cols[Math.random()*cols.length|0],a:.35+Math.random()*.55}}
for(var i=0;i<70;i++)ps.push(mk(Math.random()*innerHeight));
var motionScale=matchMedia('(prefers-reduced-motion:reduce)').matches?0.25:1;
(function draw(){cx.clearRect(0,0,W,Hh);if(boost&&ps.length<260)ps.push(mk(-10),mk(-10));
 ps.forEach(function(q,i){q.y+=q.v*motionScale;q.r+=q.vr*motionScale;q.x+=Math.sin(q.r)*.4*motionScale;if(q.y>Hh+14)ps[i]=mk(-14);cx.save();cx.globalAlpha=q.a;cx.translate(q.x,q.y);cx.rotate(q.r);cx.fillStyle=q.c;cx.fillRect(-q.w/2,-q.h/2,q.w,q.h);cx.restore()});
 requestAnimationFrame(draw)})();

loadPhotos().then(function(){render()});
})();
