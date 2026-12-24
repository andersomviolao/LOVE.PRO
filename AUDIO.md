# Progressão e áudio do Love

[Guia da progressão](README.md#progressões) · [Compilação e testes](DESENVOLVIMENTO.md#compilar-e-testar) · [Ritmos](#ritmos) · [Bancos e licenças](#bancos-de-notas-isoladas)

Desde a versão 1.5.0, o Love permite editar a progressão na linha do tempo durante a reprodução. A seleção para edição, a posição do cursor e o acorde que soa são independentes. A versão 1.5.1 corrige o deslocamento visual na volta do loop e mantém o mesmo relógio de áudio e o mesmo formato de armazenamento.

## Organização

O editor compartilha o mesmo código no Windows e na PWA. Não há dependência nova de execução ou de compilação. A compilação usa o Node.js e o esbuild já configurados. O áudio é agendado com Web Audio e as amostras são locais.

| Arquivo | Responsabilidade |
| --- | --- |
| [sequence.ts](web/src/sequence.ts) | Grade, migração, duração, encaixe, pausas, colisões, compassos e reordenação. |
| [timeline.ts](web/src/timeline.ts) | Régua, células, blocos, arraste, bordas, rolagem, sequência compacta e cursor. |
| [studio.css](web/src/studio.css) | Dimensões dos controles, limites visuais do cursor e destaque do bloco em reprodução. |
| [studio.ts](web/src/studio.ts) | Seleção, histórico de 60 edições, persistência, transporte, sugestões e estudo. |
| [rhythm.ts](web/src/rhythm.ts) | Configuração, instrumentos, modos, vozes do baixo e adaptação dos gestos MIDI aos acordes. |
| [playback.ts](web/src/playback.ts) | Relógio, agendamento, pausa, busca, repetição e aplicação de edições em andamento. |
| [sound.ts](web/src/sound.ts) | Contexto, volume, decodificação sob demanda, cache, audição de notas e cliques sobrepostos em Ouvir acorde. |

### Tempo musical e armazenamento

O campo `sequence` contém `meter`, o número de compassos explicitamente reservados em `bars` e os blocos ordenados em `clips`. Cada bloco tem `start`, `ticks`, `bar` e `shape`. Uma posição guarda casas, afinação, tônica e preferência de grafia. Uma pausa tem `shape: null`. Uma lacuna entre blocos é um espaço disponível. A opção “1 compasso” acompanha mudanças de fórmula. Durações numéricas permanecem fixas. Ao trocar a fórmula, os blocos seguintes se deslocam pelo total da mudança das durações automáticas.

Um tempo de BPM tem 96 unidades inteiras. Isso permite divisões por dois, três e quatro. Em 6/8, 9/8 e 12/8, cada tempo é uma semínima pontuada com três colcheias. Nas outras fórmulas da lista, o BPM conta a figura do denominador. A edição encaixa em tempos inteiros. O clique da progressão marca também as subdivisões ternárias. O metrônomo independente conserva seu funcionamento anterior.

O fim da reprodução é o maior entre o fim do último bloco e o fim dos compassos reservados. A parte vazia desenhada para completar o último compasso por conveniência visual fica fora do loop. Uma pausa ou um compasso acrescentado explicitamente faz parte do loop.

A chave `transport` guarda BPM, compasso, estilo, instrumento, modo, metrônomo e loop. A leitura aceita a lista de posições das versões anteriores, converte durações antigas em unidades da grade e preserva a duração automática. Uma duração antiga de três colcheias vira um tempo composto. Os modos antigos `arp` e `hold` passam para o seletor de execução. A conversão acontece na leitura e é gravada na próxima edição. A versão 1.4.7 esperava uma lista e pode não conseguir abrir o novo formato. Guarde uma cópia da biblioteca antes de editar se precisar retornar à versão antiga. O armazenamento continua em `localStorage` ou em `biblioteca.json` pelo Tauri.

### Reprodução e edição

O motor de harmonia em Rust continua calculando notas, baixos, graus, posições e escalas. A marcação simples reutiliza o planejador Rust via WebAssembly nas duas interfaces. O planejamento dos eventos da grade e o agendamento ficam na interface compartilhada. Cada evento tem instante, duração, intensidade e alturas calculadas com a posição salva. O baixo toca uma nota por vez. O ponto de partida é o baixo real do acorde, incluindo inversões. Os arpejos selecionam notas da análise, priorizando fundamental, terça e alterações e completando em oitavas quando necessário.

Os disparos usam `AudioContext.currentTime`, `AudioBufferSourceNode.start` e automação de ganho. Um temporizador de 35 ms abastece uma janela de 350 ms. O relógio segue avançando na virada do loop. A animação lê esse relógio a cada quadro. Uma edição cancela os disparos futuros do plano anterior, mantém ataques ainda válidos e recompõe o trecho restante. A pausa guarda a fração do tempo e a retomada usa o deslocamento dentro das amostras. Acordes completos recebem um ataque único e decaem naturalmente. O wah-wah usa um filtro de pico com frequência automatizada por ataque.

### Virada do loop

Em [playback.ts](web/src/playback.ts), o relógio de áudio avança continuamente. Com **Loop** ativo, o resto da divisão da posição pela duração da sequência determina onde desenhar o cursor. Assim, na virada, o cursor retorna ao primeiro tempo e o agendamento continua.

Nos últimos pixels da grade, a ponta triangular do cursor podia ultrapassar a borda e fazer o navegador exibir uma barra de rolagem por um instante. Desde a versão 1.5.1, `#track` recorta o desenho na borda da grade. O contêiner `#timeline` continua permitindo a rolagem horizontal de sequências longas. A faixa verde do bloco em execução é desenhada sobre o bloco para manter a cifra e a duração na mesma altura.

## Ritmos

A pesquisa incluiu [Studio Drum Grooves Vol. 1](https://hannes-software.itch.io/studio-drum-grooves-vol-1-cc0) e [Piano Progressions & Bass Grooves Vol. 1](https://hannes-software.itch.io/piano-progressions-bass-grooves-vol-1-cc0), de Hannes Software. As páginas apresentam os pacotes com MIDI sob CC0. O primeiro usa mapeamento de bateria. O segundo traz progressões prontas de piano e linhas de baixo. Nenhum reúne o conjunto de gestos de violão pedido. Nenhum arquivo desses pacotes foi incorporado.

Os 11 arquivos em [web/patterns](web/patterns/) são transcrições rítmicas de tomadas instrumentais geradas para o Love com o Sound da OpenAI. Foram separados os trechos por estilo, medidos os ataques por fluxo espectral, estimados a intensidade e o tempo de sustentação, quantizadas as posições e classificados os gestos. Os arquivos distribuem apenas os eventos de controle. As tomadas originais e suas alturas não são necessárias para executar os ritmos. Não há gravação musical de terceiros, crédito de biblioteca MIDI externa ou licença CC0 de terceiros atribuída a essas transcrições. O uso das saídas do Sound segue os termos aplicáveis à conta de geração.

| Estilo | Fonte local |
| --- | --- |
| Marcação simples | [Planejador do Love](engine/src/audio.rs) |
| Pop | [pop.mid](web/patterns/pop.mid) |
| Pop rock | [poprock.mid](web/patterns/poprock.mid) |
| Rock | [rock.mid](web/patterns/rock.mid) |
| Reggae | [reggae.mid](web/patterns/reggae.mid) |
| Samba | [samba.mid](web/patterns/samba.mid) |
| Bossa nova | [bossa.mid](web/patterns/bossa.mid) |
| Blues | [blues.mid](web/patterns/blues.mid) |
| Funk | [funk.mid](web/patterns/funk.mid) |
| Balada | [ballad.mid](web/patterns/ballad.mid) |
| Country | [country.mid](web/patterns/country.mid) |
| Dedilhado simples | [finger.mid](web/patterns/finger.mid) |

[build.cjs](build.cjs) lê o formato interno SMF 0, com uma pista de oito tempos a 96 PPQ. O canal 10 transporta identificadores de gestos. Os valores 36, 38, 40 e 42 designam baixo, descida, subida e abafamento. A faixa a partir de 50 guarda a região relativa do dedilhado. A compilação inclui os eventos em `rhythm.js`. O leitor trata somente o formato interno. Para conferir a marcação, escolha **Batida rítmica**. Os modos **Acorde completo** e **Dedilhado** têm execução própria. Os controles de duração e intensidade são independentes da tonalidade.

## Bancos de notas isoladas

Os bancos listados abaixo usam [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br), com uso comercial, modificação, incorporação e redistribuição sem exigência de crédito. Os créditos são informativos. Foram usadas as amostras individuais dos instrumentos. A seleção da Meta exclui o pacote de efeitos Oculus, que tem licença diferente.

| Banco e fonte original | Autor ou responsável | Uso e alterações |
| --- | --- | --- |
| [Nylon Guitar Single Notes](https://freesound.org/people/j_e_f_f_g/packs/20356/) | j_e_f_f_g | 12 notas de nylon preservadas da versão anterior. [Detalhes](README.md#amostras-de-violão). |
| [Meta Steel Guitar](https://github.com/facebookincubator/Meta-open-sound/tree/a35af6ccc89efbb119778d41d12db03ecafb3889/systems/instruments/meta-steel-guitar) | Meta Creative Audio | 12 amostras de violão de aço, camada Vel02. |
| [Meta Piano](https://github.com/facebookincubator/Meta-open-sound/tree/a35af6ccc89efbb119778d41d12db03ecafb3889/systems/instruments/meta-piano) | Meta Creative Audio | 13 amostras de piano acústico, camada Vel02. |
| [Meta Electric Bass](https://github.com/facebookincubator/Meta-open-sound/tree/a35af6ccc89efbb119778d41d12db03ecafb3889/systems/instruments/meta-electric-bass) | Meta Creative Audio | 8 amostras com ataque de dedo. |
| [Electric Guitar FSBS Jazz](https://github.com/freepats/electric-guitar-FSBS-jazz/tree/9a5430a220725ee26f272f62de1381de8da982ed) | FreePats | 14 amostras da ponte, variante jazz para o timbre limpo e para o wah-wah. |
| [FM Piano 2](https://github.com/freepats/fm-piano2/tree/2e1241f5db3ff6b938b1645a2f2f82f7e510c708) | Roberto, FreePats | 9 amostras para o piano elétrico. |
| [Sneakybass](https://github.com/sfzinstruments/karoryfer.sneakybass/tree/cc1a67e5c913678b85eaad1a3b5cb180d3be3e2d) | D. Smolken, Karoryfer Samples | 8 amostras de contrabaixo acústico em pizzicato, com ajuste fino de afinação. |

As 64 notas novas foram convertidas em mono, aparadas no início e no fim, limitadas a quatro segundos, normalizadas, suavizadas nas bordas e codificadas em MP3 a 32 kHz e 80 kb/s. [instruments.js](web/assets/instruments.js) contém esses dados em Base64, agrupados por timbre e altura MIDI. A nota mais próxima é transposta por taxa de reprodução. A conversão das amostras e a transcrição foram feitas previamente. A compilação normal não baixa bancos de áudio nem exige Python.

## Verificação

- [tests/timeline.cjs](tests/timeline.cjs) verifica os instantes agendados em loop, o compasso composto, as inversões, os cliques sobrepostos, a edição durante a reprodução e a persistência.
- [tests/studio.cjs](tests/studio.cjs) posiciona o cursor em 99,99% da grade para verificar se a largura de rolagem, a altura da linha do tempo e a posição dos controles permanecem estáveis. Também compara a altura das cifras durante a reprodução.
- [tests/reorder.cjs](tests/reorder.cjs) exercita o toque e a rolagem no site gerado. [tests/pwa.cjs](tests/pwa.cjs) desliga o servidor antes de reabrir a aplicação.

Esses testes medem o comportamento do navegador e do agendamento. A latência física da saída depende do dispositivo. Consulte os [comandos de teste e os pré-requisitos](DESENVOLVIMENTO.md#compilar-e-testar).
