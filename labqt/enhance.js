/* ============================================================
   ENHANCE LAYER — pure visual/interactive sugar.
   Does NOT touch openLetter / verifyPassword / letters logic.
   ============================================================ */
(function(){
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Cursor glow (desktop only) ---------- */
  const glow = document.getElementById('cursorGlow');
  if (glow && window.matchMedia('(hover:hover)').matches){
    window.addEventListener('pointermove', (e)=>{
      glow.style.left = e.clientX + 'px';
      glow.style.top  = e.clientY + 'px';
    }, { passive:true });
  }

  /* ---------- Particle background ---------- */
  const canvas = document.getElementById('bgParticles');
  if (canvas && !reduced){
    const ctx = canvas.getContext('2d');
    let w, h, particles=[];
    const COUNT = window.innerWidth < 700 ? 28 : 60;

    function resize(){
      w = canvas.width  = window.innerWidth  * devicePixelRatio;
      h = canvas.height = window.innerHeight * devicePixelRatio;
      canvas.style.width  = window.innerWidth+'px';
      canvas.style.height = window.innerHeight+'px';
    }
    function spawn(){
      particles = [];
      for (let i=0;i<COUNT;i++){
        particles.push({
          x: Math.random()*w,
          y: Math.random()*h,
          r: (Math.random()*1.8 + .4) * devicePixelRatio,
          vx:(Math.random()-.5)*.25*devicePixelRatio,
          vy:(Math.random()-.7)*.35*devicePixelRatio,
          a: Math.random()*.6 + .2,
          hue: Math.random() > .5 ? '247,244,213' : '211,150,140'
        });
      }
    }
    function tick(){
      ctx.clearRect(0,0,w,h);
      for (const p of particles){
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = h+10; p.x = Math.random()*w; }
        if (p.x < -10) p.x = w+10;
        if (p.x > w+10) p.x = -10;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${p.hue},${p.a})`;
        ctx.shadowColor = `rgba(${p.hue},.8)`;
        ctx.shadowBlur = 12;
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    resize(); spawn(); tick();
    window.addEventListener('resize', ()=>{ resize(); spawn(); });
  }

  /* ---------- Scroll reveal ---------- */
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if (en.isIntersecting){
        en.target.classList.add('in-view');
        io.unobserve(en.target);
      }
    });
  }, { threshold:.12 }) : null;

  document.querySelectorAll('.card, .footer-card, .gallery-title, .footer-gallery-title')
    .forEach((el, i)=>{
      el.classList.add('reveal');
      el.style.transitionDelay = Math.min(i*60, 400) + 'ms';
      if (io) io.observe(el); else el.classList.add('in-view');
    });

  /* ---------- 3D tilt on cards (desktop) ---------- */
  if (window.matchMedia('(hover:hover)').matches && !reduced){
    document.querySelectorAll('.card').forEach(card=>{
      card.addEventListener('pointermove',(e)=>{
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width  - .5;
        const y = (e.clientY - r.top)  / r.height - .5;
        card.style.transform = `translateY(-10px) rotateX(${(-y*8).toFixed(2)}deg) rotateY(${(x*10).toFixed(2)}deg) scale(1.02)`;
      });
      card.addEventListener('pointerleave',()=>{
        card.style.transform = '';
      });
    });
  }

  /* ---------- Modal: close on Escape / backdrop / Enter to submit ---------- */
  const modal = document.getElementById('passwordModal');
  const input = document.getElementById('passwordInput');
  if (modal){
    modal.addEventListener('click', (e)=>{
      if (e.target === modal && typeof closeModal === 'function') closeModal();
    });
    document.addEventListener('keydown',(e)=>{
      if (!modal.classList.contains('show')) return;
      if (e.key === 'Escape' && typeof closeModal === 'function') closeModal();
      if (e.key === 'Enter'  && typeof verifyPassword === 'function') verifyPassword();
    });
    // autofocus when shown
    const mo = new MutationObserver(()=>{
      if (modal.classList.contains('show') && input) setTimeout(()=>input.focus(), 60);
    });
    mo.observe(modal,{ attributes:true, attributeFilter:['class'] });
  }
  /* ---------- Holographic header canvas ---------- */
(function(){
  const canvas = document.getElementById('bgParticles'); // reuse existing canvas
  // We'll draw the holo effect on a NEW dedicated canvas
  const holoCanvas = document.createElement('canvas');
  holoCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;';
  document.body.insertBefore(holoCanvas, document.body.firstChild);
  const ctx = holoCanvas.getContext('2d');
  let W, H, t = 0;
  function resize(){ W = holoCanvas.width = window.innerWidth; H = holoCanvas.height = window.innerHeight; }
  resize(); window.addEventListener('resize', resize);
  const palette = [[211,150,140],[247,244,213],[131,153,88],[16,86,102],[150,200,230]];
  function draw(){
    t += 0.004;
    ctx.clearRect(0,0,W,H);
    const orbs = [
      {x:W*(.5+.35*Math.cos(t*.7)), y:H*(.3+.25*Math.sin(t*.5)), r:W*.38, ci:0},
      {x:W*(.5+.3*Math.cos(t*.5+2)), y:H*(.6+.2*Math.sin(t*.6+1)), r:W*.32, ci:2},
      {x:W*(.3+.25*Math.cos(t*.8+4)), y:H*(.5+.3*Math.sin(t*.4+3)), r:W*.28, ci:4},
      {x:W*(.7+.2*Math.sin(t*.6+1.5)), y:H*(.4+.22*Math.cos(t*.7+2)), r:W*.25, ci:1},
      {x:W*(.5+.15*Math.sin(t*1.1)), y:H*(.5+.15*Math.cos(t*.9)), r:W*.2, ci:3},
    ];
    for(const o of orbs){
      const [r,g,b]=palette[o.ci];
      const grd=ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r);
      grd.addColorStop(0,`rgba(${r},${g},${b},0.09)`);
      grd.addColorStop(.4,`rgba(${r},${g},${b},0.05)`);
      grd.addColorStop(1,`rgba(${r},${g},${b},0)`);
      ctx.globalCompositeOperation='screen';
      ctx.fillStyle=grd;
      ctx.beginPath();
      ctx.ellipse(o.x,o.y,o.r,o.r*.6,t*.15,0,Math.PI*2);
      ctx.fill();
    }
    for(let i=0;i<7;i++){
      const phase=t+i*(Math.PI*2/7);
      const yBase=H*.28+H*.18*Math.sin(phase*.6+i);
      const [r,g,b]=palette[i%palette.length];
      const grad=ctx.createLinearGradient(0,yBase-60,W,yBase+60);
      grad.addColorStop(0,`rgba(${r},${g},${b},0)`);
      grad.addColorStop(.5,`rgba(${r},${g},${b},0.09)`);
      grad.addColorStop(1,`rgba(${r},${g},${b},0)`);
      ctx.strokeStyle=grad; ctx.lineWidth=40+20*Math.sin(phase);
      ctx.beginPath(); ctx.moveTo(0,yBase);
      for(let x=0;x<=W;x+=8){ctx.lineTo(x,yBase+18*Math.sin((x/W)*Math.PI*4+phase*1.3));}
      ctx.stroke();
    }
    const fc=(t*.18)%1;
    if(fc<.15){const p=fc/.15,ease=p<.5?2*p*p:-1+(4-2*p)*p,fx=W*ease;
      const fg=ctx.createLinearGradient(fx-80,0,fx+80,0);
      fg.addColorStop(0,'rgba(247,244,213,0)');
      fg.addColorStop(.5,`rgba(247,244,213,${0.11*Math.sin(p*Math.PI)})`);
      fg.addColorStop(1,'rgba(247,244,213,0)');
      ctx.globalCompositeOperation='screen'; ctx.fillStyle=fg;
      ctx.fillRect(fx-80,0,160,H*.6);}
    ctx.globalCompositeOperation='source-over';
    requestAnimationFrame(draw);
  }
  draw();
  /* Diffraction rays */
  const diff=document.getElementById('diffraction');
  if(diff){
    const colors=['rgba(247,244,213,.55)','rgba(211,150,140,.5)','rgba(131,153,88,.45)','rgba(16,86,102,.5)','rgba(180,220,240,.4)'];
    for(let i=0;i<24;i++){
      const s=document.createElement('span');
      const angle=(360/24)*i, len=120+Math.random()*180;
      s.style.cssText=`--rot:${angle}deg;--clr:${colors[i%colors.length]};--dur:${2.5+Math.random()*3}s;--delay:${(Math.random()*4).toFixed(2)}s;height:${len}px;transform-origin:top center;top:50%;left:50%;margin-left:-1px;`;
      diff.appendChild(s);
    }
  }
  /* Title char split */
  const titleEl=document.getElementById('mainTitle');
  if(titleEl && !titleEl.children.length){
    const words=['APPRICIATION','LETTERS']; let html='',delay=0.05;
    words.forEach((w,wi)=>{
      [...w].forEach(ch=>{html+=`<span class="char" style="animation-delay:${delay.toFixed(2)}s">${ch}</span>`;delay+=.045;});
      if(wi<words.length-1){html+=`<span class="space-gap"> </span>`;delay+=.05;}
    });
    titleEl.innerHTML=html;
  }
  /* Mouse parallax */
  const hdr=document.querySelector('header');
  if(hdr && window.matchMedia('(hover:hover)').matches){
    window.addEventListener('pointermove',e=>{
      const rx=((e.clientY/window.innerHeight)-.5)*-10;
      const ry=((e.clientX/window.innerWidth)-.5)*14;
      hdr.style.transform=`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    },{passive:true});
    window.addEventListener('pointerleave',()=>{hdr.style.transform='';});
  }
})();
/* ---------- Card ripple on click ---------- */
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('pointerdown', e => {
    const r = card.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const el = document.createElement('span');
    el.className = 'ripple';
    el.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-r.left-size/2}px;top:${e.clientY-r.top-size/2}px`;
    card.appendChild(el);
    setTimeout(() => el.remove(), 700);
  });
});
})();