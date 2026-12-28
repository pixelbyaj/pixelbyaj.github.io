const nav=document.querySelector('nav'),toggle=document.querySelector('.nav-toggle');
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation')}));
const form=document.querySelector('#enquiry-form'),status=document.querySelector('#form-status'),copy=document.querySelector('#copy-enquiry');
document.querySelectorAll('.select-service').forEach(a=>a.addEventListener('click',()=>{form.elements.service.value=a.dataset.service}));
const localDate=new Date();localDate.setMinutes(localDate.getMinutes()-localDate.getTimezoneOffset());form.elements.date.min=localDate.toISOString().split('T')[0];
function enquiry(){const d=new FormData(form);return 'Hello AJ,\n\nI would like to enquire about a photography session.\n\nName: '+d.get('name')+'\nEmail: '+d.get('email')+'\nService: '+d.get('service')+'\nPreferred date: '+(d.get('date')||'Flexible')+'\nLocation: '+(d.get('location')||'To be discussed')+'\n\n'+d.get('message')+'\n\nThank you!'}
// Enquiries go to the email API (same payload as photos/src/scripts/contact.js). The Function App is linked to
// this Static Web App, so it is served from this site's own /api path:
// POST {API_URL}/send/email, JSON { Name, Email, Subject, Message }, reCAPTCHA v3 token in X-ReCaptcha-Token.
// If the API can't be reached, fall back to opening the visitor's email app so no enquiry is lost.
const API_URL='/api',RECAPTCHA_SITE_KEY='6LdTJJgrAAAAAMv1WPNYbMbkwVom9qDyTzQxqxRz',submitButton=form.querySelector('button[type="submit"]');
function recaptchaToken(){return new Promise((resolve,reject)=>{if(!window.grecaptcha){reject(new Error('reCAPTCHA not loaded'));return}grecaptcha.ready(()=>grecaptcha.execute(RECAPTCHA_SITE_KEY,{action:'submit'}).then(resolve,reject))})}
function apiPayload(){const d=new FormData(form);return{Name:d.get('name'),Email:d.get('email'),Subject:'Photography enquiry – '+d.get('service'),Message:d.get('message')+'\n\nService: '+d.get('service')+'\nPreferred date: '+(d.get('date')||'Flexible')+'\nLocation: '+(d.get('location')||'To be discussed')}}
function openEmailApp(){const subject='Photography enquiry – '+form.elements.service.value;status.textContent='We couldn\'t send your enquiry directly, so your email app is opening with it filled in. Please review and send it from there, or copy the enquiry and email it manually.';copy.hidden=false;window.location.href='mailto:pixelbyaj@outlook.com.au?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(enquiry())}
form.addEventListener('submit',async e=>{e.preventDefault();submitButton.disabled=true;submitButton.textContent='Sending...';status.textContent='Sending your enquiry...';copy.hidden=true;try{const token=await recaptchaToken();const response=await fetch(API_URL+'/send/email',{method:'POST',headers:{'Content-Type':'application/json','X-ReCaptcha-Token':token},body:JSON.stringify(apiPayload())});if(!response.ok)throw new Error('Email API returned '+response.status);form.reset();status.textContent='Thank you! Your enquiry has been sent. I\'ll be in touch soon.'}catch(error){console.error(error);openEmailApp()}finally{submitButton.disabled=false;submitButton.textContent='Send enquiry'}});
copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(enquiry());status.textContent='Enquiry copied. Paste it into an email to pixelbyaj@outlook.com.au.'}catch{status.textContent='Unable to copy automatically. Please email pixelbyaj@outlook.com.au directly.'}});
const dialog=document.querySelector('#lightbox'),preview=document.querySelector('#preview-image');
document.querySelectorAll('[data-image]').forEach(button=>button.addEventListener('click',()=>{preview.src=button.dataset.image;preview.alt=button.dataset.title+' (illustrative preview)';document.querySelector('#preview-title').textContent=button.dataset.title+' · illustrative image';dialog.showModal()}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
document.querySelector('#year').textContent=new Date().getFullYear();

// Reveal content only as it enters the viewport, with a full motion-reduced fallback.
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const revealTargets=[...document.querySelectorAll('.section-heading,.style-intro,.film-gallery,.sample-label,.about>div,.steps article,.enquire-copy,.enquire form,.aerial-figure,.aerial-copy')];
if('IntersectionObserver' in window && !reduceMotion.matches){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
    }
  },{threshold:.06,rootMargin:'0px 0px -12px 0px'});
  revealTargets.forEach(target=>{
    target.classList.add('reveal-target');
    if(target.matches('.service-grid article,.steps article') && window.innerWidth>720){
      const index=Array.from(target.parentElement.children).indexOf(target);
      target.style.setProperty('--reveal-delay',Math.min(index,2)*85+'ms');
    }
    if(target.getBoundingClientRect().top<window.innerHeight)target.classList.add('is-visible');
    else observer.observe(target);
  });
  document.documentElement.classList.add('motion-ready');
  reduceMotion.addEventListener('change',event=>{
    if(event.matches){document.documentElement.classList.remove('motion-ready');observer.disconnect();}
  });
}
function syncHeader(){document.querySelector('.header').classList.toggle('scrolled',window.scrollY>12)}
syncHeader();window.addEventListener('scroll',syncHeader,{passive:true});
function closeNavigation(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation')}
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){closeNavigation();toggle.focus()}});
document.addEventListener('click',event=>{if(nav.classList.contains('open')&&!event.target.closest('.header'))closeNavigation()});
window.matchMedia('(min-width:721px)').addEventListener('change',event=>{if(event.matches)closeNavigation()});

