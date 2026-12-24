// Contrato síncrono com o módulo Rust. O áudio usa um buffer de amostras
// separado para evitar converter as leituras do microfone em texto.
type Frets = number[];
type Tone = {pc:number;label:string;degree:number;description:string;name:string};
type Chord = {root:number;bass:number;tones:Tone[];symbol:string;symbolBR:string;base:string;baseBR:string;title:string;alias?:string;interval?:boolean};
type Shape = {root:number|null;frets:Frets;tuning:Frets;style?:string;beats?:number};
type Formula = {root:number;bass:number;pcs:number[];style:string};
type Position = {frets:Frets;score:number;start:number;barre:boolean};
type ScaleInfo = {root:number;type:string;name:string;tones:Tone[]};
type Suggestion = {why:string;symbol:string;common:number};
type Step = {beats:number;voices:number};
type Beat = {index:number;beat:number;strong:boolean;length:number;release:number;level:number;notes:[number,number][]};
interface Window {
  __TAURI__?: {core:{invoke:<T>(command:string,args:Record<string,unknown>)=>Promise<T>}};
  __ACORDES_DATA__?:Record<string,unknown>;
}
interface WasmAudio extends WebAssembly.Exports {
  memory:WebAssembly.Memory;
  reserve:(size:number)=>number;
  execute:()=>number;
  length:()=>number;
  samples:(size:number)=>number;
  pitch:(rate:number)=>number;
  measure:(bpm:number,beats:number,den:number,rate:number)=>number;
  audio_length:()=>number;
}
declare const __ENGINE_BYTES__: string;
const wasm = new WebAssembly.Instance(new WebAssembly.Module(
  Uint8Array.from(atob(__ENGINE_BYTES__),c=>c.charCodeAt(0))
)).exports as WasmAudio;
const encodeRequest=new TextEncoder(),decodeResponse=new TextDecoder();
function rust<T>(operation:string,...args:unknown[]):T {
  const bytes=encodeRequest.encode(JSON.stringify([operation,args]));
  const ptr=wasm.reserve(bytes.length);
  new Uint8Array(wasm.memory.buffer,ptr,bytes.length).set(bytes);
  const result=wasm.execute();
  return JSON.parse(decodeResponse.decode(new Uint8Array(wasm.memory.buffer,result,wasm.length())));
}
const noteTables=new Map<string,string[]>();
const mod=(n:number)=>((n%12)+12)%12;
const Harmony={
  mod,
  note(n:number,style="auto"){
    if(!noteTables.has(style)) noteTables.set(style,rust<string[]>("names",style));
    return noteTables.get(style)![mod(n)];
  },
  fullName:(s:string)=>rust<string>("full",s),
  analyze:(pitches:number[],style="auto")=>rust<Chord[]>("analyze",pitches,style),
  hypothesis:(pcs:number[],bass:number,root:number,style="auto")=>rust<Chord>("hypothesis",pcs,bass,root,style),
  scales:Object.fromEntries(rust<[string,string][]>("scales")),
  scale:(root:number,type:string,style="auto")=>rust<ScaleInfo & {symbol:string;title:string}>("scale",root,type,style),
  findShape:(tones:Tone[],bass:number,tuning:Frets,max=24,all=false)=>rust<Frets|Position[]|null>("positions",tones.map(t=>t.pc),bass,tuning,max,all),
  transpose:(frets:Frets,tuning:Frets,delta:number)=>rust<Frets|null>("transpose",frets,tuning,delta),
  pitches:(frets:Frets,tuning:Frets)=>rust<number[]>("pitches",frets,tuning),
  fingers:(frets:Frets)=>rust<number>("fingers",frets)
};
function summarize(c:Chord){
  return {root:c.root,mask:c.tones.reduce((bits,t)=>bits|(1<<t.pc),0),seventh:c.tones.some(t=>t.degree===7),
    dominant:c.tones.some(t=>t.label==="7m") && c.tones.some(t=>t.label==="3M")};
}
const Theory={
  parse:(s:string)=>rust<Formula|null>("parse",s),
  shape:(s:string|Formula,tuning:Frets)=>rust<Shape|null>("shape",typeof s==="string"?Theory.parse(s):s,tuning),
  compatible:(cs:Chord[])=>rust<ScaleInfo[]>("scales_for",cs.map(summarize)),
  next:(cs:Chord[])=>rust<Suggestion[]>("next",cs.map(summarize)),
  key:(cs:Chord[])=>rust<ScaleInfo>("key",cs.map(summarize)),
  substitutes:(c:Chord,ctx=[c],index=0)=>rust<Suggestion[]>("subs",summarize(c),ctx.map(summarize),index)
};
const MusicAudio={
  detector(rate:number,size:number){
    return (samples:Float32Array)=>{
      const ptr=wasm.samples(size);
      new Float32Array(wasm.memory.buffer,ptr,size).set(samples);
      return wasm.pitch(rate)||null;
    };
  },
  reading:(hz:number)=>rust<{midi:number;cents:number}>("reading",hz),
  measure(bpm:number,meter:string,rate=22050){
    const [beats,den]=meter.split("/").map(Number);
    const ptr=wasm.measure(bpm,beats,den,rate);
    return new Float32Array(wasm.memory.buffer,ptr,wasm.audio_length()).slice();
  },
  async arrange(items:Step[],bpm:number,meter:number,rhythm:string):Promise<Beat[]>{
    return window.__TAURI__ ?
      window.__TAURI__.core.invoke<Beat[]>("plan_sequence",{items,bpm,meter,rhythm}):
      rust<Beat[]>("arrange",items,bpm,meter,rhythm);
  }
};
