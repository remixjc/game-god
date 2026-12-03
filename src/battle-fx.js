const themes = {
  strike: ['slash', '#abcdd1', '#f4ffef', 480],
  yujian_liuguang: ['sword', '#59e5ce', '#edfff5', 560],
  jiuxiao_leifu: ['lightning', '#a490ff', '#eee0ff', 650],
  taiyin_hanshui: ['ice', '#68cbff', '#e6fcff', 600],
  fentian_lihuo: ['flame', '#ff742d', '#ffe29e', 620],
  qingmu_huichun: ['life', '#69e6a2', '#dcffbc', 470],
  xuangui_zhenyue: ['shield', '#f5bb62', '#fff1bf', 490],
  huanyue_mixin: ['moon', '#d68bf5', '#f7d9ff', 610],
  wanjian_guizong: ['rain', '#ffcb72', '#fffae0', 850],
  tayun_gangfeng: ['wind', '#89dcff', '#efffff', 520],
  guard: ['shield', '#8ce1d3', '#e4fff0', 410],
  pill: ['life', '#a4e87b', '#eeffd7', 410],
  enemySlash: ['slash', '#ef8979', '#ffe2bd', 400],
  fire: ['flame', '#f44335', '#ffd38d', 430],
  frost: ['ice', '#8dd2ff', '#ddf4ff', 430],
  ward: ['shield', '#d991da', '#ffddf5', 360],
  burn: ['embers', '#f57535', '#ffd78d', 250],
  regrowth: ['life', '#69e6a2', '#dcffbc', 250]
};

const tau = Math.PI * 2;
const clamp = value => Math.max(0, Math.min(value, 1));
const easeOut = value => 1 - (1 - value) ** 3;

function stroke(ctx, path, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(path);
}

function glow(ctx, x, y, radius, color, intensity) {
  const fade = ctx.createRadialGradient(x, y, 1, x, y, radius);
  fade.addColorStop(0, color);
  fade.addColorStop(1, color + '00');
  ctx.globalAlpha = intensity;
  ctx.fillStyle = fade;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

function arcRibbon(ctx, x, y, size, angle, color, light, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  const trail = new Path2D('M -1 .43 Q -.38 .51 .48 -.37 Q .8 -.7 .93 -.98 Q .98 -.58 .75 -.26 Q .04 .62 -1 .43Z');
  const gradient = ctx.createLinearGradient(-1, .45, .75, -.63);
  gradient.addColorStop(0, color + '00');
  gradient.addColorStop(.47, color + '9b');
  gradient.addColorStop(.85, light);
  gradient.addColorStop(1, color + '00');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.shadowColor = color;
  ctx.shadowBlur = 17;
  ctx.fill(trail);
  stroke(ctx, new Path2D('M -.84 .45 Q -.12 .4 .53 -.42 Q .81 -.77 .92 -.95'), gradient, .024);
  ctx.restore();
}

function blade(ctx, x, y, length, angle, color, light, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(length, length);
  ctx.globalAlpha = alpha;
  ctx.shadowColor = color;
  ctx.shadowBlur = 13;
  const gradient = ctx.createLinearGradient(-1, 0, .25, 0);
  gradient.addColorStop(0, color + '00');
  gradient.addColorStop(.72, color);
  gradient.addColorStop(1, light);
  ctx.fillStyle = gradient;
  ctx.fill(new Path2D('M -1 0 L -.19 -.053 L .25 0 L -.19 .053Z'));
  stroke(ctx, new Path2D('M -.5 0 H .22'), light, .022);
  ctx.restore();
}

function ring(ctx, x, y, radius, angle, color, alpha, yScale = .55) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1, yScale);
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  const outer = new Path2D();
  outer.arc(0, 0, radius, 0, tau);
  stroke(ctx, outer, color, 2);
  const runes = new Path2D();
  for (let i = 0; i < 12; i += 1) {
    const a = i * tau / 12;
    runes.moveTo(Math.cos(a - .05) * radius * .88, Math.sin(a - .05) * radius * .88);
    runes.lineTo(Math.cos(a) * radius * .73, Math.sin(a) * radius * .73);
    runes.lineTo(Math.cos(a + .05) * radius * .88, Math.sin(a + .05) * radius * .88);
  }
  stroke(ctx, runes, color, 1.5);
  ctx.restore();
}

