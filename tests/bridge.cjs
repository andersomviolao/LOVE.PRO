const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.resolve(__dirname,"../dist/src/engine.js"),"utf8");
module.exports=vm.runInThisContext("(()=>{"+source+";return {Harmony,Theory,MusicAudio}})()");
