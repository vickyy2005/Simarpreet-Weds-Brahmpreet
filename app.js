const $=s=>document.querySelector(s);document.body.classList.add('locked');
const audio=$('#audio');async function playMusic(){try{await audio.play();$('#music').setAttribute('aria-label','Pause background music');$('#music span').textContent='Music on'}catch{$('#music span').textContent='Music off'}}
$('#begin').onclick=()=>{$('#gate').classList.add('closed');$('#gate').inert=true;document.body.classList.remove('locked');$('.hero h1').focus({preventScroll:true});playMusic();syncAutoScroll()};
$('#music').onclick=()=>{if(audio.paused)playMusic();else{audio.pause();$('#music').setAttribute('aria-label','Play background music');$('#music span').textContent='Music off'}};
const captions=['Where it all began','A moment, just us','Where our hearts meet','Together is a beautiful place','Under the city lights','Our everyday kind of magic','A lifetime of celebrations'];let photo=0;
const track=$('.gallery-track'),mobileGallery=matchMedia('(max-width:600px)');
const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
const basePosition=()=>mobileGallery.matches?3:4;
function slotWidth(){return $('.gallery').clientWidth/(mobileGallery.matches?1:3)}
function baseX(){return -(basePosition()-(mobileGallery.matches?0:1))*slotWidth()}
let scrollOffset=0,lastSlotW=0,lastRoundedSlot=-1,rafId=null,lastFrameTime=0,galleryInView=false,isHovered=false,isTouching=false;
const SLOTS_PER_SECOND=0.4;

function updateGalleryVisibility(currentSlot){
  const startIdx=Math.floor(currentSlot+(mobileGallery.matches?0:-1));
  const endIdx=Math.ceil(currentSlot+(mobileGallery.matches?0:1));
  const activeIdx=((Math.round(currentSlot)-3)%7+7)%7;
  if(activeIdx!==photo){
    photo=activeIdx;
    $('#photo-count').textContent=`${String(photo+1).padStart(2,'0')} / 07`;
  }
  [...track.children].forEach((card,index)=>{
    const inView=index>=startIdx&&index<=endIdx;
    card.tabIndex=inView?0:-1;
    card.setAttribute('aria-hidden',String(!inView));
  });
}

function renderGalleryTransform(){
  const w=slotWidth();
  if(!w)return;
  const loopW=7*w;
  scrollOffset=((scrollOffset%loopW)+loopW)%loopW;
  const x=baseX()-scrollOffset;
  track.style.transform=`translate3d(${x}px,0,0)`;
  const currentSlot=basePosition()+scrollOffset/w;
  const rounded=Math.round(currentSlot);
  if(rounded!==lastRoundedSlot){
    lastRoundedSlot=rounded;
    updateGalleryVisibility(currentSlot);
  }
}

function gallery(){
  const tilts=[-1.2,.8,-.6,1.1,-.9,.7,-.5];
  for(let index=0;index<14;index++){
    const i=(index-3+7)%7,b=document.createElement('button');
    b.className='photo';b.dataset.photo=String(i);b.style.setProperty('--print-tilt',`${tilts[i]}deg`);
    b.setAttribute('aria-label',`Open photograph ${i+1}: ${captions[i]}`);
    const img=new Image();img.src=`assets/moment-${i+1}.jpg`;img.alt=`Simarpreet and Brahmpreet — ${captions[i]}`;img.draggable=false;img.width=500;img.height=500;
    const caption=document.createElement('span');caption.textContent=captions[i];b.append(img,caption);
    b.onclick=()=>{
      $('#lightbox img').src=img.src;$('#lightbox img').alt=img.alt;$('#lightbox-caption').textContent=caption.textContent;
      $('#lightbox').showModal();syncAutoScroll();
    };
    track.append(b);
  }
  lastSlotW=slotWidth();
  renderGalleryTransform();
}

function shouldAutoScroll(){
  const lb=$('#lightbox');
  return galleryInView&&!document.hidden&&!document.body.classList.contains('locked')&&!isHovered&&!isTouching&&(!lb||!lb.open);
}

function scrollStep(now){
  if(!shouldAutoScroll()){rafId=null;lastFrameTime=0;return}
  if(lastFrameTime){
    const dt=Math.min((now-lastFrameTime)/1000,0.05);
    const w=slotWidth();
    if(w){
      scrollOffset+=w*SLOTS_PER_SECOND*dt;
      renderGalleryTransform();
    }
  }
  lastFrameTime=now;
  rafId=requestAnimationFrame(scrollStep);
}

function syncAutoScroll(){
  if(shouldAutoScroll()){
    if(!rafId){lastFrameTime=0;rafId=requestAnimationFrame(scrollStep)}
  }else if(rafId){
    cancelAnimationFrame(rafId);rafId=null;lastFrameTime=0;
  }
}