// An optical iris: close the aperture, change the exposure, then reopen.
function makeShutter(host,kind){
  const overlay=document.createElement('span');
  overlay.className='camera-shutter '+kind;
  overlay.setAttribute('aria-hidden','true');
  overlay.style.setProperty('--iris-radius','106%');
  host.append(overlay);
  return overlay;
}
function irisRadius(shutter,radius){shutter.style.setProperty('--iris-radius',radius.toFixed(2)+'%')}
function animateIris(shutter,from,to,duration){
  return new Promise(resolve=>{
    if(reduceMotion.matches){irisRadius(shutter,106);resolve();return}
    let started=null;
    function frame(now){
      if(reduceMotion.matches){irisRadius(shutter,106);resolve();return}
      if(started===null)started=now;
      const progress=Math.min(1,(now-started)/duration);
      const curve=progress*progress*(3-2*progress);
      irisRadius(shutter,from+(to-from)*curve);
      if(progress<1)requestAnimationFrame(frame);else resolve();
    }
    requestAnimationFrame(frame);
  });
}
const film=document.querySelector('#film-gallery');
if(film){
  const slides=[...film.querySelectorAll('.film-photo')],pickers=[...film.querySelectorAll('[data-go]')];
  const content=[
    {category:'Portraits',title:'Simply,',emphasis:'you.',description:'Natural light, relaxed expressions, and the little details that make a portrait personal.'},
    {category:'Headshots',title:'Quiet',emphasis:'confidence.',description:'A polished first impression, with warmth and personality that still feels like you.'},
    {category:'Small events',title:'Moments',emphasis:'that stay.',description:'Genuine laughter, shared stories and the atmosphere of a moment worth remembering.'}
  ];
  const caption=film.querySelector('.film-caption'),category=film.querySelector('#film-category'),title=film.querySelector('#film-title'),description=film.querySelector('#film-description'),filmStatus=film.querySelector('#film-status'),play=film.querySelector('#film-play');
  const stage=film.querySelector('.film-stage'),filmShutter=makeShutter(stage,'film-shutter');
  let active=0,autoTimer=null,swipeStart=null,suppressClick=false,changingPhoto=false,autoplayDismissed=false;
  function selectImage(next,outgoing=null){
    const focusWasOnPhoto=slides[active]===document.activeElement;
    slides.forEach((slide,i)=>{
      slide.classList.remove('active','departing','incoming','reverse','crossfading');
      slide.classList.toggle('active',i===next);
      if(i===outgoing)slide.classList.add('departing');
      if(outgoing!==null&&i===next)slide.classList.add('crossfading');
      slide.setAttribute('aria-hidden',String(i!==next));
      slide.tabIndex=i===next?0:-1;
    });
    active=next;
    const item=content[active];
    category.textContent=item.category;
    title.replaceChildren(document.createTextNode(item.title+' '),Object.assign(document.createElement('em'),{textContent:item.emphasis}));
    description.textContent=item.description;
    caption.classList.remove('changing');caption.getBoundingClientRect();caption.classList.add('changing');
    pickers.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
    filmStatus.textContent=item.category+', image '+(active+1)+' of '+slides.length;
    if(focusWasOnPhoto)slides[active].focus({preventScroll:true});
  }
  async function changeSlide(index){
    const next=(index+slides.length)%slides.length;
    if(next===active||changingPhoto)return;
    if(reduceMotion.matches){selectImage(next);return}
    changingPhoto=true;
    stage.classList.add('exposing');
    try{
      // Keep the outgoing exposure beneath the incoming one for a true dissolve.
      await animateIris(filmShutter,106,0,950);
      selectImage(next,reduceMotion.matches?null:active);
      if(!reduceMotion.matches)await new Promise(resolve=>setTimeout(resolve,300));
      await animateIris(filmShutter,0,106,1400);
    }finally{
      slides.forEach(slide=>slide.classList.remove('departing','crossfading'));
      irisRadius(filmShutter,106);stage.classList.remove('exposing');changingPhoto=false;
    }
  }
  function stopFilm(){
    clearInterval(autoTimer);autoTimer=null;
    play.setAttribute('aria-pressed','false');play.setAttribute('aria-label','Play slideshow');
    play.querySelector('.play-symbol').textContent='▶';film.querySelector('#film-play-label').textContent='Play';
    filmStatus.setAttribute('aria-live','polite');
  }
  function startFilm(){
    stopFilm();play.setAttribute('aria-pressed','true');play.setAttribute('aria-label','Pause slideshow');
    play.querySelector('.play-symbol').textContent='Ⅱ';film.querySelector('#film-play-label').textContent='Pause';
    filmStatus.setAttribute('aria-live','off');autoTimer=setInterval(()=>changeSlide(active+1),10500);
  }
  function step(direction){autoplayDismissed=true;stopFilm();changeSlide(active+direction)}
  film.querySelector('#film-next').addEventListener('click',()=>step(1));
  film.querySelector('#film-previous').addEventListener('click',()=>step(-1));
  play.addEventListener('click',()=>{autoplayDismissed=true;autoTimer?stopFilm():startFilm()});
  pickers.forEach(button=>button.addEventListener('click',()=>{autoplayDismissed=true;stopFilm();changeSlide(Number(button.dataset.go))}));
  film.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();step(event.key==='ArrowLeft'?-1:1);

    }
  });
  stage.addEventListener('touchstart',event=>{swipeStart={x:event.changedTouches[0].clientX,y:event.changedTouches[0].clientY};suppressClick=false},{passive:true});
  stage.addEventListener('touchend',event=>{
    if(!swipeStart)return;
    const dx=event.changedTouches[0].clientX-swipeStart.x,dy=event.changedTouches[0].clientY-swipeStart.y;swipeStart=null;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5){suppressClick=true;step(dx<0?1:-1);setTimeout(()=>suppressClick=false,350)}
  },{passive:true});
  stage.addEventListener('click',event=>{if(suppressClick||changingPhoto){event.stopImmediatePropagation();event.preventDefault()}},true);
  slides.forEach(slide=>slide.addEventListener('click',()=>{autoplayDismissed=true;stopFilm()}));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFilm()});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{const entry=entries[0];if(entry.intersectionRatio>=.55&&!autoplayDismissed&&!autoTimer&&!reduceMotion.matches)startFilm();else if(entry.intersectionRatio<.15)stopFilm()},{threshold:[0,.15,.55]}).observe(stage);
  reduceMotion.addEventListener('change',event=>{if(event.matches)stopFilm()});
}

