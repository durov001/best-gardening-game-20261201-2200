// audio.js — synthesised WebAudio only, no audio files. One small bus:
// soft pluck on plant, filtered-noise splash on water, two-note chime on
// harvest, a major arpeggio on festival payout, birdsong chirps on
// mornings. Master gain stays low; M mutes. Nothing plays before the
// first input (browser autoplay policy).

export function createGardenAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.18;
      master.connect(ctx.destination);
      return true;
    } catch (e) {
      return false;
    }
  }

  function tone(freq, dur, type, when, slideTo) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.5, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, filterFreq) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    setMuted(m) { muted = m; },
    plant() { if (ensure()) tone(520, 0.18, 'triangle', 0, 780); },
    water() { if (ensure()) noise(0.25, 900); },
    refill() { if (ensure()) { tone(220, 0.12, 'sine', 0, 330); tone(330, 0.15, 'sine', 0.1, 440); } },
    harvest() { if (ensure()) { tone(660, 0.15, 'triangle', 0); tone(880, 0.25, 'triangle', 0.1); } },
    festival() {
      if (!ensure()) return;
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', i * 0.12));
    },
    morning() {
      if (!ensure()) return;
      tone(1800, 0.08, 'sine', 0, 2400);
      tone(2000, 0.08, 'sine', 0.15, 2600);
    },
  };
}