function bolt(ctx, x, y, scale, color, light, alpha) {
  const branches = new Path2D();
  branches.moveTo(x - 29 * scale, y - 132 * scale);
  branches.lineTo(x + 10 * scale, y - 81 * scale);
  branches.lineTo(x - 12 * scale, y - 56 * scale);
  branches.lineTo(x + 18 * scale, y - 32 * scale);
  branches.lineTo(x, y);
  branches.moveTo(x + 9 * scale, y - 80 * scale);
  branches.lineTo(x + 47 * scale, y - 66 * scale);
  branches.lineTo(x + 60 * scale, y - 44 * scale);
  branches.moveTo(x - 11 * scale, y - 56 * scale);
  branches.lineTo(x - 43 * scale, y - 45 * scale);
  branches.lineTo(x - 59 * scale, y - 20 * scale);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = color;
  ctx.shadowBlur = 22;
  stroke(ctx, branches, color, 11 * scale);
  stroke(ctx, branches, light, 3 * scale);
  ctx.restore();
}

function shards(ctx, x, y, scale, time, color, light) {
  for (let i = 0; i < 7; i += 1) {
    const angle = i * tau / 7 + .12;
    const size = (15 + (i * 11 % 21)) * scale;
    const radius = (34 + time * 37) * scale;
    ctx.save();
    ctx.translate(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * .65);
    ctx.rotate(angle + Math.PI / 2);
    ctx.scale(size, size);
    ctx.globalAlpha = Math.sin(Math.PI * clamp(time)) ** .55;
    ctx.shadowColor = color;
    ctx.shadowBlur = 9;
    ctx.fillStyle = color + 'bd';
    const crystal = new Path2D('M 0 -1 L .33 -.26 L .3 .47 L 0 .8 L -.35 .28 L -.35 -.45 Z');
    ctx.fill(crystal);
    stroke(ctx, crystal, light, .045);
    stroke(ctx, new Path2D('M 0 -1 L 0 .8 M -.35 -.45 L 0 -.22 L .33 -.26'), light, .04);
    ctx.restore();
  }
}

function sparks(ctx, x, y, scale, life, color, light, rising) {
  if (life <= 0 || life >= 1) return;
  ctx.save();
  ctx.globalAlpha = (1 - life) ** 1.25;
  ctx.shadowColor = color;
  ctx.shadowBlur = 9;
  for (let i = 0; i < 25; i += 1) {
    const angle = i * 2.39996;
    const radius = (18 + i * 89 % 95) * easeOut(life) * scale;
    const dx = Math.cos(angle) * radius;
    const dy = Math.sin(angle) * radius * .7 + (rising ? -life * 54 * scale : 0);
    const particle = new Path2D();
    particle.moveTo(x + dx * .84, y + dy * .88);
    particle.lineTo(x + dx, y + dy);
    stroke(ctx, particle, i % 3 ? color : light, (1 + i % 3) * scale);
  }
  ctx.restore();
}

function displayNumber(ctx, beat, target, scale, impact, light) {
  if (impact < 0) return;
  const alpha = Math.min(1, impact * 10, (1 - impact) * 5);
  const main = beat.amount ? (beat.amount > 0 ? '+' : '−') + Math.abs(beat.amount)
    : beat.shield ? '+' + beat.shield : '';
  const note = beat.response === 'interrupt' ? '打断' : beat.response === 'evade' ? '闪避'
    : beat.blocked ? '格挡' : beat.shield ? '护盾' : '';
  if (!main && !note) return;
  const raised = target.y - (25 + easeOut(impact) * 43) * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#081215';
  ctx.lineWidth = 5 * scale;
  ctx.fillStyle = beat.amount > 0 ? '#baffc4' : beat.side === 'player' && beat.amount < 0 ? '#ffc9bb' : light;
  if (main) {
    ctx.font = `800 ${Math.round(39 * scale)}px system-ui`;
    ctx.strokeText(main, target.x, raised);
    ctx.fillText(main, target.x, raised);
  }
  if (note) {
    ctx.font = `700 ${Math.max(12, Math.round(17 * scale))}px system-ui`;
    ctx.strokeText(note, target.x, raised + (main ? 27 * scale : 0));
    ctx.fillText(note, target.x, raised + (main ? 27 * scale : 0));
  }
  ctx.restore();
}

