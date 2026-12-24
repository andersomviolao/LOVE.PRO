"use strict";
(function() {
  const T = Theory;
  const selectedChord = (s) => {
    const list = identify(s);
    return list.find((c) => c.root === s.root) || list[0];
  };
  function resolve(symbol, tuning = state.tuning) {
    const shape = T.shape(symbol, tuning);
    if (!shape) return null;
    const analysis = selectedChord(shape);
    return analysis ? { shape, analysis } : null;
  }
  function setOptions(id, labels, index) {
    $(id).replaceChildren(...labels.map((s, i) => new Option(s, String(i))));
    $(id).value = String(index);
  }
  function fitted(s) {
    change(s, { fit: true });
    document.querySelector(".instrument").scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  let view = "inv", page = 0, maxPage = 0;
  const grid = $("cards");
  function chooseView(name) {
    view = name;
    page = 0;
    relatedView();
  }
  function noResult(text) {
    const p = document.createElement("p");
    p.className = "emptyRelated";
    p.textContent = text;
    grid.append(p);
  }
  function positionCard(shape, label, title, detail, action) {
    const el = document.createElement("article");
    el.className = "invCard positionCard";
    const bass = H.mod(Math.min(...notesOf(shape)));
    el.innerHTML = `<div><div class="caption">${label}</div>
      <h3 class="${title.length > 10 ? "small" : ""}">${symbolHTML(title)}</h3>
      <button class="load" aria-label="Aplicar ${title}" title="${detail}"></button>
      <button class="preview" aria-label="Ouvir ${title}" title="Ouvir">${icon("play", 15)}</button>
      <small>${detail}</small></div>${diagram(shape.frets, bass, shape.tuning)}`;
    el.querySelector(".load").onclick = action;
    el.querySelector(".preview").onclick = (e) => listen(e.currentTarget, shape.frets, shape.tuning);
    grid.append(el);
  }
  function showShapes() {
    const region = Number($("region").value), filter = $("barre").value;
    const items = H.findShape(chord.tones, chord.bass, state.tuning, 24, true).filter((o) => {
      if (region && (o.start < region || o.start >= region + 5)) return false;
      return filter === "any" || filter === "open" && o.frets.includes(0) || filter === "yes" && o.barre || filter === "no" && !o.barre;
    });
    const size = 6;
    maxPage = Math.max(0, Math.ceil(items.length / size) - 1);
    page = Math.min(maxPage, Math.max(0, page));
    $("pageText").textContent = items.length ? `${page * size + 1}–${Math.min(items.length, (page + 1) * size)} de ${items.length}` : "0 posições";
    $("firstPage").disabled = $("prevPage").disabled = !page;
    $("lastPage").disabled = $("nextPage").disabled = page === maxPage;
    if (!items.length) noResult("Nenhuma posição encontrada nessa região com esses filtros.");
    for (const o of items.slice(page * size, (page + 1) * size)) {
      const same = o.frets.join() === state.frets.join();
      const tag = o.barre ? "Com pestana" : o.frets.includes(0) ? "Corda solta" : "Sem pestana";
      const next = { ...state, frets: o.frets, root: chord.root };
      positionCard(next, same ? "Posição atual" : tag, shapeText(o.frets), o.start + "ª casa", () => fitted(next));
      if (same) grid.lastElementChild.classList.add("selected");
    }
  }
  function findSubs(c, context, index, tuning) {
    return T.substitutes(c, context, index).flatMap((rec) => {
      const item = resolve(rec.symbol, tuning);
      return item ? [{ ...rec, ...item }] : [];
    }).slice(0, 3);
  }
  relatedView = () => {
    const enough = chord && chord.tones.length >= 2;
    $("related").querySelectorAll("button").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.view === view)));
    $("shapeFilters").hidden = view !== "shapes" || !enough;
    grid.replaceChildren();
    grid.dataset.view = view;
    if (view === "inv") {
      inversions();
      return;
    }
    if (!enough) {
      noResult("Busque uma cifra ou selecione notas no braço.");
      return;
    }
    if (view === "shapes") {
      showShapes();
      return;
    }
    if (view === "subs") {
      const choices = findSubs(chord, [chord], 0, state.tuning);
      if (!choices.length) noResult("Não há substituições com notas suficientes em comum.");
      for (const rec of choices) {
        positionCard(rec.shape, rec.why, rec.analysis.symbol, rec.common + " notas em comum", () => fitted(rec.shape));
      }
      return;
    }
    const matches = T.compatible([chord]);
    if (!matches.length) noResult("Nenhuma das escalas, além da cromática, contém todas as notas deste acorde.");
    for (const scale of matches) {
      const item = document.createElement("button");
      item.className = "scaleResult";
      item.innerHTML = `<strong>${scale.name}</strong><span>${scale.tones.map((t) => t.name).join(" · ")}</span>`;
      item.onclick = () => {
        Guitar.stop();
        previousStart = start;
        mapMode = "scale";
        mapRoot = scale.root;
        mapType = scale.type;
        render();
        document.querySelector(".practice").scrollIntoView({ block: "nearest" });
      };
      grid.append(item);
    }
  };
  for (const button of $("related").querySelectorAll("button")) button.onclick = () => chooseView(button.dataset.view);
  $("region").onchange = $("barre").onchange = () => chooseView("shapes");
  $("firstPage").onclick = () => {
    page = 0;
    relatedView();
  };
  $("lastPage").onclick = () => {
    page = maxPage;
    relatedView();
  };
  $("prevPage").onclick = () => {
    page--;
    relatedView();
  };
  $("nextPage").onclick = () => {
    page++;
    relatedView();
  };
  $("searchForm").onsubmit = (e) => {
    e.preventDefault();
    const input = $("lookup");
    if (!input.value.trim()) {
      input.focus();
      toast("Digite uma cifra, por exemplo C7M(9), Dm7 ou G/B.");
      return;
    }
    const found = resolve(input.value);
    if (!found) {
      toast(T.parse(input.value) ? "Sem posição tocável nesta afinação." : "Cifra não reconhecida. Experimente C7M(9), Dm7 ou G/B.");
      input.select();
      return;
    }
    $("region").value = "0";
    $("barre").value = "any";
    view = "shapes";
    page = 0;
    input.value = "";
    input.blur();
    change(found.shape, { fit: true });
  };
  const S = Sequence;
  const config = Rhythm.settings(read("transport", {}), prefs.bpm, prefs.meter);
  let track = S.load(read("sequence", []), config.meter);
  config.meter = track.meter;
  let selected = 0, active = -1, prior;
  const history = [], future = [];
  let analyses = [], whole = [], following = [], scaleChoice = "", contextIndex = -1;
  const timeline = new Timeline({
    select: (i) => {
      selected = i;
      scaleChoice = "";
      expand(true);
      drawStudio();
      timeline.reveal(track.clips[i].start);
    },
    insert: (tick) => symbolDialog(tick),
    seek: (tick) => {
      if (tick >= S.length(track)) {
        setStatus("Adicione um acorde, pausa ou compasso para tocar daqui.");
        return;
      }
      player.seek(tick);
      transport();
    },
    drop: commit,
    warn: setStatus
  });
  const player = new TransportPlayer(mark, stop, () => {
    stop();
    setStatus("Não foi possível iniciar o áudio.");
  });
  const barLength = () => S.meter(track.meter).bar;
  const snapshot = () => ({ track, selected });
  function setStatus(message) {
    $("seqError").textContent = message;
  }
  function storeSeq() {
    write("sequence", track);
    write("transport", config);
  }
  function updateScore() {
    if (!track.clips.length) {
      stop();
      return;
    }
    if (player.running) player.update(track, analyses, config, prefs.volume);
    else if (player.position >= S.length(track)) player.seek(0);
  }
  function apply(next) {
    track = next.track;
    selected = Math.max(0, Math.min(next.selected, track.clips.length - 1));
    config.meter = track.meter;
    scaleChoice = "";
    storeSeq();
    drawStudio();
    updateScore();
    if (track.clips[selected]) timeline.reveal(track.clips[selected].start);
  }
  function commit(clips, focus, changes = {}) {
    history.push(snapshot());
    if (history.length > 60) history.shift();
    future.length = 0;
    apply({ track: { ...track, ...changes, clips }, selected: focus });
  }
  function push(shapes, perBeat = false) {
    const clips = track.clips.slice();
    for (const shape of shapes) {
      clips.push({ shape, start: S.tail(clips), ticks: shape && !perBeat ? barLength() : S.unit, bar: !!shape && !perBeat });
    }
    commit(clips, clips.length - 1);
  }
  function addInput(text) {
    const names = text.trim().replace(/\s*\((sem\s*[35]ª?|omit[35])\)/g, (_, mark2) => "(" + mark2.replace(/\s/g, "") + ")").split(/[\s|;→]+/).filter(Boolean);
    if (!names.length) {
      $("addSymbols").focus();
      return;
    }
    const shapes = [];
    for (const name of names) {
      if (/^[-−—]$/.test(name)) {
        shapes.push(null);
        continue;
      }
      const item = resolve(name);
      if (!item) {
        setStatus("Confira a cifra “" + name + "”. A sequência não foi alterada.");
        return;
      }
      shapes.push(item.shape);
    }
    push(shapes, shapes.includes(null) || text.includes("|"));
    $("addSymbols").value = "";
  }
  let lastNotation = "";
  syncProgression = () => {
    const canAdd = !mapMode && !!chord && chord.tones.length >= 2;
    const add = $("sendChord");
    add.disabled = !canAdd;
    add.innerHTML = canAdd ? "<span>+ Adicionar " + symbolHTML(chord.symbol) + "</span>" : "+ Adicionar acorde";
    add.title = canAdd ? "Adicionar " + chord.symbol + " com esta posição e afinação" : "Monte um acorde no braço para adicioná-lo";
    const notation = prefs.notation + "|" + prefs.style;
    if (lastNotation !== notation) {
      lastNotation = notation;
      harmonicCache = /* @__PURE__ */ new WeakMap();
      drawStudio();
    }
  };
  $("sendChord").onclick = () => {
    if (mapMode || !chord || chord.tones.length < 2) return;
    push([structuredClone({ ...state, root: chord.root })]);
    toast(chord.symbol + " adicionado à progressão");
  };
  $("addForm").onsubmit = (e) => {
    e.preventDefault();
    addInput($("addSymbols").value);
  };
  $("seqUndo").onclick = () => {
    if (history.length) {
      future.push(snapshot());
      apply(history.pop());
    }
  };
  $("seqRedo").onclick = () => {
    if (future.length) {
      history.push(snapshot());
      apply(future.pop());
    }
  };
  $("seqClear").onclick = () => commit([], 0, { bars: 0 });
  $("addRest").onclick = () => push([null]);
  $("addBar").onclick = () => {
    const bars = S.bars(track) + 1;
    commit(track.clips, selected, { bars });
    timeline.reveal((bars - 1) * barLength());
  };
  $("removeBar").onclick = () => {
    const n = S.bars(track) - 1;
    const remove = () => {
      const next = S.removeBar(track, n);
      commit(next.clips, selected, next);
    };
    if (S.tail(track.clips) <= n * barLength()) return remove();
    modal("Remover compasso " + (n + 1) + "?", '<p>Os trechos dentro deste compasso serão removidos. Você pode desfazer essa alteração.</p><button id="confirmBar" class="primary">Remover compasso</button>');
    $("confirmBar").onclick = () => {
      closeModal();
      remove();
    };
  };
  function expand(open) {
    $("editor").hidden = !open;
    $("sequenceLine").hidden = open;
    const quick = $("quickActions");
    quick.hidden = open;
    if (open) {
      document.querySelector(".transport").prepend($("runLoop"));
      $("entryRow").prepend($("sendChord"));
    } else quick.append($("sendChord"), $("runLoop"));
    for (const button of [$("progressions"), $("expandSequence")]) button.setAttribute("aria-expanded", String(open));
    $("expandSequence").querySelector("span").textContent = open ? "Recolher" : "Editar";
    $("expandSequence").title = open ? "Recolher edição" : "Editar progressão";
    $("expandSequence").setAttribute("aria-label", $("expandSequence").title);
    if (open) timeline.reveal(player.running ? player.position : track.clips[selected]?.start ?? 0);
  }
  $("expandSequence").onclick = $("progressions").onclick = (e) => {
    const open = $("editor").hidden;
    expand(open);
    if (open && e.currentTarget === $("progressions")) $("studio").scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  function enterStudy() {
    if (!analyses.some(Boolean) || studioMode) return;
    Guitar.stop();
    prior = { mapMode, mapRoot, mapType, start, previousStart };
    studioMode = true;
    document.body.classList.add("inStudio", "mapping");
    $("studyToggle").textContent = "Voltar ao acorde";
    $("studyToggle").setAttribute("aria-pressed", "true");
    $("leaveMap").hidden = false;
    $("leaveMap").lastChild.textContent = "Voltar";
    $("sendChord").disabled = true;
    drawStudy();
  }
  function leaveStudy() {
    if (!studioMode) return;
    Guitar.stop();
    studioMode = false;
    document.body.classList.remove("inStudio");
    $("studyToggle").textContent = "Mostrar no braço";
    $("studyToggle").setAttribute("aria-pressed", "false");
    ({ mapMode, mapRoot, mapType, start, previousStart } = prior);
    start = Math.min(25 - cols, start);
    render();
  }
  closeStudy = leaveStudy;
  $("studyToggle").onclick = () => studioMode ? closeStudy() : enterStudy();
  function editButton(id, text, title, disabled = false) {
    return `<button type="button" class="sub" id="${id}" aria-label="${title}" title="${title}" ${disabled ? "disabled" : ""}>${text}</button>`;
  }
  for (const example of ["Dm7 G7 C7M", "C G Am F", "Bm7(b5) E7 Am7"]) {
    const btn = document.createElement("button");
    btn.className = "sub";
    btn.textContent = example;
    btn.onclick = () => addInput(example);
    document.querySelector(".starter div").append(btn);
  }
  function replace(shape) {
    commit(track.clips.map((s, i) => i === selected ? { ...s, shape } : s), selected);
  }
  function symbolDialog(tick) {
    const item = tick === void 0 ? track.clips[selected] : null;
    modal(item ? "Trocar cifra" : "Adicionar neste tempo", `<form id="swapForm"><input id="swap" aria-label="Cifra" placeholder="Digite a cifra" autocomplete="off" maxlength="28"><button class="primary">Aplicar</button></form><button class="sub" id="restHere">Inserir pausa</button><p id="swapError" role="alert"></p>`);
    $("swap").value = item ? analyses[selected]?.symbol ?? "" : "";
    $("swap").select();
    const applyShape = (shape) => {
      if (item) replace(shape);
      else {
        const added = { shape, start: tick, ticks: S.unit };
        const list = S.place(track.clips, added);
        if (!list) {
          $("swapError").textContent = "Este tempo já está ocupado.";
          return;
        }
        commit(list, list.indexOf(added));
      }
      closeModal();
    };
    $("restHere").onclick = () => applyShape(null);
    $("swapForm").onsubmit = (e) => {
      e.preventDefault();
      const match = resolve($("swap").value, item?.shape?.tuning ?? state.tuning);
      if (!match) {
        $("swapError").textContent = "Não encontrei esta cifra na afinação selecionada.";
        return;
      }
      applyShape(match.shape);
    };
  }
  function drawEditor() {
    const { clips } = track;
    const item = clips[selected];
    $("editBar").hidden = !item;
    if (!item) return;
    const name = analyses[selected]?.symbol ?? "Pausa";
    const beats = item.ticks / S.unit;
    const durations = Array.from({ length: Math.max(16, Math.ceil(beats) + 1) }, (_, i) => i + 1);
    if (!Number.isInteger(beats)) durations.unshift(beats);
    $("editBar").innerHTML = `<div class="stepProperties">
      ${editButton("previewStep", icon("play", 16), "Ouvir acorde selecionado", !item.shape)}
      <strong>${symbolHTML(name)}</strong>
      <select id="duration" aria-label="Duração"><option value="0">1 compasso</option>${durations.map((n) => '<option value="' + n + '">' + Number(n.toFixed(2)).toLocaleString("pt-BR") + (n === 1 ? " tempo" : " tempos") + "</option>").join("")}</select>
      ${editButton("moveLeft", icon("back", 16), "Mover para a esquerda", !selected && item.start === 0)}
      ${editButton("moveRight", icon("forward", 16), "Mover para a direita")}</div>
      ${editButton("loadStep", "No braço", "Carregar esta posição no braço", !item.shape)}
      ${editButton("replaceStep", "Trocar", "Trocar cifra ou pausa")}
      ${editButton("duplicate", "Duplicar", "Duplicar bloco")}
      ${editButton("removeStep", "Remover", "Excluir o bloco sem mover os demais")}`;
    $("duration").value = String(item.bar ? 0 : beats);
    $("duration").onchange = () => {
      const n = Number($("duration").value);
      const result = S.resize(clips, selected, "right", item.start + (n ? n * S.unit : barLength()), !n);
      if (result) commit(result.clips, result.focus);
      else {
        $("duration").value = String(item.bar ? 0 : beats);
        setStatus("Sem espaço para essa duração. Mova o próximo bloco ou escolha um valor menor.");
      }
    };
    $("previewStep").onclick = () => Guitar.play(notesOf(item.shape), prefs.volume, prefs.delay);
    function shiftBy(delta) {
      const next = selected + delta;
      const moved = S.move(clips, selected, item.start + delta * S.unit);
      if (moved) commit(moved.clips, moved.focus);
      else if (clips[next]) commit(S.reorder(clips, selected, next), next);
    }
    $("moveLeft").onclick = () => shiftBy(-1);
    $("moveRight").onclick = () => shiftBy(1);
    $("duplicate").onclick = () => commit(S.duplicate(clips, selected), selected + 1);
    $("removeStep").onclick = () => commit(clips.filter((_, i) => selected !== i), selected);
    $("loadStep").onclick = () => {
      leaveStudy();
      fitted(structuredClone(item.shape));
    };
    $("replaceStep").onclick = () => symbolDialog();
  }
  function suggest() {
    const area = $("suggestions");
    area.replaceChildren();
    const chords = analyses.filter(Boolean);
    if (!chords.length) return;
    function group(title, choices, next2) {
      const section = document.createElement("section");
      section.innerHTML = `<h3>${symbolHTML(title)}</h3><div></div>`;
      const row = section.lastElementChild;
      for (const rec of choices) {
        const el = document.createElement("button");
        el.title = next2 ? "Adicionar ao fim" : "Trocar o acorde selecionado";
        el.innerHTML = `<strong>${next2 ? "+ " : ""}${symbolHTML(rec.analysis.symbol)}</strong><small>${rec.why}</small>`;
        el.onclick = () => next2 ? push([rec.shape]) : replace(rec.shape);
        row.append(el);
      }
      if (!choices.length) row.textContent = "Sem sugestão para esta posição.";
      area.append(section);
    }
    const next = T.next(chords).flatMap((n) => {
      const rec = resolve(n.symbol);
      return rec ? [{ ...rec, why: n.why }] : [];
    });
    group("Próximos acordes", next, true);
    if (analyses[selected]) group("Substituir " + analyses[selected].symbol, findSubs(analyses[selected], chords, chords.indexOf(analyses[selected]), track.clips[selected].shape.tuning), false);
  }
  function drawStudy() {
    const show = analyses.some(Boolean);
    $("studyBar").hidden = $("studyHint").hidden = !show;
    if (!show) return;
    const scope = $("scope");
    scope.options[0].disabled = !whole.length;
    if (!whole.length) scope.value = "each";
    const follow = scope.value === "each";
    const i = follow && player.running && analyses[active] ? active : analyses[selected] ? selected : analyses.findIndex(Boolean);
    contextIndex = i;
    const scales = follow ? following[i] : whole;
    const list = scales.length ? scales : [{ name: "Cromática", type: "Cromática", root: analyses[i].root }];
    const index = Math.max(0, list.findIndex((x) => x.name === scaleChoice));
    setOptions("studyScale", list.map((x) => x.name), index);
    const hint = follow ? "Para " + analyses[i].symbol + " · " + list[index].tones?.map((t) => t.name).join(" ") : "Contém todas as notas da sequência.";
    $("studyHint").textContent = (!whole.length ? "Sem escala comum além da cromática. " : "") + (scales.length ? hint : "Esta combinação requer a escala cromática.");
    if (!studioMode) return;
    mapMode = "scale";
    mapRoot = list[index].root;
    mapType = list[index].type;
    sizeBoard();
    chord = H.scale(mapRoot, mapType, prefs.style);
    drawBoard();
    updateNow(player.running ? active : selected);
  }
  function updateNow(index) {
    const name = analyses[index]?.symbol ?? "Pausa";
    const followingIndex = analyses.findIndex((c, i) => i > index && !!c);
    const next = followingIndex >= 0 ? analyses[followingIndex] : config.loop && analyses.length > 1 ? analyses.find(Boolean) : null;
    $("nowPlaying").innerHTML = `<strong>${symbolHTML(name)}</strong>${next ? " → " + symbolHTML(next.symbol) : ""}`;
    const current = analyses[index]?.tones.map((t) => t.pc) ?? [];
    $("board").querySelectorAll(".cell[aria-pressed=true]").forEach((el) => {
      const pc = H.mod(state.tuning[+el.dataset.i] + Number(el.dataset.f));
      el.classList.toggle("chordTone", current.includes(pc));
    });
  }
  $("scope").onchange = () => {
    scaleChoice = "";
    drawStudy();
  };
  $("studyScale").onchange = () => {
    scaleChoice = $("studyScale").selectedOptions[0].textContent;
    drawStudy();
  };
  function mark(tick) {
    const index = timeline.paint(tick, player.running);
    if (index === active) return;
    active = index;
    if (studioMode) updateNow(index);
    if (index >= 0 && analyses[index] && $("scope").value === "each" && contextIndex !== index) drawStudy();
  }
  function transport() {
    const running = player.running;
    document.body.classList.toggle("practicing", running);
    $("runLoop").innerHTML = running ? icon("pause", 16) + "Pausar" : icon("play", 16) + (player.position ? "Retomar" : "Tocar");
    $("runLoop").title = running ? "Pausar nesta posição" : "Iniciar ou retomar a progressão";
  }
  function stop() {
    player.stop();
    active = -1;
    transport();
    leaveStudy();
    $("timeline").scrollLeft = 0;
  }
  function play() {
    if (!track.clips.length) return;
    if ($("metronome").getAttribute("aria-checked") === "true") $("metronome").click();
    if ($("tuner").getAttribute("aria-pressed") === "true") $("tuner").click();
    setStatus("");
    enterStudy();
    timeline.resumeFollow();
    player.update(track, analyses, config, prefs.volume);
    transport();
  }
  $("runLoop").onclick = () => {
    if (player.running) {
      player.pause();
      transport();
      leaveStudy();
    } else play();
  };
  $("stopSequence").onclick = stop;
  $("seqMeter").innerHTML = $("meter").innerHTML;
  $("instrument").innerHTML = options(Rhythm.instruments, config.instrument);
  $("rhythm").innerHTML = options(Rhythm.styles, config.rhythm);
  function sync() {
    $("seqTempo").value = String(config.bpm);
    $("seqMeter").value = config.meter;
    const metric = S.meter(config.meter);
    const description = metric.beats + " tempos por compasso · BPM por " + metric.pulse;
    $("seqMeter").title = $("seqTempo").title = description;
    $("position").title = "Compasso · tempo. " + description;
    $("rhythm").value = config.rhythm;
    $("instrument").value = config.instrument;
    $("mode").innerHTML = options(Rhythm.modes(config.instrument), config.mode);
    $("rhythm").disabled = config.mode === "hold" || config.mode === "finger";
    $("pulse").setAttribute("aria-pressed", String(config.click));
    $("loop").setAttribute("aria-pressed", String(config.loop));
  }
  function configure(values) {
    Object.assign(config, values);
    write("transport", config);
    sync();
    if (player.running) updateScore();
  }
  $("seqTempo").onchange = () => configure({ bpm: Math.min(300, Math.max(20, Math.round(+$("seqTempo").value) || config.bpm)) });
  $("seqMeter").onchange = () => {
    const next = S.remeter(track, $("seqMeter").value);
    commit(next.clips, selected, next);
  };
  $("rhythm").onchange = () => configure({ rhythm: $("rhythm").value });
  $("instrument").onchange = () => {
    const instrument = $("instrument").value;
    const mode = Rhythm.bass(instrument) === Rhythm.bass(config.instrument) ? config.mode : Rhythm.bass(instrument) ? "root" : "strum";
    configure({ instrument, mode });
  };
  $("mode").onchange = () => configure({ mode: $("mode").value });
  $("loop").onclick = () => configure({ loop: !config.loop });
  $("pulse").onclick = () => configure({ click: !config.click });
  let harmonicCache = /* @__PURE__ */ new WeakMap();
  function examine(shape) {
    if (!harmonicCache.has(shape)) {
      const chord2 = selectedChord(shape);
      harmonicCache.set(shape, { chord: chord2, scales: T.compatible([chord2]) });
    }
    return harmonicCache.get(shape);
  }
  function drawStudio() {
    setStatus("");
    const { clips } = track;
    analyses = clips.map((c) => c.shape ? examine(c.shape).chord : null);
    const chords = analyses.filter(Boolean);
    whole = chords.length ? T.compatible(chords) : [];
    following = clips.map((c) => c.shape ? examine(c.shape).scales : []);
    if (whole.length && $("scope").options[0].disabled) $("scope").value = "all";
    $("seqUndo").disabled = !history.length;
    $("seqRedo").disabled = !future.length;
    $("seqClear").disabled = $("removeBar").disabled = !S.length(track);
    $("runLoop").disabled = !clips.length;
    $("stepCount").textContent = String(chords.length);
    $("ideas").hidden = $("improvise").hidden = !chords.length;
    document.querySelector(".starter").hidden = !!clips.length;
    if (!chords.length) leaveStudy();
    sync();
    timeline.draw(track, analyses, selected);
    drawEditor();
    active = timeline.paint(player.position, player.running);
    suggest();
    drawStudy();
  }
  window.addEventListener("pagehide", stop);
  function refreshBoard() {
    if (studioMode) updateNow(player.running ? active : selected);
  }
  for (const el of [$("range"), $("notes"), $("intervals")]) el.addEventListener(el.id === "range" ? "change" : "click", refreshBoard);
  window.addEventListener("resize", refreshBoard);
  relatedView();
  syncProgression();
})();
