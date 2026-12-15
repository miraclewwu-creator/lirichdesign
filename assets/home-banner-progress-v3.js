import"./site-effects-BGUe-mGV.js";/* empty css               */var e=document.querySelector(`.site-header`),t=document.querySelector(`.hero`),r=document.querySelector(`.menu-toggle`),i=document.querySelectorAll(`.mobile-menu a`),a=document.querySelector(`.feature-track`),o=document.querySelector(`.carousel-button--prev`),s=document.querySelector(`.carousel-button--next`),c=0;function m(t){document.body.classList.toggle(`menu-open`,t),e?.classList.toggle(`menu-active`,t),r?.setAttribute(`aria-expanded`,String(t)),r?.setAttribute(`aria-label`,t?`Close menu`:`Open menu`)}function h(){let n=e?.classList.contains(`site-header--solid`),r=Math.max(40,(t?.offsetHeight??0)-85);e?.classList.toggle(`is-scrolled`,n||window.scrollY>=r)}function g(){if(!a||window.innerWidth>820){a?.style.removeProperty(`transform`);return}let e=(a.querySelector(`.feature-card`)?.getBoundingClientRect().width??0)+40;a.style.transform=`translateX(${-c*e}px)`}r?.addEventListener(`click`,()=>{m(!document.body.classList.contains(`menu-open`))}),i.forEach(e=>{e.addEventListener(`click`,()=>m(!1))}),o?.addEventListener(`click`,()=>{c=(c+2)%3,g()}),s?.addEventListener(`click`,()=>{c=(c+1)%3,g()}),window.addEventListener(`scroll`,h,{passive:!0}),window.addEventListener(`resize`,()=>{window.innerWidth>820&&(m(!1),c=0),g(),h()}),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&m(!1)}),h(),g();
const hero=document.querySelector('.hero-with-progress'),slides=[...hero.querySelectorAll('.hero-slide')],steps=[...hero.querySelectorAll('.hero-step')],button=hero.querySelector('.pager-play');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const progression=5500,dwell=650,morph=1000;
let current=0,next=0,elapsed=0,cross=0,tick=null,raf=0,mode=reduced.matches?'paused':'playing',phase='hold';
const ease=x=>x*x*(3-2*x);
function render(){
 const moving=phase==='switch', fraction=moving?ease(Math.min(1,cross/morph)):0;
 slides.forEach((s,i)=>{
  const active=i===current;
  s.classList.toggle('is-active',active);
  s.setAttribute('aria-hidden',String(!active));
  s.style.setProperty('--o',active?1:moving&&i===next?fraction:0);
  s.style.setProperty('--layer',moving&&i===next?2:active?1:0);
 });
 steps.forEach((s,i)=>{
  const active=i===current, incoming=moving&&i===next;
  if(active)s.setAttribute('aria-current','true');else s.removeAttribute('aria-current');
  s.style.setProperty('--span',active?1-fraction:incoming?fraction:0);
  s.style.setProperty('--progress',active?Math.min(1,elapsed/progression):0);
 });
}
function buttonState(){
 button.dataset.mode=mode;
 button.setAttribute('aria-label',mode==='playing'?'Pause slideshow':mode==='ended'?'Replay slideshow':'Play slideshow');
}
function sync(){cancelAnimationFrame(raf);tick=null;buttonState();if(mode==='playing'&&!document.hidden)raf=requestAnimationFrame(frame)}
function begin(i){next=i;phase='switch';cross=0;}
function reset(i){current=next=i;elapsed=cross=0;phase='hold';}
function frame(t){
 const delta=tick===null?0:Math.min(100,t-tick);tick=t;
 if(phase==='switch'){cross+=delta;if(cross>=morph)reset(next)}
 else {elapsed+=delta;if(elapsed>=progression+dwell){elapsed=progression+dwell;if(current+1<slides.length){if(reduced.matches)reset(current+1);else begin(current+1)}else mode='ended'}}
 render();buttonState();if(mode==='playing'&&!document.hidden)raf=requestAnimationFrame(frame);
}
steps.forEach((s,i)=>s.addEventListener('click',()=>{
 if(phase==='switch')reset(cross>=morph/2?next:current);
 if(i!==current)reset(i);
 if(mode==='ended')mode='paused';
 render();sync();
}));
button.addEventListener('click',()=>{
 if(mode==='playing')mode='paused';
 else {if(mode==='ended')reset(0);mode='playing'}
 render();sync();
});
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',e=>{if(e.matches){if(phase==='switch')reset(next);mode='paused'}render();sync()});
render();sync();
