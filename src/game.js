export const chapters = [
  {
    scene: 'qingyun_sect', title: '青云剑宗', section: '初入青云', place: '青云山脉 · 主峰',
    subtitle: '云海之上，一剑问道。',
    description: '天裂之后，九州浮于云海。你奉师命来到青云主峰，唯有通过剑冢试炼，方可执剑下山。',
    quest: '通过剑冢试炼', objective: '与剑冢守灵过招，凝聚第一缕剑意。', button: '开启历练',
    enemy: '剑冢守灵', enemyTitle: '青云剑宗 · 入门试炼', enemyArt: 'xuanji', hp: 105,
    attacks: [['试剑', 12, 'strike'], ['剑气蓄势', 22, 'heavy'], ['回锋', 14, 'strike']],
    reward: 36, prize: '筑基 · 解锁雷、冰、火、土系法术',
    intro: '青云山门已开，玄机上人命你前往剑冢试剑。', win: '剑冢守灵收剑而立，你成功迈入筑基期。'
  },
  {
    scene: 'luoxia_market', title: '落霞坊市', section: '灯火寻踪', place: '落霞平原 · 河畔',
    subtitle: '万盏灯火，照见江湖。',
    description: '沿河铺开的夜市里，沈青璃正在追查掺了妖息的丹药。跟随莲花灯的光，找出藏在坊市里的白狐。',
    quest: '查清坊市异象', objective: '应沈青璃之邀，在桥下会一会九尾狐亦九。', button: '赴桥下之约',
    enemy: '亦九', enemyTitle: '白狐一族 · 九尾', enemyArt: 'yijiu', hp: 159,
    attacks: [['霜刃', 17, 'strike'], ['九尾照雪', 32, 'heavy'], ['狐影护身', 0, 'ward']],
    reward: 62, prize: '金丹 · 解锁幻月迷心咒与万剑归宗',
    intro: '沈青璃递来一枚莲花灯。沿河循光，亦九或许知道残卷的下落。', win: '亦九留下幽冥古门的线索。你借此机缘结成金丹。'
  },
  {
    scene: 'youming_secret', title: '幽冥秘境', section: '幽冥问道', place: '幽冥裂谷 · 青铜古门',
    subtitle: '一门两界，谁执残卷？',
    description: '青铜门后灯奴尽灭，殷无咎已经候在古卷前。以剑意破局，夺回九霄残卷的火篇。',
    quest: '夺回九霄残卷', objective: '留意殷无咎蓄力，攒满三层剑意再施展万剑归宗。', button: '闯幽冥古门',
    enemy: '殷无咎', enemyTitle: '幽冥魔宗 · 宗主', enemyArt: 'yinwujiu', hp: 265,
    attacks: [['血卷噬灵', 23, 'strike'], ['焚天离火', 39, 'heavy'], ['魔纹护体', 0, 'ward'], ['幽炎横扫', 27, 'strike']],
    reward: 108, prize: '元婴 · 寻回《九霄残卷·火篇》',
    intro: '幽冥古门开启。殷无咎轻声敬茶，手中血卷却已浮起红光。', win: '殷无咎退入幽雾，你夺回《九霄残卷·火篇》，踏入元婴。'
  }
];

export const defaultLoadout = ['yujian_liuguang', 'jiuxiao_leifu', 'qingmu_huichun', 'wanjian_guizong'];
export const realms = ['炼气九重', '筑基初期', '金丹初期', '元婴初期'];
export const snapshots = {
  yujian_liuguang: '斩击 · 积攒剑意',
  jiuxiao_leifu: '雷击 · 打断招式',
  taiyin_hanshui: '寒伤 · 冻结一回合',
  fentian_lihuo: '离火 · 灼烧两回合',
  qingmu_huichun: '瞬间治疗 · 持续回春',
  xuangui_zhenyue: '护盾 · 两回合减伤',
  huanyue_mixin: '幻术 · 反噬与削弱',
  wanjian_guizong: '终结技 · 消耗剑意',
  tayun_gangfeng: '身法 · 闪避本回合'
};

