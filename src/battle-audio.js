const preferenceKey = 'jiuxiao-wendao-muted';
const volume = .62;
const silence = .0001;

// Each layer specifies its waveform, pitch sweep, duration, level, and optional delay.
const tone = (wave, pitch, end, duration, level, delay = 0) => ({ wave, pitch, end, duration, level, delay });
const noise = (pitch, end, duration, level, delay = 0, resonance = .85) =>
  ({ pitch, end, duration, level, delay, resonance });

const swing = [noise(500, 2900, .16, .52), tone('triangle', 210, 460, .13, .13)];
const fire = [noise(180, 690, .34, .63), tone('sawtooth', 76, 118, .28, .08), noise(3600, 800, .1, .29, .15)];
const ice = [tone('sine', 1660, 1510, .12, .22), tone('triangle', 2240, 1810, .17, .12, .042), noise(3900, 2900, .14, .24, .06)];
const heal = [tone('sine', 523, 523, .24, .23), tone('sine', 659, 659, .24, .2, .072), tone('triangle', 784, 784, .28, .15, .142)];
const shield = [tone('triangle', 270, 290, .22, .25), tone('sine', 540, 540, .31, .17, .05), tone('sine', 805, 792, .27, .1, .1)];

const casts = {
  strike: swing,
  enemySlash: [noise(800, 310, .2, .55), tone('sawtooth', 136, 87, .15, .12)],
  yujian_liuguang: [noise(850, 5000, .19, .35), tone('triangle', 560, 1280, .14, .25), tone('sine', 1170, 1930, .14, .15, .06)],
  jiuxiao_leifu: [tone('square', 138, 91, .17, .14), noise(2000, 4400, .15, .34, 0, 1.6), noise(3900, 1100, .12, .45, .069)],
  taiyin_hanshui: ice,
  frost: [noise(2800, 940, .25, .28), tone('sine', 1890, 790, .21, .19), tone('triangle', 1040, 670, .16, .13, .095)],
  fentian_lihuo: fire,
  fire: [noise(260, 930, .3, .61), tone('triangle', 135, 57, .31, .2), noise(2200, 400, .13, .35, .1)],
  burn: [noise(3600, 900, .115, .31), noise(2500, 620, .09, .25, .064)],
  qingmu_huichun: heal,
  regrowth: [tone('sine', 784, 880, .135, .15)],
  xuangui_zhenyue: shield,
  huanyue_mixin: [tone('sine', 470, 311, .36, .26), tone('sine', 482, 298, .35, .24), tone('triangle', 912, 609, .3, .12, .053)],
  wanjian_guizong: [
    tone('triangle', 195, 390, .38, .33), tone('sine', 293, 586, .34, .23, .06),
    noise(900, 4100, .22, .31, .15), noise(2100, 5200, .19, .28, .27)
  ],
  tayun_gangfeng: [noise(1700, 380, .27, .49), tone('sine', 650, 220, .24, .13)],
  guard: [noise(390, 170, .25, .34), tone('sine', 165, 196, .28, .28)],
  pill: [tone('sine', 440, 523, .165, .2), tone('sine', 587, 698, .18, .19, .08)],
  ward: [tone('triangle', 163, 228, .27, .3), tone('sine', 489, 440, .27, .19, .035)]
};

const hit = [tone('sine', 142, 46, .16, .58), noise(950, 230, .13, .58), tone('triangle', 410, 82, .065, .2)];
const heavyHit = [tone('sine', 91, 35, .27, .76), noise(1050, 160, .22, .64)];
const block = [tone('triangle', 930, 435, .22, .36), tone('sine', 1340, 1170, .28, .26), noise(1900, 840, .12, .31)];
const interrupt = [tone('triangle', 1130, 830, .11, .22), tone('sine', 730, 750, .14, .18, .063)];

