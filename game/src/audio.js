// Every sound the game makes, synthesised with WebAudio: no audio files,
// no network, nothing to load. Created lazily on the first user gesture.
let ctx = null;
let muted = false;
let waves = null;

function audio() {
  if (ctx === null) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = false;
    }
  }
  return ctx || null;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (waves) waves.gain.gain.value = muted ? 0 : 0.05;
  return muted;
}

/** A short tone that slides from one pitch to another. */
function tone(freqFrom, freqTo, seconds, type, gainValue, when = 0) {
  const ac = audio();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t + seconds);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(gainValue, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.05);
}

/** Filtered noise: a match strike, a wave, a purr's breath. */
function noise(seconds, filterFreq, gainValue, when = 0, type = 'bandpass') {
  const ac = audio();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const length = Math.max(1, Math.floor(ac.sampleRate * seconds));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainValue, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t);
  src.stop(t + seconds);
}

/** Play the sound the world's last action asked for. */
export function playSound(name) {
  if (!name || muted) return;
  if (name === 'pick') tone(520, 660, 0.09, 'sine', 0.12);
  else if (name === 'take') { tone(420, 620, 0.1, 'triangle', 0.14); tone(640, 880, 0.12, 'triangle', 0.1, 0.08); }
  else if (name === 'talk') tone(300, 340, 0.07, 'sine', 0.06);
  else if (name === 'oil') { noise(0.5, 900, 0.08); tone(220, 160, 0.4, 'sine', 0.07); }
  else if (name === 'match') { noise(0.18, 2600, 0.16); tone(900, 500, 0.15, 'sawtooth', 0.04); }
  else if (name === 'ignite') {
    noise(0.7, 1400, 0.14);
    tone(180, 720, 0.9, 'sine', 0.1);
    tone(360, 1440, 0.9, 'triangle', 0.05, 0.1);
    horn();
  } else if (name === 'purr') {
    for (let i = 0; i < 5; i += 1) tone(90, 70, 0.16, 'sine', 0.09, i * 0.17);
  } else if (name === 'win') horn();
}

/** The night ferry's horn: two low notes, a third apart. */
function horn() {
  tone(196, 196, 1.4, 'triangle', 0.14, 0.1);
  tone(147, 147, 1.4, 'triangle', 0.12, 0.1);
  tone(196, 196, 1.0, 'triangle', 0.1, 1.3);
}

/** The sea outside the window: quiet looping filtered noise. */
export function startWaves() {
  const ac = audio();
  if (!ac || waves) return;
  const length = ac.sampleRate * 3;
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin((i / length) * Math.PI * 2));
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.05;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
  waves = { gain };
}
