// A cada recarga, leia o estado atual do processo nativo antes de montar a tela.
async function startApp(){
  if(window.__TAURI__){
    window.__ACORDES_DATA__=await window.__TAURI__.core.invoke<Record<string,unknown>>("load_library",{});
  }
  for(const name of ["app","studio"]){
    const script=document.createElement("script");
    script.async=false;
    script.src="src/"+name+".js";
    document.head.append(script);
  }
}
startApp().catch(()=>{document.body.textContent="Não foi possível abrir a biblioteca de acordes. Feche e reabra o aplicativo.";});