new ResizeObserver(()=>{
  const w=slotWidth();
  if(lastSlotW&&w)scrollOffset=scrollOffset*(w/lastSlotW);
  lastSlotW=w;lastRoundedSlot=-1;
  renderGalleryTransform();
}).observe($('.gallery'));

$('#close-photo').onclick=()=>{$('#lightbox').close();syncAutoScroll()};
$('#lightbox').onclick=e=>{if(e.target===$('#lightbox')){$('#lightbox').close();syncAutoScroll()}};
$('#lightbox').addEventListener('close',syncAutoScroll);

const galleryWrap=$('.gallery');
if(galleryWrap){
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      galleryInView=entries[0].isIntersecting;
      syncAutoScroll();
    },{threshold:0.2}).observe(galleryWrap);
  }else{
    galleryInView=true;
  }
  galleryWrap.addEventListener('mouseenter',()=>{isHovered=true;syncAutoScroll()});
  galleryWrap.addEventListener('mouseleave',()=>{isHovered=false;syncAutoScroll()});
  let touchStartX=0,touchStartOffset=0;
  galleryWrap.addEventListener('touchstart',e=>{
    touchStartX=e.touches[0].clientX;
    touchStartOffset=scrollOffset;
    isTouching=true;syncAutoScroll();
  },{passive:true});
  galleryWrap.addEventListener('touchmove',e=>{
    if(!isTouching)return;
    scrollOffset=touchStartOffset+(touchStartX-e.touches[0].clientX);
    renderGalleryTransform();
  },{passive:true});
  galleryWrap.addEventListener('touchend',()=>{isTouching=false;syncAutoScroll()},{passive:true});
  galleryWrap.addEventListener('touchcancel',()=>{isTouching=false;syncAutoScroll()},{passive:true});
}
document.addEventListener('visibilitychange',syncAutoScroll);

gallery();

// Scratch away the actual paper layer; the only content below it is the date.
const canvas=$('#scratch'),ctx=canvas.getContext('2d',{willReadFrequently:true});
let drawing=false,revealed=false,lastPoint=null,strokeCount=0,initialAlpha=0,paperReady=false;
const cover=new Image();cover.src='assets/scratch-paper.png';
function drawScratchCover(){
  if(revealed||strokeCount)return;
  ctx.clearRect(0,0,1000,500);ctx.globalCompositeOperation='source-over';
  if(cover.complete&&cover.naturalWidth){ctx.drawImage(cover,0,0,1000,500);paperReady=true}
  else{ctx.fillStyle='#64272d';ctx.fillRect(0,0,1000,500)}
  ctx.textAlign='center';ctx.fillStyle='#efdbb4';ctx.font='58px "Pinyon Script", cursive';ctx.fillText('A little secret awaits',520,220);
  ctx.font='500 17px "DM Sans", sans-serif';ctx.letterSpacing='3px';ctx.fillText('SCRATCH TO REVEAL',520,285);ctx.letterSpacing='0px';
  ctx.strokeStyle='#d7b988';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(390,322);ctx.lineTo(650,322);ctx.stroke();
  const pixels=ctx.getImageData(0,0,1000,500).data;initialAlpha=0;for(let i=3;i<pixels.length;i+=64)initialAlpha+=pixels[i];
}
cover.onload=drawScratchCover;cover.onerror=drawScratchCover;drawScratchCover();document.fonts.ready.then(drawScratchCover);
function reveal(){if(revealed)return;revealed=true;drawing=false;canvas.classList.add('revealed');canvas.style.pointerEvents='none';$('.scratch-card').classList.add('is-revealed');celebratePetals();$('#reveal-button').hidden=true;canvas.setAttribute('aria-label','Wedding day: 18 February 2027')}
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*500/r.height}}
function scratch(e){
  if(!drawing||revealed)return;
  const p=point(e);ctx.globalCompositeOperation='destination-out';ctx.lineWidth=64;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(lastPoint?.x??p.x,lastPoint?.y??p.y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,32,0,Math.PI*2);ctx.fill();
  // Small irregular fibres soften the boundary of each torn-away stroke.
  for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.beginPath();ctx.arc(p.x+Math.cos(a)*33,p.y+Math.sin(a)*33,2+(i%3),0,Math.PI*2);ctx.fill()}
  lastPoint=p;strokeCount++;
  if(strokeCount%12===0){const pixels=ctx.getImageData(0,0,1000,500).data;let remaining=0;for(let i=3;i<pixels.length;i+=64)remaining+=pixels[i];if(initialAlpha&&remaining/initialAlpha<.48)reveal()}
}
canvas.onpointerdown=e=>{if(revealed)return;drawing=true;lastPoint=point(e);canvas.setPointerCapture(e.pointerId);scratch(e)};
canvas.onpointermove=scratch;canvas.onpointerup=canvas.onpointercancel=()=>{drawing=false;lastPoint=null};$('#reveal-button').onclick=reveal;

