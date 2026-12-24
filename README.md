# Love • Violão

Monte um acorde no braço ou digite a cifra para explorar posições, inversões e escalas. Crie uma progressão, escolha o acompanhamento e improvise enquanto ela toca. O Love também inclui afinador e metrônomo.

**[Abrir o Love](https://love.pro.br/)** · [Instalar no celular](#instalar-no-celular) · [Baixar para Windows x64](https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/Love-Windows-x64.exe) · [Todas as versões](https://github.com/andersomviolao/LOVE.PRO/releases)

**[Versão 1.5.1](https://github.com/andersomviolao/LOVE.PRO/releases/tag/v1.5.1) · 24/12/2026**

O editor de progressões agora mantém os controles no lugar quando o loop volta ao início. O campo de BPM está alinhado aos seletores e os botões mantêm o tamanho ao tocar, pausar e retomar. [Experimente o editor em quatro passos](#progressões).

[Primeiros passos](#primeiros-passos) · [Buscar cifras](#buscar-uma-cifra-e-explorar-o-acorde) · [Progressões](#progressões) · [Afinador e metrônomo](#afinador-e-metrônomo) · [Análise musical](#como-a-análise-funciona) · [Desenvolvimento](DESENVOLVIMENTO.md) · [Créditos](#créditos)

![Love com C7M no braço, primeira casa à direita e três inversões abaixo da progressão](preview/love.png)

## Primeiros passos

1. **Escolha a orientação.** Na primeira abertura, indique para que lado o braço se estende e onde fica a 6ª corda. Confira a posição da casa 1 na prévia e clique em **Confirmar**. Se já houver uma orientação salva, o Love a mantém.
2. **Monte um acorde.** Toque em uma casa para prender a corda e de novo para abafá-la. Ao lado do nome da corda, o × indica uma corda abafada e o círculo claro indica uma corda solta. Toque no × ou no círculo cinza para soltar a corda.
3. **Ouça um exemplo.** Em **Configurações → Como usar**, escolha **Carregar exemplo C7M**. Clique em **Ouvir acorde** para ouvir Dó maior com sétima maior. Cada clique acrescenta um novo ataque enquanto o anterior ainda soa. Compare as inversões pelos botões de reprodução.
4. **Guarde a posição.** Se houver mais de uma interpretação, clique na cifra para escolher. O coração salva a posição e a afinação nos favoritos. O histórico registra acordes com pelo menos duas notas distintas após uma breve pausa.

### Orientação e afinação

Você pode mudar as duas opções em **Configurações**. Ao reabrir o Love, o braço começa com as cordas abafadas e as cifras voltam à notação brasileira. A afinação e a orientação ficam salvas. A interface acompanha o tema claro ou escuro do sistema.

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

**Para atualizar o Love**, feche todas as abas e janelas do aplicativo e abra-o novamente com internet. Confira a versão em **Configurações → Como usar**. Evite limpar os dados do site, pois isso pode apagar sua biblioteca.

## Windows

[Baixe o executável portátil](https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/Love-Windows-x64.exe) e abra com dois cliques. A versão para Windows x64 requer WebView2 e funciona offline. O executável não possui assinatura digital. Consulte a versão instalada em **Configurações → Como usar**. Para [conferir o download](DESENVOLVIMENTO.md#verificar-os-downloads), compare o SHA-256 do arquivo com o valor em [SHA256SUMS.txt](https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/SHA256SUMS.txt).

Para atualizar, feche o Love e substitua o executável pelo novo. A biblioteca fica em `%APPDATA%\br.app.acordes.violao\biblioteca.json`. Ela guarda os favoritos, o histórico, a progressão e os ajustes locais. Para fazer um backup, copie esse arquivo com o programa fechado.

## Buscar uma cifra e explorar o acorde

Em **Buscar cifra**, digite por exemplo `C7M(9)`, `Dm7`, `G7(b9)`, `Bm7(b5)` ou `C/E` e pressione Enter. A busca aceita também símbolos internacionais como `Cmaj9`. Uma nona adicionada pode ser escrita como `C(9)` ou `Cadd9`. A cifra `C9` inclui a sétima menor.

Ao montar um acorde no braço pela primeira vez, o Love mostra **Inversões**. A busca por cifra abre **Montagens**. Use os quatro botões abaixo de **Progressão** para mudar de vista. O contorno rosa indica a opção selecionada.

- **Inversões** muda o baixo para a terça, quinta ou sétima.
- **Montagens** mostra posições para as mesmas notas e o mesmo baixo, ordenadas pela facilidade estimada. O filtro de região considera a primeira casa pressionada. As posições são estimativas e a pestana é identificada pelo modelo de digitação. Uma quinta justa pode ser omitida se um acorde extenso não couber inteiro no braço.
- **Substitutos** sugere mudanças de cor, acordes relativos e outras opções como a substituição por trítono. Ouça com o botão de reprodução ou aplique pelo cartão. Use Desfazer para comparar.
- **Escalas compatíveis** lista escalas que contêm todas as notas do acorde. Clique em uma para vê-la no braço.

## Progressões

1. Abra **Progressões** no topo ou toque em **Editar**. Em telas pequenas, use a seta ao lado de **Tocar**.
2. Escolha **4/4**, digite `Am — Gm —` no campo de cifras e pressione Enter. Os traços reservam o segundo e o quarto tempos para pausas.
3. Arraste a borda direita de **Am** até o fim do segundo tempo. O acorde passa a ocupar dois tempos. **Gm** continua no terceiro.
4. Ative **Loop** e clique em **Tocar**. Durante a reprodução, experimente trocar **Gm**, mover a pausa ou mudar a batida.

![Dois compassos na linha do tempo. O cursor amarelo passa por Am em verde enquanto Dm7 está selecionado em rosa.](preview/progressao.png)

O cursor amarelo marca a posição na sequência. O bloco verde indica o que está tocando e o contorno rosa identifica a seleção para edição. Na imagem, você pode editar **Dm7** enquanto ouve **Am**. Clique na régua para escolher o ponto de partida. Com o painel recolhido, toque em uma cifra para editá-la. Expandir ou recolher mantém a reprodução na mesma posição.

### Editar a sequência

| Ação | Como fazer |
| --- | --- |
| Adicionar a posição do braço | Monte o acorde e use **+ Adicionar**. O Love guarda as casas, as cordas abafadas, a afinação e a interpretação escolhida. |
| Digitar várias cifras | Separe as cifras por espaços para dar um compasso a cada uma. Se a entrada contiver uma barra vertical ou uma pausa, cada item ocupa um tempo. A barra inclinada em `C/E` continua indicando o baixo. |
| Preencher uma célula | Toque no **+** da célula vazia e informe uma cifra ou escolha **Inserir pausa**. Uma pausa tem listras e um traço. **+ Pausa** acrescenta um tempo de silêncio ao fim. |
| Mover ou reordenar | Arraste o centro do bloco. No celular, segure antes de mover. Solte sobre outro acorde para reordenar. Para cancelar, solte fora da faixa ou pressione Esc. |
| Mudar a duração | Arraste a borda esquerda ou direita ou use o seletor de duração. Acordes podem atravessar compassos e ocupar pausas disponíveis. A borda para antes de outro acorde. |
| Trocar, duplicar ou remover | Selecione o bloco e use os controles abaixo da linha do tempo. **No braço** recupera a posição e a afinação salvas. As setas curvas desfazem e refazem edições. |
| Alterar a extensão | **+ Compasso** acrescenta espaço ao fim. **− Compasso** remove o último compasso e pede confirmação se houver conteúdo. Deslize a linha do tempo para navegar. |

[Ver o editor no celular](preview/progressao-celular.png)

### Reprodução e acompanhamento

Em **Andamento**, digite de 20 a 300 BPM. Para ouvir um clique junto com a progressão, ative **Metrônomo** ao lado de **Loop** ou, em telas estreitas, na linha de baixo.

**Tocar** inicia a sequência. **Pausar** guarda a posição para **Retomar** e **Parar** volta ao início. **Loop** inclui as pausas e os compassos que você acrescentou. As células vazias desenhadas apenas para completar o último compasso ficam fora da repetição.

A duração **1 compasso** acompanha a fórmula escolhida. Durações numéricas permanecem fixas em tempos. Em 6/8, 9/8 e 12/8, o BPM da progressão conta respectivamente dois, três e quatro tempos por compasso, cada um com três colcheias. O [metrônomo acima do braço](#afinador-e-metrônomo) conta cada colcheia separadamente.

- **Batidas** — Marcação simples, pop, pop rock, rock, reggae, samba, bossa nova, blues, funk, balada, country e dedilhado simples.
- **Violões, guitarras e pianos** — Escolha violão de nylon ou de aço, guitarra limpa ou com wah-wah, piano acústico ou elétrico. Use batida rítmica, acorde completo, dedilhado, arpejo ascendente, descendente ou alternado, ou a fundamental. O seletor de batida fica desativado nas opções **Acorde completo** e **Dedilhado**, que têm articulação própria.
- **Contrabaixo elétrico e baixo acústico** — Toque a fundamental, combine-a com a quinta ou a oitava ou use arpejos de duas, três ou quatro notas. O baixo toca uma nota por vez e respeita inversões. Em `C/E`, começa em Mi.

Abra **Sugestões e substituições** para acrescentar um acorde ou substituir o selecionado sem mudar sua duração. **Escalas para improvisar** permite escolher o mapa do braço.

A progressão e os controles ficam salvos neste dispositivo. As versões 1.5.0 e 1.5.1 usam o mesmo formato. Se você usa a 1.4.7 ou uma versão anterior e pretende voltar a ela, guarde uma [cópia da biblioteca](#windows) antes de editar. O Love converte as sequências antigas ao abri-las e grava o novo formato na próxima edição. Consulte os [detalhes da migração e do áudio](AUDIO.md#tempo-musical-e-armazenamento).

### Improvisar sobre a progressão

Durante a reprodução, o braço mostra a escala de improvisação. Acima dele aparecem o acorde atual e, quando houver, o próximo. Em telas de até 480 px, as cifras ocupam uma linha própria. O contorno rosa destaca as notas do acorde atual. Toque nas casas para improvisar sem parar o acompanhamento. Ao parar, você recupera o desenho que estava montando. Para estudar em silêncio, escolha **Mostrar no braço**.

Em **Toda a sequência**, o programa compara a união das notas com as escalas disponíveis. Se não houver escala comum além da cromática, ativa **Acompanhar cada acorde**, que atualiza o mapa durante a reprodução. Você também pode escolher esse modo manualmente.

## Transposição, arpejos e escalas

Use **←** e **→** acima do braço ou no teclado para transpor meio tom na direção da seta. A seta que aponta para as casas de número maior sobe meio tom. A outra desce. As cordas soltas também são transpostas. Ao ultrapassar o limite de uma corda, o programa procura outra posição com as mesmas alturas. Se necessário, pode oferecer uma alternativa em outra oitava.

Com um acorde montado, clique em **Arpejo** ao lado de **Ouvir acorde**. O braço mostra as notas do acorde em todas as oitavas visíveis. Em **Escalas**, escolha a tônica e uma das 20 escalas. A seleção inicial usa a tônica do acorde atual, se houver.

Nos dois modos, as setas mudam a tonalidade do mapa. Clique nas casas para ouvir as notas, alterne entre **Notas** e **Intervalos** ou ouça a sequência ascendente até a oitava. O programa ilumina as posições de cada nota durante a reprodução. **Voltar ao acorde** recupera o desenho original.

## Afinador e metrônomo

**Afinador** fica abaixo do braço, à esquerda de **Notas** e **Intervalos**. Em telas estreitas, ocupa uma linha acima desses botões. Clique na faixa para ativar o microfone e permita o acesso quando o Windows ou o aplicativo solicitar. O áudio é analisado localmente, sem gravação ou envio. Clique na faixa novamente para desligar e liberar o microfone.

Toque uma corda por vez. O afinador é cromático, com referência Lá4 = 440 Hz. Confira a nota e a oitava antes de ajustar a corda. Na afinação padrão, as cordas da sexta para a primeira são **E2, A2, D3, G3, B3 e E4**. O indicador mostra o desvio da nota mais próxima em cents (100 cents = 1 semitom). À esquerda o som está abaixo da nota e à direita, acima. O centro verde indica até 4 cents de desvio. Em ambiente ruidoso, aproxime o violão do microfone e pause o metrônomo ou use fones.

**Metrônomo** fica acima do braço. Use o interruptor para ligar e desligar. Digite de 20 a 300 BPM ou ajuste pelo − e +. Escolha o compasso na lista. O primeiro clique é mais forte. Em 6/8, 9/8 e 12/8, há um acento secundário a cada grupo de três colcheias. Nesse metrônomo, o BPM conta os cliques, um por figura do denominador. O andamento e o compasso ficam salvos, mas os dois recursos de áudio começam desligados.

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

A aplicação usa Rust, WebAssembly, TypeScript e Tauri. Consulte a [organização do repositório](DESENVOLVIMENTO.md#estrutura-do-projeto) e o [guia de progressões, áudio e licenças](AUDIO.md).

### Compilar e testar

O [guia de desenvolvimento](DESENVOLVIMENTO.md#compilar-e-testar) reúne os pré-requisitos, os comandos para Windows e PWA e os testes de interface, áudio e funcionamento offline.

### Publicar o site e os downloads

Consulte o [processo de publicação](DESENVOLVIMENTO.md#publicar-o-site-e-os-downloads). Para hospedar uma cópia, baixe o [pacote web](https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/Love-Web.zip) e sirva o conteúdo por HTTPS.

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

### Novos timbres e ritmos

A progressão inclui 64 notas isoladas CC0 de Meta Creative Audio, FreePats e Karoryfer Samples e 11 padrões MIDI transcritos de gravações originais geradas com o Sound. Veja [fontes, créditos, licenças e alterações](AUDIO.md#bancos-de-notas-isoladas).

### Referências visuais

O desenho do braço tem como referências o [violão clássico Stella MR](https://www.kohno-guitar.org/so-kimishima-model-stella-mr.html) e as [cordas de nylon D’Addario EJ45](https://www.daddario.com/products/ej45-pro-arte-nylon-classical-guitar-strings-normal-tension).
