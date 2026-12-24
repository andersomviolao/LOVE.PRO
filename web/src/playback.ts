type Sample={buffer:AudioBuffer;rate:number};
type Score={events:Attack[];length:number;config:Transport;bank:Map<number,Sample>};
type Scheduled={start:number;end:number;bus:GainNode;event:Attack};
// O relógio em segundos nunca reinicia na volta do loop. Só o cursor visual
// usa módulo. Cada janela [de, até) é agendada uma única vez.
class TransportPlayer {
  private ctx:AudioContext;
  private output:GainNode;
  private score:Score;
  private generation=0;
  private origin=0;
  private through=0;
  private timer=0;
  private frame=0;
  private frozen=0;
  private scheduled=new Set<Scheduled>();
  running=false;
  constructor(private show:(tick:number)=>void,private done:()=>void,private error:()=>void){}
  private get rate(){return Sequence.unit*this.score.config.bpm/60;}
  get position(){
    if(!this.running || !this.score)return this.frozen;
    const t=Math.max(0,(this.ctx.currentTime-this.origin)*this.rate);
    return this.score.config.loop?t%this.score.length:Math.min(t,this.score.length);
  }
  private silence(when:number,keep?:(e:Attack)=>boolean){
    for(const node of this.scheduled){
      if(node.start<when && node.end>when && keep?.(node.event))continue;
      node.bus.gain.cancelScheduledValues(when);
      if(node.start>=when)node.bus.gain.setValueAtTime(0,when);
      else node.bus.gain.setTargetAtTime(0,when,.003);
      setTimeout(()=>node.bus.disconnect(),60);
      this.scheduled.delete(node);
    }
  }
  pause(){
    this.generation++;
    this.frozen=this.position;
    this.running=false;
    clearInterval(this.timer);this.timer=0;cancelAnimationFrame(this.frame);
    if(this.ctx)this.silence(this.ctx.currentTime);
    this.score=null;
    this.show(this.frozen);
  }
  seek(tick:number){
    this.frozen=tick;
    if(this.running && this.score)this.install(this.score,tick,false);
    this.show(tick);
  }
  stop(){this.pause();this.seek(0);}
  async update(track:Track,chords:(Chord|null)[],options:Transport,volume:number){
    const length=Sequence.length(track);
    if(!length)return this.done();
    const generation=++this.generation;
    try{
      const {ctx,output}=Guitar.audio(volume);
      this.ctx=ctx;this.output=output;this.running=true;
      const config={...options};
      const events=Rhythm.arrange(track,chords,config);
      const bank=new Map<number,Sample>();
      const pitches=new Set(events.flatMap(e=>e.pitches));
      await Promise.all([...pitches].map(async p=>bank.set(p,await Guitar.voice(p,config.instrument))));
      if(generation!==this.generation)return;
      const previous=this.score;
      const position=this.position;
      this.install({events,length,config,bank},position>=length?0:position,!!previous);
      if(!this.timer){
        this.timer=window.setInterval(()=>this.schedule(),35);
        const paint=()=>{
          if(!this.running)return;
          this.show(this.position);
          this.frame=requestAnimationFrame(paint);
        };
        paint();
      }
    }catch{
      if(generation===this.generation)this.error();
    }
  }
  private install(score:Score,tick:number,edit:boolean){
    const old=this.score;
    const now=this.ctx.currentTime;
    const when=now+(edit?0:.018);
    const same=edit && old.config.instrument===score.config.instrument && old.config.bpm===score.config.bpm;
    const retained=new Set<Attack>();
    const partial=score.events.filter(e=>!e.click && e.tick<tick && e.tick+e.duration>tick);
    this.silence(now,event=>{
      if(!same || event.click)return false;
      const match=partial.find(e=>e.tick===event.tick && e.duration===event.duration &&
        e.level===event.level && e.spread===event.spread && e.pitches.join()===event.pitches.join());
      if(match)retained.add(match);
      return !!match;
    });
    this.score=score;
    this.origin=when-tick/this.rate;
    this.through=tick;
    for(const e of partial)if(!retained.has(e))this.trigger(e,when,tick-e.tick);
    this.schedule();
  }
  private schedule(){
    if(!this.running || !this.score)return;
    const {length,config,events}=this.score;
    const now=this.ctx.currentTime;
    for(const item of this.scheduled)if(item.end+.1<now)this.scheduled.delete(item);
    const pos=(now-this.origin)*this.rate;
    if(!config.loop && pos>=length){this.done();return;}
    const from=Math.max(this.through,pos-.02*this.rate),until=pos+.35*this.rate;
    for(let base=Math.floor(from/length)*length;base<until && (config.loop || base===0);base+=length){
      // Busca binária evita percorrer toda a progressão em cada atualização.
      let lo=0,hi=events.length;
      while(lo<hi){
        const mid=(lo+hi)>>>1;
        if(base+events[mid].tick<from)lo=mid+1;else hi=mid;
      }
      for(let i=lo;i<events.length && base+events[i].tick<until;i++)
        this.trigger(events[i],this.origin+(base+events[i].tick)/this.rate,0);
    }
    this.through=until;
  }
  private trigger(e:Attack,when:number,elapsed:number){
    const ctx=this.ctx;
    const {bank,config}=this.score;
    const bus=ctx.createGain();
    const end=when+(e.click?.055:(e.duration-elapsed)/this.rate);
    bus.connect(this.output);
    this.scheduled.add({start:when,end,bus,event:e});
    bus.gain.setValueAtTime(e.level,when);
    if(e.click){
      const osc=ctx.createOscillator();
      osc.frequency.value=e.level>.2?1540:980;
      bus.gain.exponentialRampToValueAtTime(.0001,end);
      osc.connect(bus);osc.start(when);osc.stop(end);
      return;
    }
    let input:AudioNode=bus;
    if(config.instrument==="wah"){
      const filter=ctx.createBiquadFilter();
      filter.type="peaking";filter.Q.value=3;filter.gain.value=12;
      filter.frequency.setValueAtTime(360,when);
      filter.frequency.exponentialRampToValueAtTime(1950,when+(end-when)*.35);
      filter.frequency.exponentialRampToValueAtTime(420,end);
      filter.connect(bus);input=filter;
    }
    bus.gain.setValueAtTime(e.level,Math.max(when,end-.028));
    bus.gain.linearRampToValueAtTime(0,end);
    e.pitches.forEach((pitch,i)=>{
      const {buffer,rate}=bank.get(pitch);
      const src=ctx.createBufferSource();
      src.buffer=buffer;src.playbackRate.value=rate;
      const delay=i*e.spread-elapsed/this.rate;
      if(when+delay>=end || -delay*rate>=buffer.duration)return;
      src.connect(input);
      src.start(when+Math.max(0,delay),Math.max(0,-delay*rate));
      src.stop(end);
    });
  }
}
