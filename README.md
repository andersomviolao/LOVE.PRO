# Love • Violão

[Abrir o Love](https://love.pro.br/) · [Baixar para Windows x64](https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/Love-Windows-x64.exe) · [Versões e downloads](https://github.com/andersomviolao/LOVE.PRO/releases)

Monte um acorde no braço do violão ou pesquise pela cifra. Explore inversões e escalas, crie progressões e pratique com o afinador e o metrônomo.

**[Versão 1.4.7](https://github.com/andersomviolao/LOVE.PRO/releases/tag/v1.4.7) · 24/12/2026** — O executável para Windows ficou menor com a remoção de arquivos antigos. A análise musical mantém os resultados da versão anterior nas 2.509 combinações de notas e nas 240 escalas verificadas.

[Primeiros passos](#primeiros-passos) · [Progressões](#progressões) · [Como a análise funciona](#como-a-análise-funciona) · [Compilar e testar](#compilar-e-testar) · [Publicar](#publicar-o-site-e-os-downloads) · [Fontes e licenças](#fontes-e-licenças)

![Love com C7M no braço, primeira casa à direita e três inversões abaixo da progressão](preview/love.png)

## Primeiros passos

1. **Monte um acorde.** Toque em uma casa para prender a corda. Toque na mesma casa para abafá-la. Ao lado do nome da corda, o × indica uma corda abafada e o círculo claro indica uma corda solta. Toque no × ou no círculo cinza para soltar a corda.
2. **Ouça um exemplo.** Em **Configurações → Como usar**, escolha **Carregar exemplo C7M**. Clique em **Ouvir acorde** para ouvir Dó maior com sétima maior. Compare as inversões pelos botões de reprodução. Use **Limpar** para recomeçar.
3. **Guarde a posição.** Se houver mais de uma interpretação, clique na cifra para escolher. O coração salva a posição e a afinação nos favoritos. O histórico registra acordes com pelo menos duas notas distintas após uma breve pausa.

### Orientação e afinação

Ao reabrir o Love, o braço começa vazio, com todas as cordas abafadas, e as cifras voltam à notação brasileira. A afinação e a orientação do braço ficam salvas. Em **Configurações**, duas opções independentes vêm marcadas no primeiro acesso.

| Opção | Marcada | Desmarcada |
| --- | --- | --- |
| **6ª corda no topo** | 6ª corda em cima, Mi grave na afinação padrão | 1ª corda em cima, Mi agudo na afinação padrão |
| **Braço da direita para a esquerda** | Casa 1 à direita, **←** sobe meio tom | Casa 1 à esquerda, **→** sobe meio tom |

Use **Casas** para mudar a região visível até a casa 24. Se uma nota ficar fora da tela, toque no número ao lado do nome da corda para voltar a ela. Em **Afinação padrão**, escolha outra afinação ou defina as seis alturas.

## Instalar no celular

Abra o [Love](https://love.pro.br/) ou leia o [QR Code](Love-celular.png). O botão **Instalar** no topo da tela reúne as instruções e o download para Windows.

- **iPhone e iPad** — Abra no Safari, toque em **Compartilhar → Adicionar à Tela de Início**. Ative **Abrir como App da Web** se a opção aparecer e toque em **Adicionar**.
- **Android** — No Chrome, abra o menu de três pontos e selecione **Adicionar à tela inicial**. Escolha **Instalar**, se disponível, e confirme.

Abra pelo ícone com internet. Em **Configurações**, aguarde a mensagem **Disponível offline neste dispositivo**. O afinador pede permissão para usar o microfone.

Favoritos, histórico, progressão e preferências ficam armazenados localmente. Cada navegador, domínio e dispositivo tem sua própria biblioteca. Para acessar os mesmos dados, use sempre [love.pro.br](https://love.pro.br/) no mesmo navegador e dispositivo.

**Para atualizar o Love**, feche todas as abas e janelas do aplicativo e abra-o novamente com internet. Evite limpar os dados do site, pois isso pode apagar sua biblioteca.

## Windows

[Baixe o executável portátil](https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/Love-Windows-x64.exe) e abra com dois cliques. A versão para Windows x64 requer WebView2 e funciona offline. O executável não possui assinatura digital. Para conferir o download mais recente, compare o SHA-256 do arquivo com o valor em [SHA256SUMS.txt](https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/SHA256SUMS.txt).

A biblioteca desta versão fica em `%APPDATA%\br.app.acordes.violao\biblioteca.json`. Ela guarda os favoritos, o histórico, a progressão e os ajustes locais. Feche o programa antes de copiar esse arquivo para fazer um backup.

## Buscar uma cifra e explorar o acorde

Em **Buscar cifra**, digite por exemplo `C7M(9)`, `Dm7`, `G7(b9)`, `Bm7(b5)` ou `C/E` e pressione Enter. A busca aceita também símbolos internacionais como `Cmaj9`. Uma nona adicionada pode ser escrita como `C(9)` ou `Cadd9`. A cifra `C9` inclui a sétima menor.

Ao montar um acorde no braço pela primeira vez, o Love mostra **Inversões**. A busca por cifra abre **Montagens**. Use os quatro botões abaixo de **Progressão** para mudar de vista. O contorno rosa indica a opção selecionada.

- **Inversões** muda o baixo para a terça, quinta ou sétima.
- **Montagens** mostra posições para as mesmas notas e o mesmo baixo, ordenadas pela facilidade estimada. O filtro de região considera a primeira casa pressionada. As posições são estimativas e a pestana é identificada pelo modelo de digitação. Uma quinta justa pode ser omitida se um acorde extenso não couber inteiro no braço.
- **Substitutos** sugere mudanças de cor, acordes relativos e outras opções como a substituição por trítono. Ouça com o botão de reprodução ou aplique pelo cartão. Use Desfazer para comparar.
- **Escalas compatíveis** lista escalas que contêm todas as notas do acorde. Clique em uma para vê-la no braço.

## Progressões

![Painel de edição no celular com quatro acordes](preview/progressao-celular.png)

Monte um acorde no braço. Na faixa **Progressão**, logo abaixo da cifra, clique em **+ Adicionar** seguido do nome do acorde. A posição entra no fim da lista e permanece no braço. Você pode alterar as notas e adicionar a próxima posição. Cada entrada guarda as casas, as cordas soltas ou abafadas, a afinação e a interpretação escolhida. O programa salva a sequência e seus controles neste dispositivo.

Clique em **Progressões** no topo para abrir o editor. O botão fica rosa enquanto o editor está aberto. Clique nele novamente para recolher. Também é possível usar **Editar** e **Recolher** na própria seção ou a seta ao lado de **Tocar** no celular.

No computador, digite uma ou várias cifras no editor e pressione Enter. No celular, toque primeiro em **Digitar cifras**. Com a sequência vazia, você também pode escolher um dos exemplos, como `Dm7 G7 C7M`. Um toque curto em um cartão abre **Acorde**. As outras opções do painel móvel são **Ritmo**, **Sugestões** e **Escalas**.

Para mudar a ordem, segure o cartão até ele se destacar, arraste até a posição desejada e solte. A duração, a afinação e a posição de cada acorde acompanham a mudança. Para cancelar, solte longe da sequência. Use a seta curva da progressão para desfazer. Também é possível mover o acorde selecionado pelas setas de edição. Durante a reprodução, pare primeiro para editar.

Selecione um cartão para editar o acorde.

- **No braço** recupera a posição e a afinação salvas. Você também pode trocar a cifra, mover, duplicar ou remover o acorde.
- **Duração** aceita um compasso ou um valor fixo de 1 a 16 tempos. Com **1 compasso**, a duração acompanha as mudanças de compasso.
- **Sugestões** permite acrescentar um acorde ao fim da sequência ou substituir o selecionado mantendo a duração. Ouça a mudança junto com a melodia para avaliar o resultado.

Use **Tocar** para ouvir a sequência com batida, arpejo ou acorde sustentado. Ative **Metrônomo** para ouvir a marcação e **Loop** para repetir a sequência.

### Improvisar sobre a progressão

Durante a reprodução, o braço mostra a escala de improvisação. O contorno rosa destaca as notas do acorde atual. Toque nas casas para improvisar sem parar o acompanhamento. Ao parar, você recupera o desenho que estava montando. Para estudar em silêncio, escolha **Mostrar no braço**.

Em **Toda a sequência**, o programa compara a união das notas com as escalas disponíveis. Se não houver escala comum além da cromática, ativa **Acompanhar cada acorde**, que atualiza o mapa durante a reprodução. Você também pode escolher esse modo manualmente.

## Transposição, arpejos e escalas

Use **←** e **→** acima do braço ou no teclado para transpor meio tom na direção da seta. A seta que aponta para as casas de número maior sobe meio tom. A outra desce. As cordas soltas também são transpostas. Ao ultrapassar o limite de uma corda, o programa procura outra posição com as mesmas alturas. Se necessário, pode oferecer uma alternativa em outra oitava.

Com um acorde montado, clique em **Arpejo** ao lado de **Ouvir acorde**. O braço mostra as notas do acorde em todas as oitavas visíveis. Em **Escalas**, escolha a tônica e uma das 20 escalas. A seleção inicial usa a tônica do acorde atual, se houver.

Nos dois modos, as setas mudam a tonalidade do mapa. Clique nas casas para ouvir as notas, alterne entre **Notas** e **Intervalos** ou ouça a sequência ascendente até a oitava. O programa ilumina as posições de cada nota durante a reprodução. **Voltar ao acorde** recupera o desenho original.

## Afinador e metrônomo

**Afinador** fica abaixo do braço, à esquerda de **Notas** e **Intervalos**. Em telas estreitas, ocupa uma linha acima desses botões. Clique na faixa para ativar o microfone e permita o acesso quando o Windows ou o aplicativo solicitar. O áudio é analisado localmente, sem gravação ou envio. Clique na faixa novamente para desligar e liberar o microfone.

Toque uma corda por vez. O afinador é cromático, com referência Lá4 = 440 Hz. Confira a nota e a oitava antes de ajustar a corda. Na afinação padrão, as cordas da sexta para a primeira são **E2, A2, D3, G3, B3 e E4**. O indicador mostra o desvio da nota mais próxima em cents (100 cents = 1 semitom). À esquerda o som está abaixo da nota e à direita, acima. O centro verde indica até 4 cents de desvio. Em ambiente ruidoso, aproxime o violão do microfone e pause o metrônomo ou use fones.

**Metrônomo** fica acima do braço. Use o interruptor para ligar e desligar. Digite de 20 a 300 BPM ou ajuste pelo − e +. Escolha o compasso na lista. O primeiro clique é mais forte. Em 6/8, 9/8 e 12/8, há um acento secundário a cada grupo de três colcheias. O BPM conta os cliques, um por figura do denominador. O andamento e o compasso ficam salvos, mas os dois recursos de áudio começam desligados.

## Como a análise funciona

Na afinação padrão, marque a segunda casa das quatro cordas centrais e abafe as duas externas. Da sexta para a primeira corda, a posição é **× 2 2 2 2 ×**. As notas são Si, Mi, Lá e Dó sustenido. O Love mostra **B7(4/9)** na notação brasileira e **B9sus4** na internacional. A quarta substitui a terça e a quinta está ausente.

Com **duas notas distintas**, o Love sugere a mais grave como fundamental, mesmo que uma delas se repita em outras oitavas. Clique na cifra para escolher a outra interpretação. A indicação dos graus abaixo da cifra continua mostrando o intervalo de cada nota.

Experimente **3 × × 0 2 3** na afinação padrão, da sexta para a primeira corda. Soam Sol, Sol, Ré bemol e Sol. Ré bemol é a quinta diminuta de Sol. Como não há Si nem Si bemol, a montagem não define se o acorde é maior ou menor. O Love mostra **G(♭5) <sup>(sem 3ª)</sup>** e a descrição *Sol com quinta diminuta, sem terça*.

Em **Configurações → Cifras**, a opção **Brasileira** usa *sem* e a **Internacional** usa *omit*. A escolha vale para o resultado, o histórico, os favoritos e a progressão. As descrições continuam em português.

| Posição | Brasileira | Internacional |
| --- | --- | --- |
| 3 × × 0 2 3 | G(♭5) <sup>(sem 3ª)</sup> | G(♭5) <sup>(omit3)</sup> |
| 3 × × 0 0 3 | G <sup>(sem 5ª)</sup> | G <sup>(omit5)</sup> |
| × 3 2 3 1 0 | C7 <sup>(sem 5ª)</sup> | C7 <sup>(omit5)</sup> |
| 3 × 0 0 × × | G5 | G5 |

Na busca ou ao digitar uma progressão, escreva a indicação na mesma linha, por exemplo `G(b5) (sem 3ª)` ou `G(b5) (omit3)`. O Love aplica o sobrescrito. A quinta justa em **G5** já pressupõe a ausência da terça. Em cifras com extensões, como **B7(4/9)**, a ausência da quinta pode aparecer apenas na descrição.

O programa calcula a altura de cada corda ativa e usa a nota mais grave como baixo. Agrupa notas repetidas em oitavas diferentes e avalia cada nota presente como possível tônica. A classificação pondera a estrutura do acorde, as extensões, os graus ausentes e a posição do baixo. Sem o contexto da música, algumas formações admitem mais de uma cifra. Por exemplo, Dó, Mi, Sol e Lá podem ser C6 ou Am7/C.

As inversões preservam as classes de altura selecionadas. Cada cartão procura uma posição com o baixo indicado, até quatro dedos e até cinco casas consecutivas, considerando a possibilidade de pestana. A busca não avalia o alcance individual da mão. Graus ausentes ficam indisponíveis.

Nos diagramas verticais, as cordas vão da sexta à primeira, da esquerda para a direita, independentemente da orientação escolhida para o braço. O baixo aparece em dourado. Clique no cartão para aplicar a posição ou use seu botão de reprodução para ouvir sem alterar o braço.

## Estrutura do projeto

O [repositório LOVE.PRO](https://github.com/andersomviolao/LOVE.PRO) reúne o código, a documentação, os testes e o site. A pasta local `LOVE.PRO` é a própria cópia de trabalho do GitHub. Faça as alterações nessa pasta e envie os commits para o mesmo repositório.

| Caminho a partir da raiz | Função |
| --- | --- |
| [engine/](engine/) | Motor musical em Rust, compilado para código nativo e WebAssembly. |
| [web/](web/) | Interface compartilhada, estilos, TypeScript, imagens, sons e fontes. |
| [src-tauri/](src-tauri/) | Janela do Windows, biblioteca local e planejamento da reprodução em Rust nativo. |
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

Feche o executável antes de substituí-lo. O primeiro comando compila o Love para Windows e executa os testes nativos, musicais e de interface. O segundo gera o site e testa a reabertura offline. Os testes da interface usam o Edge com Playwright e simulam a entrada de microfone.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\compilar.ps1 -Testar
powershell -NoProfile -ExecutionPolicy Bypass -File .\compilar.ps1 -Pwa -Testar
```

Para gerar apenas o executável, use o primeiro comando sem `-Testar`. Para exportar apenas o site com as ferramentas disponíveis no PATH, use `npm run pwa`.

O script `compilar.ps1` verifica os tipos antes de compilar e interrompe a geração se o TypeScript detectar variáveis locais ou parâmetros sem uso. Para executar só essa verificação após instalar as dependências, use `npx tsc`.

| Verificação adicional | Comando |
| --- | --- |
| Arrastar cartões entre fileiras, desfazer e preservar a duração | `node tests/reorder.cjs` |
| Instalação e cache no caminho `/LOVE.PRO/` do GitHub Pages | `node tests/pwa.cjs --pages` |
| Interface e cache no WebKit do Playwright | `node tests/pwa.cjs --webkit` |

O teste com WebKit exige o navegador de teste instalado. No Windows, ele pode não oferecer Web Audio. Confira a reprodução, o microfone e o uso em modo avião em um aparelho físico.

## Publicar o site e os downloads

A branch `main` alimenta o [Cloudflare Pages](https://love.pro.br/) e o [GitHub Pages](https://andersomviolao.github.io/LOVE.PRO/). Os dois servem a pasta `docs/` do mesmo repositório. O pacote já contém o motor WebAssembly, os ícones, o manifesto, as amostras em MP3 e os arquivos para uso offline.

1. Edite os arquivos de origem. Se alterar [o símbolo do Love](web/assets/icon.svg), execute `node icons.cjs` antes da compilação. Ao alterar as fontes, confira os [créditos e as licenças](#fontes-e-licenças).
2. Para uma nova versão, alinhe a numeração em `package.json`, `package-lock.json`, nos arquivos `Cargo.toml` e `Cargo.lock` de `engine/` e `src-tauri/`, e em `src-tauri/tauri.conf.json`. Atualize as notas da versão e as imagens do guia quando necessário.
3. Compile e teste as versões afetadas. Para mudanças no site, gere `docs/` pelo script e inclua a saída no mesmo commit das fontes. Confira `git status` e `git diff` antes de enviar para `origin/main`.
4. Após o envio, compare a revisão `acordes-version` de [docs/index.html](docs/index.html) com a servida por [love.pro.br](https://love.pro.br/), [www.love.pro.br](https://www.love.pro.br/) e pelo [GitHub Pages](https://andersomviolao.github.io/LOVE.PRO/). Essa revisão identifica o conteúdo do cache e pode permanecer igual em atualizações só de documentação.
5. Para distribuir uma nova versão, publique a tag correspondente em [GitHub Releases](https://github.com/andersomviolao/LOVE.PRO/releases). Anexe `Love-Windows-x64.exe`, `Love-Web.zip` com o conteúdo de `docs/` e `SHA256SUMS.txt`. Confira os downloads e os hashes. O botão de download do site usa o nome fixo do executável.

## Créditos

As licenças abaixo se aplicam às fontes e às gravações indicadas. Elas não definem a licença do código do Love.

### Fontes e licenças

O Love inclui três fontes variáveis em formato WOFF2. Elas são carregadas localmente e ficam disponíveis offline. As três famílias usam a [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/).

| Família e projeto | Uso no Love | Direitos autorais | Arquivo local |
| --- | --- | --- | --- |
| [Outfit](https://github.com/Outfitio/Outfit-Fonts) | Nome Love ao lado do símbolo, peso 750 | © 2021 The Outfit Project Authors | [outfit.woff2](web/assets/outfit.woff2) |
| [Onest](https://github.com/simpals/onest) | Títulos, cifras, notas no braço e controles em destaque | © 2021 The Onest Project Authors | [onest.woff2](web/assets/onest.woff2) |
| [Figtree](https://github.com/erikdkennedy/figtree) | Textos, descrições e controles comuns | © 2022 The Figtree Project Authors | [figtree.woff2](web/assets/figtree.woff2) |

Os avisos de direitos autorais e os textos integrais das licenças estão em [web/assets/OFL.txt](web/assets/OFL.txt). A exportação web inclui [a mesma cópia em docs/assets/OFL.txt](docs/assets/OFL.txt), também disponível [no site do Love](https://love.pro.br/assets/OFL.txt).

### Amostras de violão

O timbre de nylon usa 12 gravações de [Nylon Guitar Single Notes, de j_e_f_f_g](https://freesound.org/people/j_e_f_f_g/packs/20356/), disponibilizadas sob [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Cada nota usa a amostra mais próxima, com ajuste de altura. Se a decodificação falhar, o Love pode sintetizar a nota localmente.

Os sons 361573, 361574, 361576, 361577, 361579, 361580, 361581, 361582, 361584, 361585, 361586 e 361588 foram convertidos para mono e normalizados. O aplicativo para Windows usa Vorbis e a versão web usa MP3.

### Referências visuais

O desenho do braço tem como referências o [violão clássico Stella MR](https://www.kohno-guitar.org/so-kimishima-model-stella-mr.html) e as [cordas de nylon D’Addario EJ45](https://www.daddario.com/products/ej45-pro-arte-nylon-classical-guitar-strings-normal-tension).