export const turnDescriptions = {
  yujian_liuguang: '造成 120% 攻击伤害，积攒一层剑意。每层剑意让剑系法术额外造成 8% 伤害。',
  jiuxiao_leifu: '造成 180% 攻击伤害，打断敌方本回合的招式。',
  taiyin_hanshui: '造成 90% 攻击伤害，冻住敌方，让其跳过本回合。',
  fentian_lihuo: '造成 200% 攻击伤害，并附加两次额外灼烧，每次造成 25% 攻击伤害。',
  qingmu_huichun: '立即回复 18% 气血，并在连续两回合结束时回复 4.5% 气血。',
  xuangui_zhenyue: '获得相当于最大气血 25% 的护盾，并在两回合内减少 20% 所受伤害。',
  huanyue_mixin: '削弱普通敌人并使其招式反噬。首领会照常行动，但两回合内造成的伤害降低。',
  wanjian_guizong: '消耗三层剑意，造成 500% 攻击伤害，再追加八道伤害各为 50% 的剑影。剑意也会强化本次攻击。',
  tayun_gangfeng: '闪避本回合敌方的攻击或护体招式。'
};

export function freshGame() {
  return {
    version: 1, chapter: 0, cleared: 0, stones: 24, pills: 1,
    loadout: [...defaultLoadout], battle: null,
    journal: [{ index: 0, text: chapters[0].intro }]
  };
}

export function addJournal(state, text) {
  state.journal.unshift({ index: state.chapter, text });
  state.journal.length = Math.min(state.journal.length, 15);
}

export function ranks(state, character) {
  const { base_stats: base, growth } = character;
  return {
    hp: Math.round((base.hp + growth.hp * state.cleared * 2) / 42),
    spirit: 80 + state.cleared * 8,
    attack: Math.round((base.atk + growth.atk * state.cleared * 3) / 9),
    defense: Math.round((base.def + growth.def * state.cleared) / 8)
  };
}

export function canLearn(spell, state, ladder) {
  return state.cleared >= ladder.indexOf(spell.unlock_realm);
}

export function beginBattle(state, stats) {
  state.battle = {
    round: 1, stats, hp: stats.hp, spirit: stats.spirit, enemyHp: chapters[state.chapter].hp,
    sword: 0, shield: 0, mitigation: 0, ward: false, burn: 0, regrowth: 0, weaken: 0,
    cooldowns: {}, events: ['对手已入阵。观察招式，选择要施展的法术。'], outcome: null
  };
}

export function intentFor(chapter, battle) {
  const [name, power, kind] = chapter.attacks[(battle.round - 1) % chapter.attacks.length];
  const enraged = chapter === chapters[2] && battle.enemyHp <= chapter.hp * 0.3;
  return { name, kind, power: power + (enraged && kind !== 'ward' ? 8 : 0), enraged };
}

export function spellBlock(spell, state, ladder) {
  const battle = state.battle;
  if (!canLearn(spell, state, ladder)) return `${spell.unlock_realm}解锁`;
  if (!battle) return '';
  if (battle.cooldowns[spell.id]) return `还需 ${battle.cooldowns[spell.id]} 回合`;
  if (battle.spirit < spell.cost.spirit) return '灵力不足';
  if (spell.conditions && battle.sword < spell.conditions[0].min) return '需要 3 层剑意';
  return '';
}

export function cooldownTurns(spell) {
  return Math.min(3, Math.ceil(spell.cooldown / 5) - 1);
}

function dealDamage(battle, damage) {
  const applied = battle.ward ? Math.round(damage * 0.6) : damage;
  battle.enemyHp = Math.max(0, battle.enemyHp - applied);
  return applied;
}

