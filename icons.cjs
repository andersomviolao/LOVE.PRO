const fs=require("node:fs");
const {Resvg}=require("@resvg/resvg-js");
const source=fs.readFileSync(__dirname+"/web/assets/icon.svg","utf8");
const mark=source.replace(/^[^>]*>/,"").replace("</svg>","");

function icon(size,desktop=false){
  // O Windows preserva a transparência. No celular, reserve margem para a máscara do sistema.
  if(desktop)return new Resvg(source,{fitTo:{mode:"width",value:size}}).render().asPng();
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 84 84">
    <rect width="84" height="84" fill="#201426"/>
    <g transform="translate(10 10)">${mark}</g></svg>`;
  return new Resvg(svg).render().asPng();
}

if(require.main===module){
  const sizes=[16,24,32,48,64,128,256];
  const header=Buffer.alloc(6+sizes.length*16);
  header.writeUInt16LE(1,2);
  header.writeUInt16LE(sizes.length,4);
  let offset=header.length;
  const icons=sizes.map((size,i)=>{
    const png=icon(size,true);
    const pos=6+i*16;
    header[pos]=header[pos+1]=size%256;
    header.writeUInt16LE(1,pos+4);
    header.writeUInt16LE(32,pos+6);
    header.writeUInt32LE(png.length,pos+8);
    header.writeUInt32LE(offset,pos+12);
    offset+=png.length;
    return png;
  });
  fs.writeFileSync("src-tauri/icons/icon.png",icon(512,true));
  for(const dest of ["src-tauri/icons","web/assets"])
    fs.writeFileSync(dest+"/icon.ico",Buffer.concat([header,...icons]));
}
module.exports=icon;
