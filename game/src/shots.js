// Gobble Dash — screenshot poses. Each pose arranges the game's own objects
// (turkey, obstacles, corn, farmer, HUD numbers) into a readable scene and
// returns the state the main loop should freeze in. No fake overlays: what
// the screenshot shows is the game itself, mid-render.
import { VIEW } from './config.js';

export function poseForShot(shot, turkey, world) {
  const base = { score: 0, lives: 3, corn: 0, state: 'title', result: null };

  if (shot === 'title') {
    // Title screen over a calm farmyard, turkey standing at the start line.
    turkey.reset();
    world.reset();
    return base;
  }

  if (shot === 'play') {
    // Mid-run in the barnyard: turkey mid-jump over a fence, corn arc above,
    // a swinging knife ahead, the farmer closing in behind.
    turkey.reset();
    world.reset();
    world.distance = 486;
    world.speed = 380;
    world.farmerGap = 96;
    world.stageIndex = 1;
    turkey.y = VIEW.groundY - turkey.h - 95;
    turkey.onGround = false;
    turkey.vy = -220;
    world.obstacles = [
      { kind: 'fence', x: 330, passed: false, swing: 0 },
      { kind: 'knife', x: 640, passed: false, swing: 0.9 },
      { kind: 'pumpkin', x: 830, passed: false, swing: 0 },
    ];
    world.corns = [
      { x: 300, y: VIEW.groundY - 150, got: false },
      { x: 334, y: VIEW.groundY - 176, got: false },
      { x: 368, y: VIEW.groundY - 150, got: false },
      { x: 520, y: VIEW.groundY - 90, got: false },
      { x: 552, y: VIEW.groundY - 90, got: false },
    ];
    return { ...base, score: 640, lives: 2, corn: 9, state: 'playing' };
  }

  if (shot === 'caught') {
    // The end screen after the farmer caught up: last heart gone, farmer near.
    turkey.reset();
    world.reset();
    world.distance = 486;
    world.farmerGap = 8;
    return {
      ...base,
      score: 720,
      lives: 0,
      corn: 12,
      state: 'over',
      result: { won: false, score: 720, distance: 486, corn: 12, best: 486 },
    };
  }

  if (shot === 'escaped') {
    // The win screen: the turkey reached the woods at 1000m.
    turkey.reset();
    world.reset();
    world.distance = 1000;
    world.stageIndex = 2;
    return {
      ...base,
      score: 1840,
      lives: 2,
      corn: 31,
      state: 'over',
      result: { won: true, score: 1840, distance: 1000, corn: 31, best: 1000 },
    };
  }

  return base;
}
