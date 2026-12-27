// row, frames, fps, seconds, side = turns to face its direction, from = first frame
const A = {
  walk:    { row: 5,  n: 6, fps: 9,  side: true },
  run:     { row: 10, n: 5, fps: 12, side: true },
  idle:    { row: 12, n: 8, fps: 5,  time: 3 },
  loaf:    { row: 13, n: 8, fps: 4,  time: 6 },
  sleep:   { row: 48, n: 2, fps: 1,  time: 10, foot: 41 },
  groom:   { row: 17, n: 8, fps: 6,  time: 4 },
  scratch: { row: 18, n: 8, fps: 8,  time: 3 },
  beg:     { row: 65, n: 4, fps: 4,  time: 3 },
  stretch: { row: 59, n: 10, fps: 5, time: 2, side: true },
  eat:     { row: 59, n: 5, fps: 6,  time: 3, side: true, from: 3 },
  pet:     { row: 12, n: 4, fps: 4,  time: 2, from: 2 }
};
const S = 2, H = 210, GROUND = H - 24;
const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = l => l[Math.floor(Math.random() * l.length)];
let W = 0, foods = [];

function resize() {
  W = canvas.clientWidth;
  canvas.width = W; canvas.height = H;
  ctx.imageSmoothingEnabled = false;
}
addEventListener('resize', resize);
resize();

const cats = ['whiskerz', 'purrfect', 'nya_nya'].map((name, i) => {
  const cat = { name, img: new Image(), x: W * (.2 + .3 * i), to: 0, dir: 1, state: 'idle', t: 1 + i, clock: 0, text: '', talk: 0 };
  cat.img.src = `cat${i + 1}.png`;
  return cat;
});

function act(cat, state) {
  cat.state = state;
  cat.clock = 0;
  cat.t = A[state].time || 0;
}
function say(cat, text, seconds = 2.5) { cat.text = text; cat.talk = seconds; }
function dropFood(x = W * (.1 + .8 * Math.random())) {
  if (foods.length < 5) foods.push({ x: Math.max(40, Math.min(W - 40, x)), eater: null });
}

function update(cat, dt) {
  cat.clock += dt;
  cat.talk -= dt;
  // head for the nearest unclaimed fish
  const food = cat.state !== 'eat' && foods.filter(f => !f.eater)
    .sort((a, b) => Math.abs(a.x - cat.x) - Math.abs(b.x - cat.x))[0];
  if (food) {
    cat.food = food;
    cat.state = 'run';
    cat.to = food.x + (cat.x < food.x ? -28 : 28);
  }
  if (cat.state === 'walk' || cat.state === 'run') {
    const dx = cat.to - cat.x, step = (cat.state === 'run' ? 170 : 60) * dt;
    if (dx) cat.dir = Math.sign(dx);
    if (Math.abs(dx) > step) { cat.x += cat.dir * step; return; }
    cat.x = cat.to;
    if (food) {
      cat.dir = Math.sign(food.x - cat.x) || 1;
      food.eater = cat;
      act(cat, 'eat');
    } else act(cat, 'idle');
  } else if ((cat.t -= dt) <= 0) {
    if (cat.state === 'eat') {
      foods = foods.filter(f => f !== cat.food);
      say(cat, 'yum!');
      act(cat, 'groom');
    } else if (cat.state === 'sleep') act(cat, 'stretch');
    else if (!calm && Math.random() < .45) {
      cat.to = 40 + Math.random() * (W - 80);
      cat.state = 'walk';
    } else act(cat, pick(['idle', 'loaf', 'sleep', 'groom', 'scratch', 'beg']));
  }
}

function draw(cat) {
  const a = A[cat.state], f = Math.floor(cat.clock * a.fps);
  const frame = (a.from || 0) + (cat.state === 'stretch' ? Math.min(f, a.n - 1) : f % a.n);
  ctx.save();
  ctx.translate(Math.round(cat.x), GROUND);
  ctx.fillStyle = 'rgba(23,50,58,.25)';
  ctx.fillRect(-20, -2, 40, 4);
  if (a.side) ctx.scale(cat.dir, 1);
  if (cat.img.complete && cat.img.naturalWidth)
    ctx.drawImage(cat.img, frame * 64, a.row * 64, 64, 64, -32 * S, -(a.foot || 47) * S, 64 * S, 64 * S);
  ctx.restore();
  if (cat.talk <= 0) return;
  ctx.font = '600 13px system-ui, sans-serif';
  const w = ctx.measureText(cat.text).width + 20;
  const x = Math.max(4, Math.min(W - w - 4, cat.x - w / 2));
  ctx.fillStyle = '#1C1B19';
  ctx.fillRect(x, GROUND - 104, w, 28);
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'middle';
  ctx.fillText(cat.text, x + 10, GROUND - 90);
}

// pet a cat, or drop a fish on an empty part of the floor
addEventListener('pointerdown', e => {
  if (e.target.closest('a, button, input')) return;
  const y = e.clientY - canvas.getBoundingClientRect().top;
  const cat = cats.find(c => Math.abs(e.clientX - c.x) < 32 && y > GROUND - 70 && y < GROUND + 12);
  if (cat) {
    if (cat.state !== 'sleep' && cat.state !== 'eat') act(cat, 'pet');
    say(cat, cat.state === 'sleep' ? 'prrr… zzz' : 'purrrr ♥');
  } else if (y > H - 52) dropFood(e.clientX);
});
document.getElementById('feed').addEventListener('click', () => dropFood());
document.getElementById('note').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('text'), text = input.value.trim();
  if (!text) return;
  const cat = pick(cats);
  if (cat.state !== 'eat') act(cat, 'idle');
  cat.t = 6;
  say(cat, text, 6);
  input.value = '';
});

let last = performance.now();
requestAnimationFrame(function loop(now) {
  const dt = Math.min((now - last) / 1000, .05);
  last = now;
  ctx.clearRect(0, 0, W, H);
  cats.forEach(c => update(c, dt));
  for (const f of foods) {                                     // fish
    ctx.fillStyle = '#1C1B19'; ctx.fillRect(f.x - 9, GROUND - 9, 17, 9);
    ctx.fillStyle = '#1C1B19'; ctx.fillRect(f.x - 7, GROUND - 7, 12, 5); ctx.fillRect(f.x + 5, GROUND - 9, 4, 9);
  }
  cats.forEach(draw);
  requestAnimationFrame(loop);
});