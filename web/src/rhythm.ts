type Gesture={tick:number;gesture:number;velocity:number;duration:number};
declare const __STROKES__:Record<string,Gesture[]>;
type Attack={tick:number;duration:number;level:number;pitches:number[];spread:number;index:number;click?:boolean};
const Rhythm=(()=>{
  const {unit}=Sequence;
  const patterns=__STROKES__;
  const styles={strum:"Marcação simples",pop:"Pop",poprock:"Pop rock",rock:"Rock",reggae:"Reggae",
    samba:"Samba",bossa:"Bossa nova",blues:"Blues",funk:"Funk",ballad:"Balada",country:"Country",finger:"Dedilhado simples"};
  const instruments={nylon:"Violão de nylon",steel:"Violão de aço",electric:"Guitarra limpa",wah:"Guitarra wah-wah",
    piano:"Piano acústico",ep:"Piano elétrico",bass:"Contrabaixo elétrico",upright:"Baixo acústico"};
  const melodic={strum:"Batida rítmica",hold:"Acorde completo",finger:"Dedilhado",arp:"Arpejo ascendente",
    down:"Arpejo descendente",alternate:"Arpejo alternado",root:"Fundamental"};
  const bassModes={root:"Fundamental",fifth:"Fundamental e quinta",octave:"Fundamental e oitava",
    arp2:"Arpejo de 2 notas",arp3:"Arpejo de 3 notas",arp4:"Arpejo de 4 notas"};
  const bass=(id:string)=>id==="bass" || id==="upright";
  const modes=(id:string)=>bass(id)?bassModes:melodic;
  function settings(saved:Partial<Transport>,bpm:number,meter:string):Transport{
    const instrument=Object.hasOwn(instruments,saved.instrument)?saved.instrument:"nylon";
    const legacy=["hold","arp"].includes(saved.rhythm)?saved.rhythm:null;
    const mode=saved.mode??legacy;
    return {
      bpm:Math.max(20,Math.min(300,Number(saved.bpm)||bpm)),meter:saved.meter||meter,
      loop:saved.loop??true,click:saved.click??false,instrument,
      rhythm:Object.hasOwn(styles,saved.rhythm)?saved.rhythm:"strum",
      mode:Object.hasOwn(modes(instrument),mode)?mode:bass(instrument)?"root":"strum"
    };
  }
  function bassNotes(chord:Chord,mode:string){
    const first=28+mod(chord.bass-28);
    const above=(pc:number)=>first+(mod(pc-first)||12);
    if(mode==="root")return [first];
    if(mode==="octave")return [first,first+12];
    const fifth=chord.tones.find(t=>t.degree===5);
    if(mode==="fifth")return [first,above(fifth && fifth.pc!==chord.bass?fifth.pc:chord.root)];
    const count=Number(mode.slice(-1));
    const tones=chord.tones.filter(t=>t.pc!==chord.bass);
    // Prefira a identidade harmônica e as alterações à quinta justa.
    const rank=(t:Tone)=>t.pc===chord.root?0:t.degree===3?1:t.degree===5 && mod(t.pc-chord.root)===7?4:
      t.degree===5 || t.degree>7?2:3;
    const notes=tones.sort((a,b)=>rank(a)-rank(b)).slice(0,count-1).map(t=>above(t.pc)).sort((a,b)=>a-b);
    notes.unshift(first);
    for(let i=0;notes.length<count;i++)notes.push(notes[i]+12);
    return notes;
  }
  // O MIDI contém gestos e intensidades. A altura sempre vem da posição escolhida.
  function gestures(style:string,clip:Clip,meter:string){
    const {bar,subdivisions}=Sequence.meter(meter);
    const result:Gesture[]=[];
    const limit=Sequence.end(clip);
    for(let base=clip.start-clip.start%bar;base<limit;base+=bar){
      const phase=base/bar%2*4*unit;
      for(let offset=0;offset<bar;offset+=unit){
        const pulse=(phase+offset)%(8*unit);
        const group=new Map<number,Gesture>();
        for(const g of patterns[style]){
          if(g.tick<pulse || g.tick>=pulse+unit)continue;
          const relative=g.tick-pulse;
          const pos=subdivisions===3?Math.round(relative*3/unit)*unit/3:relative;
          const tick=base+offset+pos;
          if(pos>=unit || tick<clip.start || tick>=limit)continue;
          if(!group.has(tick) || group.get(tick).velocity<g.velocity)group.set(tick,{...g,tick});
        }
        result.push(...group.values());
      }
    }
    return result;
  }
  function arrange(track:Track,analyses:(Chord|null)[],config:Transport):Attack[]{
    const events:Attack[]=[];
    const {bar,subdivisions}=Sequence.meter(track.meter);
    const seconds=60/config.bpm;
    if(config.click)for(let tick=0;tick<Sequence.length(track);tick+=unit/subdivisions){
      if(subdivisions!==3 && tick%unit)continue;
      events.push({tick,index:-1,duration:0,pitches:[],spread:0,click:true,level:tick%bar===0?.27:tick%unit===0?.18:.085});
    }
    track.clips.forEach((clip,index)=>{
      const c=analyses[index];
      if(!clip.shape || !c)return;
      const all=Harmony.pitches(clip.shape.frets,clip.shape.tuning).sort((a,b)=>a-b);
      const {instrument,mode,rhythm}=config;
      const low=bass(instrument);
      const mono=low?bassNotes(c,mode):mode==="root"?[all[0]+mod(c.root-all[0])]:null;
      const keyboard=instrument==="piano" || instrument==="ep";
      const limit=Sequence.end(clip);
      function emit(tick:number,duration:number,pitches:number[],level:number,spread=0){
        const len=Math.min(limit-tick,duration);
        if(len>0 && pitches.length)events.push({tick,duration:len,pitches,index,
          level:level/Math.sqrt(pitches.length),spread:keyboard?0:Math.min(spread,len*seconds/unit/pitches.length*.6)});
      }
      if(mode==="hold"){emit(clip.start,clip.ticks,all,.62);return;}
      const style=mode==="finger"?"finger":rhythm;
      if(style==="strum"){
        // Reaproveita os acentos e a palhetada alternada do motor do Love.
        const count=Math.ceil(clip.ticks/unit);
        const plan=rust<Beat[]>("arrange",[{beats:Math.min(16,count),voices:all.length}],config.bpm,16,"strum");
        for(let i=0;i<count;i++){
          const tick=clip.start+i*unit;
          const g=plan[i%16],up=g.notes[0][1]>0;
          playGesture(i,{tick,duration:unit,velocity:Math.round(127*g.level*Math.sqrt(all.length)),gesture:up?40:38},
            Math.max(...g.notes.map(n=>n[1]))/Math.max(1,all.length-1));
        }
      }else{
        const strokes=gestures(style,clip,track.meter);
        // Um bloco curto ainda precisa soar se cair entre ataques longos.
        if(!strokes.length || (style==="ballad" && strokes[0].tick>clip.start)){
          const source=patterns[style][0];
          strokes.unshift({...source,tick:clip.start,duration:Math.min(source.duration,(strokes[0]?.tick??limit)-clip.start)});
        }
        strokes.forEach((g,i)=>{
          const remaining=(strokes[i+1]?.tick??limit)-g.tick;
          playGesture(i,{...g,duration:Math.min(g.duration,remaining)},.012);
        });
      }
      function playGesture(i:number,g:Gesture,spread:number){
        const up=g.gesture===40,mute=g.gesture===42;
        const strength=(g.tick%bar===0?1.06:1)*g.velocity/127;
        let notes=all;
        if(mono)notes=[mono[i%mono.length]];
        else if(mode==="arp" || mode==="down" || mode==="alternate"){
          const cycle=Math.max(1,2*all.length-2),p=i%cycle;
          const n=mode==="alternate"?Math.min(p,cycle-p):mode==="down"?all.length-1-i%all.length:i%all.length;
          notes=[all[n]];
        }else if(g.gesture>=50){
          notes=[all[Math.round(Math.min(1,Math.max(0,(g.gesture-57)/7))*(all.length-1))]];
        }else if(g.gesture===36)notes=[all[0]];
        else if(up)notes=all.slice(-4).reverse();
        const gate=mute?Math.min(g.duration,.07*unit/seconds):g.duration;
        emit(g.tick,gate,notes,strength*(mute?.44:style==="strum"?1:.72),spread);
      }
    });
    return events.sort((a,b)=>a.tick-b.tick);
  }
  return {settings,styles,instruments,modes,bass,bassNotes,arrange};
})();
