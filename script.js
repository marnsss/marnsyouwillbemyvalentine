// Floating background hearts (decorative)
(() => {
  const container = document.querySelector('.hearts');
  if (!container) return;
  const count = 18;
  for (let i = 0; i < count; i++) {
    const h = document.createElement('div');
    h.className = 'bg-heart';
    const size = 8 + Math.random() * 28;
    h.style.width = size + 'px';
    h.style.height = size + 'px';
    h.style.left = (Math.random() * 120 - 10) + '%';
    h.style.top = (Math.random() * 120 - 10) + '%';
    h.style.opacity = (0.08 + Math.random() * 0.22).toString();
    const dur = 8 + Math.random() * 12;
    h.animate([{transform: 'translateY(0) rotate(0deg)'},{transform: `translateY(-${50 + Math.random()*140}px) rotate(${Math.random()*360}deg)`}],{duration: dur*1000,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
    container.appendChild(h);
  }
})();

// Evasive 'No' button and Yes button behavior
(() => {
  const no = document.getElementById('no');
  const yes = document.getElementById('yes');
  const buttonArea = document.getElementById('buttonArea');
  const modal = document.getElementById('modal');
  const closeModal = document.getElementById('closeModal');

  // ensure absolute positioning container
  if (buttonArea) buttonArea.style.position = 'relative';

  function randBetween(min, max) { return Math.floor(Math.random()*(max-min))+min }

  // Keep the 'no' button moving away when the pointer approaches
  let lastMove = 0;
  const THRESHOLD = 120; // px

  function moveNoAway(clientX, clientY){
    if (!no || !buttonArea) return;
    const rect = buttonArea.getBoundingClientRect();
    const now = Date.now();
    if (now - lastMove < 70) return; // throttle moves to avoid jitter
    lastMove = now;

    // target new position within the buttonArea bounds (padding so it stays visible)
    const pad = 8;
    const maxX = Math.max(0, rect.width - no.offsetWidth - pad);
    const maxY = Math.max(0, rect.height - no.offsetHeight - pad);

    // pick a position that aims to be far from the cursor
    let nx = no.offsetLeft || (rect.width * 0.64);
    let ny = no.offsetTop || (rect.height/2 - no.offsetHeight/2);
    let tries = 0;
    while (tries < 12) {
      const candX = randBetween(pad, maxX);
      const candY = randBetween(pad, maxY);
      const btnCenterX = rect.left + candX + no.offsetWidth/2;
      const btnCenterY = rect.top + candY + no.offsetHeight/2;
      const dx = btnCenterX - clientX;
      const dy = btnCenterY - clientY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist > THRESHOLD || tries > 10) { nx = candX; ny = candY; break; }
      tries++;
    }

    // Apply new left/top relative to buttonArea
    no.style.left = Math.max(pad, Math.min(maxX, nx)) + 'px';
    no.style.top = Math.max(pad, Math.min(maxY, ny)) + 'px';
  }

  // Mousemove on document: if pointer near no button, move it
  document.addEventListener('mousemove', (e)=>{
    if (!no) return;
    const nb = no.getBoundingClientRect();
    const cx = nb.left + nb.width/2;
    const cy = nb.top + nb.height/2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < THRESHOLD) moveNoAway(e.clientX, e.clientY);
  }, {passive:true});

  // Also move on touchstart / pointerdown attempts
  // defensive: if no gets hovered/focused, move it away
  no.addEventListener('pointerenter', (e)=> moveNoAway(e.clientX, e.clientY));
  no.addEventListener('mousedown', (e)=>{ e.preventDefault(); moveNoAway(e.clientX, e.clientY); });
  no.addEventListener('click', (e)=>{ // prevent clicks and keep moving
    e.preventDefault(); e.stopPropagation(); moveNoAway(e.clientX||window.innerWidth/2, e.clientY||window.innerHeight/2);
  });

  // place the No button in a sane starting position inside the area
  (function initNo(){
    if (!no || !buttonArea) return;
    const rect = buttonArea.getBoundingClientRect();
    const startX = Math.round(Math.max(8, rect.width * 0.62));
    const startY = Math.round(Math.max(8, rect.height/2 - no.offsetHeight/2));
    no.style.left = startX + 'px';
    no.style.top = startY + 'px';
  })();

  // Yes button: show modal and sparkles/hearts
  function spawnHeart(x, y){
    const h = document.createElement('div');
    h.className = 'heart';
    document.body.appendChild(h);
    h.style.left = (x - 12) + 'px';
    h.style.top = (y - 12) + 'px';
    const dx = (Math.random()-0.5)*200;
    const dy = -120 - Math.random()*220;
    h.animate([{transform: 'translateY(0) scale(1) rotate(0deg)', opacity:1},{transform:`translate(${dx}px, ${dy}px) scale(.5) rotate(${Math.random()*360}deg)`, opacity:0}],{duration:1000+Math.random()*900, easing:'cubic-bezier(.2,.7,.2,1)'});
    setTimeout(()=>h.remove(), 2200);
  }

  yes.addEventListener('click', (e)=>{
    modal.classList.remove('hidden');
    // spawn a bouquet of hearts around the click
    for (let i=0;i<18;i++) spawnHeart(window.innerWidth/2 + (Math.random()-0.5)*200, window.innerHeight/2 + (Math.random()-0.5)*120);
  });

  closeModal.addEventListener('click', ()=> modal.classList.add('hidden'));
  modal.addEventListener('click', (evt)=>{ if (evt.target === modal) modal.classList.add('hidden'); });

})();
