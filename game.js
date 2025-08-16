/* ==========================================
   Guardianes de Chillihuay — Juego tipo plataformas educativo
   Objetivo: Recolectar glifos (datos) para desbloquear el Museo Virtual
   Contenido educativo basado en el proyecto EUREKA 2025 (aula 5.º “A”).
   ========================================== */

/** UTILIDADES **/
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

// HUD / UI
const hudLevel = document.getElementById('levelName');
const hudScore = document.getElementById('score');
const hudLives = document.getElementById('lives');
const hudGlyphs = document.getElementById('glyphs');
const hudGlyphsTotal = document.getElementById('glyphsTotal');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const overlayBtn = document.getElementById('overlayBtn');

const factModal = document.getElementById('factModal');
const factTitle = document.getElementById('factTitle');
const factText = document.getElementById('factText');
const factImg = document.getElementById('factImg');
const factCaption = document.getElementById('factCaption');
const factClose = document.getElementById('factClose');

const museumGrid = document.getElementById('museumGrid');
const muteBtn = document.getElementById('muteBtn');
const restartBtn = document.getElementById('restartBtn');

// Controles táctiles
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnJump = document.getElementById('btnJump');

let audioEnabled = true;

// AUDIO simple (opcional, sin archivos externos)
const snd = {
  jump: new Audio(),
  pickup: new Audio(),
  hit: new Audio(),
  win: new Audio()
};
// Generar sonidos con WebAudio simple (beeps)
function beep(audioEl, freq=600, dur=0.08, type='sine', vol=0.2){
  try {
    const ctxA = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctxA.createOscillator();
    const g = ctxA.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.connect(g);
    g.connect(ctxA.destination);
    g.gain.setValueAtTime(vol, ctxA.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + dur);
    o.start();
    o.stop(ctxA.currentTime + dur);
  } catch(e){ /* sin audio */ }
}
function sfx(name){
  if(!audioEnabled) return;
  if(name==='jump') beep(snd.jump, 720, .09, 'square', .15);
  if(name==='pickup') beep(snd.pickup, 880, .08, 'triangle', .18);
  if(name==='hit') beep(snd.hit, 180, .12, 'sawtooth', .18);
  if(name==='win') beep(snd.win, 520, .25, 'sine', .2);
}

/** CONTENIDO EDUCATIVO (Museo) **/
/* Datos inspirados en el documento del proyecto (Chillihuay, Río Grande, Condesuyos, Arequipa).
   Cada glifo desbloquea una tarjeta. Puedes reemplazar imgs con archivos locales si lo deseas. */
const FACTS = [
  {
    title: "¿Dónde está Chillihuay?",
    text: "Los petroglifos se hallan en la margen izquierda de la quebrada del río Chorunga, afluente del río Ocoña, en la provincia de Condesuyos (Arequipa).",
    img: "", caption: "Ubicación general en el valle de Chorunga."
  },
  {
    title: "La roca que permitió grabar",
    text: "Los paneles aprovechan afloraciones de tufo volcánico (andesita). Su relativa suavidad facilitó el grabado en bajo relieve mediante rayado y percusión.",
    img: "", caption: "Tufo volcánico con pátina rojiza por intemperismo."
  },
  {
    title: "Imágenes que cuentan historias",
    text: "En los paneles hay motivos zoomorfos, antropomorfos, geométricos y astrales. Su composición revela un sentido artístico y simbólico.",
    img: "", caption: "Diversidad de motivos en los petroglifos."
  },
  {
    title: "Uso continuo del lugar",
    text: "El sitio muestra continuidad de uso desde el Arcaico Temprano, pasando por el Formativo, hasta influencias del Horizonte Medio (Wari).",
    img: "", caption: "Continuidad cultural a lo largo del tiempo."
  },
  {
    title: "Relación con asentamientos cercanos",
    text: "Chillihuay y La Jarana forman parte de un paisaje arqueológico con aldeas, arquitectura y espacios con función mortuoria en faldas y laderas.",
    img: "", caption: "Asentamientos asociados en la quebrada Chorunga."
  },
  {
    title: "El agua y la vida",
    text: "La quebrada depende de lluvias estacionales; símbolos como la serpiente aluden al agua, la fertilidad y los ciclos de renovación.",
    img: "", caption: "Serpientes y astralidad en el arte rupestre."
  },
  {
    title: "Centro simbólico regional",
    text: "Por su ubicación y complejidad iconográfica, Chillihuay habría sido un centro de peregrinaje y unificación simbólica en la zona.",
    img: "", caption: "Lugar de encuentro mágico-religioso."
  },
  {
    title: "Técnica y cuidado del soporte",
    text: "El artista evitaba desastillar la roca: un trabajo metódico que combinó técnica, ritmo visual y respeto por composiciones previas.",
    img: "", caption: "Técnicas de grabado cuidadosas."
  },
  {
    title: "Guardianes del patrimonio",
    text: "La protección y difusión educativa del sitio son esenciales. Nuestro juego promueve conocer, respetar y valorar este patrimonio local.",
    img: "", caption: "Compromiso escolar con la conservación."
  },
  {
    title: "De la investigación al aula",
    text: "El proyecto integra visitas de campo, cuaderno de campo y productos digitales (APP + museo virtual) creados por estudiantes.",
    img: "", caption: "Aprendizaje situado y tecnología."
  }
];

