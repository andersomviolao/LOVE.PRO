const Guitar = /* @__PURE__ */ (() => {
  let ctx, output, sourceBus, timer, reset;
  const buffers = /* @__PURE__ */ new Map();
  let lights = [];
  const recordings = /* @__PURE__ */ new Map();
  async function voice(pitch) {
    if (typeof nylonSamples !== "undefined") {
      const key = Object.keys(nylonSamples).map(Number).reduce((a, b) => Math.abs(pitch - a) <= Math.abs(pitch - b) ? a : b);
      if (!recordings.has(key)) {
        const data = Uint8Array.from(atob(nylonSamples[key]), (c) => c.charCodeAt(0));
        recordings.set(key, ctx.decodeAudioData(data.buffer).catch(() => null));
      }
      const buffer = await recordings.get(key);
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
    const voices = await Promise.all(pitches.map(voice));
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
    timer = setTimeout(stop, Math.min(duration, 3.5 + delay * (pitches.length - 1)) * 1e3 + 20);
  }
  let session;
  function stopBacking() {
    if (!session) return;
    const old = session;
    session = null;
    clearInterval(old.timer);
    old.bus.gain.setTargetAtTime(0, ctx.currentTime, 9e-3);
    setTimeout(() => old.bus.disconnect(), 65);
  }
  async function backing(items, options, show, done) {
    stopBacking();
    stop();
    ready(options.volume);
    const current = session = { bus: ctx.createGain(), timer: 0 };
    current.bus.connect(output);
    const banks = await Promise.all(items.map((item) => Promise.all(item.pitches.map(voice))));
    if (current !== session) return;
    const timeline = await MusicAudio.arrange(items.map((item) => ({ beats: item.beats, voices: item.pitches.length })), options.bpm, options.meter, options.rhythm);
    if (current !== session || !timeline.length) return;
    const beatDuration = 60 / options.bpm;
    const start = ctx.currentTime + 0.05;
    let scheduled = 0, shown = -1;
    function schedule(pos) {
      const cursor = pos % timeline.length;
      const { index, strong, length, notes, release, level } = timeline[cursor];
      const when = start + pos * beatDuration;
      if (options.click) {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.frequency.value = strong ? 1540 : 980;
        gain.gain.setValueAtTime(strong ? 0.28 : 0.17, when);
        gain.gain.exponentialRampToValueAtTime(1e-4, when + 0.05);
        osc.connect(gain).connect(current.bus);
        osc.start(when);
        osc.stop(when + 0.055);
      }
      if (!notes.length) return;
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(level, when);
      envelope.gain.setTargetAtTime(0, when + release, 0.018);
      envelope.connect(current.bus);
      notes.forEach(([i, offset]) => {
        const { buffer, rate } = banks[index][i];
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = rate;
        src.connect(envelope);
        src.start(when + offset);
        src.stop(when + length + 0.04);
      });
    }
    function tick() {
      if (current !== session) return;
      const exact = (ctx.currentTime - start) / beatDuration;
      const pos = Math.floor(exact);
      if (!options.loop && pos >= timeline.length) {
        stopBacking();
        done();
        return;
      }
      scheduled = Math.max(scheduled, pos);
      while (scheduled <= exact + 1.1 / beatDuration && (options.loop || scheduled < timeline.length)) schedule(scheduled++);
      if (pos >= 0 && pos !== shown) {
        shown = pos;
        show(timeline[pos % timeline.length], pos % timeline.length % options.meter);
      }
    }
    current.timer = setInterval(tick, 30);
    tick();
  }
  return { play, stop, backing, stopBacking };
})();