const target=new Date('2027-02-18T10:00:00+05:30').getTime();
const clock=$('#clock'),clockLabels=['Days','Hours','Minutes','Seconds'];
const clockUnits=clockLabels.map(label=>{const unit=document.createElement('div');unit.className='clock-unit';const digits=document.createElement('div');digits.className='clock-digits';digits.setAttribute('aria-hidden','true');const caption=document.createElement('span');caption.className='clock-label';caption.textContent=label;unit.append(digits,caption);clock.append(unit);return{unit,digits,label}});
function createDigit(value){
  const el=document.createElement('div');el.className='flip-digit';el.dataset.value=value;
  for(const cls of ['top-static','bottom-static','top-moving','bottom-moving']){const leaf=document.createElement('div');leaf.className=`flip-leaf ${cls}`;const number=document.createElement('b');number.textContent=value;leaf.append(number);el.append(leaf)}
  return el;
}
function setDigit(el,next,animate){
  const old=el.dataset.value;if(old===next)return;el.dataset.value=next;
  el.classList.remove('flipping');
  el.querySelector('.top-static b').textContent=next;el.querySelector('.bottom-static b').textContent=old;
  el.querySelector('.top-moving b').textContent=old;el.querySelector('.bottom-moving b').textContent=next;
  if(!animate||reducedMotion.matches){el.querySelector('.bottom-static b').textContent=next;return}
  // Reflow starts a fresh half-turn only for the digits whose value changed.
  void el.offsetWidth;el.classList.add('flipping');
  clearTimeout(el.flipTimer);el.flipTimer=setTimeout(()=>{el.querySelector('.bottom-static b').textContent=next;el.classList.remove('flipping')},760);
}
let clockInitialized=false;
function tick(){
  const seconds=Math.max(0,Math.floor((target-Date.now())/1000));
  const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  clockUnits.forEach((unit,i)=>{const value=String(values[i]).padStart(2,'0');
    if(unit.digits.children.length!==value.length){unit.digits.replaceChildren(...[...value].map(createDigit))}
    else [...unit.digits.children].forEach((digit,index)=>setDigit(digit,value[index],clockInitialized));
    unit.unit.setAttribute('aria-label',`${values[i]} ${unit.label.toLowerCase()}`);
  });
  clockInitialized=true;
}
tick();setInterval(tick,1000);