/** SISTEMA DEL MUSEO (UI lateral) **/
let unlocked = new Array(FACTS.length).fill(false);
function renderMuseum(){
  museumGrid.innerHTML = '';
  FACTS.forEach((f, i)=>{
    const card = document.createElement('div');
    card.className = 'museum-card ' + (unlocked[i] ? '' : 'locked');
    card.innerHTML = `
      <h4>${i+1}. ${f.title}</h4>
      <span class="museum-badge">${unlocked[i] ? 'Desbloqueado' : 'Bloqueado'}</span>
    `;
    card.addEventListener('click', ()=>{
      if(!unlocked[i]) return;
      showFact(i);
    });
    museumGrid.appendChild(card);
  });
}
renderMuseum();

function showFact(idx){
  const f = FACTS[idx];
  factTitle.textContent = f.title;
  factText.textContent = f.text;
  factImg.src = f.img || '';
  factImg.style.display = f.img ? 'block' : 'none';
  factCaption.textContent = f.caption || '';
  factModal.classList.remove('hidden');
  gamePaused = true;
}
factClose.addEventListener('click', ()=>{
  factModal.classList.add('hidden');
  gamePaused = false;
});

/** MOTOR SIMPLE DE JUEGO **/
const keys = { left:false, right:false, up:false };
let touch = { left:false, right:false, up:false };

window.addEventListener('keydown', (e)=>{
  if(['ArrowLeft','a','A'].includes(e.key)) keys.left = true;
  if(['ArrowRight','d','D'].includes(e.key)) keys.right = true;
  if(['ArrowUp', ' ', 'w','W'].includes(e.key)) keys.up = true;
});
window.addEventListener('keyup', (e)=>{
  if(['ArrowLeft','a','A'].includes(e.key)) keys.left = false;
  if(['ArrowRight','d','D'].includes(e.key)) keys.right = false;
  if(['ArrowUp', ' ', 'w','W'].includes(e.key)) keys.up = false;
});

// Controles táctiles
const attachHold = (btn, prop) => {
  const on = ()=>{ touch[prop]=true; btn.classList.add('active'); };
  const off = ()=>{ touch[prop]=false; btn.classList.remove('active'); };
  btn.addEventListener('touchstart', (e)=>{ e.preventDefault(); on(); });
  btn.addEventListener('touchend', (e)=>{ e.preventDefault(); off(); });
  btn.addEventListener('mousedown', (e)=>{ e.preventDefault(); on(); });
  btn.addEventListener('mouseup', (e)=>{ e.preventDefault(); off(); });
  btn.addEventListener('mouseleave', (e)=>{ e.preventDefault(); off(); });
};
attachHold(btnLeft, 'left');
attachHold(btnRight, 'right');
attachHold(btnJump, 'up');

muteBtn.addEventListener('click', ()=>{
  audioEnabled = !audioEnabled;
  muteBtn.textContent = audioEnabled ? '🔊' : '🔇';
});

