# Love • Violão

[Usar online](https://love.pro.br/) · [Baixar para Windows](https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/Love-Windows-x64.exe) · [Versões e downloads](https://github.com/andersomviolao/LOVE.PRO/releases)

Monte um acorde no braço do violão ou pesquise pela cifra. Explore inversões e escalas, crie progressões e pratique com o afinador e o metrônomo.

![Love no Windows](preview/love.png)

## Instalar no celular

Abra o [Love](https://love.pro.br/) ou leia o [QR Code](Love-celular.png). O botão **Instalar** no topo da tela reúne as instruções e o download para Windows.

- **iPhone e iPad** — Abra no Safari, toque em **Compartilhar → Adicionar à Tela de Início**. Ative **Abrir como App da Web** se a opção aparecer e toque em **Adicionar**.
- **Android** — No Chrome, abra o menu de três pontos e selecione **Adicionar à tela inicial**. Escolha **Instalar**, se disponível, e confirme.

Abra pelo ícone com internet. Em **Configurações**, aguarde a mensagem **Disponível offline neste dispositivo**. O afinador pede permissão para usar o microfone.

Favoritos, progressões e preferências ficam armazenados localmente. Ao mudar de navegador, endereço ou dispositivo, você terá uma biblioteca separada. Limpar os dados do site pode apagar a biblioteca. Se o sistema remover o cache, abra o app com internet novamente.

## Windows com Rust e Tauri 2

[Baixe o executável portátil](https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/Love-Windows-x64.exe) e abra com dois cliques. A versão para Windows x64 requer WebView2 e funciona offline. O executável não possui assinatura digital. Você pode conferir seu SHA-256 no arquivo de verificação da mesma versão.

A biblioteca desta versão fica em `%APPDATA%\br.app.acordes.violao\biblioteca.json`. Ela guarda os favoritos, o histórico, a progressão e os ajustes locais. Feche o programa antes de copiar esse arquivo para fazer um backup.

## Primeiros passos

1. O Love abre com a notação brasileira e todas as cordas abafadas, mesmo que você tenha montado um acorde ou escolhido a notação internacional na sessão anterior. Por padrão, a 6ª corda (Mi grave na afinação padrão) fica no topo e as casas são numeradas da direita para a esquerda.
2. Para experimentar **C7M**, Dó maior com sétima maior, abra **Configurações → Como usar → Carregar exemplo C7M**. Clique em **Ouvir acorde** ou em um botão de reprodução nas inversões. Use **Limpar** para recomeçar.
3. Clique em uma casa para selecionar uma nota. Clique na mesma casa para abafar. Ao lado do nome da corda, o × indica uma corda abafada e o círculo claro indica uma corda solta. Ao prender uma nota, o círculo fica menor e cinza. Clique nesse controle para soltar a corda.
4. Use o menu **Casas** para mudar a região do braço até a casa 24. Um número ao lado do nome da corda indica uma nota fora da área visível. Clique nele para voltar àquela casa.
5. Clique na cifra para escolher outra interpretação. Use o coração para guardar a posição e a afinação. O histórico registra acordes de pelo menos duas notas distintas após uma pausa.
6. Em **Configurações**, desmarque **Braço da direita para a esquerda** para colocar a primeira casa à esquerda. Para colocar a 1ª corda no topo, desmarque **6ª corda no topo**. O Love salva as duas escolhas de forma independente no dispositivo. Ali também é possível ajustar a grafia, o volume e a reprodução. Use **Afinação padrão** para selecionar outra afinação ou definir seis alturas personalizadas.

Para reproduzir o desenho de referência, comece em **Limpar** e marque a segunda casa das quatro cordas centrais. Na afinação padrão, a sequência da sexta para a primeira corda é **× 2 2 2 2 ×**. As notas são Si, Mi, Lá e Dó sustenido. A leitura sugerida é **B9sus4**, também exibida como **B7(4/9)** em *Configurações → Cifras → Brasileira*. A quarta substitui a terça e não há quinta nessa posição. A sétima é Lá.

## Buscar uma cifra e explorar o acorde

Em **Buscar cifra**, digite por exemplo `C7M(9)`, `Dm7`, `G7(b9)`, `Bm7(b5)` ou `C/E` e pressione Enter. A busca aceita também símbolos internacionais como `Cmaj9`. Uma nona adicionada pode ser escrita como `C(9)` ou `Cadd9`. A cifra `C9` inclui a sétima menor.

Depois de montar ou buscar um acorde, use os quatro botões abaixo de **Progressão**. O contorno rosa indica a opção selecionada.

- **Inversões** muda o baixo para a terça, quinta ou sétima.
- **Montagens** mostra posições para as mesmas notas e o mesmo baixo, ordenadas pela facilidade estimada. O filtro de região considera a primeira casa pressionada. As posições são estimativas e a pestana é identificada pelo modelo de digitação. Uma quinta justa pode ser omitida se um acorde extenso não couber inteiro no braço.
- **Substitutos** sugere mudanças de cor, acordes relativos e outras opções como a substituição por trítono. Ouça com o botão de reprodução ou aplique pelo cartão. Use Desfazer para comparar.
- **Escalas compatíveis** lista escalas que contêm todas as notas do acorde. Clique em uma para vê-la no braço.

## Progressões

![Painel de edição no celular com quatro acordes](preview/progressao-celular.png)

Monte um acorde no braço. Na faixa **Progressão**, logo abaixo da cifra, clique em **+ Adicionar** seguido do nome do acorde. A posição entra no fim da lista e permanece no braço. Você pode alterar as notas e adicionar a próxima posição. Cada entrada guarda as casas, as cordas soltas ou abafadas, a afinação e a interpretação escolhida. O programa salva a sequência e seus controles neste dispositivo.

Clique em **Progressões** no topo para abrir o editor. O botão fica rosa enquanto o editor está aberto. Clique nele novamente para recolher. Também é possível usar **Editar** e **Recolher** na própria seção ou a seta ao lado de **Tocar** no celular.

No celular, toque em **Digitar cifras** para inserir uma ou várias cifras (por exemplo, `Dm7 G7 C7M`). O toque curto em um cartão abre **Acorde**. As outras opções do painel são **Ritmo**, **Sugestões** e **Escalas**.

Para mudar a ordem, segure o cartão até ele se destacar, arraste até a posição desejada e solte. A duração, a afinação e a posição de cada acorde acompanham a mudança. Para cancelar, solte longe da sequência. Use a seta curva da progressão para desfazer. Também é possível mover o acorde selecionado pelas setas de edição. Durante a reprodução, pare primeiro para editar.

Para recuperar uma posição, selecione seu cartão e clique em **No braço**. Também é possível ajustar a duração, trocar a cifra, mover, duplicar ou remover o acorde. **1 compasso** segue o compasso escolhido. Também é possível fixar o número de tempos. Cada clique corresponde à figura do denominador. As sugestões de próximos acordes acrescentam uma posição ao fim da sequência. Os substitutos trocam apenas a posição selecionada e preservam sua duração. Essas sugestões são possibilidades harmônicas, não garantem compatibilidade com uma melodia específica.

Use **Tocar** para ouvir a sequência com batida, arpejo ou acorde sustentado. O metrônomo da progressão acompanha a sequência. Alterar os controles de transporte reinicia a reprodução. **Loop** repete a progressão. Ao tocar, o braço mostra a escala de improvisação. Também é possível estudá-la em silêncio com **Mostrar no braço**. As notas do acorde atual ganham um contorno turquesa e você pode tocar nas casas sem parar o acompanhamento. Ao parar, você recupera o desenho que estava montando.

Em **Toda a sequência**, o programa compara a união das notas com as escalas disponíveis. Se não houver escala comum além da cromática, ativa **Acompanhar cada acorde**, que atualiza o mapa durante a reprodução. Você também pode escolher esse modo manualmente.

## Transposição, arpejos e escalas

Use **←** e **→** acima do braço ou no teclado para transpor meio tom na direção da seta. Com a primeira casa à direita, **←** sobe meio tom e **→** desce. Com a primeira casa à esquerda, o sentido se inverte. As cordas soltas também são transpostas. Ao ultrapassar o limite de uma corda, o programa procura outra posição com as mesmas alturas. Quando isso é impossível, pode oferecer uma alternativa em outra oitava. Você decide se deseja usá-la.

Com um acorde montado, clique em **Arpejo** ao lado de **Ouvir acorde**. O braço mostra as notas do acorde em todas as oitavas visíveis. Em **Escalas**, escolha a tônica e uma das 20 escalas. A seleção inicial usa a tônica do acorde atual, se houver.

Nos dois modos, as setas mudam a tonalidade do mapa. Clique nas casas para ouvir as notas, alterne entre **Notas** e **Intervalos** ou ouça a sequência ascendente até a oitava. O programa ilumina as posições de cada nota durante a reprodução. **Voltar ao acorde** recupera o desenho original.

## Afinador e metrônomo

**Afinador** fica abaixo do braço, à esquerda de **Notas** e **Intervalos**. Em telas estreitas, ocupa uma linha acima desses botões. Clique na faixa para ativar o microfone e permita o acesso quando o Windows ou o aplicativo solicitar. O áudio é analisado localmente, sem gravação ou envio. Clique na faixa novamente para desligar e liberar o microfone.

Toque uma corda por vez. O afinador é cromático, com referência Lá4 = 440 Hz. Confira a nota e a oitava antes de ajustar a corda. Na afinação padrão, as cordas da sexta para a primeira são **E2, A2, D3, G3, B3 e E4**. O indicador mostra o desvio da nota mais próxima em cents (100 cents = 1 semitom). À esquerda o som está abaixo da nota e à direita, acima. O centro verde indica até 4 cents de desvio. Em ambiente ruidoso, aproxime o violão do microfone e pause o metrônomo ou use fones.

**Metrônomo** fica acima do braço. Use o interruptor para ligar e desligar. Digite de 20 a 300 BPM ou ajuste pelo − e +. Escolha o compasso na lista. O primeiro clique é mais forte. Em 6/8, 9/8 e 12/8, há um acento secundário a cada grupo de três colcheias. O BPM conta os cliques, um por figura do denominador. O andamento e o compasso ficam salvos, mas os dois recursos de áudio começam desligados.

## Como a análise funciona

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

As inversões preservam as classes de altura selecionadas. Cada cartão procura uma posição com o baixo indicado, até quatro dedos e até cinco casas consecutivas, considerando a possibilidade de pestana. A busca não avalia o alcance individual da mão. Graus ausentes ficam indisponíveis. Nos diagramas, as seis cordas vão da sexta à primeira, da esquerda para a direita. O baixo aparece em turquesa. Clique no cartão para aplicar a posição ou use seu botão de reprodução para ouvir sem alterar o braço.

## Estrutura do projeto

- **engine** contém a biblioteca Rust de harmonia, escalas, posições, transposição, sugestões, detecção de frequência, metrônomo e programação de batidas. O mesmo código compila para Windows e WebAssembly.
- **src-tauri** cria a janela, gerencia a biblioteca local e calcula o plano de reprodução das progressões em Rust nativo.
- **web** reúne a interface em HTML, CSS e TypeScript. Ela chama o motor Rust compilado para WebAssembly durante a interação com o braço e o afinador. A Web Audio API faz a reprodução e a captura do microfone.
- **build.cjs** gera a pasta `dist` com os arquivos locais que o Tauri incorpora ao executável. As alterações devem ser feitas em `web`, `engine` ou `src-tauri`.
- **tests** contém testes de integração e de interface. Os testes nativos ficam junto ao código Rust.

## Compilar e testar

Abra o PowerShell na pasta que contém o arquivo compilar.ps1. Feche o executável antes de substituí-lo.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\compilar.ps1
```

Em outra máquina Windows x64, instale Node.js com npm, Rust estável via rustup, ferramentas de C++ do Visual Studio com Windows SDK e WebView2. Execute `rustup target add wasm32-unknown-unknown` e `npm.cmd ci` antes de compilar.

Para repetir a compilação com verificação de tipos e testes nativos, musicais e de interface, use o comando abaixo. Os testes de interface usam o Edge com Playwright e simulam a entrada de microfone.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\compilar.ps1 -Testar
```

## Gerar a versão instalável para navegador

Use `powershell -NoProfile -ExecutionPolicy Bypass -File .\compilar.ps1 -Pwa -Testar` para gerar e testar a versão móvel sem alterar o executável. Em um ambiente com as dependências no PATH, `npm run pwa` produz o mesmo pacote. O código específico da PWA fica em `mobile` e `pwa.cjs`. A exportação inclui ícones, manifesto, estilos com áreas seguras, amostras em MP3 e cache com versão calculada a partir dos arquivos.

O conteúdo de `docs` é o site pronto. Cada envio para `main` no repositório `andersomviolao/LOVE.PRO` publica essa pasta automaticamente no Cloudflare Pages, em [love.pro.br](https://love.pro.br/). O [GitHub Pages](https://andersomviolao.github.io/LOVE.PRO/) oferece uma cópia do aplicativo em outro endereço. A exportação já inclui o motor WebAssembly. Não é preciso compilar Rust no servidor. Atualize os arquivos gerados no mesmo commit das mudanças de código. Para refazer os ícones do Windows a partir de `web/assets/icon.svg`, rode `node icons.cjs` antes de compilar.

Use `node tests/pwa.cjs --pages` para testar sob `/LOVE.PRO/`. O teste `node tests/reorder.cjs` simula gestos de toque e verifica ordem, duração e histórico. O teste `node tests/pwa.cjs` desliga o servidor local e reabre o app para testar o funcionamento offline. A variante `node tests/pwa.cjs --webkit` usa o WebKit do Playwright. No Windows, esse navegador de teste pode não oferecer Web Audio.

## Créditos

O processamento das notas acontece no dispositivo. O aplicativo usa 12 amostras de [Nylon Guitar Single Notes, de j_e_f_f_g](https://freesound.org/people/j_e_f_f_g/packs/20356/), disponibilizadas sob [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Os sons 361573, 361574, 361576, 361577, 361579, 361580, 361581, 361582, 361584, 361585, 361586 e 361588 foram convertidos para mono, normalizados e compactados em Vorbis. Cada nota usa a amostra mais próxima, com ajuste de altura. Há síntese local de reserva caso o navegador não decodifique Vorbis.

O desenho original da escala usa como referências o [violão clássico Stella MR](https://www.kohno-guitar.org/so-kimishima-model-stella-mr.html) e as [cordas de nylon D’Addario EJ45](https://www.daddario.com/products/ej45-pro-arte-nylon-classical-guitar-strings-normal-tension).

**Tipografia.** Usar Outfit 750 no nome Love ao lado do símbolo, Onest nas áreas de maior peso visual (títulos, cifras e controles em destaque) e Figtree no corpo, nas descrições e nos controles comuns. As três famílias são locais e usam a SIL Open Font License. Os créditos e as licenças acompanham a distribuição em `web/assets/OFL.txt`.

## Novidades da versão 1.4.6 · 24/12/2026

O braço agora começa com a primeira casa à direita e a sexta corda no topo. As duas opções podem ser ajustadas separadamente em **Configurações**. As setas de transposição acompanham a direção do braço.

Clique novamente em **Progressões** para recolher o editor. Os botões **Inversões**, **Montagens**, **Substitutos** e **Escalas compatíveis** ganharam ícones, mais contraste e uma área de toque maior.
