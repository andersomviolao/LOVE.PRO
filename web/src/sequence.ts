// Posições absolutas em pulsos de relógio. Uma célula vale um tempo de BPM.
type Clip = {start:number; ticks:number; bar?:boolean; shape:Shape|null};
type Track = {clips:Clip[]; bars:number; meter:string};
type Transport = {
  bpm:number; meter:string; rhythm:string; instrument:string; mode:string; loop:boolean; click:boolean;
};
const Sequence=(()=>{
  const unit=96;
  function meter(value:string) {
    const [n,d]=value.split("/").map(Number);
    const compound=d===8 && [6,9,12].includes(n);
    const beats=compound?n/3:n;
    return {beats,subdivisions:compound?3:2,bar:beats*unit,
      pulse:compound?"semínima pontuada":d===8?"colcheia":d===2?"mínima":"semínima"};
  }
  const end=(c:Clip)=>c.start+c.ticks;
  const tail=(clips:Clip[])=>clips.length?end(clips.at(-1)):0;
  const length=(track:Track)=>Math.max(tail(track.clips),track.bars*meter(track.meter).bar);
  const bars=(track:Track)=>Math.max(1,Math.ceil(length(track)/meter(track.meter).bar));
  function load(saved:Shape[]|Track,signature:string):Track {
    if(!Array.isArray(saved))return saved;
    const {bar,subdivisions}=meter(signature);
    let cursor=0;
    const clips=saved.map(({beats,...shape})=>{
      // Na versão anterior, um tempo fixo era uma figura do denominador.
      const ticks=beats?beats*unit/(subdivisions===3?3:1):bar;
      const clip={shape,start:cursor,ticks,bar:!beats};
      cursor+=ticks;
      return clip;
    });
    return {clips,bars:0,meter:signature};
  }
  function remeter(track:Track,signature:string):Track {
    const {bar}=meter(signature);
    let shift=0;
    const clips=track.clips.map(c=>{
      const next={...c,start:c.start+shift,ticks:c.bar?bar:c.ticks};
      shift+=next.ticks-c.ticks;
      return next;
    });
    return {...track,meter:signature,clips};
  }
  function overlap(a:Clip,b:Clip){return a.start<end(b)&&b.start<end(a);}
  // Pausas podem ser consumidas em uma ou nas duas pontas.
  function place(clips:Clip[],clip:Clip,source=-1):Clip[]|null {
    const result:Clip[]=[clip];
    for(const [i,c] of clips.entries()){
      if(i===source)continue;
      if(!overlap(c,clip)){result.push(c);continue;}
      if(c.shape || !clip.shape)return null;
      if(c.start<clip.start)result.push({...c,ticks:clip.start-c.start,bar:false});
      if(end(c)>end(clip))result.push({...c,start:end(clip),ticks:end(c)-end(clip),bar:false});
    }
    return result.sort((a,b)=>a.start-b.start);
  }
  function resize(clips:Clip[],index:number,edge:"left"|"right",target:number,bar=false){
    const clip=clips[index];
    const start=edge==="left"?Math.max(0,Math.min(target,end(clip)-unit)):clip.start;
    const limit=edge==="right"?Math.max(target,start+unit):end(clip);
    const next={...clip,start,ticks:limit-start,bar};
    const list=place(clips,next,index);
    return list && {clips:list,focus:list.indexOf(next)};
  }
  function move(clips:Clip[],index:number,target:number){
    const next={...clips[index],start:Math.max(0,target)};
    const list=place(clips,next,index);
    return list && {clips:list,focus:list.indexOf(next)};
  }
  // Reordenar é explícito. As lacunas entre as posições ficam na grade.
  function reorder(clips:Clip[],from:number,to:number){
    const order=clips.slice();
    order.splice(to,0,...order.splice(from,1));
    let shift=0;
    return order.map((c,i)=>{
      const start=clips[i].start+shift;
      shift+=c.ticks-clips[i].ticks;
      return {...c,start};
    });
  }
  function duplicate(clips:Clip[],index:number){
    const c=clips[index],copy={...c,start:end(c)};
    const free=place(clips,copy);
    if(free)return free;
    return [...clips.slice(0,index+1),copy,...clips.slice(index+1).map(s=>({...s,start:s.start+c.ticks}))];
  }
  function removeBar(track:Track,n:number):Track{
    const size=meter(track.meter).bar, from=n*size;
    const project=(x:number)=>x<=from?x:Math.max(from,x-size);
    const clips=track.clips.flatMap(c=>{
      const start=project(c.start),ticks=project(end(c))-start;
      return ticks?[{...c,start,ticks,bar:c.bar&&ticks===size}]:[];
    });
    return {...track,clips,bars:Math.max(0,track.bars-1)};
  }
  return {unit,meter,load,remeter,end,tail,bars,length,place,resize,move,reorder,duplicate,removeBar};
})();
