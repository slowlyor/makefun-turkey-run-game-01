// Gobble Dash — the game loop and state machine: title → playing → paused →
// caught / escaped, plus the screenshot poses (?shot=title|play|caught|escaped)
// the maker uses to capture the game's own screens.
import { VIEW, RUN, SCORE } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { poseForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const sound = new SoundBank();
const turkey = new Turkey();
const world = new World();
const renderer = new Renderer(ctx);

let state = 'title'; // title | playing | paused | over
let frozen = false; // screenshot pose: render the scene, never advance it
let score = 0;
let lives = RUN.startLives;
let cornCount = 0;
let result = null;
let best = 0;
try { best = Number(window.localStorage.getItem('gobble-dash-best') || 0) || 0; } catch { best = 0; }
let time = 0;
let last = performance.now();

const input = new Input(canvas, (key) => {
  if (frozen) return;
  if (state === 'title' && (key === ' ' || key === 'arrowup' || key === 'click' || key === 'enter')) startRun();
  else if (state === 'over' && (key === 'r' || key === ' ' || key === 'click' || key === 'enter')) startRun();
  else if (state === 'playing' && key === 'p') { state = 'paused'; sound.stopMusic(); }
  else if (state === 'paused' && key === 'p') { state = 'playing'; sound.startMusic(); }
});

function startRun() {
  sound.ensure();
  sound.click();
  turkey.reset();
  world.reset();
  score = 0;
  lives = RUN.startLives;
  cornCount = 0;
  result = null;
  state = 'playing';
  input.drain();
  sound.startMusic();
}

function endRun(won) {
  state = 'over';
  sound.stopMusic();
  if (won) sound.escaped(); else sound.caught();
  if (world.distance > best) {
    best = world.distance;
    try { window.localStorage.setItem('gobble-dash-best', String(best)); } catch { /* private mode */ }
  }
  result = { won, score, distance: world.distance, corn: cornCount, best };
}

function onWorldEvent(kind) {
  if (kind === 'corn') {
    cornCount += 1;
    score += SCORE.corn;
    sound.corn();
  } else if (kind === 'hit') {
    turkey.hurt();
    sound.hit();
    lives -= 1;
    if (lives <= 0 || world.stumbleHit()) endRun(false);
  } else if (kind === 'nearmiss') {
    score += SCORE.nearMiss;
  } else if (kind === 'stage') {
    score += SCORE.stageBonus;
    sound.gobble();
  }
}

function drawScene() {
  const stage = world.stage();
  renderer.drawBackground(stage, 0, 0);
  for (const c of world.corns) renderer.drawCorn(ctx, c, time);
  for (const o of world.obstacles) renderer.drawObstacle(ctx, o, time);
  renderer.drawFarmer(ctx, state === 'title' ? 190 : world.farmerGap, time);
  turkey.draw(ctx);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;

  if (state === 'playing' && !frozen) {
    if (input.jumpPressed()) turkey.jump(sound);
    turkey.update(dt, input.slideHeld(), sound);
    world.update(dt, turkey, onWorldEvent);
    score += Math.floor(world.speed * dt * SCORE.perMetre / 26);
    if (world.escaped) endRun(true);
    else if (world.caught) endRun(false);
  }

  drawScene();

  if (state === 'playing' || state === 'paused') {
    renderer.drawHud(ctx, {
      score,
      distance: world.distance,
      lives,
      speed: world.speed,
      stageName: world.stage().name,
      farmerGap: world.farmerGap,
    });
    if (world.stageAnnounce > 0) renderer.drawStageBanner(ctx, world.stage().name, world.stageAnnounce / 2.2);
    if (world.nearMissFlash > 0) renderer.drawNearMiss(ctx);
    if (state === 'paused' && !frozen) renderer.drawPaused(ctx);
  } else if (state === 'title') {
    renderer.drawTitle(ctx, best);
  } else if (state === 'over' && result) {
    renderer.drawEnd(ctx, result);
  }

  requestAnimationFrame(frame);
}

// Screenshot poses (?shot=title|play|caught|escaped): freeze the game in a
// readable state so the dossier's screenshots are real renders of this code.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  frozen = true;
  const posed = poseForShot(shot, turkey, world);
  score = posed.score;
  lives = posed.lives;
  cornCount = posed.corn;
  state = posed.state;
  result = posed.result;
  if (posed.result && posed.result.distance > best) best = posed.result.distance;
}

requestAnimationFrame(frame);
