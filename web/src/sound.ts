declare const nylonSamples:Record<string,string>;
declare const instrumentSamples:Record<string,Record<string,string>>;
// Decodifica só as notas usadas, uma vez por sessão.
const Guitar = (() => {
  let ctx, output, sourceBus, timer, reset;
  const buffers = new Map();
  let lights=[];
  const recordings = new Map();
  async function voice(pitch:number,instrument="nylon") {
    if(typeof nylonSamples!=="undefined") {
      const bank=instrument==="wah"?"electric":instrument;
      const samples=bank==="nylon"?nylonSamples:instrumentSamples[bank];
      const key=Object.keys(samples).map(Number).reduce((a,b)=>
        Math.abs(pitch-a)<=Math.abs(pitch-b)?a:b);
      const id=bank+key;
      if(!recordings.has(id)) {
        const data=Uint8Array.from(atob(samples[key]),c=>c.charCodeAt(0));
        recordings.set(id,ctx.decodeAudioData(data.buffer).catch(()=>null));
      }
      const buffer=await recordings.get(id);
      if(buffer) return {buffer,rate:2**((pitch-key)/12)};
    }
    // Alternativa para navegadores sem decodificador Vorbis.
    return {buffer:pluck(pitch),rate:1};
  }
  function pluck(pitch) {
    if (buffers.has(pitch)) return buffers.get(pitch);
    const hz = 440 * 2 ** ((pitch - 69) / 12);
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.round(rate * 3.3), rate);
    const wave = buffer.getChannelData(0);
    const period = rate/hz - .5;
    const lag = Math.floor(period), frac = period-lag;
    let last = 0, peak = 0;
    const damp = Math.exp(-1/(hz*0.87));
    for (let i=0; i < wave.length; i++) {
      if (i <= lag+1) {
        last = .59 * last + .41 * (Math.random()*2 - 1);
        wave[i] = last + .32 * Math.sin(2*Math.PI*i/period);
        peak = Math.max(peak, Math.abs(wave[i]));
      } else {
        const j = i-lag;
        wave[i] = damp * .5 * ((1-frac)*wave[j]+wave[j-1]+frac*wave[j-2]);
      }
    }
    for (let i=0; i < wave.length; i++)
      wave[i] *= Math.min(1,i/55,(wave.length-i)/6500) / peak;
    buffers.set(pitch, buffer);
    return buffer;
  }
  function stop() {
    if(layers.size){
      for(const bus of layers){
        bus.gain.setTargetAtTime(0,ctx.currentTime,.012);
        setTimeout(()=>bus.disconnect(),90);
      }
      layers.clear();settled();
    }
    stopPreview();
  }
  function stopPreview(){
    clearTimeout(timer);
    lights.forEach(clearTimeout);
    lights=[];
    if (sourceBus) {
      const prev = sourceBus;
      prev.gain.setTargetAtTime(0,ctx.currentTime,.016);
      setTimeout(() => prev.disconnect(),110);
      sourceBus = null;
    }
    if (reset) { reset(); reset = null; }
  }
  function ready(volume) {
    if (!ctx) {
      ctx = new AudioContext();
      output = ctx.createGain();
      const body = ctx.createBiquadFilter();
      body.type = "highpass"; body.frequency.value = 38;
      const tone = ctx.createBiquadFilter();
      tone.type = "lowpass"; tone.frequency.value = 8900;
      output.connect(body).connect(tone).connect(ctx.destination);
    }
    ctx.resume();
    output.gain.value = volume / 100;
  }
  async function play(pitches, volume, delay, onEnd?:()=>void, onNote?:(pitch:number)=>void) {
    stop();
    if (!pitches.length) return;
    ready(volume);
    sourceBus = ctx.createGain();
    sourceBus.gain.value = .78 / Math.sqrt(pitches.length);
    sourceBus.connect(output);
    reset = onEnd;
    const bus=sourceBus;
    const voices=await Promise.all(pitches.map(p=>voice(p)));
    if(bus!==sourceBus) return;
    const start = ctx.currentTime + .015;
    voices.forEach(({buffer,rate},i) => {
      const s = ctx.createBufferSource();
      s.buffer = buffer;
      s.playbackRate.value=rate;
      s.connect(sourceBus);
      s.start(start + i*delay);
      if(onNote) lights.push(setTimeout(()=>onNote(pitches[i]),(i*delay+.015)*1000));
    });
    const duration=Math.max(...voices.map(({buffer,rate},i)=>buffer.duration/rate+i*delay));
    timer = setTimeout(stopPreview, Math.min(duration,3.5+delay*(pitches.length-1))*1000+20);
  }
  // Os ataques de Ouvir acorde têm vidas independentes, inclusive durante a decodificação.
  const layers=new Set<GainNode>();
  let settled:()=>void;
  async function layer(pitches:number[],volume:number,delay:number,done:()=>void) {
    if(!pitches.length)return done();
    ready(volume);
    const bus:GainNode=ctx.createGain();
    bus.gain.value=.67/Math.sqrt(pitches.length);
    bus.connect(output);
    layers.add(bus);
    settled=done;
    const voices=await Promise.all(pitches.map(p=>voice(p)));
    if(!layers.has(bus))return;
    const start=ctx.currentTime+.01;
    let left=voices.length;
    voices.forEach(({buffer,rate},i)=>{
      const src:AudioBufferSourceNode=ctx.createBufferSource();
      src.buffer=buffer;src.playbackRate.value=rate;
      src.connect(bus);
      src.onended=()=>{
        if(--left===0 && layers.delete(bus)){
          bus.disconnect();
          if(!layers.size)settled();
        }
      };
      src.start(start+i*delay);
    });
  }
  function audio(volume:number):{ctx:AudioContext;output:GainNode}{
    ready(volume);
    return {ctx,output};
  }
  return {play,stop,layer,voice,audio};
})();
