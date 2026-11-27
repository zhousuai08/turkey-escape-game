// Gobble Dash — everything drawn on the canvas: the farm, the barn, the
// kitchen, the turkey, the farmer, the obstacles, the HUD and the screens.
// All art is drawn from shapes in the game's own autumn palette.

import { FIELD, TURKEY, FARMER, PALETTE, FONT, ESCAPE_DISTANCE } from './config.js';
import { stageFor } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTurkey(ctx, x, y, width, height, cycle, ducking, hiding, invulnerable, time) {
  if (hiding) return;
  if (invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const legSwing = Math.sin(cycle) * 7;
  const bob = Math.abs(Math.sin(cycle)) * 2;
  // Legs.
  ctx.strokeStyle = PALETTE.turkeyLeg;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + height - 8);
  ctx.lineTo(x + 22 + legSwing, y + height + 6);
  ctx.moveTo(x + 42, y + height - 8);
  ctx.lineTo(x + 42 - legSwing, y + height + 6);
  ctx.stroke();
  // Fanned tail.
  const tailX = x + 2;
  const tailY = y + 14;
  PALETTE.turkeyTail.forEach((colour, i) => {
    ctx.fillStyle = colour;
    ctx.save();
    ctx.translate(tailX, tailY);
    ctx.rotate(-0.9 + i * 0.45);
    ctx.beginPath();
    ctx.ellipse(-14, -8, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(x + width / 2, y + height / 2 + bob, width / 2, height / 2 - 2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(x + width / 2 - 4, y + height / 2 + 2 + bob, 16, 11, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head and neck.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.fillRect(x + width - 16, y - 6, 12, 20);
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(x + width - 8, y - 10, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak and wattle.
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(x + width + 2, y - 12);
  ctx.lineTo(x + width + 13, y - 8);
  ctx.lineTo(x + width + 2, y - 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(x + width - 2, y + 1, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(x + width - 6, y - 13, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (ducking) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height + 8, width / 2 + 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarmer(ctx, x, y, time, close) {
  // The farmer runs in from the left, pitchfork in hand, hat bouncing.
  const bob = Math.abs(Math.sin(time * 11)) * 4;
  const legSwing = Math.sin(time * 11) * 9;
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 62);
  ctx.lineTo(x + 20 + legSwing, y + 92);
  ctx.moveTo(x + 38, y + 62);
  ctx.lineTo(x + 38 - legSwing, y + 92);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(x + 12, y + 40, 34, 26);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(x + 8, y + 18, 42, 26);
  // Arms reaching forward.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 26);
  ctx.lineTo(x + 62, y + 14);
  ctx.stroke();
  // Head, nose, moustache.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(x + 30, y + 8 - bob * 0.4, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x + 20, y + 6 - bob * 0.4, 20, 4);
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(x + 30, y - 2 - bob * 0.4, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 18, y - 14 - bob * 0.4, 24, 12);
  // Pitchfork.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 62, y + 14);
  ctx.lineTo(x + 78, y - 22);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 78, y - 22);
  ctx.lineTo(x + 72, y - 34);
  ctx.moveTo(x + 78, y - 22);
  ctx.lineTo(x + 78, y - 36);
  ctx.moveTo(x + 78, y - 22);
  ctx.lineTo(x + 84, y - 34);
  ctx.stroke();
  if (close) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('HE IS RIGHT BEHIND YOU!', x + 30, y - 46);
  }
}

function drawObstacle(ctx, item, time) {
  const { x, y, width, height } = item;
  if (item.type === 'fence') {
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(x, y, 6, height);
    ctx.fillRect(x + width - 6, y, 6, height);
    ctx.fillRect(x - 4, y + 12, width + 8, 8);
    ctx.fillRect(x - 4, y + 38, width + 8, 8);
  } else if (item.type === 'haybale') {
    ctx.fillStyle = PALETTE.hay;
    roundRect(ctx, x, y + 8, width, height - 8, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2 + 4, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2 + 4, 7, 0, Math.PI * 2);
    ctx.stroke();
  } else if (item.type === 'pin') {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(time * 6);
    ctx.fillStyle = '#b98a4a';
    roundRect(ctx, -width / 2, -7, width, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(-width / 2 - 10, -4, 10, 8);
    ctx.fillRect(width / 2, -4, 10, 8);
    ctx.restore();
  } else if (item.type === 'knife') {
    if (item.falling) {
      // Warning shadow where it will land.
      ctx.fillStyle = 'rgba(229, 83, 75, 0.35)';
      ctx.beginPath();
      ctx.ellipse(x + width / 2, FIELD.groundY + 4, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.danger;
      ctx.font = `bold 20px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('!', x + width / 2, y - 8);
    }
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(x, y + 14);
    ctx.lineTo(x + width, y + 14);
    ctx.lineTo(x + width / 2, y + height);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(x + 1, y, width - 2, 14);
  } else if (item.type === 'oven') {
    ctx.fillStyle = PALETTE.ovenBody;
    roundRect(ctx, x, y, width, height, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenDoor;
    roundRect(ctx, x + 12, y + 18, width - 24, 52, 6);
    ctx.fill();
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + 44, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a2a30';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(x + 16 + i * 22, y + 82, 12, 6);
    ctx.fillStyle = PALETTE.flame;
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', x + width / 2, y - 8);
  } else if (item.type === 'beam') {
    ctx.fillStyle = '#6e4522';
    ctx.fillRect(x, y, width, 10);
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.arc(x + 14, y + 22, 12, 0, Math.PI * 2);
    ctx.arc(x + width - 14, y + 22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('DUCK!', x + width / 2, y - 8);
  } else if (item.type === 'grate') {
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x, FIELD.groundY - 6, width, 8);
    ctx.fillStyle = '#777';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x + 6 + i * 13, FIELD.groundY - 4, 6, 4);
    if (item.flame) {
      const flick = Math.sin(time * 22) * 6;
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(x + 6, FIELD.groundY - 6);
      ctx.quadraticCurveTo(x + width / 2 + flick, FIELD.groundY - 74, x + width - 6, FIELD.groundY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.flameCore;
      ctx.beginPath();
      ctx.moveTo(x + 16, FIELD.groundY - 6);
      ctx.quadraticCurveTo(x + width / 2 - flick, FIELD.groundY - 44, x + width - 16, FIELD.groundY - 6);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawScenery(ctx, state, time) {
  const stage = state.stage;
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.sky);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
  // Sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1080, 110, 44, 0, Math.PI * 2);
  ctx.fill();
  // Clouds drift with the world.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 - state.distance * 1.6) % 1400 + 1400) % 1400 - 60;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant hills / rooftops / kitchen wall, by stage.
  if (stage.name === 'Kitchen') {
    ctx.fillStyle = '#a8876a';
    ctx.fillRect(0, 300, FIELD.width, FIELD.groundY - 300);
    ctx.fillStyle = '#8a6a4a';
    for (let i = 0; i < 8; i += 1) ctx.fillRect(i * 170 + 20, 330, 120, 90);
    ctx.fillStyle = '#e8dcc8';
    ctx.font = `bold 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('~ THE KITCHEN ~', 40, 280);
  } else {
    ctx.fillStyle = stage.name === 'Barn' ? '#5d3d2a' : '#6e8a3c';
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 160) {
      ctx.lineTo(x, FIELD.groundY - 90 - Math.sin((x + state.distance) * 0.004) * 40);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    // A red barn and a fence line in the farmyard.
    if (stage.name === 'Farmyard') {
      ctx.fillStyle = '#b3543f';
      ctx.fillRect(980, FIELD.groundY - 150, 150, 150);
      ctx.fillStyle = '#7a3a2c';
      ctx.beginPath();
      ctx.moveTo(970, FIELD.groundY - 150);
      ctx.lineTo(1055, FIELD.groundY - 210);
      ctx.lineTo(1140, FIELD.groundY - 150);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff6e6';
      ctx.fillRect(1035, FIELD.groundY - 90, 40, 90);
    }
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
  // Scattered grass tufts and stones scrolling past.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 12; i += 1) {
    const gx = ((i * 173 - state.distance * 9.6) % 1400 + 1400) % 1400 - 60;
    ctx.fillRect(gx, FIELD.groundY + 30 + (i % 3) * 18, 14, 4);
  }
  // The forest gate at the end of the kitchen, when it is near.
  const remaining = ESCAPE_DISTANCE - state.distance;
  if (remaining < 420) {
    const gateX = FIELD.width - 120 + remaining * 2.2;
    ctx.fillStyle = '#2f5d33';
    ctx.fillRect(gateX, FIELD.groundY - 190, 16, 190);
    ctx.fillRect(gateX + 150, FIELD.groundY - 190, 16, 190);
    ctx.fillStyle = '#3f7d44';
    ctx.fillRect(gateX, FIELD.groundY - 210, 182, 26);
    ctx.fillStyle = '#fff6e6';
    ctx.font = `bold 24px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM', gateX + 91, FIELD.groundY - 222);
  }
}

export function drawWorld(ctx, state, time) {
  drawScenery(ctx, state, time);
  const p = state.player;
  // Haystacks (hide spots) under the items.
  for (const item of state.items) {
    if (item.kind === 'haystack') {
      ctx.fillStyle = item.used ? '#a8872a' : PALETTE.hay;
      ctx.beginPath();
      ctx.ellipse(item.x + item.width / 2, item.y + item.height, item.width / 2, item.height / 2 + 10, 0, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = PALETTE.hayDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(item.x + item.width / 2, item.y + item.height, item.width / 2, item.height / 2 + 10, 0, Math.PI, 0);
      ctx.stroke();
      if (!item.used && state.gap < FARMER.hideRange) {
        ctx.fillStyle = PALETTE.good;
        ctx.font = `bold 18px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('HIDE!  [H]', item.x + item.width / 2, item.y - 12);
      }
    }
  }
  // Corn.
  for (const item of state.items) {
    if (item.kind === 'corn') {
      ctx.save();
      ctx.translate(item.x + item.size / 2, item.y + item.size / 2 + Math.sin(time * 4 + item.x) * 3);
      ctx.rotate(Math.sin(time * 2 + item.x) * 0.2);
      ctx.fillStyle = item.golden ? PALETTE.cornGolden : PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7dc24a';
      ctx.beginPath();
      ctx.ellipse(0, -16, 5, 9, -0.5, 0, Math.PI * 2);
      ctx.ellipse(0, -16, 5, 9, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  // Obstacles.
  for (const item of state.items) {
    if (item.kind === 'obstacle') drawObstacle(ctx, item, time);
  }
  // The farmer, behind the turkey by the gap.
  const farmerX = p.x - 90 - (state.gap / FARMER.startGap) * 190;
  if (farmerX > -120) drawFarmer(ctx, farmerX, FIELD.groundY - FARMER.height, time, state.gap < 60);
  // The turkey (or the haystack it hides in).
  if (p.hiding) {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(p.x + TURKEY.width / 2, FIELD.groundY + 4, 56, 44, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.font = `bold 18px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('shhh…', p.x + TURKEY.width / 2, FIELD.groundY - 60);
  } else {
    const height = p.ducking ? TURKEY.duckHeight : TURKEY.height;
    drawTurkey(ctx, p.x, p.y + (TURKEY.height - height), TURKEY.width, height, p.runCycle, p.ducking, p.hiding, p.invulnerable, time);
  }
}

export function drawHud(ctx, state) {
  const stage = stageFor(state.distance);
  // HUD text sits over a bright sky, sun and clouds, so it carries a shadow.
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 5;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 16, 14, 420, 92, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 26px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${state.score}`, 34, 48);
  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Corn ${state.corn}   •   ${stage.name}`, 34, 78);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'right';
  const remaining = Math.max(0, Math.ceil(ESCAPE_DISTANCE - state.distance));
  ctx.fillText(`${remaining} m to the forest`, 1264, 48);
  // Lives as hearts.
  ctx.textAlign = 'left';
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < state.lives ? PALETTE.danger : 'rgba(255,255,255,0.25)';
    ctx.font = '26px sans-serif';
    ctx.fillText('♥', 34 + i * 34, 100);
  }
  // Farmer gap bar: how close the farmer is.
  const barX = 470;
  const barW = 380;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, barX, 22, barW, 26, 8);
  ctx.fill();
  const closeness = 1 - Math.max(0, Math.min(1, state.gap / FARMER.startGap));
  ctx.fillStyle = closeness > 0.75 ? PALETTE.danger : closeness > 0.45 ? '#f2a93b' : PALETTE.good;
  roundRect(ctx, barX + 3, 25, Math.max(8, (barW - 6) * closeness), 20, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', barX, 66);
  ctx.textAlign = 'right';
  ctx.fillText(state.gap < 60 ? 'RUN!' : `${Math.round(state.gap)} m behind`, barX + barW, 66);
  // Stage progress: three pips under the HUD, clear of the distance text.
  ctx.textAlign = 'center';
  ctx.font = `bold 16px ${FONT}`;
  ['Farmyard', 'Barn', 'Kitchen'].forEach((name, i) => {
    const cx = 950 + i * 110;
    ctx.fillStyle = stage.name === name ? '#ffd23f' : 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(cx, 122, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(name, cx, 148);
  });
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
}

/**
 * A centred panel sized to its content: title, one line per entry, a button,
 * and room for a best-score line under the button. Returns the button rect
 * and the y for the best-score line, so nothing ever overlaps.
 */
function drawPanel(ctx, title, lines, button, buttonAction) {
  const panelX = 290;
  const panelW = 700;
  const panelTop = 120;
  const titleY = 190;
  const linesTop = 244;
  const lineH = 32;
  const buttonY = linesTop + lines.length * lineH + 18;
  const buttonH = 58;
  const bestY = buttonY + buttonH + 30;
  const panelH = bestY + 22 - panelTop;
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, panelX, panelTop, panelW, panelH, 18);
  ctx.fill();
  ctx.strokeStyle = '#f2a93b';
  ctx.lineWidth = 3;
  roundRect(ctx, panelX, panelTop, panelW, panelH, 18);
  ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.font = `bold 44px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(title, FIELD.width / 2, titleY);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `22px ${FONT}`;
  lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, linesTop + i * lineH));
  const buttonRect = { x: 490, y: buttonY, w: 300, h: buttonH, action: buttonAction };
  if (button) {
    ctx.fillStyle = '#e8a33c';
    roundRect(ctx, buttonRect.x, buttonRect.y, buttonRect.w, buttonRect.h, 12);
    ctx.fill();
    ctx.fillStyle = '#2a1a08';
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText(button, FIELD.width / 2, buttonY + 39);
  }
  return { button: buttonRect, bestY };
}

export function drawTitle(ctx, state, best) {
  const { button, bestY } = drawPanel(
    ctx,
    'GOBBLE DASH',
    [
      'Thanksgiving morning. The farmer is coming for you, Gobbles.',
      'Run the farmyard, the barn and the kitchen —',
      'jump the fences, duck the beams, dodge the knives,',
      'and make it to the forest. Do not become dinner.',
      '',
      'SPACE / ↑ / click — jump      ↓ / S — duck & slide',
      'H near a haystack — hide from the farmer',
      'P — pause      M — mute',
    ],
    '▶  START RUNNING',
    'start',
  );
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `19px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(best > 0 ? `Best score: ${best}` : 'First run? The farmer is patient. You should not be.', FIELD.width / 2, bestY);
  return [button];
}

export function drawOver(ctx, state, best) {
  const caught = state.caught;
  const lines = caught
    ? [
        'The farmer got you.',
        `You ran ${Math.floor(state.distance)} m and scored ${state.score}.`,
        'The oven was already warm. Next time, run faster —',
        'and hide in the hay when he gets close.',
      ]
    : [
        'You made it to the forest!',
        `You ran ${Math.floor(state.distance)} m and scored ${state.score}.`,
        'The farmer is still looking in the haystacks.',
        'Gobble on, free turkey.',
      ];
  const { button, bestY } = drawPanel(ctx, caught ? 'CAUGHT!' : 'ESCAPED!', lines, '↻  RUN AGAIN  (R)', 'restart');
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `19px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Best score: ${best}`, FIELD.width / 2, bestY);
  return [button];
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 48px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', FIELD.width / 2, 340);
  ctx.font = `22px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Press P to keep running', FIELD.width / 2, 390);
}