function attackWithSpell(spell, battle, stats) {
  const hits = spell.effects.filter(effect => effect.kind === 'damage');
  const ratio = hits.reduce((total, hit) => total + hit.scaling.atk * (hit.hits ?? 1), 0);
  const swordBonus = spell.school === '剑修' ? 1 + battle.sword * 0.08 : 1;
  return ratio > 0 ? dealDamage(battle, Math.round(stats.attack * ratio * swordBonus)) : 0;
}

function applySpell(spell, battle, stats, state, intent, events) {
  battle.spirit -= spell.cost.spirit;
  const damage = attackWithSpell(spell, battle, stats);
  events.push(damage ? `你施展${spell.name}，造成 ${damage} 点伤害。` : `你施展${spell.name}。`);

  switch (spell.id) {
    case 'yujian_liuguang':
      battle.sword = Math.min(3, battle.sword + 1);
      break;
    case 'jiuxiao_leifu':
    case 'taiyin_hanshui':
      return 'interrupt';
    case 'fentian_lihuo':
      battle.burn = 2;
      break;
    case 'qingmu_huichun': {
      const before = battle.hp;
      battle.hp = Math.min(stats.hp, battle.hp + Math.round(stats.hp * spell.effects[0].scaling.max_hp));
      battle.regrowth = 2;
      events.push(`回复 ${battle.hp - before} 点生命，获得持续回春。`);
      break;
    }
    case 'xuangui_zhenyue':
      battle.shield = Math.round(stats.hp * spell.effects[0].scaling.max_hp);
      battle.mitigation = 2;
      events.push(`获得 ${battle.shield} 点护盾。`);
      break;
    case 'huanyue_mixin':
      battle.weaken = 2;
      if (state.chapter === 2) break;
      events.push(`幻术引来反噬，敌方受到 ${dealDamage(battle, Math.max(8, intent.power))} 点伤害。`);
      return 'interrupt';
    case 'wanjian_guizong':
      battle.sword = 0;
      break;
    case 'tayun_gangfeng':
      return 'evade';
  }
  return '';
}

function enemyTurn(battle, stats, chapter, intent, response, events) {
  if (response) {
    events.push(response === 'evade' ? `你踏云闪过${intent.name}。` : `${chapter.enemy}的「${intent.name}」被打断。`);
    return null;
  }
  if (intent.kind === 'ward') {
    battle.ward = true;
    events.push(`${chapter.enemy}施展「${intent.name}」，下回合受到的直击伤害降低。`);
    return { effect: 'ward', side: 'enemy', caption: intent.name };
  }
  const before = battle.hp;
  let damage = Math.max(1, intent.power - Math.floor(stats.defense / 4));
  if (battle.mitigation) damage = Math.round(damage * 0.8);
  if (battle.weaken) damage = Math.round(damage * 0.65);
  const absorbed = Math.min(battle.shield, damage);
  battle.shield -= absorbed;
  battle.hp = Math.max(0, battle.hp - (damage - absorbed));
  events.push(`${chapter.enemy}使出「${intent.name}」，你受到 ${damage - absorbed} 点伤害${absorbed ? `（护盾抵挡 ${absorbed}）` : ''}。`);
  const effect = chapter === chapters[1] ? 'frost' : chapter === chapters[2] ? 'fire' : 'enemySlash';
  return { effect, side: 'player', from: 'enemy', caption: intent.name, heavy: intent.kind === 'heavy',
    hp: battle.hp, amount: battle.hp - before, blocked: absorbed > 0 };
}

