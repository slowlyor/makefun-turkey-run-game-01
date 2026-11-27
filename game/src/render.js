// Gobble Dash — everything on screen: the autumn farmyard and kitchen, the
// farmer giving chase, the obstacles, the HUD and the title / end screens.
// All art is original canvas drawing; no images are loaded.
import { VIEW, STAGES } from './config.js';
import { KIND } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.scroll = 0;
    this.clouds = [
      { x: 120, y: 70, s: 1 }, { x: 420, y: 46, s: 0.7 }, { x: 760, y: 90, s: 1.2 },
    ];
  }

  drawBackground(stage, dt, speed) {
    const ctx = this.ctx;
    this.scroll += speed * dt;
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
    g.addColorStop(0, stage.sky[0]);
    g.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    // Sun
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(830, 76, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath(); ctx.arc(830, 76, 26, 0, Math.PI * 2); ctx.fill();
    // Clouds drift slowly.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const c of this.clouds) {
      const cx = ((c.x - this.scroll * 0.08) % 1100 + 1100) % 1100 - 80;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, 46 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 26 * c.s, c.y + 4, 30 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Distant barn / kitchen silhouette per stage.
    ctx.fillStyle = 'rgba(120,60,30,0.35)';
    if (stage.name === 'KITCHEN') {
      ctx.fillRect(60, 300, 220, 170);
      ctx.fillRect(120, 260, 100, 40);
      ctx.fillRect(700, 320, 180, 150);
    } else {
      ctx.beginPath();
      ctx.moveTo(60, 470); ctx.lineTo(150, 360); ctx.lineTo(240, 470); ctx.closePath(); ctx.fill();
      ctx.fillRect(640, 380, 180, 90);
      ctx.beginPath();
      ctx.moveTo(630, 382); ctx.lineTo(730, 320); ctx.lineTo(830, 382); ctx.closePath(); ctx.fill();
    }
    // Ground
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, VIEW.groundY, VIEW.w, VIEW.h - VIEW.groundY);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, VIEW.groundY, VIEW.w, 12);
    // Ground dashes rushing past.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 12; i++) {
      const gx = ((i * 97 - this.scroll) % 1060 + 1060) % 1060 - 50;
      ctx.fillRect(gx, VIEW.groundY + 30 + (i % 3) * 12, 34, 4);
    }
    // Fence posts along the back of the yard.
    ctx.fillStyle = '#7a4a26';
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 82 - this.scroll * 0.6) % 1120 + 1120) % 1120 - 60;
      ctx.fillRect(fx, VIEW.groundY - 26, 6, 26);
    }
    ctx.fillRect(0, VIEW.groundY - 22, VIEW.w, 4);
  }

  drawCorn(ctx, c, t) {
    const bob = Math.sin(t * 5 + c.x * 0.02) * 3;
    ctx.save();
    ctx.translate(c.x, c.y + bob);
    ctx.fillStyle = '#2f7d32';
    ctx.beginPath();
    ctx.ellipse(-6, -14, 4, 10, -0.5, 0, Math.PI * 2);
    ctx.ellipse(6, -14, 4, 10, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f9a825';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * 5, -12); ctx.lineTo(i * 5, 12); ctx.stroke();
    }
    ctx.restore();
  }

  drawObstacle(ctx, o, t) {
    const def = KIND[o.kind];
    const x = o.x;
    const y = VIEW.groundY - def.h;
    ctx.save();
    if (o.kind === 'fence') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x, y + 8, def.w, def.h - 8);
      ctx.fillStyle = '#a9713f';
      ctx.fillRect(x - 4, y, def.w + 8, 8);
      ctx.fillRect(x - 4, y + 26, def.w + 8, 7);
    } else if (o.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath(); ctx.arc(x + def.w / 2, y + def.h / 2 + 8, 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b07f2a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x + def.w / 2, y + def.h / 2 + 8, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + def.w / 2, y + def.h / 2 + 8, 13, 0, Math.PI * 2); ctx.stroke();
    } else if (o.kind === 'pumpkin') {
      ctx.fillStyle = '#e67e22';
      ctx.beginPath(); ctx.ellipse(x + def.w / 2, y + def.h / 2 + 8, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d35400';
      ctx.beginPath(); ctx.ellipse(x + def.w / 2 - 8, y + def.h / 2 + 8, 6, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + def.w / 2 + 8, y + def.h / 2 + 8, 6, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2f7d32';
      ctx.fillRect(x + def.w / 2 - 3, y - 2, 6, 10);
    } else if (o.kind === 'knife') {
      // A carving knife swinging from a hook — slide under it.
      const pivotX = x + def.w / 2;
      const pivotY = 40;
      const angle = Math.sin(o.swing) * 0.45;
      ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(pivotX, 78); ctx.stroke();
      ctx.save();
      ctx.translate(pivotX, 78);
      ctx.rotate(angle);
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(-4, 0, 8, 26);
      ctx.fillStyle = '#cfd8dc';
      ctx.beginPath();
      ctx.moveTo(-7, 26); ctx.lineTo(7, 26); ctx.lineTo(2, 92); ctx.lineTo(-2, 92);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#eceff1';
      ctx.beginPath(); ctx.moveTo(-4, 30); ctx.lineTo(4, 30); ctx.lineTo(1, 84); ctx.lineTo(-1, 84); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#d43d2a';
      ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SLIDE!', pivotX, 150);
    } else if (o.kind === 'oven') {
      // The dreaded oven, door glowing, waiting for a turkey.
      ctx.fillStyle = '#37474f';
      roundRect(ctx, x, y, def.w, def.h, 8); ctx.fill();
      ctx.fillStyle = '#ff7043';
      roundRect(ctx, x + 12, y + 18, def.w - 24, 40, 6); ctx.fill();
      ctx.fillStyle = '#ffcc80';
      roundRect(ctx, x + 18, y + 24, def.w - 36, 28, 4); ctx.fill();
      ctx.fillStyle = '#263238';
      ctx.beginPath(); ctx.arc(x + 22, y + 68, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + def.w - 22, y + 68, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff5722';
      ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', x + def.w / 2, y - 8);
      // Heat shimmer.
      ctx.strokeStyle = 'rgba(255,112,67,0.6)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const hx = x + 16 + i * 34 + Math.sin(t * 6 + i) * 3;
        ctx.beginPath(); ctx.moveTo(hx, y - 2); ctx.lineTo(hx, y - 16); ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawFarmer(ctx, gap, t) {
    // The farmer runs in from the left, closing the gap when the turkey errs.
    const x = 170 - gap - 56;
    if (x < -90) return;
    const y = VIEW.groundY;
    const run = Math.sin(t * 16) * 8;
    ctx.save();
    ctx.translate(x, y);
    // Legs
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-6 + run, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(6 - run, 0); ctx.stroke();
    // Overalls
    ctx.fillStyle = '#1565c0';
    ctx.fillRect(-16, -96, 32, 48);
    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(-16, -96, 32, 16);
    // Arms reaching for the turkey
    ctx.strokeStyle = '#e8b98a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(10, -88); ctx.lineTo(34 + run * 0.4, -78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -88); ctx.lineTo(30 - run * 0.4, -64); ctx.stroke();
    // Head + straw hat
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath(); ctx.arc(0, -108, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f9d648';
    ctx.beginPath(); ctx.ellipse(0, -116, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-11, -128, 22, 12);
    // Angry eyes fixed on the turkey
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(6, -110, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // "He's gaining!" warning when the gap is small.
    if (gap < 70) {
      ctx.fillStyle = '#d32f2f';
      ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText("HE'S RIGHT BEHIND YOU!", 16, 34);
    }
  }

  drawHud(ctx, hud) {
    const { score, distance, lives, speed, stageName, farmerGap } = hud;
    ctx.save();
    // Top bar
    ctx.fillStyle = 'rgba(43,26,18,0.72)';
    roundRect(ctx, 12, 10, 936, 52, 10); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${score}`, 26, 34);
    ctx.fillText(`DIST ${Math.floor(distance)}m / 1000m`, 250, 34);
    ctx.fillStyle = '#ffd54f';
    ctx.fillText(stageName, 560, 34);
    // Hearts
    ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < lives ? '#e0492f' : 'rgba(255,255,255,0.25)';
      ctx.fillText('♥', 800 + i * 32, 36);
    }
    // Farmer proximity meter
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, 12, 70, 220, 12, 6); ctx.fill();
    ctx.fillStyle = farmerGap < 70 ? '#e0492f' : '#7fae4c';
    roundRect(ctx, 12, 70, Math.max(10, (farmerGap / 190) * 220), 12, 6); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('FARMER', 240, 80);
    ctx.restore();
  }

  drawTitle(ctx, best) {
    ctx.save();
    ctx.fillStyle = 'rgba(43,26,18,0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 64px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('GOBBLE DASH', VIEW.w / 2, 150);
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('— a turkey escape —', VIEW.w / 2, 192);
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW.w / 2, 240);
    ctx.fillText('Run 1000m to the woods. Jump the fences, slide under the', VIEW.w / 2, 272);
    ctx.fillText('carving knife, and NEVER stop near the oven.', VIEW.w / 2, 300);
    ctx.fillStyle = '#ffe98a';
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('SPACE / ↑ / CLICK — jump      ↓ / S — slide      P — pause', VIEW.w / 2, 356);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN', VIEW.w / 2, 420);
    if (best > 0) {
      ctx.fillStyle = '#ffd54f';
      ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(`Best escape so far: ${Math.floor(best)}m`, VIEW.w / 2, 462);
    }
    ctx.restore();
  }

  drawPaused(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(43,26,18,0.6)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 44px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW.w / 2, 270);
    ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Press P to keep running', VIEW.w / 2, 310);
    ctx.restore();
  }

  drawEnd(ctx, result) {
    const won = result.won;
    ctx.save();
    ctx.fillStyle = won ? 'rgba(27,60,30,0.72)' : 'rgba(60,20,14,0.72)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#aeea00' : '#ff8a65';
    ctx.font = 'bold 58px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', VIEW.w / 2, 160);
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(
      won
        ? 'The turkey made it to the woods. No dinner today!'
        : 'The farmer caught the turkey… dinner is served.',
      VIEW.w / 2, 208,
    );
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`SCORE ${result.score}    ·    DISTANCE ${Math.floor(result.distance)}m`, VIEW.w / 2, 268);
    ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`Corn munched: ${result.corn}    ·    Best: ${Math.floor(result.best)}m`, VIEW.w / 2, 306);
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW.w / 2, 380);
    ctx.restore();
  }

  drawStageBanner(ctx, name, alpha) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = 'rgba(43,26,18,0.7)';
    roundRect(ctx, VIEW.w / 2 - 190, 150, 380, 64, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name, VIEW.w / 2, 192);
    ctx.restore();
  }

  drawNearMiss(ctx) {
    ctx.save();
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLOSE ONE! +15', VIEW.w / 2, 120);
    ctx.restore();
  }
}