const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};const guest=$('#guests');$('#minus').onclick=()=>guest.value=Math.max(1,Number(guest.value||1)-1);$('#plus').onclick=()=>guest.value=Math.min(20,Number(guest.value||1)+1);
const eventInputs=[...document.querySelectorAll('[name=events]')];eventInputs.forEach(c=>c.onchange=()=>{if(c.id==='unable'&&c.checked)eventInputs.filter(x=>x!==c).forEach(x=>x.checked=false);else if(c.checked)$('#unable').checked=false});
function fillRsvp(){const r=store.get('vintage-rsvp');if(r){$('#name').value=r.name;guest.value=r.guests;eventInputs.forEach(c=>c.checked=r.events.includes(c.value));$('#rsvp-status').textContent='Your previous response is shown above.'}}fillRsvp();
$('#rsvp-form').onsubmit=e=>{
 e.preventDefault();const name=$('#name').value.trim(),events=eventInputs.filter(x=>x.checked).map(x=>x.value);
 if(!name||!events.length){$('#rsvp-status').textContent='Please enter your name and select an event or indicate that you cannot attend.';return}
 const count=Number(guest.value);if(!Number.isInteger(count)||count<1||count>20)return;
 try{store.set('vintage-rsvp',{name,guests:count,events})}catch{}
 const attending=!events.includes('Unable to attend');
 const lines=['Wedding RSVP — Simarpreet & Brahmpreet','','Guest name: '+name,'Attendance: '+(attending?'Attending':'Unable to attend'),'Number of guests: '+(attending?count:0)];
 if(attending){
  lines.push('','Events attending:');
  document.querySelectorAll('#celebrations article.event').forEach(card=>{
   const title=card.querySelector('h3').textContent.trim();if(!events.includes(title))return;
   const date=card.querySelector('.event-date').textContent.trim().replace(/^\w+, (\w+) (\d+), (\d+)$/,'$2 $1 $3');
   lines.push('',title+' — '+date);
   card.querySelectorAll('.event-program > div').forEach(row=>lines.push(row.querySelector('dt').textContent.trim()+': '+row.querySelector('dd').textContent.trim()));
   const venue=card.querySelector('.event-venue');if(venue)lines.push('Venue: '+venue.textContent.trim());
  });
 }
 const message=lines.join('\n');
 const url='https://wa.me/919356334333?text='+encodeURIComponent(message);
 $('#rsvp-status').replaceChildren(document.createTextNode('Tap Send in WhatsApp to deliver your RSVP. '));
 const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.textContent='Open WhatsApp';$('#rsvp-status').append(link);
 window.open(url,'_blank','noopener');
};
$('#clear').onclick=()=>{try{localStorage.removeItem('vintage-rsvp')}catch{}$('#rsvp-form').reset();$('#rsvp-status').textContent='Response cleared.'};
$('#wish-message').oninput=()=>$('#char-count').textContent=`${$('#wish-message').value.length} / 200`;
let allWishes=[],wishIndex=0;
function showWishes(){
 const host=$('#saved-wishes');host.replaceChildren();
 if(!allWishes.length){const empty=document.createElement('p');empty.className='wishes-empty';empty.textContent='Be the first to leave a little wish.';host.append(empty);return}
 const stack=document.createElement('div');stack.className='wish-stack';
 const card=document.createElement('blockquote');card.className='guest-wish';
 const flower=document.createElement('span');flower.className='wish-flower';flower.textContent='❧';flower.setAttribute('aria-hidden','true');
 const p=document.createElement('p'),cite=document.createElement('cite');p.textContent=allWishes[wishIndex].message;cite.textContent=allWishes[wishIndex].name;card.append(flower,p,cite);stack.append(card);
 const nav=document.createElement('div');nav.className='wish-navigation';
 const previous=document.createElement('button'),next=document.createElement('button'),counter=document.createElement('span');
 previous.type=next.type='button';previous.textContent='←';next.textContent='→';previous.setAttribute('aria-label','Previous wish');next.setAttribute('aria-label','Next wish');
 previous.disabled=next.disabled=allWishes.length<2;
 previous.onclick=()=>{wishIndex=(wishIndex-1+allWishes.length)%allWishes.length;showWishes()};next.onclick=()=>{wishIndex=(wishIndex+1)%allWishes.length;showWishes()};
 counter.textContent=String(wishIndex+1).padStart(2,'0')+' / '+String(allWishes.length).padStart(2,'0');counter.setAttribute('aria-live','polite');nav.append(previous,counter,next);host.append(stack,nav);
}
async function loadWishes(){try{const response=await fetch('/api/wishes');if(!response.ok)throw Error();const data=await response.json();allWishes=data.wishes||[];wishIndex=Math.min(wishIndex,Math.max(0,allWishes.length-1));showWishes()}catch{const local=store.get('guest-wishes')||[];allWishes=local;wishIndex=0;showWishes()}}
loadWishes();
$('#wish-form').onsubmit=async e=>{
 e.preventDefault();const name=$('#wish-name').value.trim(),message=$('#wish-message').value.trim();if(!name||!message)return;
 const button=$('#wish-form button[type=submit]');button.disabled=true;$('#wish-status').textContent='Saving your wish…';
 try{
  let saved=false;
  try{
   const response=await fetch('/api/wishes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,message})});
   if(response.ok){const data=await response.json();allWishes=[data.wish,...allWishes];saved=true;}
  }catch{}
  if(!saved){
   const newWish={name,message,timestamp:new Date().toISOString()};
   allWishes=[newWish,...allWishes];
   store.set('guest-wishes',allWishes);
  }
  wishIndex=0;showWishes();$('#wish-form').reset();$('#char-count').textContent='0 / 200';$('#wish-status').textContent='Your wish is saved. Thank you for the love!';
 }catch(error){$('#wish-status').textContent=error.message||'Your wish could not be saved. Please try again.';}
 finally{button.disabled=false}
};

// Bounded decorative particles; no pointer interception or motion when reduced motion is requested.
function makePetals(host,count,burst=false){
  if(reducedMotion.matches)return null;
  const layer=document.createElement('div');layer.className='petal-layer'+(burst?' petal-burst':'');layer.setAttribute('aria-hidden','true');
  for(let i=0;i<count;i++){const p=document.createElement('i');p.className='falling-petal';p.style.cssText=`left:${(i*37.7)%100}%;--drift:${(i%2?1:-1)*(24+i%5*17)}px;--turn:${180+i%4*95}deg;--duration:${burst?3.8+i%5*.4:9+i%7}s;--delay:${burst?i*.065:-i*.83}s;--size:${7+i%5*2}px`;layer.append(p)}
  host.append(layer);return layer;
}
function celebratePetals(){const layer=makePetals(document.body,36,true);if(layer)setTimeout(()=>layer.remove(),8500)}
const heroPetals=makePetals($('.hero'),22);const gatePetals=makePetals($('#gate'),14);
if('IntersectionObserver' in window){new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('motion-paused',!e.isIntersecting)),{threshold:0}).observe($('.hero'))}
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('page-hidden',document.hidden));
reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)document.querySelectorAll('.petal-layer').forEach(e=>e.remove())});