// Scroll-linked shutters repeat on entry and exit in either scroll direction.
const movingPhotos=[...document.querySelectorAll('.hero-visual,.service-photo')];
const scrollShutters=movingPhotos.map(photo=>({photo,shutter:makeShutter(photo,'scroll-shutter')}));
const heroSide=document.querySelector('.hero-side');
if(heroSide)scrollShutters.push({photo:heroSide,shutter:makeShutter(heroSide,'scroll-shutter')});
let motionFrame=0,previousMotionTime=null,heroOpening=!reduceMotion.matches;
const clampUnit=value=>Math.max(0,Math.min(1,value));
const heroShutters=scrollShutters.filter(({photo})=>photo.matches('.hero-visual,.hero-side'));
scrollShutters.forEach(item=>{
  item.radius=reduceMotion.matches?106:0;
  irisRadius(item.shutter,item.radius);
});
if(heroOpening){
  heroShutters.forEach(({shutter})=>irisRadius(shutter,0));
  Promise.all(heroShutters.map(({shutter})=>animateIris(shutter,0,106,1800))).then(()=>{heroShutters.forEach(item=>item.radius=106);heroOpening=false;schedulePhotoMotion()});
}
function updatePhotoMotion(now){
  motionFrame=0;
  const elapsed=previousMotionTime===null?16:Math.min(50,Math.max(1,now-previousMotionTime));
  previousMotionTime=now;
  const height=window.innerHeight;
  const header=document.querySelector('.header').getBoundingClientRect().bottom;
  const available=height-header;
  let moving=false;
  for(const item of scrollShutters){
    const {photo,shutter}=item;
    if(reduceMotion.matches){item.radius=106;irisRadius(shutter,106);continue}
    if(heroOpening&&photo.matches('.hero-visual,.hero-side'))continue;
    const box=photo.getBoundingClientRect();
    const travel=Math.min(box.height*.48,available*.48);
    const entry=clampUnit((height-box.top)/Math.max(1,travel));
    const exit=clampUnit((box.bottom-header)/Math.max(1,travel));
    const visible=box.top<header&&box.bottom>height?1:Math.min(entry,exit);
    const target=106*visible;
    // A time-based ease makes the moving blades readable even after scrolling stops.
    // Fully offscreen shutters reset immediately, so re-entry always opens from closed.
    if(box.bottom<=header||box.top>=height){item.radius=0;irisRadius(shutter,0);continue}
    const delta=target-item.radius;
    if(Math.abs(delta)<.3)item.radius=target;
    else{
      const timeConstant=delta>0?360:240;
      item.radius+=delta*(1-Math.exp(-elapsed/timeConstant));
      moving=true;
    }
    irisRadius(shutter,item.radius);
  }
  if(moving)motionFrame=requestAnimationFrame(updatePhotoMotion);
  else previousMotionTime=null;
}
function schedulePhotoMotion(){if(!motionFrame){previousMotionTime=null;motionFrame=requestAnimationFrame(updatePhotoMotion)}}
window.addEventListener('scroll',schedulePhotoMotion,{passive:true});
window.addEventListener('resize',schedulePhotoMotion,{passive:true});
reduceMotion.addEventListener('change',schedulePhotoMotion);
schedulePhotoMotion();
