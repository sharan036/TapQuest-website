const modal = document.createElement('dialog');
modal.setAttribute('aria-labelledby','dialog-title');
document.body.append(modal);
function openDialog(html, gallery=false) {
  modal.className = gallery ? 'gallery' : '';
  modal.innerHTML = '<button type="button" class="close" aria-label="Close">×</button>'+html;
  modal.querySelector('.close').onclick = () => modal.close();
  modal.showModal();
}
modal.addEventListener('click', e => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) modal.close();
});
document.querySelector('[data-admin]').addEventListener('click', e => {
  e.preventDefault();
  openDialog('<h2 id="dialog-title">Admin Login</h2><p>Admin access is unavailable on this site. You can explore the arcade and play the mini puzzle without signing in.</p>');
});
const play = document.querySelector('a[href^="https://play.google.com/"]');
if (play) play.addEventListener('click',e => {
  e.preventDefault();
  openDialog('<h2 id="dialog-title">TapQuest on Google Play</h2><p>TapQuest is in testing. The listing may only open for invited testers using their enrolled Google account.</p>');
  const link=play.cloneNode(true);
  link.removeAttribute('id');
  modal.append(link);
});

const shots = Array.from(document.querySelectorAll('#screenshots img'));
function viewShot(index) {
  openDialog('<img alt=""><div class="gallery-controls"><button aria-label="Previous screenshot">‹</button><span id="dialog-title" aria-live="polite"></span><button aria-label="Next screenshot">›</button></div>',true);
  const advance = delta => {
    index = (index + delta + shots.length) % shots.length;
    const next = shots[index].cloneNode();
    next.alt = '';
    next.style.setProperty('--slide', delta * 26+'px');
    next.className = delta ? 'slide-in' : '';
    modal.querySelector('img').replaceWith(next);
    modal.querySelector('#dialog-title').textContent = shots[index].alt;
  };
  modal.querySelector('.gallery-controls button:first-child').onclick = () => advance(-1);
  modal.querySelector('.gallery-controls button:last-child').onclick = () => advance(1);
  modal.onkeydown = e => {
    if (e.key==='ArrowLeft') advance(-1);
    if (e.key==='ArrowRight') advance(1);
  };
  advance(0);
}
modal.onclose = () => { modal.onkeydown=null; modal.replaceChildren(); };
shots.forEach((img,i) => {
  const button = document.createElement('button');
  button.className = img.parentElement.className;
  button.setAttribute('aria-label','Enlarge '+img.alt);
  img.parentElement.replaceWith(button);
  button.append(img);
  button.onclick = () => viewShot(i);
});

const nav = document.querySelector('header nav');
if (nav) {
  nav.id='menu';
  const toggle=document.createElement('button');
  toggle.id='menu-toggle';
  toggle.setAttribute('aria-label','Navigation menu');
  toggle.setAttribute('aria-controls','menu');
  toggle.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18 M3 12h18 M3 19h18"/></svg>';
  nav.parentNode.append(toggle);
  const setOpen = (open) => {
    nav.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
  };
  setOpen(false);
  toggle.onclick=()=>setOpen(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{if (!toggle.contains(e.target)) setOpen(false)});
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && nav.classList.contains('open')) {setOpen(false);toggle.focus()}
  });
}

// Animate the supplied 5×5 PixelCross clues clockwise, finishing in the center.
const stage = document.querySelector('.phone-stage');
if (stage) {
  const pause = document.querySelector('#motion-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = stage.querySelector('.pixel-preview');
  const cells = preview.querySelector('.pixel-cells');
  const count = preview.querySelector('.pixel-count');
  const clock = preview.querySelector('.pixel-clock');
  const path = [1,2,3,9,14,19,23,22,21,15,10,5,12];
  const pixels = path.map(index => {
    const pixel = document.createElement('i');
    pixel.style.gridArea = (1+Math.floor(index/5))+' / '+(1+index%5);
    cells.append(pixel);
    return pixel;
  });

  let step = 0, timer, visible = false, paused = false;
  function playStep() {
    let duration = 270;
    if (step === 0) {
      stage.classList.remove('show-game');
      duration = 3100;
    } else if (step === 1) {
      pixels.forEach(pixel=>pixel.classList.remove('filled'));
      count.textContent = '0 / 13';
      clock.textContent = '00:48';
      stage.classList.add('tap-resume');
      duration = 560;
    } else if (step === 2) {
      stage.classList.remove('tap-resume');
      stage.classList.add('show-game');
      duration = 720;
    } else {
      const filled = step - 2;
      pixels[filled - 1].classList.add('filled');
      count.textContent = filled+' / 13';
      clock.textContent = '00:'+(48-Math.floor(filled*0.27));
      if (filled === path.length) duration = 2100;
    }
    step = (step + 1) % (path.length + 3);
    timer = setTimeout(playStep, duration);
  }
  function updatePlayback() {
    clearTimeout(timer);
    document.documentElement.classList.toggle('motion-off', paused);
    pause.title = paused ? 'Resume animations' : 'Pause animations';
    pause.setAttribute('aria-label',pause.title);
    if (reduced.matches) {
      step = 0;
      stage.classList.remove('show-game','tap-resume');
    } else if (!paused && visible && !document.hidden) {
      timer = setTimeout(playStep, step === 0 ? 0 : 350);
    }
  }
  pause.onclick = () => {paused = !paused;updatePlayback()};
  reduced.addEventListener('change',updatePlayback);
  document.addEventListener('visibilitychange',updatePlayback);
  const phoneObserver = new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    updatePlayback();
  });
  phoneObserver.observe(stage);

  const reveal = new IntersectionObserver(entries=>{
    let delay = 0;
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.style.setProperty('--delay',delay+'ms');
      target.classList.add('arrive');
      delay += 55;
      reveal.unobserve(target);
    }
  },{threshold:.08});
  document.querySelectorAll('.land-card,#daily>div,#screenshots button,#offline>div,#download>div')
    .forEach(node=>reveal.observe(node));
  document.querySelectorAll('.land-tab').forEach(tab=>tab.addEventListener('click',()=>{
    const cards = document.querySelectorAll('.land-card');
    for (const card of cards) {
      reveal.unobserve(card);
      card.classList.remove('arrive');
    }
    // Restart the stagger even when a card belongs to both categories.
    void document.getElementById('landing-games-grid').offsetWidth;
    let delay = 0;
    for (const card of cards) {
      if (card.hidden) continue;
      card.style.setProperty('--delay',delay+'ms');
      card.classList.add('arrive');
      delay += 55;
    }
  }));
}
