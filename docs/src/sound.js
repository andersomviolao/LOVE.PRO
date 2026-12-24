const Guitar = /* @__PURE__ */ (() => {
  let ctx, output, sourceBus, timer, reset;
  const buffers = /* @__PURE__ */ new Map();
  let lights = [];
  const recordings = /* @__PURE__ */ new Map();
  async function voice(pitch, instrument = "nylon") {
    if (typeof nylonSamples !== "undefined") {
      const bank = instrument === "wah" ? "electric" : instrument;
      const samples = bank === "nylon" ? nylonSamples : instrumentSamples[bank];
      const key = Object.keys(samples).map(Number).reduce((a, b) => Math.abs(pitch - a) <= Math.abs(pitch - b) ? a : b);
      const id = bank + key;
      if (!recordings.has(id)) {
        const data = Uint8Array.from(atob(samples[key]), (c) => c.charCodeAt(0));
        recordings.set(id, ctx.decodeAudioData(data.buffer).catch(() => null));
      }
      const buffer = await recordings.get(id);
      if (buffer) return { buffer, rate: 2 ** ((pitch - key) / 12) };
    }
    return { buffer: pluck(pitch), rate: 1 };
  }
  function pluck(pitch) {
    if (buffers.has(pitch)) return buffers.get(pitch);
    const hz = 440 * 2 ** ((pitch - 69) / 12);
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.round(rate * 3.3), rate);
    const wave = buffer.getChannelData(0);
    const period = rate / hz - 0.5;
    const lag = Math.floor(period), frac = period - lag;
    let last = 0, peak = 0;
    const damp = Math.exp(-1 / (hz * 0.87));
    for (let i = 0; i < wave.length; i++) {
      if (i <= lag + 1) {
        last = 0.59 * last + 0.41 * (Math.random() * 2 - 1);
        wave[i] = last + 0.32 * Math.sin(2 * Math.PI * i / period);
        peak = Math.max(peak, Math.abs(wave[i]));
      } else {
        const j = i - lag;
        wave[i] = damp * 0.5 * ((1 - frac) * wave[j] + wave[j - 1] + frac * wave[j - 2]);
      }
    }
    for (let i = 0; i < wave.length; i++)
      wave[i] *= Math.min(1, i / 55, (wave.length - i) / 6500) / peak;
    buffers.set(pitch, buffer);
    return buffer;
  }
  function stop() {
    if (layers.size) {
      for (const bus of layers) {
        bus.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
        setTimeout(() => bus.disconnect(), 90);
      }
      layers.clear();
      settled();
    }
    stopPreview();
  }
  function stopPreview() {
    clearTimeout(timer);
    lights.forEach(clearTimeout);
    lights = [];
    if (sourceBus) {
      const prev = sourceBus;
      prev.gain.setTargetAtTime(0, ctx.currentTime, 0.016);
      setTimeout(() => prev.disconnect(), 110);
      sourceBus = null;
    }
    if (reset) {
      reset();
      reset = null;
    }
  }
  function ready(volume) {
    if (!ctx) {
      ctx = new AudioContext();
      output = ctx.createGain();
      const body = ctx.createBiquadFilter();
      body.type = "highpass";
      body.frequency.value = 38;
      const tone = ctx.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 8900;
      output.connect(body).connect(tone).connect(ctx.destination);
    }
    ctx.resume();
    output.gain.value = volume / 100;
  }
  async function play(pitches, volume, delay, onEnd, onNote) {
    stop();
    if (!pitches.length) return;
    ready(volume);
    sourceBus = ctx.createGain();
    sourceBus.gain.value = 0.78 / Math.sqrt(pitches.length);
    sourceBus.connect(output);
    reset = onEnd;
    const bus = sourceBus;
    const voices = await Promise.all(pitches.map((p) => voice(p)));
    if (bus !== sourceBus) return;
    const start = ctx.currentTime + 0.015;
    voices.forEach(({ buffer, rate }, i) => {
      const s = ctx.createBufferSource();
      s.buffer = buffer;
      s.playbackRate.value = rate;
      s.connect(sourceBus);
      s.start(start + i * delay);
      if (onNote) lights.push(setTimeout(() => onNote(pitches[i]), (i * delay + 0.015) * 1e3));
    });
    const duration = Math.max(...voices.map(({ buffer, rate }, i) => buffer.duration / rate + i * delay));
    timer = setTimeout(stopPreview, Math.min(duration, 3.5 + delay * (pitches.length - 1)) * 1e3 + 20);
  }
  const layers = /* @__PURE__ */ new Set();
  let settled;
  async function layer(pitches, volume, delay, done) {
    if (!pitches.length) return done();
    ready(volume);
    const bus = ctx.createGain();
    bus.gain.value = 0.67 / Math.sqrt(pitches.length);
    bus.connect(output);
    layers.add(bus);
    settled = done;
    const voices = await Promise.all(pitches.map((p) => voice(p)));
    if (!layers.has(bus)) return;
    const start = ctx.currentTime + 0.01;
    let left = voices.length;
    voices.forEach(({ buffer, rate }, i) => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = rate;
      src.connect(bus);
      src.onended = () => {
        if (--left === 0 && layers.delete(bus)) {
          bus.disconnect();
          if (!layers.size) settled();
        }
      };
      src.start(start + i * delay);
    });
  }
  function audio(volume) {
    ready(volume);
    return { ctx, output };
  }
  return { play, stop, layer, voice, audio };
})();