function paint(ctx, beat, theme, start, target, scale, progress, contact) {
  const [kind, color, light] = theme;
  const windup = clamp(progress / contact);
  const impact = (progress - contact) / (1 - contact);
  const burst = clamp(impact);
  const life = impact < 0 ? 0 : (1 - burst) ** 2;
  const direction = start.x > target.x ? -1 : 1;
  const fly = easeOut(windup);
  const x = start.x + (target.x - start.x) * fly;
  const y = start.y + (target.y - start.y) * fly;
  const size = beat.heavy ? scale * 1.25 : scale;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, target.x, target.y, 85 * size, color, life * .42);

  switch (kind) {
    case 'slash':
    case 'sword': {
      const angle = direction > 0 ? .1 + burst * .45 : 2.04 + burst * .6;
      const alpha = impact > 0 ? 1 - burst : windup;
      if (kind === 'sword') {
        for (let i = -1; i <= 1; i += 1) {
          const lead = i === 0 ? 1 : .67;
          blade(ctx, start.x + (x - start.x) * lead, y + i * 24 * size, (105 - Math.abs(i) * 19) * size, direction > 0 ? -.16 : 3.24, color, light, alpha);
        }
      }
      arcRibbon(ctx, x, y, (kind === 'sword' ? 72 : 88) * size, angle, color, light, alpha);
      if (impact > 0) arcRibbon(ctx, target.x, y + 11 * size, 65 * size, angle + .87, color, light, life * .72);
      break;
    }
    case 'lightning':
      ring(ctx, target.x, target.y + 17 * size, (39 + 20 * windup) * size, .13, color, (1 - burst) * windup);
      if (impact >= 0) {
        bolt(ctx, target.x, target.y, size, color, light, (1 - burst) ** 2);
        bolt(ctx, target.x + 27 * size, target.y + 8 * size, size * .69, color, light, life * .55);
      }
      break;
    case 'ice':
      if (start.x !== target.x) blade(ctx, x, y, 71 * size, direction > 0 ? 0 : Math.PI, color, light, (1 - burst) * windup);
      ring(ctx, target.x, target.y + 10 * size, (35 + 33 * burst) * size, .12, color, windup * (1 - burst));
      shards(ctx, target.x, target.y, size, clamp((progress - .12) / .88), color, light);
      break;
    case 'flame':
      for (let i = 0; i < 5; i += 1) {
        const lag = Math.max(0, fly - i * .1);
        arcRibbon(ctx, start.x + (target.x - start.x) * lag, y + Math.sin(i + progress * 4) * 30 * size,
          (65 - i * 6 + burst * 22) * size, direction > 0 ? .45 + i * .2 : Math.PI + i * .21, color, light, (1 - burst) * windup * (1 - i * .12));
      }
      break;
    case 'moon':
      arcRibbon(ctx, target.x, target.y, 69 * size, -1.02 + windup * 1.1, color, light, (1 - burst) * windup);
      ring(ctx, target.x, target.y, (46 + burst * 37) * size, -.52, color, (1 - burst) * windup);
      break;
    case 'rain':
      ring(ctx, target.x, target.y - 35 * size, (59 + burst * 31) * size, .06, color, (1 - burst) * windup);
      for (let i = 0; i < 11; i += 1) {
        const drop = clamp((progress - (i * 7 % 11) * .027) / .66);
        const bladeX = target.x + (i - 5) * 15 * size + (1 - drop) * 35 * size;
        const bladeY = target.y - (137 - drop * 199) * size;
        blade(ctx, bladeX, bladeY, (67 + i % 3 * 11) * size, 1.83, color, light, Math.sin(Math.PI * drop) ** .5);
      }
      break;
    case 'shield':
    case 'life':
    case 'wind':
      for (let i = 0; i < 3; i += 1) {
        const trace = clamp((progress - i * .11) / .73);
        const rise = kind === 'life' ? 17 - trace * 69 : i * 7;
        ring(ctx, target.x, target.y + rise * size, (31 + easeOut(trace) * 40) * size,
          kind === 'wind' ? -.4 + i * .18 : i * .13, i === 1 ? light : color,
          Math.sin(trace * Math.PI) * (1 - i * .1), kind === 'shield' ? .85 : .58);
      }
      break;
    case 'embers':
      break;
  }
  sparks(ctx, target.x, target.y, size, burst, color, light, ['flame', 'life', 'embers'].includes(kind));
  if (beat.blocked && impact >= 0) {
    ring(ctx, target.x, target.y, (40 + burst * 44) * size, -.32, '#ffe3a8', life, .87);
  }
  ctx.restore();
  displayNumber(ctx, beat, target, size, impact, light);
}

