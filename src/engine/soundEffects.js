export function createSoundEffects() {
  let ctx = null;
  let muted = false;
  let userInteracted = false;

  const markInteracted = () => {
    userInteracted = true;
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const getReadyCtx = () => {
    if (muted || !userInteracted || !ctx) return null;
    if (ctx.state !== "running") {
      ctx.resume().catch(() => {});
      return null;
    }
    return ctx;
  };

  const playTick = (pitch = 720) => {
    const ac = getReadyCtx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  };

  const playBurst = () => {
    const ac = getReadyCtx();
    if (!ac) return;
    const now = ac.currentTime;
    const len = Math.floor(ac.sampleRate * 0.25);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.065));
    }

    const src = ac.createBufferSource();
    src.buffer = buf;

    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(920, now);
    filter.Q.setValueAtTime(0.9, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(now);
  };

  const playChime = () => {
    const ac = getReadyCtx();
    if (!ac) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const now = ac.currentTime + idx * 0.08;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      osc.connect(gain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    });
  };

  return {
    unlock: markInteracted,
    playTick,
    playBurst,
    playChime,
    setMuted: (v) => {
      muted = Boolean(v);
    },
    isMuted: () => muted
  };
}