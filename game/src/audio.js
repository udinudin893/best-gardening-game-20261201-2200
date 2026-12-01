// Verdant Vale — synthesized sounds: no audio files, everything is a
// WebAudio oscillator or filtered noise burst. One clear job: make the
// garden answer at once when the player acts.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol = 0.08, freq = 1200) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  plant() { tone(520, 0.09, 'sine', 0.1); tone(780, 0.12, 'sine', 0.08, 0.05); },
  till() { noiseBurst(0.12, 0.1, 500); tone(180, 0.08, 'triangle', 0.08); },
  water() { noiseBurst(0.35, 0.07, 2400); tone(900, 0.2, 'sine', 0.04, 0, 500); },
  harvest() { tone(660, 0.1, 'sine', 0.11); tone(880, 0.12, 'sine', 0.11, 0.07); tone(1320, 0.16, 'sine', 0.09, 0.14); },
  coin() { tone(1180, 0.08, 'square', 0.05); tone(1560, 0.14, 'square', 0.05, 0.06); },
  buy() { tone(440, 0.08, 'triangle', 0.1); tone(660, 0.1, 'triangle', 0.1, 0.06); },
  error() { tone(160, 0.15, 'sawtooth', 0.05); },
  day() { tone(523, 0.12, 'sine', 0.09); tone(659, 0.12, 'sine', 0.09, 0.1); tone(784, 0.2, 'sine', 0.09, 0.2); },
  season() { tone(523, 0.14, 'sine', 0.09); tone(659, 0.14, 'sine', 0.09, 0.12); tone(784, 0.14, 'sine', 0.09, 0.24); tone(1046, 0.3, 'sine', 0.1, 0.36); },
};

// A soft generative music box: a pentatonic pluck every bar, only while
// the game runs and sound is on. Kept tiny on purpose.
let musicTimer = null;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
export function startMusic(getMuted) {
  if (musicTimer) return;
  let step = 0;
  musicTimer = setInterval(() => {
    if (getMuted()) return;
    step++;
    if (step % 2 === 0) {
      const note = PENTA[Math.floor(Math.random() * PENTA.length)];
      tone(note, 0.5, 'sine', 0.025);
      if (step % 8 === 0) tone(note / 2, 0.7, 'sine', 0.02);
    }
  }, 420);
}