function movePortraits(stage, beat, theme, contact) {
  const target = stage.querySelector(`.fighter--${beat.side} .fighter-portrait img`);
  const source = beat.from && stage.querySelector(`.fighter--${beat.from} .fighter-portrait img`);
  if (!target?.animate) return [];
  const [kind, , , duration] = theme;
  const direction = beat.side === 'enemy' ? 1 : -1;
  const mobility = stage.clientWidth < 520 ? .63 : 1;
  const reeling = beat.amount < 0 && beat.from !== beat.side;
  const animations = [];

  if (source && source !== target) {
    const step = (kind === 'slash' ? 23 : 12) * direction * mobility;
    animations.push(source.animate([
      { transform: 'scale(1.035)' },
      { transform: `translateX(${-step * .34}px) scale(1.06)`, offset: contact * .44 },
      { transform: `translateX(${step}px) rotate(${direction * 2}deg) scale(1.14)`, offset: contact },
      { transform: 'scale(1.035)' }
    ], { duration, easing: 'ease-in-out' }));
  }

  const motion = beat.response === 'evade' ? [
    { transform: 'scale(1.04)', opacity: 1 },
    { transform: `translateX(${-28 * mobility}px) scale(1.08)`, opacity: .22, offset: contact },
    { transform: 'scale(1.04)', opacity: 1 }
  ] : reeling ? [
    { transform: 'scale(1.04)', offset: contact - .04 },
    { transform: `translateX(${direction * 16 * mobility}px) rotate(${direction * 2}deg) scale(1.095)`, filter: 'brightness(1.48) saturate(.72)', offset: contact + .05 },
    { transform: `translateX(${-direction * 5 * mobility}px) scale(1.06)`, filter: 'brightness(.98)', offset: contact + .23 },
    { transform: 'scale(1.04)' }
  ] : [
    { transform: 'scale(1.04)' },
    { transform: 'scale(1.085)', filter: 'brightness(1.16)', offset: contact },
    { transform: 'scale(1.04)' }
  ];
  animations.push(target.animate(motion, { duration, easing: 'ease-out' }));
  return animations;
}

function playBeat(stage, canvas, ctx, output, beat, signal, { onCast, onImpact }) {
  const theme = themes[beat.effect];
  const duration = theme[3];
  const contact = theme[0] === 'rain' ? .57 : .37;
  const header = stage.querySelector('.battle-top');
  const position = side => {
    const portrait = stage.querySelector(`.fighter--${side} .fighter-portrait`);
    const bounds = portrait.getBoundingClientRect();
    const origin = canvas.getBoundingClientRect();
    return { x: bounds.left - origin.left + bounds.width / 2, y: bounds.top - origin.top + bounds.height * .56 };
  };

  return new Promise(resolve => {
    if (signal.aborted) {
      resolve();
      return;
    }
    let frame = 0;
    let started;
    let landed = false;
    output.textContent = beat.caption ?? '';
    stage.dataset.effect = beat.effect;
    onCast(beat);
    const animations = movePortraits(stage, beat, theme, contact);
    function cleanup() {
      cancelAnimationFrame(frame);
      animations.forEach(animation => animation.cancel());
      signal.removeEventListener('abort', cleanup);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      resolve();
    }
    function draw(now) {
      started ??= now;
      const progress = clamp((now - started) / duration);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      const pixelsX = Math.round(width * density);
      const pixelsY = Math.round(height * density);
      if (canvas.width !== pixelsX || canvas.height !== pixelsY) {
        canvas.width = pixelsX;
        canvas.height = pixelsY;
      }
      ctx.setTransform(density, 0, 0, density, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      const target = position(beat.side);
      const source = beat.from ? position(beat.from) : target;
      const scale = Math.max(.62, Math.min(1.36, width / 680));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, header.offsetHeight, width, height - header.offsetHeight);
      ctx.clip();
      paint(ctx, beat, theme, source, target, scale, progress, contact);
      ctx.restore();
      if (!landed && progress >= contact) {
        onImpact(beat);
        landed = true;
      }
      if (progress < 1) frame = requestAnimationFrame(draw);
      else cleanup();
    }
    signal.addEventListener('abort', cleanup, { once: true });
    frame = requestAnimationFrame(draw);
  });
}

export async function playBattleEffects(stage, beats, signal, cues) {
  const canvas = stage?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx || matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) {
    cues.onSkip(beats);
    return;
  }
  const output = stage.querySelector('.battle-cue');
  try {
    for (const beat of beats) {
      if (signal.aborted) break;
      await playBeat(stage, canvas, ctx, output, beat, signal, cues);
    }
  } finally {
    output.textContent = '';
    delete stage.dataset.effect;
  }
}