const attackAccents = {
  strike: [tone('triangle', 1060, 670, .11, .19)],
  yujian_liuguang: [tone('sine', 1520, 1050, .22, .23)],
  jiuxiao_leifu: [noise(4100, 450, .22, .52), tone('sawtooth', 96, 40, .25, .105)],
  taiyin_hanshui: [noise(5400, 2700, .12, .44), tone('triangle', 1900, 1690, .23, .18)],
  fentian_lihuo: [noise(290, 170, .34, .53)],
  wanjian_guizong: [
    tone('triangle', 1560, 950, .27, .23), noise(2800, 1800, .12, .34, .055),
    tone('triangle', 1240, 700, .25, .19, .107)
  ]
};

function mutedPreference() {
  try {
    return localStorage.getItem(preferenceKey) === '1';
  } catch {
    return false;
  }
}

export function createBattleAudio() {
  let muted = mutedPreference();
  let context;
  let master;
  let noiseBuffer;
  const voices = new Set();

  function activate() {
    if (muted) return;
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!context) {
        context = new Audio();
        master = context.createGain();
        master.gain.value = volume;
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = -13;
        compressor.ratio.value = 5;
        master.connect(compressor);
        compressor.connect(context.destination);
        noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * .4), context.sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
      }
      if (context.state !== 'running') context.resume().catch(() => {});
    } catch {
      // Audio is optional on browsers where the audio device is unavailable.
    }
  }

  function stop() {
    for (const voice of voices) voice.stop();
    voices.clear();
  }

  function setMuted(next) {
    muted = next;
    try {
      localStorage.setItem(preferenceKey, muted ? '1' : '0');
    } catch {
      // The current tab can still mute audio when storage is unavailable.
    }
    if (master) master.gain.value = muted ? 0 : volume;
    if (muted) stop();
  }

  function playLayer(layer, start, level) {
    const time = start + layer.delay;
    const finish = time + layer.duration;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(silence, time);
    envelope.gain.exponentialRampToValueAtTime(layer.level * level, time + (layer.wave === 'sine' ? .012 : .008));
    envelope.gain.exponentialRampToValueAtTime(silence, finish);
    envelope.connect(master);

    let source;
    let filter;
    if (layer.wave) {
      source = context.createOscillator();
      source.type = layer.wave;
      source.frequency.setValueAtTime(layer.pitch, time);
      source.frequency.exponentialRampToValueAtTime(layer.end, finish);
      source.connect(envelope);
    } else {
      source = context.createBufferSource();
      source.buffer = noiseBuffer;
      filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = layer.resonance;
      filter.frequency.setValueAtTime(layer.pitch, time);
      filter.frequency.exponentialRampToValueAtTime(layer.end, finish);
      source.connect(filter);
      filter.connect(envelope);
    }

    source.onended = () => {
      voices.delete(source);
      source.disconnect();
      filter?.disconnect();
      envelope.disconnect();
    };
    source.start(time);
    source.stop(finish);
    voices.add(source);
  }

  function play(layers, delay = 0, level = 1) {
    if (muted || !noiseBuffer || context.state === 'closed' || document.hidden) return;
    const start = context.currentTime + .008 + delay;
    for (const layer of layers) playLayer(layer, start, level);
  }

  function cast(beat, delay) {
    play(casts[beat.effect] ?? [], delay, beat.heavy ? 1.2 : 1);
  }

  function impact(beat, delay) {
    if (beat.blocked) play(block, delay);
    if (beat.amount < 0) {
      if (!beat.blocked) play(beat.heavy || beat.effect === 'wanjian_guizong' ? heavyHit : hit, delay,
        beat.effect === 'burn' ? .53 : 1);
      play(attackAccents[beat.effect] ?? [], delay);
    }
    if (beat.response === 'interrupt') play(interrupt, delay, .8);
  }

  function playCompact(beats) {
    beats.forEach((beat, index) => {
      const start = index * .29;
      cast(beat, start);
      impact(beat, start + .135);
    });
  }

  return { get muted() { return muted; }, activate, setMuted, stop, cast, impact, playCompact };
}
