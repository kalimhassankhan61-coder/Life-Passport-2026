/**
 * Zero-dependency Web Audio engine for:
 *  1. A soft, natural paper page-turn swish (plays only when audio is toggled on).
 *  2. An optional cozy winter ambient bed (filtered gentle wind + warm soft pad),
 *     OFF by default.
 */

let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let ambientNodes: {
  master: GainNode;
  sources: AudioNode[];
} | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function getNoiseBuffer(ac: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const length = Math.floor(ac.sampleRate * 1.6);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  // Soft pink-ish filtered noise for natural paper & winter breeze texture
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.18) * 0.65;
  }
  noiseBuffer = buffer;
  return buffer;
}

export function playPageTurnSound(enabled: boolean): void {
  if (!enabled) return;
  const ac = ensureContext();
  if (!ac) return;

  try {
    const now = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1650, now + 0.09);
    filter.frequency.exponentialRampToValueAtTime(680, now + 0.24);
    filter.Q.setValueAtTime(0.95, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);

    src.start(now, Math.random() * 0.6, 0.28);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function setAmbientAudio(enabled: boolean): void {
  if (!enabled) {
    if (ambientNodes && ctx) {
      const { master, sources } = ambientNodes;
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(0.0001, now, 0.18);
      } catch {
        // noop
      }
      setTimeout(() => {
        sources.forEach((n) => {
          try {
            if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
              (n as OscillatorNode).stop();
            }
            n.disconnect();
          } catch {
            // noop
          }
        });
        try {
          master.disconnect();
        } catch {
          // noop
        }
      }, 650);
      ambientNodes = null;
    }
    return;
  }

  const ac = ensureContext();
  if (!ac || ambientNodes) return;

  try {
    const master = ac.createGain();
    master.gain.setValueAtTime(0.0001, ac.currentTime);
    master.connect(ac.destination);
    master.gain.setTargetAtTime(0.045, ac.currentTime, 0.8);

    const sources: AudioNode[] = [];

    // Gentle distant winter breeze loop
    const breeze = ac.createBufferSource();
    breeze.buffer = getNoiseBuffer(ac);
    breeze.loop = true;

    const breezeFilter = ac.createBiquadFilter();
    breezeFilter.type = 'lowpass';
    breezeFilter.frequency.setValueAtTime(340, ac.currentTime);

    const breezeGain = ac.createGain();
    breezeGain.gain.setValueAtTime(0.55, ac.currentTime);

    breeze.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(master);
    breeze.start();
    sources.push(breeze, breezeFilter, breezeGain);

    // Subtle warm muffled chord drone (C3 + G3 + B3 sine shimmer)
    const freqs = [130.81, 196.0, 246.94];
    freqs.forEach((f, idx) => {
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, ac.currentTime);

      const g = ac.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.22 : 0.11, ac.currentTime);

      osc.connect(g);
      g.connect(master);
      osc.start();
      sources.push(osc, g);
    });

    ambientNodes = { master, sources };
  } catch {
    ambientNodes = null;
  }
}