export function takeTurn(state, move, stats, ladder) {
  const battle = state.battle;
  if (!battle || battle.outcome) return null;
  const chapter = chapters[state.chapter];
  const intent = intentFor(chapter, battle);
  const events = [];
  const beats = [];
  const before = { hp: battle.hp, enemyHp: battle.enemyHp, shield: battle.shield };
  let response = '';

  if (typeof move === 'object') {
    if (spellBlock(move, state, ladder)) return null;
    response = applySpell(move, battle, stats, state, intent, events);
  } else if (move === 'strike') {
    events.push(`你挥剑，造成 ${dealDamage(battle, stats.attack)} 点伤害，积攒 1 层剑意。`);
    battle.sword = Math.min(3, battle.sword + 1);
  } else if (move === 'guard') {
    battle.shield = Math.max(battle.shield, Math.round(stats.hp * 0.22));
    battle.spirit = Math.min(stats.spirit, battle.spirit + 16);
    events.push('你凝神吐纳，获得护盾与 16 点灵力。');
  } else if (move === 'pill' && state.pills > 0) {
    state.pills -= 1;
    const before = battle.hp;
    battle.hp = Math.min(stats.hp, battle.hp + Math.round(stats.hp * 0.45));
    events.push(`你服下回春丹，回复 ${battle.hp - before} 点生命。敌方本回合仍会行动。`);
  } else {
    return null;
  }

  const spell = typeof move === 'object' ? move : null;
  const self = spell ? ['heal', 'defense', 'movement'].includes(spell.type) : move !== 'strike';
  const side = self ? 'player' : 'enemy';
  beats.push({
    effect: spell?.id ?? move, side, from: 'player',
    caption: spell?.name ?? { strike: '挥剑', guard: '吐纳', pill: '回春丹' }[move],
    hp: self ? battle.hp : battle.enemyHp,
    amount: self ? battle.hp - before.hp : battle.enemyHp - before.enemyHp,
    shield: self ? Math.max(0, battle.shield - before.shield) : 0,
    response, blocked: !self && battle.ward && before.enemyHp !== battle.enemyHp
  });

  battle.ward = false;
  if (battle.burn && battle.enemyHp > 0) {
    const beforeBurn = battle.enemyHp;
    const damage = dealDamage(battle, Math.round(stats.attack * 0.25));
    beats.push({ effect: 'burn', side: 'enemy', caption: '离火灼烧', hp: battle.enemyHp, amount: battle.enemyHp - beforeBurn });
    events.push(`离火灼烧敌方，造成 ${damage} 点伤害。`);
    battle.burn -= 1;
  }
  if (battle.enemyHp === 0) {
    battle.outcome = 'win';
    if (state.cleared === state.chapter) {
      battle.rewarded = true;
      state.cleared += 1;
      state.stones += chapter.reward;
      addJournal(state, chapter.win);
      events.push(`历练告捷，获得 ${chapter.reward} 枚灵石。`);
    } else {
      events.push('你再次通过了本章历练。');
    }
  } else {
    const counter = enemyTurn(battle, stats, chapter, intent, response, events);
    if (counter) beats.push(counter);
    if (battle.hp <= 0) {
      battle.outcome = 'loss';
      events.push('灵脉已竭。回到营地整息后，即可重新挑战。');
    } else {
      if (battle.regrowth) {
        const beforeHeal = battle.hp;
        battle.hp = Math.min(stats.hp, battle.hp + Math.round(stats.hp * 0.045));
        if (battle.hp > beforeHeal) {
          beats.push({ effect: 'regrowth', side: 'player', caption: '持续回春', hp: battle.hp, amount: battle.hp - beforeHeal });
        }
        battle.regrowth -= 1;
      }
      battle.mitigation = Math.max(0, battle.mitigation - 1);
      battle.weaken = Math.max(0, battle.weaken - 1);
      battle.spirit = Math.min(stats.spirit, battle.spirit + 9);
      battle.round += 1;
      for (const id of Object.keys(battle.cooldowns)) battle.cooldowns[id] = Math.max(0, battle.cooldowns[id] - 1);
      if (typeof move === 'object') battle.cooldowns[move.id] = cooldownTurns(move);
    }
  }
  battle.events = [...events.reverse(), ...battle.events].slice(0, 20);
  return { message: battle.events[0], beats };
}
