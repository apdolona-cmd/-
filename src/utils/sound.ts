// Page flip sound using Web Audio API - no external files needed
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

export function playPageFlipSound() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    // === Layer 1: Paper swish - filtered noise burst ===
    const noiseLength = 0.18;
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * noiseLength, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * 0.4;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    // Bandpass filter to make it sound like paper
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(3000, now);
    bandpass.frequency.exponentialRampToValueAtTime(1500, now + 0.08);
    bandpass.frequency.exponentialRampToValueAtTime(800, now + noiseLength);
    bandpass.Q.value = 0.8;

    // Highpass to remove rumble
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 400;
    highpass.Q.value = 0.5;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0, now);
    noiseGain.gain.linearRampToValueAtTime(0.12, now + 0.015);
    noiseGain.gain.setValueAtTime(0.12, now + 0.03);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + noiseLength);

    noiseSource.connect(bandpass);
    bandpass.connect(highpass);
    highpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noiseSource.start(now);
    noiseSource.stop(now + noiseLength);

    // === Layer 2: Soft thump when page lands ===
    const thumpOsc = ctx.createOscillator();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(80, now + 0.1);
    thumpOsc.frequency.exponentialRampToValueAtTime(40, now + 0.22);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0, now + 0.1);
    thumpGain.gain.linearRampToValueAtTime(0.06, now + 0.115);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);

    thumpOsc.start(now + 0.1);
    thumpOsc.stop(now + 0.26);

    // === Layer 3: High crinkle detail ===
    const crinkleLength = 0.1;
    const crinkleBuffer = ctx.createBuffer(1, ctx.sampleRate * crinkleLength, ctx.sampleRate);
    const crinkleData = crinkleBuffer.getChannelData(0);
    for (let i = 0; i < crinkleData.length; i++) {
      crinkleData[i] = (Math.random() * 2 - 1) * (Math.random() > 0.7 ? 0.3 : 0.05);
    }

    const crinkleSource = ctx.createBufferSource();
    crinkleSource.buffer = crinkleBuffer;

    const crinkleFilter = ctx.createBiquadFilter();
    crinkleFilter.type = 'highpass';
    crinkleFilter.frequency.value = 4000;
    crinkleFilter.Q.value = 1;

    const crinkleGain = ctx.createGain();
    crinkleGain.gain.setValueAtTime(0.04, now + 0.02);
    crinkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02 + crinkleLength);

    crinkleSource.connect(crinkleFilter);
    crinkleFilter.connect(crinkleGain);
    crinkleGain.connect(ctx.destination);

    crinkleSource.start(now + 0.02);
    crinkleSource.stop(now + 0.02 + crinkleLength);

  } catch (e) {
    // Silently fail - sound is a nice-to-have
    console.warn('Audio not available:', e);
  }
}

export function playOpenBookSound() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const now = ctx.currentTime;

    // Deeper, slower page flip for opening
    const noiseLength = 0.35;
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * noiseLength, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * 0.3;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(2000, now);
    bandpass.frequency.exponentialRampToValueAtTime(600, now + noiseLength);
    bandpass.Q.value = 0.6;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0, now);
    noiseGain.gain.linearRampToValueAtTime(0.08, now + 0.04);
    noiseGain.gain.setValueAtTime(0.08, now + 0.1);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + noiseLength);

    noiseSource.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noiseSource.start(now);
    noiseSource.stop(now + noiseLength);

    // Soft creak
    const creakOsc = ctx.createOscillator();
    creakOsc.type = 'sawtooth';
    creakOsc.frequency.setValueAtTime(250, now);
    creakOsc.frequency.exponentialRampToValueAtTime(120, now + 0.3);

    const creakFilter = ctx.createBiquadFilter();
    creakFilter.type = 'bandpass';
    creakFilter.frequency.value = 200;
    creakFilter.Q.value = 5;

    const creakGain = ctx.createGain();
    creakGain.gain.setValueAtTime(0, now);
    creakGain.gain.linearRampToValueAtTime(0.015, now + 0.05);
    creakGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    creakOsc.connect(creakFilter);
    creakFilter.connect(creakGain);
    creakGain.connect(ctx.destination);

    creakOsc.start(now);
    creakOsc.stop(now + 0.35);

  } catch (e) {
    console.warn('Audio not available:', e);
  }
}
