import { createBattleAudio } from './battle-audio.js';
import { playBattleEffects } from './battle-fx.js?v=3';
import {
  addJournal, beginBattle, canLearn, chapters, cooldownTurns, freshGame, intentFor,
  ranks, realms, snapshots, spellBlock, takeTurn, turnDescriptions
} from './game.js?v=2';

const main = document.querySelector('#main');
const dialog = document.querySelector('#dialog');
const live = document.querySelector('#announcement');
const storageKey = 'jiuxiao-wendao-v1';
const numerals = ['一', '二', '三'];
const battleAudio = createBattleAudio();
const icons = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9Z"/>',
  map: '<path d="M3 6.5 9 4l6 2.5L21 4v14l-6 2.5L9 18l-6 2.5zM9 4v14m6-11.5v14"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zm0 0A2.5 2.5 0 0 0 6.5 22H20m-11-14h7m-7 4h5"/>',
  settings: '<path d="m10 3-.6 2.3-2 .9-2.1-.9-2 3.4 1.6 1.5v2.6l-1.6 1.5 2 3.4 2.1-.9 2 .9L10 20h4l.6-2.3 2-.9 2.1.9 2-3.4-1.6-1.5v-2.6l1.6-1.5-2-3.4-2.1.9-2-.9L14 3z"/><circle cx="12" cy="11.5" r="2.7"/>',
  stone: '<path d="m12 2 7 6v8l-7 6-7-6V8zM5 8l7 4 7-4m-7 4v10m0-20v10"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  sword: '<path d="m14 17-5-5m2-2 8-7 2 2-7 8M5 19l5-5m-6 3 3 3m0-8 5 5"/>',
  heart: '<path d="M12 20 4.4 12.6a4.5 4.5 0 0 1 6.4-6.4l1.2 1.2 1.2-1.2a4.5 4.5 0 0 1 6.4 6.4Z"/>',
  flame: '<path d="M11 3c3 4 1 6 3 8 1-1 2-3 2-4 3 3 4 6 3 9a7 7 0 0 1-14-2c0-4 3-7 6-11z"/><path d="M12 13c-1 2-3 4-2 6a2.5 2.5 0 0 0 5-1c0-2-2-4-3-5z"/>',
  shield: '<path d="m12 3 7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
  scroll: '<path d="M6 17h11a2 2 0 0 0 2-2V4H8a2 2 0 0 0-2 2v11Zm0 0v1a2 2 0 0 1-4 0v-1h4m4-9h5m-5 4h5m4-8h1a2 2 0 1 1 0 4h-1"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  time: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  volume: '<path d="M3 9v6h4l5 4V5L7 9H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9v6h4l5 4V5L7 9H3zm13 1 5 5m0-5-5 5"/>',
  guide: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.01"/>'
};
const icon = (name, size = 18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[name] ?? ''}</svg>`;
const safe = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const image = source => './public-assets/' + source.split('/').at(-1).replace(/\.png$/, '.webp');
const chapterNumber = index => `第${numerals[index]}章`;
let state;
let view = 'journey';
let spellFilter = 'all';
let spells;
let characters;
let maps;
let ladder;
let character;
let storageAvailable = true;
let activeTurn = null;
let dialogFocus = null;

document.querySelectorAll('[data-icon]').forEach(item => { item.innerHTML = icon(item.dataset.icon); });

function load() {
  try {
    const candidate = JSON.parse(localStorage.getItem(storageKey));
    if (candidate?.version === 1 && chapters[candidate.chapter] && Number.isInteger(candidate.cleared) &&
        candidate.cleared >= candidate.chapter && candidate.cleared <= chapters.length &&
        Array.isArray(candidate.loadout) && candidate.loadout.length === 4 &&
        candidate.loadout.every(id => spells.has(id)) && Array.isArray(candidate.journal) &&
        (!candidate.battle || candidate.battle.stats && Array.isArray(candidate.battle.events))) {
      return candidate;
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) storageAvailable = false;
  }
  return freshGame();
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    storageAvailable = false;
  }
}

function notify(message) {
  live.textContent = message;
}

function panelHeading(symbol, title, extra = '') {
  return `<div class="panel-heading"><h2>${icon(symbol, 17)}${title}</h2>${extra}</div>`;
}

function button(label, action, symbol = '', variant = 'primary', attributes = '') {
  return `<button type="button" class="button button--${variant}" data-action="${action}" ${attributes}>${label}${symbol ? icon(symbol, 17) : ''}</button>`;
}

function audioToggleContent() {
  return `${icon(battleAudio.muted ? 'mute' : 'volume', 17)}<span>${battleAudio.muted ? '静音' : '音效'}</span>`;
}

function audioToggle(className) {
  return `<button type="button" class="${className} audio-toggle" role="switch" aria-label="战斗音效" aria-checked="${!battleAudio.muted}" data-action="toggle-audio">${audioToggleContent()}</button>`;
}

function toggleAudio() {
  battleAudio.setMuted(!battleAudio.muted);
  if (!battleAudio.muted) battleAudio.activate();
  document.querySelectorAll('[data-action="toggle-audio"]').forEach(control => {
    control.setAttribute('aria-checked', String(!battleAudio.muted));
    control.innerHTML = audioToggleContent();
  });
}

function meter(label, value, max, kind) {
  return `<div class="stat-meter">
    <div class="stat-label"><span>${label}</span><span><span data-meter-value>${value}</span><span class="dim"> / ${max}</span></span></div>
    <div class="meter-track meter--${kind}" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}"><span style="--meter:${value / max * 100}%"></span></div>
  </div>`;
}

function profile() {
  const stats = ranks(state, character);
  return `<section class="panel profile">
    ${panelHeading('compass', '修士档案', `<span class="quiet-tag"><i></i> 行于九州</span>`)}
    <div class="profile-identity">
      <img src="${image(character.art.portrait)}" alt="" width="75" height="82">
      <div><h3>${character.name}</h3><p>${character.title.replace('·', ' · ')}</p><span class="realm-tag"><i></i>${realms[state.cleared]}</span></div>
    </div>
    <div class="profile-meters">
      ${meter('气血', state.battle && !state.battle.outcome ? state.battle.hp : stats.hp, stats.hp, 'health')}
      ${meter('灵力', state.battle && !state.battle.outcome ? state.battle.spirit : stats.spirit, stats.spirit, 'spirit')}
    </div>
    <div class="profile-stats">
      <span>${icon('sword', 15)} 攻击 <b>${stats.attack}</b></span>
      <span>${icon('shield', 15)} 防御 <b>${stats.defense}</b></span>
    </div>
  </section>`;
}

function questCard(chapter) {
  const complete = state.cleared > state.chapter;
  return `<section class="panel quest">
    ${panelHeading('scroll', '当前任务', `<span class="${complete ? 'quiet-tag' : 'quest-tag'}">${complete ? '已完成' : '主线'}</span>`)}
    <div class="quest-body"><span class="quest-marker" aria-hidden="true">◆</span><div><h3>${chapter.quest}</h3><p>${chapter.objective}</p></div></div>
    <div class="quest-reward">${icon('stone', 15)}<span>历练奖励</span><strong>+${chapter.reward} 灵石</strong></div>
  </section>`;
}

function journal() {
  return `<section class="panel journal">${panelHeading('time', '修行手记')}
    <ul>${state.journal.slice(0, 4).map(entry => `<li><i></i><p>${safe(entry.text)}</p></li>`).join('')}</ul>
  </section>`;
}

function skillTray() {
  return `<section class="panel skill-tray">
    ${panelHeading('book', '出战法术', '<button type="button" class="text-button" data-view="spells">调整法术 ' + icon('chevron', 14) + '</button>')}
    <div class="tray-grid">${state.loadout.map((id, index) => {
      const spell = spells.get(id);
      const unlocked = canLearn(spell, state, ladder);
      return `<button type="button" class="tray-spell ${unlocked ? '' : 'tray-spell--locked'}" data-action="detail" data-value="${id}">
        <span class="spell-image"><img src="${image(spell.icon_256)}" alt="" width="56" height="56"><kbd>${index + 1}</kbd></span>
        <strong>${spell.name}</strong><small>${unlocked ? snapshots[id] : icon('lock', 11) + spell.unlock_realm + '解锁'}</small>
      </button>`;
    }).join('')}</div>
  </section>`;
}

function journey() {
  const chapter = chapters[state.chapter];
  if (state.battle) return battleScreen(chapter);
  const scene = maps.scenes.find(item => item.id === chapter.scene);
  const complete = state.cleared > state.chapter;
  const hasNext = complete && state.chapter < chapters.length - 1;
  const allDone = complete && !hasNext;
  return `<div class="location-line">
    <span>${icon('compass', 15)} 九 州 行 旅 <span class="location-separator"></span> ${chapterNumber(state.chapter)}</span>
    <button type="button" class="text-button location-map" data-view="map">${icon('pin', 15)} ${chapter.place}${icon('chevron', 14)}</button>
  </div>
  <div class="dashboard">
    <div class="dashboard-main">
      <section class="hero ${state.chapter ? 'hero--dim' : ''}">
        <img class="hero-art" src="${image(scene.art)}" alt="" fetchpriority="high" width="1680" height="945">
        <div class="hero-wash"></div><span class="hero-corner hero-corner--tr"></span><span class="hero-corner hero-corner--bl"></span>
        <div class="hero-content">
          <div class="chapter-label"><span></span>${chapterNumber(state.chapter)}<span class="label-dot"></span>${chapter.section}</div>
          <h1>${chapter.title}</h1>
          <p class="hero-subtitle">${chapter.subtitle}</p>
          <p class="hero-description">${chapter.description}</p>
          <div class="hero-actions">
            ${hasNext ? button('前往下一章', 'next', 'arrow') : allDone ? button('再战幽冥', 'begin', 'sword') : button(chapter.button, 'begin', 'arrow')}
            ${hasNext ? button('重温历练', 'begin', '', 'outline') : ''}
            ${state.chapter === 1 ? button('坊市丹药', 'shop', '', 'outline') : ''}
          </div>
        </div>
        <span class="hero-index"><b>${String(state.chapter + 1).padStart(2, '0')}</b><i></i>03</span>
      </section>
      ${skillTray()}
    </div>
    <aside class="dashboard-aside" aria-label="修行状态">${profile()}${questCard(chapter)}${journal()}</aside>
  </div>`;
}

function battleScreen(chapter) {
  const battle = state.battle;
  const stats = battle.stats;
  const intent = intentFor(chapter, battle);
  const scene = maps.scenes.find(item => item.id === chapter.scene);
  const won = battle.outcome === 'win';
  const active = !battle.outcome;
  const subtitle = won ? (state.chapter === 2 ? '九霄残卷已寻回' : '历练成功') : '历练失利';
  const defenseText = [battle.shield ? `护盾 ${battle.shield}` : '', battle.regrowth ? '回春' : ''].filter(Boolean).join(' · ');
  return `<div class="location-line"><span>${icon('sword', 16)} ${chapterNumber(state.chapter)}<span class="location-separator"></span>${chapter.quest}</span>
    <div class="battle-tools">${audioToggle('text-button')}
    <button type="button" class="text-button" data-action="help">${icon('guide', 16)} 操作指南</button></div></div>
  <div class="dashboard battle-layout"><div class="dashboard-main">
    <section class="battlefield ${active ? 'battlefield--active' : ''}">
      <img class="battle-bg" src="${image(scene.art)}" alt="">
      <div class="battle-mist" aria-hidden="true"></div>
      <header class="battle-top"><span>${chapter.title}</span><span class="battle-cue" aria-hidden="true"></span><span>第 ${battle.round} 回合</span></header>
      <div class="combatants">
        <article class="fighter fighter--player">
          <div class="fighter-portrait"><img src="${image(character.art.portrait)}" alt=""></div>
          <div class="fighter-meta"><div class="fighter-title"><h1>${character.name}</h1><span>${active ? realms[state.cleared] : '青云剑宗'}</span></div>
          ${meter('气血', battle.hp, stats.hp, 'health')}${meter('灵力', battle.spirit, stats.spirit, 'spirit')}
          <div class="sword-pips" aria-label="${battle.sword} 层剑意">剑意 ${[1, 2, 3].map(value => `<i class="${battle.sword >= value ? 'pip--full' : ''}" aria-hidden="true"></i>`).join('')}${defenseText ? `<span>${defenseText}</span>` : ''}</div></div>
        </article>
        <span class="versus" aria-hidden="true">御</span>
        <article class="fighter fighter--enemy">
          <div class="fighter-portrait"><img src="${image(characters.get(chapter.enemyArt).art.portrait)}" alt=""></div>
          <div class="fighter-meta"><div class="fighter-title"><h2>${chapter.enemy}</h2><span>${chapter.enemyTitle}</span></div>
          ${meter('气血', battle.enemyHp, chapter.hp, 'danger')}
          <div class="enemy-intent ${intent.kind === 'heavy' ? 'enemy-intent--heavy' : ''}">${active ? icon(intent.kind === 'ward' ? 'shield' : 'flame', 15) + ' 预兆：' + intent.name + (intent.enraged ? ' · 魔化' : '') : icon(won ? 'check' : 'sword', 15) + (won ? ' 对手已败' : ' 对手获胜')}${active && battle.ward ? '<span> · 护体中</span>' : ''}</div></div>
        </article>
      </div>
      <canvas class="battle-effects" aria-hidden="true"></canvas>
    </section>
    ${active ? `<section class="panel battle-actions">${panelHeading('sword', '选择招式', '<span class="quiet-tag action-tip">数字键 1–4 施法</span>')}
      <div class="battle-spells">${state.loadout.map((id, index) => battleSpell(spells.get(id), index)).join('')}</div>
      <div class="battle-basics">
        ${button('挥剑 <kbd>A</kbd>', 'strike', 'sword', 'outline', 'title="普通攻击，积攒一层剑意"')}
        ${button('吐纳 <kbd>G</kbd>', 'guard', 'shield', 'outline', 'title="获得护盾与灵力，会消耗一个回合"')}
        ${button(`回春丹 <span>×${state.pills}</span>`, 'pill', 'heart', 'outline', state.pills ? 'title="回复 45% 气血，会消耗一个回合"' : 'disabled')}
      </div>
    </section>` : `<section class="panel result-panel" tabindex="-1">
      <div><p class="eyeline">${won ? '历练告捷' : '需要整息'}</p><h2>${subtitle}</h2>
      <p>${won ? (battle.rewarded ? chapter.prize + ' · +' + chapter.reward + ' 灵石' : '本章历练已重温。') : '回营整息，即可恢复气血与灵力。'}</p></div>
      <div class="result-actions">${button(won ? '返回营地' : '再试一次', won ? 'camp' : 'begin', 'arrow')}${won ? '' : button('返回营地', 'camp', '', 'outline')}</div>
    </section>`}
  </div><aside class="dashboard-aside">
    <section class="panel battle-log">${panelHeading('scroll', '战斗记录')}<ol>${battle.events.map(event => `<li>${safe(event)}</li>`).join('')}</ol></section>
    ${questCard(chapter)}
    ${active ? button('退回营地', 'retreat', '', 'outline') : ''}
  </aside></div>`;
}

function battleSpell(spell, index) {
  const blocked = spellBlock(spell, state, ladder);
  return `<button type="button" class="battle-spell" data-action="cast" data-value="${spell.id}" ${blocked ? 'disabled' : ''} title="${blocked || turnDescriptions[spell.id]}">
    <img src="${image(spell.icon_256)}" alt="" width="44" height="44">
    <span><strong>${spell.name}</strong><small>${blocked || spell.cost.spirit + ' 灵力 · ' + snapshots[spell.id].split(' · ').at(-1)}</small></span><kbd>${index + 1}</kbd>
  </button>`;
}

function mapScreen() {
  const pins = [{ x: 43, y: 48 }, { x: 63, y: 68 }, { x: 63, y: 31 }];
  return `<div class="collection-head"><div><p class="eyeline">${icon('map', 17)} 九州行旅</p><h1>九州舆图</h1><p>${maps.world.lore}</p></div><span class="realm-tag">历练进度 ${state.cleared} / ${chapters.length}</span></div>
  <div class="map-layout">
    <div class="world-map">
      <img src="${image(maps.world.art)}" alt="绘有山脉、海岸与浮岛的九州全图" width="1680" height="945">
      ${chapters.map((chapter, index) => `<button type="button" class="map-pin ${state.chapter === index ? 'map-pin--current' : ''}" style="--pin-x:${pins[index].x}%;--pin-y:${pins[index].y}%;" data-action="travel" data-value="${index}" ${index > state.cleared || (state.battle && index !== state.chapter) ? 'disabled' : ''}>${icon(index > state.cleared ? 'lock' : 'pin', 16)}<span>${chapter.title}</span></button>`).join('')}
    </div>
    <section class="panel route-panel">${panelHeading('compass', '历练路线')}
      ${chapters.map((chapter, index) => `<button type="button" class="route-item" data-action="travel" data-value="${index}" ${index > state.cleared || (state.battle && index !== state.chapter) ? 'disabled' : ''}>
      <img src="${image(maps.scenes.find(scene => scene.id === chapter.scene).art)}" alt="" width="75" height="54">
      <span><small>${chapterNumber(index)} · ${chapter.section}</small><strong>${chapter.title}</strong></span>
      ${icon(index < state.cleared ? 'check' : index > state.cleared ? 'lock' : 'chevron', 16)}</button>`).join('')}
      ${state.battle ? '<p class="route-note">请在本章历练结束后再前往其他地点。</p>' : ''}
    </section>
  </div>`;
}

function spellScreen() {
  const filtered = [...spells.values()].filter(spell => spellFilter === 'all' || canLearn(spell, state, ladder) === (spellFilter === 'learned'));
  const filters = [['all', '全部法术'], ['learned', '已习得'], ['locked', '待参悟']];
  return `<div class="collection-head"><div><p class="eyeline">${icon('book', 17)} 青云藏经阁</p><h1>法术图鉴</h1><p>突破境界可参悟更多法术。最多配置四门已习得的法术出战。</p></div><span class="realm-tag">${realms[state.cleared]}</span></div>
  <div class="filter-row" aria-label="筛选法术">${filters.map(([value, label]) => `<button type="button" data-action="filter" data-value="${value}" aria-pressed="${spellFilter === value}">${label}</button>`).join('')}</div>
  ${filtered.length ? `<div class="collection-grid">${filtered.map(spell => {
    const learned = canLearn(spell, state, ladder);
    const equipped = state.loadout.indexOf(spell.id);
    const badge = !learned ? icon('lock', 13) + spell.unlock_realm + '解锁' : equipped >= 0 ? '已出战 · ' + (equipped + 1) + ' 位' : spell.school;
    return `<button type="button" class="panel collection-card ${learned ? '' : 'collection-card--locked'}" data-action="detail" data-value="${spell.id}">
      <img src="${image(spell.icon_256)}" alt="" width="256" height="256">
      <span><small>${badge}</small><strong>${spell.name}</strong><em>${snapshots[spell.id]}</em></span>
      ${icon('chevron', 15)}</button>`;
  }).join('')}</div>` : '<p class="panel empty-note">所有法术均已参悟。</p>'}`;
}

function render(keepFocus = false) {
  const focused = document.activeElement;
  const previousAction = keepFocus && main.contains(focused) ? focused.dataset.action : '';
  const previousValue = previousAction ? focused.dataset.value : undefined;
  main.innerHTML = view === 'map' ? mapScreen() : view === 'spells' ? spellScreen() : journey();
  document.querySelectorAll('.navigation [data-view]').forEach(item => {
    if (item.dataset.view === view) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  document.querySelector('#wallet').innerHTML = `${icon('stone', 19)}<span>灵石</span><strong>${state.stones}</strong>`;
  document.querySelector('#save-status').innerHTML = storageAvailable
    ? '<i class="status-dot"></i> 进度保存在此浏览器'
    : '<i class="status-dot status-dot--off"></i> 当前浏览器无法保存进度';
  if (keepFocus) {
    const same = [...main.querySelectorAll('[data-action]')].find(item => item.dataset.action === previousAction && item.dataset.value === previousValue && !item.disabled);
    (same ?? main.querySelector('.result-panel, [data-action="strike"]') ?? main).focus({ preventScroll: true });
  }
}

function navigate(destination) {
  if (destination !== view) {
    stopBattleEffects();
    view = destination;
    render();
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function showDialog(title, body) {
  if (!dialog.open) dialogFocus = document.activeElement;
  dialog.innerHTML = `<div class="dialog-heading"><h2 id="dialog-title">${title}</h2><button type="button" class="icon-button" data-action="close" aria-label="关闭">${icon('close', 20)}</button></div>${body}`;
  if (!dialog.open) dialog.showModal();
  else dialog.querySelector('[data-action="close"]').focus();
}

dialog.addEventListener('close', () => {
  if (dialogFocus?.isConnected && document.activeElement === document.body) dialogFocus.focus({ preventScroll: true });
  dialogFocus = null;
});

function showHelp() {
  showDialog('修行指南', `<div class="dialog-body guide-list">
    <p>每回合先看敌方预兆，再选择一个行动。施法、挥剑、吐纳或服丹后，等待双方动作结算。</p>
    <p><strong>数字键 1–4</strong> 施展对应法术。法术消耗灵力，回合结束时自然回复 9 点。雷符和寒水可打断蓄力。</p>
    <p><strong>A 挥剑</strong> 积攒剑意，<strong>G 吐纳</strong> 叠护盾、回灵力。三层剑意可在金丹期施展万剑归宗。</p>
    <p>每通过一章可突破一个境界。战斗和历练进度会随操作保存。</p>
  </div>`);
}

function showSettings() {
  showDialog('游戏设置', `<div class="dialog-body settings-list">
    <p>当前的修行进度保存在此浏览器。</p>
    <div class="settings-audio"><span>战斗音效</span>${audioToggle('button button--outline')}</div>
    ${button('查看修行指南', 'help', 'guide', 'outline')}
    ${button('重新开始修行', 'confirm-reset', 'chevron', 'outline')}
  </div>`);
}

function spellDetail(id) {
  const spell = spells.get(id);
  const unlocked = canLearn(spell, state, ladder);
  const equipped = state.loadout.indexOf(id);
  const cooldown = cooldownTurns(spell);
  showDialog(spell.name, `<div class="dialog-body">
    <div class="spell-detail"><img src="${image(spell.icon_256)}" alt="" width="112" height="112"><div><p class="eyeline">${spell.school} · ${spell.element} · ${spell.rarity}</p><p>${snapshots[id]}</p><small>${spell.cost.spirit} 灵力 · ${cooldown ? '冷却 ' + cooldown + ' 回合' : '每回合可用'}</small></div></div>
    <p>${spell.desc.split('。')[0]}。</p>
    <p>${turnDescriptions[id]}</p>
    ${!unlocked ? `<p class="detail-hint">${icon('lock', 16)} 达到${spell.unlock_realm}后解锁</p>` : equipped >= 0 ? `<p class="detail-hint">${icon('check', 16)} 已装备在第 ${equipped + 1} 个法术位</p>` : state.battle ? '<p class="detail-hint">返回营地后可调整出战法术。</p>' : `
    <strong class="slot-label">选择要替换的法术位</strong>
    <div class="slot-list">${state.loadout.map((current, index) => button((index + 1) + ' · ' + spells.get(current).name, 'equip', '', 'outline', `data-value="${id}" data-slot="${index}"`)).join('')}</div>`}
  </div>`);
}

function showShop() {
  const vendor = characters.get('shenqingli');
  showDialog('落霞丹药铺', `<div class="dialog-body"><div class="shop-vendor"><img src="${image(vendor.art.portrait)}" alt="" width="56" height="56"><div><strong>${vendor.name}</strong><p>丹霞谷 · 悬壶弟子</p></div></div><p>回春丹回复 45% 气血，战斗中服用会用去一回合。</p>
    <p>已携带 ${state.pills} 枚 · 剩余 ${state.stones} 灵石</p>
    ${button('购入回春丹 · 18 灵石', 'buy', 'stone', 'primary', state.stones < 18 ? 'disabled' : '')}
    ${state.stones < 18 ? '<p class="detail-hint">灵石不足。</p>' : ''}
  </div>`);
}

function start() {
  stopBattleEffects();
  battleAudio.activate();
  beginBattle(state, ranks(state, character));
  save();
  render();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  notify(state.battle.events[0]);
}

function stopBattleEffects() {
  activeTurn?.abort();
  activeTurn = null;
  battleAudio.stop();
}

function showImpact(stage, beat) {
  if (beat.hp === undefined) return;
  const kind = beat.side === 'player' ? 'health' : 'danger';
  const meter = stage.querySelector(`.fighter--${beat.side} .meter--${kind}`);
  meter.setAttribute('aria-valuenow', beat.hp);
  meter.firstElementChild.style.setProperty('--meter', `${100 * beat.hp / Number(meter.getAttribute('aria-valuemax'))}%`);
  meter.closest('.stat-meter').querySelector('[data-meter-value]').textContent = beat.hp;
}

async function act(move) {
  if (activeTurn) return;
  const turn = takeTurn(state, move, state.battle?.stats, ladder);
  if (!turn) return;
  battleAudio.activate();
  battleAudio.stop();
  save();
  const stage = main.querySelector('.battlefield');
  const actions = main.querySelector('.battle-actions');
  const controller = new AbortController();
  activeTurn = controller;
  actions.setAttribute('aria-busy', 'true');
  actions.querySelectorAll('button:not(:disabled)').forEach(control => control.setAttribute('aria-disabled', 'true'));
  try {
    await playBattleEffects(stage, turn.beats, controller.signal, {
      onCast: battleAudio.cast,
      onImpact(beat) {
        showImpact(stage, beat);
        battleAudio.impact(beat);
      },
      onSkip: battleAudio.playCompact
    });
  } finally {
    if (activeTurn === controller) {
      activeTurn = null;
      render(!dialog.open);
      notify(turn.message);
    }
  }
}

function travel(index) {
  if (!chapters[index] || index > state.cleared || (state.battle && index !== state.chapter)) return;
  if (index !== state.chapter) {
    state.chapter = index;
    if (!state.journal.some(entry => entry.text === chapters[index].intro)) addJournal(state, chapters[index].intro);
  }
  save();
  const alreadyHere = view === 'journey';
  navigate('journey');
  if (alreadyHere) {
    render();
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function camp() {
  stopBattleEffects();
  state.battle = null;
  dialog.close();
  save();
  render();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

document.addEventListener('click', event => {
  const control = event.target.closest('button[data-action], button[data-view]');
  if (!control || control.disabled || control.getAttribute('aria-disabled') === 'true' || !state) return;
  if (control.dataset.view) {
    navigate(control.dataset.view);
    return;
  }
  const { action, value, slot } = control.dataset;
  switch (action) {
    case 'begin': start(); break;
    case 'camp': camp(); break;
    case 'next': travel(state.chapter + 1); break;
    case 'travel': travel(Number(value)); break;
    case 'cast': act(spells.get(value)); break;
    case 'strike':
    case 'guard':
    case 'pill': act(action); break;
    case 'detail': spellDetail(value); break;
    case 'filter': spellFilter = value; render(true); break;
    case 'help': showHelp(); break;
    case 'settings': showSettings(); break;
    case 'toggle-audio': toggleAudio(); break;
    case 'shop': showShop(); break;
    case 'buy':
      if (state.stones >= 18) {
        state.stones -= 18;
        state.pills += 1;
        save();
        render();
        showShop();
        notify('已购入一枚回春丹。');
      }
      break;
    case 'equip':
      if (canLearn(spells.get(value), state, ladder) && !state.loadout.includes(value) && !state.battle) {
        state.loadout[Number(slot)] = value;
        dialog.close();
        save();
        render();
        main.querySelector(`[data-action="detail"][data-value="${value}"]`)?.focus({ preventScroll: true });
        notify('出战法术已更换。');
      }
      break;
    case 'retreat':
      showDialog('退回营地', `<div class="dialog-body"><p>离开本场战斗，下次挑战将从第一回合开始。</p>${button('退回营地', 'camp', 'arrow')}</div>`);
      break;
    case 'confirm-reset':
      showDialog('重新开始修行', `<div class="dialog-body"><p>当前存档会被清空，你将从青云剑宗重新开始。</p>${button('确认重新开始', 'reset', 'arrow')}</div>`);
      break;
    case 'reset':
      state = freshGame();
      spellFilter = 'all';
      view = 'journey';
      camp();
      notify('新的修行已开始。');
      break;
    case 'close': dialog.close(); break;
  }
});

document.addEventListener('keydown', event => {
  if (view !== 'journey' || activeTurn || !state?.battle || state.battle.outcome || dialog.open ||
      event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
  if (/^[1-4]$/.test(event.key)) {
    const spell = spells.get(state.loadout[Number(event.key) - 1]);
    const reason = spellBlock(spell, state, ladder);
    if (reason) notify(reason);
    else act(spell);
  } else {
    const moves = { a: 'strike', g: 'guard' };
    const move = moves[event.key.toLowerCase()];
    if (move) act(move);
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) battleAudio.stop();
});

async function getData(file) {
  const response = await fetch(`./data/${file}.json`);
  if (!response.ok) throw new Error(`Unable to load ${file}: HTTP ${response.status}`);
  return response.json();
}

try {
  const [spellData, characterData, mapData] = await Promise.all(['spells', 'characters', 'maps'].map(getData));
  spells = new Map(spellData.spells.map(spell => [spell.id, spell]));
  characters = new Map(characterData.characters.map(item => [item.id, item]));
  maps = mapData;
  ladder = characterData.realm_ladder;
  character = characters.get('yunyi');
  state = load();
  save();
  render();
} catch (error) {
  console.error(error);
  main.innerHTML = '<section class="panel empty-note"><h1>暂时无法开启历练</h1><p>游戏资料加载失败，请刷新页面后再试。</p><button class="button button--primary" type="button" id="reload">刷新页面</button></section>';
  main.querySelector('#reload').addEventListener('click', () => location.reload());
}
