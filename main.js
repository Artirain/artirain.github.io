const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/* river: the path runs through the scenes, the lantern follows the scroll */
const trail = $('#trail'), lantern = $('.lantern'), lit = $('.river__lit'), hut = $('#hut');
let table = [], length = 0, shown = 0, target = 0;

function layRiver() {
  const box = trail.getBoundingClientRect();
  const spots = $$('.stop__scene').map((scene) => {
    const r = scene.getBoundingClientRect();
    return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
  });
  let [x, y] = [box.width * 0.42, 40];
  let d = `M${x} ${y}`;
  for (const [nx, ny] of spots) {
    const mid = (y + ny) / 2;
    d += `C${x} ${mid} ${nx} ${mid} ${nx} ${ny}`;
    [x, y] = [nx, ny];
  }
  $$('.river path').forEach((p) => p.setAttribute('d', d));
  length = lit.getTotalLength();
  lit.style.strokeDasharray = length;
  table = Array.from({ length: 401 }, (_, i) => lit.getPointAtLength((length * i) / 400).y);
  aim();
  shown = target;
  place();
}

function aim() {
  const y = innerHeight * 0.55 - trail.getBoundingClientRect().top;
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  const i = table.findIndex((v) => v >= y);
  target = atEnd || i < 0 ? length : (length * i) / 400;
}

function place() {
  const p = lit.getPointAtLength(shown);
  lantern.style.transform = `translate(${p.x}px,${p.y}px)`;
  lit.style.strokeDashoffset = length - shown;
  hut.classList.toggle('arrived', shown > length - 60);
}

let moving = false;
function follow() {
  shown = calm || Math.abs(target - shown) < 0.5 ? target : shown + (target - shown) * 0.12;
  place();
  moving = shown !== target;
  if (moving) requestAnimationFrame(follow);
}
addEventListener('scroll', () => {
  aim();
  if (!moving) { moving = true; requestAnimationFrame(follow); }
}, { passive: true });
new ResizeObserver(layRiver).observe(trail);

/* sled race: every lane takes the latency measured in the repo */
$('#race-go').addEventListener('click', async ({ currentTarget: button }) => {
  button.disabled = true;
  const race = $('#race');
  race.classList.add('run');
  await Promise.all($$('.lane').map(async (lane) => {
    const sled = $('.sled', lane), ms = Number(lane.dataset.ms);
    lane.classList.remove('done');
    if (!calm) sled.animate([{ left: '0' }, { left: 'calc(100% - 76px)' }], { duration: ms });
    await wait(ms);
    lane.classList.add('done');
  }));
  race.classList.remove('run');
  button.disabled = false;
  button.textContent = 'Race again';
});

/* job-hunter: one letter goes through the stages */
const STEPS = ['Found a vacancy on hh.ru', 'Dropped the ones that do not fit', 'Checked that the company really uses AI', 'Wrote a cover letter for it', 'Applied and sent a card to Telegram'];
$('#posts').innerHTML = STEPS.map((_, i) => {
  const x = 52 + i * 104;
  return `<path d="M${x - 5} 118h10v190h-10z" fill="#6b4a3a"/><path class="flag" d="M${x + 5} 122h44l-12 15 12 15h-44z"/>`;
}).join('');
const mail = $('#mail');
const putMail = (i) => { mail.style.transform = `translate(${52 + i * 104}px,${i < 0 ? 214 : 206}px)`; };
putMail(0);
$('#mail-go').addEventListener('click', async ({ currentTarget: button }) => {
  button.disabled = true;
  $$('.flag').forEach((flag) => flag.classList.remove('on'));
  for (const [i, text] of STEPS.entries()) {
    putMail(i);
    await wait(calm ? 0 : 500);
    $$('.flag')[i].classList.add('on');
    $('#mail-step').textContent = text;
    await wait(1300);
  }
  button.disabled = false;
  button.textContent = 'Send another one';
});

/* lighthouse */
const turnBeam = (button) => {
  const [country, city] = button.dataset.geo.split(',');
  $$('#geo-pick button').forEach((b) => b.setAttribute('aria-pressed', b === button));
  $('#geo-call').textContent = `nodemaven_fetch(url, country="${country}", city="${city}")`;
  $('#beam-turn').style.transform = `rotate(${button.dataset.turn}deg)`;
};
$('#geo-pick').addEventListener('click', ({ target: el }) => el.dataset.geo && turnBeam(el));
turnBeam($('#geo-pick button'));

/* pixel cat */
const CAT = [
  '..k.......k.......', '.kvk.....kvk......', '.kpvk...kvpk......', '.kvvvkkkvvvk......', 'kvvvvvvvvvvvk.....',
  'kvvvvvvvvvvvk..kk.', 'kvvvvvvvvvvvk.kvvk', 'kvwwvvpvvwwvk.kvvk', '.kvwwwwwwwvk..kvk.', '..kkvvvvvkk..kvvk.',
  '..kvvwwwvvk.kvvk..', '.kvvwwwwwvvkvvk...', '.kvvwwwwwvvvvk....', '.kvwwkwkwwvvk.....', '..kkk.k.kkkk......'];
const INK = { k: '#0f2257', v: '#5b8cf5', w: '#eaf4ff', p: '#ff9fb6' };
const px = (x, y, fill, w = 1, h = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
$('#cat').innerHTML = `<g transform="translate(86 118) scale(12.5)">${CAT.map((row, y) => [...row].map((c, x) => (INK[c] ? px(x, y, INK[c]) : '')).join('')).join('')}
  <g class="eyes-open">${px(3, 5, '#ffd48a', 2, 2) + px(4, 5, INK.k, 1, 2) + px(8, 5, '#ffd48a', 2, 2) + px(8, 5, INK.k, 1, 2)}</g>
  <g class="eyes-shut">${px(3, 6, INK.k, 2) + px(8, 6, INK.k, 2)}</g></g>`;
const pet = $('#pet');
let nap;
pet.addEventListener('click', () => {
  pet.classList.add('happy');
  clearTimeout(nap);
  nap = setTimeout(() => pet.classList.remove('happy'), 1400);
  const heart = Object.assign(document.createElement('span'), { className: 'heart', textContent: '♥' });
  heart.style.cssText = `left:${32 + Math.random() * 12}%;top:30%`;
  pet.parentElement.append(heart);
  setTimeout(() => heart.remove(), 1100);
});

/* snow */
if (!calm) {
  const canvas = $('#snow'), ctx = canvas.getContext('2d');
  const fit = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  fit();
  addEventListener('resize', fit);
  const flakes = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2, s: Math.random() * 6 }));
  let last = performance.now();
  (function fall(now) {
    const dt = Math.min(now - last, 60) / 1000;
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    for (const f of flakes) {
      f.y = (f.y + (dt * (14 + f.r * 16)) / canvas.height) % 1.02;
      ctx.globalAlpha = 0.25 + f.r * 0.18;
      ctx.beginPath();
      ctx.arc(f.x * canvas.width + Math.sin(now / 1600 + f.s) * 14, f.y * canvas.height, f.r, 0, 7);
      ctx.fill();
    }
    requestAnimationFrame(fall);
  })(last);
}
