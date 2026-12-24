# Desenvolvimento do Love

[Guia de uso](README.md) · [Áudio e progressões](AUDIO.md) · [Compilar e testar](#compilar-e-testar) · [Publicar](#publicar-o-site-e-os-downloads)

## Estrutura do projeto

O [repositório LOVE.PRO](https://github.com/andersomviolao/LOVE.PRO) reúne as fontes, os testes e a exportação estática. A interface é compartilhada entre a aplicação para Windows e a PWA.

| Caminho a partir da raiz | Função |
| --- | --- |
| [engine/](engine/) | Motor musical em Rust, compilado para código nativo e WebAssembly. |
| [web/](web/) | Interface compartilhada, estilos, TypeScript, imagens, sons e fontes. |
| [web/patterns/](web/patterns/) | Gestos MIDI de acompanhamento, lidos na compilação. |
| [web/assets/](web/assets/) | Fontes, imagens e bancos de notas para uso local. Consulte [áudio e licenças](AUDIO.md). |
| [preview/](preview/) | Capturas do aplicativo usadas no guia público. |
| [src-tauri/](src-tauri/) | Janela do Windows, biblioteca local e comandos nativos do motor. |
| [mobile/](mobile/) | Instalação do aplicativo web, ajustes para telas móveis, manifesto e cache offline. |
| [tests/](tests/) | Testes de interface, áudio, gestos e funcionamento offline. Os testes nativos acompanham o código Rust. |
| [docs/](docs/) | Site pronto para publicação, gerado por [pwa.cjs](pwa.cjs) e versionado no GitHub. |
| `dist/` e `Love.exe` | Interface gerada por [build.cjs](build.cjs) e executável portátil. Ambos ficam fora do controle de versão. |

Edite a interface em `web/` e as adaptações para celular em `mobile/`. A compilação recria `dist/` do zero para impedir que arquivos antigos entrem no executável. Guarde os arquivos de origem fora dessa pasta. Para atualizar o site, gere `docs/` a partir das fontes.

## Compilar e testar

Em um novo ambiente Windows x64, instale Git, Node.js com npm, Rust estável via rustup, as ferramentas de C++ do Visual Studio com Windows SDK e o WebView2. Para obter a primeira cópia, execute no PowerShell os comandos abaixo. Se a pasta `LOVE.PRO` já existe, abra o PowerShell nela e prossiga com a instalação das dependências.

```powershell
git clone https://github.com/andersomviolao/LOVE.PRO.git
Set-Location -LiteralPath .\LOVE.PRO
```

Instale as dependências na raiz do projeto, onde fica [compilar.ps1](compilar.ps1).

```powershell
rustup target add wasm32-unknown-unknown
npm.cmd ci
```

Feche o executável antes de substituí-lo. O primeiro comando compila o Love para Windows e executa os testes nativos, musicais e de interface. O segundo gera o site, testa a reabertura sem servidor e verifica a edição por toque em dez larguras de tela. Os testes da interface usam o Edge com Playwright e simulam a entrada de microfone.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\compilar.ps1 -Testar
powershell -NoProfile -ExecutionPolicy Bypass -File .\compilar.ps1 -Pwa -Testar
```

Para gerar apenas o executável, use o primeiro comando sem `-Testar`. Para exportar apenas o site com as ferramentas disponíveis no PATH, use `npm run pwa`.

O script `compilar.ps1` verifica os tipos antes de compilar e interrompe a geração se o TypeScript detectar variáveis locais ou parâmetros sem uso. Para executar só essa verificação após instalar as dependências, use `npx tsc`.

| Verificação individual | Comando |
| --- | --- |
| Arrastar por toque, editar durante a reprodução e verificar a largura da tela | `node tests/reorder.cjs` |
| Grade, pausas, migração, instrumentos, inversões, temporização e loop | `node tests/timeline.cjs` |
| Instalação e cache no caminho `/LOVE.PRO/` do GitHub Pages | `node tests/pwa.cjs --pages` |
| Interface e cache no WebKit do Playwright | `node tests/pwa.cjs --webkit` |

O teste com WebKit exige o navegador de teste instalado. No Windows, ele pode não oferecer Web Audio. Confira a reprodução, o microfone e o uso em modo avião em um aparelho físico.

## Publicar o site e os downloads

A branch `main` alimenta o [Cloudflare Pages](https://love.pro.br/) e o [GitHub Pages](https://andersomviolao.github.io/LOVE.PRO/). Os dois servem a pasta `docs/` do mesmo repositório. O pacote já contém o motor WebAssembly, os ícones, o manifesto, as amostras em MP3 e os arquivos para uso offline.

1. Edite os arquivos de origem. Se alterar [o símbolo do Love](web/assets/icon.svg), execute `node icons.cjs` antes da compilação. Ao alterar as fontes, confira os [créditos e as licenças](README.md#créditos).
2. Para uma nova versão, alinhe a numeração em `package.json`, `package-lock.json`, nos arquivos `Cargo.toml` e `Cargo.lock` de `engine/` e `src-tauri/`, e em `src-tauri/tauri.conf.json`. A ajuda do aplicativo recebe o número de `package.json` durante a compilação. Atualize o [README](README.md), as notas de versão, o [guia de áudio](AUDIO.md) e as imagens afetadas.
3. Compile e teste as versões afetadas. Para mudanças no site, gere `docs/` pelo script e inclua a saída no mesmo commit das fontes. Confira `git status` e `git diff` antes de enviar para `origin/main`.
4. Após o envio, compare a revisão `acordes-version` de [docs/index.html](docs/index.html) com a servida por [love.pro.br](https://love.pro.br/), [www.love.pro.br](https://www.love.pro.br/) e pelo [GitHub Pages](https://andersomviolao.github.io/LOVE.PRO/). Essa revisão identifica o conteúdo do cache e pode permanecer igual em atualizações só de documentação.
5. Para distribuir uma nova versão, publique a tag correspondente em [GitHub Releases](https://github.com/andersomviolao/LOVE.PRO/releases). Anexe `Love-Windows-x64.exe`, `Love-Web.zip` com o conteúdo de `docs/` e `SHA256SUMS.txt`. Confira os downloads e os hashes. O botão de download do site usa o nome fixo do executável. O ZIP deve abrir diretamente em `index.html` e incluir os subdiretórios `src/` e `assets/`, o manifesto, o service worker e `.nojekyll`.

### Verificar os downloads

Na pasta dos três arquivos baixados, execute o trecho abaixo no PowerShell. Ele confere os dois pacotes com o manifesto publicado. O hash detecta divergências entre arquivos e manifesto. O executável portátil continua sem assinatura digital.

```powershell
$manifesto = Get-Content -LiteralPath .\SHA256SUMS.txt
foreach ($nome in 'Love-Windows-x64.exe', 'Love-Web.zip') {
    $hash = (Get-FileHash -LiteralPath $nome -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($manifesto -notcontains "$hash  $nome") { throw "Confira o download de $nome" }
    Write-Output "$nome conferido"
}
```

Na PWA, confirme a versão em **Configurações → Como usar**. Se a versão anterior ainda aparecer, feche todas as abas e janelas do Love e reabra com internet. A limpeza de dados do navegador pode apagar a biblioteca local.
