// Gobble Dash — all sound is synthesised with WebAudio: no audio files, no
// network. The context is created on the first user gesture, as browsers
// require, and every effect is a short envelope over an oscillator or noise.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  /** A cheerful little banjo-ish pluck loop, in A major pentatonic. */
  const MELODY = [440, 554, 659, 880, 659, 554, 440, 330, 392, 440, 494, 554, 659, 554, 440, 392];

  function ensure() {
    if (ctx) return ctx;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    ctx = new AudioContext();
    return ctx;
  }

  function tone(freq, duration, type, volume, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + duration);
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(gain).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + duration);
  }

  function noise(duration, volume, lowpass) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const buffer = c.createBuffer(1, c.sampleRate * duration, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = c.createGain();
    gain.gain.value = volume;
    src.connect(filter).connect(gain).connect(c.destination);
    src.start();
  }

  return {
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume();
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (muted) this.stopMusic();
      return muted;
    },
    gobble() {
      // Two quick descending gobbles: the turkey's signature.
      tone(520, 0.09, 'square', 0.12, 300);
      setTimeout(() => tone(470, 0.11, 'square', 0.12, 260), 90);
    },
    jump() {
      noise(0.16, 0.10, 2400);
      tone(300, 0.14, 'sine', 0.08, 620);
    },
    corn() {
      tone(880, 0.08, 'triangle', 0.12);
      setTimeout(() => tone(1318, 0.12, 'triangle', 0.12), 60);
    },
    golden() {
      tone(880, 0.1, 'triangle', 0.14);
      setTimeout(() => tone(1108, 0.1, 'triangle', 0.14), 80);
      setTimeout(() => tone(1318, 0.16, 'triangle', 0.14), 160);
    },
    stumble() {
      noise(0.22, 0.2, 700);
      tone(160, 0.25, 'sawtooth', 0.14, 70);
    },
    hide() {
      tone(660, 0.1, 'sine', 0.1, 990);
      setTimeout(() => tone(990, 0.14, 'sine', 0.1), 90);
    },
    farmerYell() {
      tone(140, 0.35, 'sawtooth', 0.12, 90);
      setTimeout(() => tone(180, 0.3, 'sawtooth', 0.1, 110), 200);
    },
    caught() {
      tone(392, 0.25, 'sawtooth', 0.14, 196);
      setTimeout(() => tone(311, 0.25, 'sawtooth', 0.14, 155), 220);
      setTimeout(() => tone(233, 0.5, 'sawtooth', 0.14, 110), 440);
    },
    escaped() {
      const notes = [523, 659, 784, 1046, 784, 1046];
      notes.forEach((n, i) => setTimeout(() => tone(n, 0.22, 'triangle', 0.14), i * 130));
    },
    startMusic() {
      if (muted || musicTimer) return;
      ensure();
      musicTimer = setInterval(() => {
        if (muted) return;
        const note = MELODY[musicStep % MELODY.length];
        musicStep += 1;
        tone(note, 0.16, 'triangle', 0.05);
      }, 210);
    },
    stopMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}
