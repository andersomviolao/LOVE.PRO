const Practice = (() => {
  const { detector, reading, measure } = MusicAudio;
  function connect(prefs, save, notify) {
    const el = $;
    const toggle = el("metronome"), bpm = el("bpm"), meter = el("meter"), dots = el("beats");
    let clock, loop, output, origin, step, frame, lastBeat = -1;
    function lights() {
      if (!loop) return;
      const n = Math.floor(Math.max(0, clock.currentTime - origin) / step) % dots.childElementCount;
      if (lastBeat !== n) {
        if (lastBeat >= 0) dots.children[lastBeat]?.classList.remove("on");
        dots.children[n].classList.add("on");
        lastBeat = n;
      }
      frame = requestAnimationFrame(lights);
    }
    function stopLoop() {
      cancelAnimationFrame(frame);
      if (loop) {
        loop.stop();
        loop.disconnect();
        loop = null;
      }
      dots.querySelector(".on")?.classList.remove("on");
      lastBeat = -1;
      toggle.setAttribute("aria-checked", "false");
      toggle.title = "Ligar metrônomo";
    }
    function play(reset) {
      if (!clock) {
        clock = new AudioContext();
        output = clock.createGain();
        output.connect(clock.destination);
      }
      clock.resume();
      const pos = reset ? 0 : Math.max(0, (clock.currentTime - origin) / step);
      const data = measure(prefs.bpm, prefs.meter);
      const buffer = clock.createBuffer(1, data.length, 22050);
      buffer.copyToChannel(data, 0);
      stopLoop();
      output.gain.value = prefs.volume / 100;
      loop = clock.createBufferSource();
      loop.buffer = buffer;
      loop.loop = true;
      loop.connect(output);
      step = buffer.duration / dots.childElementCount;
      const offset = pos % dots.childElementCount * step;
      origin = clock.currentTime - offset;
      loop.start(0, offset);
      toggle.setAttribute("aria-checked", "true");
      toggle.title = "Desligar metrônomo";
      lights();
    }
    function stopMetro() {
      stopLoop();
      clock?.close();
      clock = output = null;
    }
    function refresh() {
      bpm.value = prefs.bpm;
      el("slower").disabled = prefs.bpm <= 20;
      el("faster").disabled = prefs.bpm >= 300;
      meter.value = prefs.meter;
      dots.innerHTML = "<b></b>".repeat(parseInt(prefs.meter, 10));
    }
    function setTempo(n) {
      const before = prefs.bpm;
      prefs.bpm = Math.min(300, Math.max(20, Math.round(n) || before));
      bpm.value = prefs.bpm;
      if (before === prefs.bpm) return;
      refresh();
      save();
      if (loop) play(false);
    }
    refresh();
    bpm.onfocus = () => bpm.select();
    bpm.onchange = () => setTempo(bpm.valueAsNumber);
    bpm.onkeydown = (e) => {
      if (e.key === "Enter") bpm.blur();
    };
    el("slower").onclick = () => setTempo(prefs.bpm - 1);
    el("faster").onclick = () => setTempo(prefs.bpm + 1);
    meter.onchange = () => {
      prefs.meter = meter.value;
      refresh();
      save();
      if (loop) play(true);
    };
    toggle.onclick = () => loop ? stopMetro() : play(true);
    document.addEventListener("input", (e) => {
      if (e.target.id === "volume" && output) output.gain.value = e.target.valueAsNumber / 100;
    });
    const tuner = el("tuner"), pitch = el("pitch"), cents = el("cents");
    let request = 0, stream, ctx, poll, active = false;
    function display(hz) {
      const label = active ? "Desligar afinador" : "Ligar afinador";
      tuner.setAttribute("aria-pressed", String(active));
      tuner.setAttribute("aria-label", label);
      tuner.classList.toggle("signal", !!hz);
      if (!hz) {
        pitch.textContent = !active ? "Afinador" : stream ? "Ouvindo" : "Aguarde";
        cents.textContent = "—";
        tuner.title = active ? "Toque uma corda por vez · Clique para desligar" : "Ligar afinador pelo microfone";
        tuner.style.removeProperty("--position");
        tuner.style.removeProperty("--tint");
        return;
      }
      const { midi, cents: offset } = reading(hz);
      const name = Harmony.note(midi, prefs.style) + (Math.floor(midi / 12) - 1);
      const distance = Math.abs(offset);
      const hint = distance <= 4 ? "Afinada" : offset < 0 ? "Aperte a corda" : "Afrouxe a corda";
      const color = distance <= 4 ? 145 : Math.max(8, 132 - 4.5 * distance);
      pitch.textContent = name;
      cents.textContent = (offset > 0 ? "+" : "") + offset + " ¢";
      tuner.style.setProperty("--position", offset + 50 + "%");
      tuner.style.setProperty("--tint", "hsl(" + color + " 79% 65%)");
      tuner.title = name + " · " + hz.toFixed(1) + " Hz · " + hint + " · Clique para desligar";
      tuner.setAttribute("aria-label", label + ". " + name + ", " + offset + " cents. " + hint);
    }
    function stopTuner() {
      request++;
      active = false;
      clearInterval(poll);
      stream?.getTracks().forEach((track) => track.stop());
      stream = null;
      ctx?.close();
      ctx = null;
      display(null);
    }
    async function startTuner() {
      const id = ++request;
      active = true;
      display(null);
      try {
        ctx = new AudioContext();
        ctx.resume();
        const input = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }
        });
        if (id !== request) {
          input.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = input;
        input.getAudioTracks()[0].onended = () => {
          if (request === id) {
            stopTuner();
            notify("O microfone foi desconectado.");
          }
        };
        const source = ctx.createMediaStreamSource(stream);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1050;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = ctx.sampleRate > 96e3 ? 16384 : ctx.sampleRate > 48e3 ? 8192 : 4096;
        source.connect(filter).connect(analyser);
        const samples = new Float32Array(analyser.fftSize);
        const detect = detector(ctx.sampleRate, samples.length);
        let last = 0, history = [];
        display(null);
        poll = setInterval(() => {
          analyser.getFloatTimeDomainData(samples);
          const hz = detect(samples);
          if (!hz) {
            if (last && performance.now() - last > 420) {
              display(null);
              history = [];
              last = 0;
            }
            return;
          }
          last = performance.now();
          history.push(hz);
          if (history.length > 3) history.shift();
          if (history.length >= 2) display(history.slice().sort((a, b) => a - b)[1]);
        }, 50);
      } catch (error) {
        if (id !== request) return;
        stopTuner();
        notify(error.name === "NotAllowedError" ? "Permita o acesso ao microfone no navegador e nos ajustes do dispositivo para usar o afinador." : error.name === "NotFoundError" ? "Conecte um microfone para usar o afinador." : "Não foi possível acessar o microfone. Verifique o dispositivo e as permissões.");
      }
    }
    tuner.onclick = () => active ? stopTuner() : startTuner();
    window.addEventListener("pagehide", () => {
      stopTuner();
      stopMetro();
    });
  }
  return { detector, reading, measure, connect };
})();