restartBtn.addEventListener('click', ()=>{
  resetGame();
});

overlayBtn.addEventListener('click', ()=>{
  overlay.classList.add('hidden');
  gamePaused = false;
});

/** ART Y FONDOS (sin dependencias; se dibujan shapes y degradados) **/
function drawParallaxSky(t){
  // Cielo nocturno con estrellas y montañas de fondo
  const grad = ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0, '#061629');
  grad.addColorStop(.5, '#0b3050');
  grad.addColorStop(.5, '#1d3a20');
  grad.addColorStop(1, '#2b1c0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,W,H);

  // Montañas
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for(let i=0;i<6;i++){
    const y = 280 + Math.sin((t*0.0001+i)*2)*4;
    ctx.beginPath();
    ctx.moveTo(-100 + i*220, y);
    ctx.lineTo(80 + i*220, 120 + y);
    ctx.lineTo(260 + i*220, y);
    ctx.closePath();
    ctx.fill();
  }

  // Estrellas parpadeantes
  for(let i=0;i<70;i++){
    const x = (i*97 + (t*0.03)) % W;
    const y = (i*i*13) % 240;
    const r = (i%5===0) ? 1.8 : 1;
    ctx.globalAlpha = (Math.sin((t*0.002)+i)+1)/3 + 0.2;
    ctx.beginPath();
    ctx.arc(x, y+20, r, 0, Math.PI*2);
    ctx.fillStyle = '#c7f9ff';
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/** ENTIDADES **/
class Rect {
  constructor(x,y,w,h){ this.x=x; this.y=y; this.w=w; this.h=h; }
  get left(){ return this.x; }
  get right(){ return this.x+this.w; }
  get top(){ return this.y; }
  get bottom(){ return this.y+this.h; }
  intersects(r){
    return !(this.right<r.left || this.left>r.right || this.bottom<r.top || this.top>r.bottom);
  }
}

class Player extends Rect {
  constructor(x,y){
    super(x,y,36,48);
    this.vx=0; this.vy=0;
    this.speed=0.22;
    this.jump=-6.9;
    this.maxvx=3.2;
    this.onGround=false;
    this.facing=1;
    this.color='#a3e635'; // lime
    this.invulnerable=0;
  }
  update(dt, platforms){
    // Input combinado (teclado y táctil)
    const left = keys.left || touch.left;
    const right = keys.right || touch.right;
    const up = keys.up || touch.up;

    if(left && !right){ this.vx -= this.speed*dt; this.facing=-1; }
    if(right && !left){ this.vx += this.speed*dt; this.facing= 1; }
    if(!(left||right)){
      // fricción
      this.vx *= 0.88;
      if(Math.abs(this.vx)<0.02) this.vx=0;
    }
    this.vx = clamp(this.vx, -this.maxvx, this.maxvx);

    // Gravedad
    this.vy += 0.3 * (dt/16.6667);
    if(this.vy > 12) this.vy = 12;

    // Saltar
    if(up && this.onGround){
      this.vy = this.jump;
      this.onGround = false;
      sfx('jump');
    }

    // Mover en X y colisiones
    this.x += this.vx;
    for(const p of platforms){
      if(this.intersects(p)){
        if(this.vx>0) this.x = p.left - this.w;
        if(this.vx<0) this.x = p.right;
        this.vx = 0;
      }
    }

    // Mover en Y y colisiones
    this.y += this.vy;
    this.onGround = false;
    for(const p of platforms){
      if(this.intersects(p)){
        if(this.vy>0){ this.y = p.top - this.h; this.vy=0; this.onGround=true; }
        if(this.vy<0){ this.y = p.bottom; this.vy=0; }
      }
    }

    // Límites del mundo
    if(this.x < 0) this.x = 0;
    if(this.x + this.w > levelWidth) this.x = levelWidth - this.w;

    // Caer fuera de pantalla
    if(this.y > H + 200){
      loseLife();
    }

    if(this.invulnerable>0) this.invulnerable -= dt;
  }
  draw(ctx){
    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath();
    ctx.ellipse(this.x+this.w/2, this.y+this.h, 14, 6, 0, 0, Math.PI*2);
    ctx.fill();

    // Cuerpo
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.w, this.h);

    // Detalles del héroe (simple)
    ctx.fillStyle = '#0b1023';
    // ojos
    ctx.fillRect(this.x+10 + (this.facing>0?6:0), this.y+14, 6, 6);
    // banda
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(this.x+2, this.y+8, this.w-4, 4);
  }
}

class Platform extends Rect{
  constructor(x,y,w,h){ super(x,y,w,h); }
  draw(ctx){
    // Suelo con textura
    const grd = ctx.createLinearGradient(0,this.y,0,this.y+this.h);
    grd.addColorStop(0, '#3a2c15');
    grd.addColorStop(1, '#5a4423');
    ctx.fillStyle = grd;
    ctx.fillRect(this.x, this.y, this.w, this.h);

    // borde
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.fillRect(this.x, this.y, this.w, 3);
  }
}

class Hazard extends Rect{
  constructor(x,y,w,h){ super(x,y,w,h); }
  draw(ctx){
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(this.x, this.y, this.w, this.h);
    // señales
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    for(let i=0;i<this.w;i+=16){
      ctx.beginPath();
      ctx.moveTo(this.x+i, this.y+this.h);
      ctx.lineTo(this.x+i+8, this.y+this.h-12);
      ctx.lineTo(this.x+i+16, this.y+this.h);
      ctx.closePath();
      ctx.fill();
    }
  }
}

class Collectible extends Rect{
  constructor(x,y,idx){
    super(x,y,22,22);
    this.idx = idx; // índice de FACTS
    this.collected = false;
    this.b = Math.random()*Math.PI*2;
  }
  update(dt){ this.b += dt*0.006; }
  draw(ctx){
    // Glifo brillante
    const cx = this.x + this.w/2, cy = this.y + this.h/2 + Math.sin(this.b)*4;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(this.b)*0.2);
    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(0, -10);
    ctx.lineTo(10, 0);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// Mundo y niveles
let levelWidth = W*2;
let platforms = [];
let hazards = [];
let collectibles = [];
let goal = new Rect(levelWidth-60, H-120, 40, 80);

let player = new Player(40, H-140);

let gamePaused = true;
let score = 0;
let lives = 3;
let glyphs = 0;
let glyphsTotal = 0;
let currentLevel = 0;

const LEVELS = [
  {
    name: "Nivel 1: Quebrada Chorunga",
    width: W*2,
    platforms: [
      [0, H-40, W*2, 40],
      [220, H-140, 140, 20],
      [420, H-240, 160, 20],
      [660, H-180, 120, 20],
      [860, H-120, 120, 20]
    ],
    hazards: [
      [540, H-40, 60, 40], // pozo
    ],
    collectibles: [
      [260, H-170, 0],
      [460, H-270, 1],
      [700, H-210, 2],
      [900, H-150, 3],
      [1200, H-70, 4]
    ]
  },
  {
    name: "Nivel 2: Cerro Chillihuay",
    width: W*2.2,
    platforms: [
      [0, H-40, W*2.2, 40],
      [180, H-110, 120, 20],
      [330, H-180, 160, 20],
      [550, H-260, 140, 20],
      [760, H-220, 160, 20],
      [980, H-160, 120, 20],
      [1160, H-220, 160, 20]
    ],
    hazards: [
      [380, H-40, 80, 40],
      [820, H-40, 80, 40],
    ],
    collectibles: [
      [200, H-140, 5],
      [360, H-210, 6],
      [580, H-290, 7],
      [1000, H-190, 8],
      [1180, H-250, 9]
    ]
  }
];

function loadLevel(idx){
  const L = LEVELS[idx];
  currentLevel = idx;
  levelWidth = L.width;
  platforms = L.platforms.map(p => new Platform(...p));
  hazards = L.hazards.map(h => new Hazard(...h));
  collectibles = L.collectibles.map(c => new Collectible(...c));
  glyphsTotal = collectibles.length;
  glyphs = 0;
  hudGlyphsTotal.textContent = glyphsTotal;
  hudGlyphs.textContent = glyphs;
  hudLevel.textContent = L.name;
  player = new Player(40, H-140);
  goal = new Rect(levelWidth-60, H-120, 40, 80);
}

function nextLevelOrWin(){
  if(currentLevel < LEVELS.length-1){
    loadLevel(currentLevel+1);
    overlayTitle.textContent = "¡Nivel superado!";
    overlayText.textContent = "Has desbloqueado nuevas tarjetas en el Museo. ¡Prepárate para el siguiente reto!";
    overlayBtn.textContent = "Siguiente nivel";
    overlay.classList.remove('hidden');
    gamePaused = true;
  } else {
    overlayTitle.textContent = "¡Has protegido Chillihuay!";
    overlayText.textContent = "Completaste todos los niveles y desbloqueaste el Museo Virtual. Comparte lo aprendido con tu familia y comunidad.";
    overlayBtn.textContent = "Volver a jugar";
    overlay.classList.remove('hidden');
    gamePaused = true;
    resetGame(false); // no mostrar overlay inicial otra vez
  }
}

function loseLife(){
  lives -= 1;
  hudLives.textContent = lives;
  sfx('hit');
  if(lives <= 0){
    overlayTitle.textContent = "Inténtalo de nuevo";
    overlayText.textContent = "Recuerda: moverte con calma y observar el terreno es clave, como en una visita de campo real.";
    overlayBtn.textContent = "Reiniciar";
    overlay.classList.remove('hidden');
    gamePaused = true;
    resetGame();
  } else {
    // reubicar al jugador
    player = new Player(40, H-140);
  }
}

function resetGame(showStart=true){
  score = 0;
  lives = 3;
  hudScore.textContent = score;
  hudLives.textContent = lives;
  loadLevel(0);
  if(showStart){
    overlayTitle.textContent = "Guardianes de Chillihuay";
    overlayText.innerHTML = "Recolecta glifos para aprender sobre los petroglifos de Chillihuay (Río Grande, Condesuyos). " +
      "Usa <kbd>←</kbd><kbd>→</kbd> y <kbd>Espacio</kbd>. En móviles, usa los botones.";
    overlayBtn.textContent = "Comenzar";
    overlay.classList.remove('hidden');
    gamePaused = true;
  } else {
    overlay.classList.add('hidden');
    gamePaused = false;
  }
}

function checkCollisions(){
  // Hazard
  for(const h of hazards){
    if(player.intersects(h) && player.invulnerable<=0){
      player.invulnerable = 800; // ms
      loseLife();
      break;
    }
  }
  // Collectibles
  for(const c of collectibles){
    if(!c.collected && player.intersects(c)){
      c.collected = true;
      score += 100;
      glyphs += 1;
      hudScore.textContent = score;
      hudGlyphs.textContent = glyphs;
      sfx('pickup');
      unlocked[c.idx] = true;
      renderMuseum();
      showFact(c.idx);
    }
  }
  // Goal
  if(player.intersects(goal)){
    sfx('win');
    nextLevelOrWin();
  }
}

/** CÁMARA **/
let camX = 0;
function applyCamera(){
  camX = clamp(player.x - W/2 + player.w/2, 0, levelWidth - W);
  ctx.save();
  ctx.translate(-camX, 0);
}

/** BUCLE PRINCIPAL **/
let last = 0;
function frame(ts){
  const dt = Math.min(32, ts - last || 16.6667);
  last = ts;
  if(!gamePaused){
    // UPDATE
    player.update(dt, platforms);
    collectibles.forEach(c => c.update(dt));
    checkCollisions();
  }

  // DRAW
  drawParallaxSky(ts);

  applyCamera();

  // plataformas
  for(const p of platforms) p.draw(ctx);
  // goal (tótem)
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
  ctx.fillStyle = 'rgba(255,255,255,.15)';
  ctx.fillRect(goal.x, goal.y, goal.w, 6);

  // hazards
  for(const h of hazards) h.draw(ctx);
  // collectibles
  for(const c of collectibles) if(!c.collected) c.draw(ctx);
  // player
  player.draw(ctx);

  ctx.restore();

  requestAnimationFrame(frame);
}

resetGame(true);
requestAnimationFrame(frame);
