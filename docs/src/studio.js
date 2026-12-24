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
    const items2 = H.findShape(chord.tones, chord.bass, state.tuning, 24, true).filter((o) => {
      if (region && (o.start < region || o.start >= region + 5)) return false;
      return filter === "any" || filter === "open" && o.frets.includes(0) || filter === "yes" && o.barre || filter === "no" && !o.barre;
    });
    const size = 6;
    maxPage = Math.max(0, Math.ceil(items2.length / size) - 1);
    page = Math.min(maxPage, Math.max(0, page));
    $("pageText").textContent = items2.length ? `${page * size + 1}–${Math.min(items2.length, (page + 1) * size)} de ${items2.length}` : "0 posições";
    $("firstPage").disabled = $("prevPage").disabled = !page;
    $("lastPage").disabled = $("nextPage").disabled = page === maxPage;
    if (!items2.length) noResult("Nenhuma posição encontrada nessa região com esses filtros.");
    for (const o of items2.slice(page * size, (page + 1) * size)) {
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
  let items = read("sequence", []), selected = 0, playing = false, active = -1, prior;
  let config = { bpm: prefs.bpm, meter: prefs.meter, click: false, loop: true, rhythm: "strum", ...read("transport", {}) };
  const history = [];
  let analyses = [], whole = [], following = [], scaleChoice = "", contextIndex = -1;
  const barLength = () => parseInt(config.meter, 10);
  const duration = (s) => s.beats || barLength();
  function storeSeq() {
    write("sequence", items);
    write("transport", config);
  }
  function setStatus(msg) {
    $("seqError").textContent = msg;
  }
  function commit(list, focus) {
    stop();
    history.push({ items, selected });
    if (history.length > 60) history.shift();
    items = list;
    selected = Math.min(Math.max(focus, 0), Math.max(0, items.length - 1));
    scaleChoice = "";
    storeSeq();
    drawStudio();
  }
  function push(list) {
    commit([...items, ...list], items.length + list.length - 1);
  }
  function addInput(text) {
    const names = text.trim().replace(/\s*\((sem\s*[35]ª?|omit[35])\)/g, (_, mark2) => "(" + mark2.replace(/\s/g, "") + ")").split(/[\s|;→]+/).filter(Boolean);
    if (!names.length) {
      $("addSymbols").focus();
      return;
    }
    const shapes = [];
    for (const name of names) {
      const item = resolve(name);
      if (!item) {
        setStatus("Confira a cifra “" + name + "”. A sequência não foi alterada.");
        return;
      }
      shapes.push(item.shape);
    }
    push(shapes);
    $("addSymbols").value = "";
    if (compact.matches) {
      $("addSymbols").blur();
      chooseTool("chord");
    }
  }
  let lastNotation = "";
  syncProgression = () => {
    const canAdd = !mapMode && !!chord && chord.tones.length >= 2;
    const add = $("sendChord");
    add.disabled = !canAdd;
    add.innerHTML = canAdd ? "<span>+ Adicionar " + symbolHTML(chord.symbol) + "</span>" : "+ Adicionar acorde";
    add.title = canAdd ? "Adicionar " + chord.symbol + " à progressão com esta posição e afinação" : "Monte um acorde no braço para adicioná-lo";
    const notation = prefs.notation + "|" + prefs.style;
    if (lastNotation !== notation) {
      lastNotation = notation;
      drawStudio();
    }
  };
  $("sendChord").onclick = () => {
    if (mapMode || !chord || chord.tones.length < 2) return;
    const snapshot = structuredClone({ ...state, root: chord.root });
    push([snapshot]);
    toast(chord.symbol + " adicionado à progressão · " + items.length + " " + (items.length === 1 ? "acorde" : "acordes"));
  };
  $("addForm").onsubmit = (e) => {
    e.preventDefault();
    addInput($("addSymbols").value);
  };
  $("seqUndo").onclick = () => {
    if (!history.length) return;
    stop();
    ({ items, selected } = history.pop());
    scaleChoice = "";
    storeSeq();
    drawStudio();
  };
  $("seqClear").onclick = () => commit([], 0);
  const compact = matchMedia("(max-width: 820px), (pointer: coarse) and (max-width: 1024px)");
  const toolButtons = $("sequenceTools").querySelectorAll("button");
  const transport = document.querySelector("#studio .transport");
  const entry = $("typeChords");
  function chooseTool(tool) {
    $("editor").dataset.tool = tool;
    for (const btn of toolButtons) btn.setAttribute("aria-pressed", String(btn.dataset.tool === tool));
    const typing = tool === "input" && !$("editor").hidden;
    entry.setAttribute("aria-expanded", String(typing));
    entry.textContent = typing ? "Fechar cifras" : "Digitar cifras";
    setStatus("");
  }
  function arrangeEditor() {
    $("studio").classList.toggle("compact", compact.matches);
    if (compact.matches) {
      $("runLoop").before($("seqUndo"));
      $("orderHint").append($("seqClear"));
    } else transport.append($("seqUndo"), $("seqClear"));
    $("addSymbols").placeholder = compact.matches ? "Ex.: Dm7 G7 C7M" : "Digite cifras, como Dm7 G7 C7M";
    $("addForm").querySelector("button").textContent = compact.matches ? "Adicionar" : "+ Adicionar cifras";
    chooseTool(!items.length ? "input" : playing ? "scales" : "chord");
    revealStep(selected);
  }
  compact.addEventListener("change", arrangeEditor);
  for (const button of toolButtons) button.onclick = () => chooseTool(button.dataset.tool);
  entry.onclick = () => {
    if (entry.getAttribute("aria-expanded") === "true") {
      if (items.length) chooseTool("chord");
      else expand(false);
    } else {
      expand(true);
      chooseTool("input");
      $("addSymbols").focus();
    }
  };
  function expand(open) {
    $("editor").hidden = !open;
    chooseTool(!items.length ? "input" : playing ? "scales" : "chord");
    for (const button of [$("progressions"), $("expandSequence")]) button.setAttribute("aria-expanded", String(open));
    $("expandSequence").querySelector("span").textContent = open ? "Recolher" : "Editar";
    $("expandSequence").title = open ? "Recolher edição" : "Editar progressão";
    $("expandSequence").setAttribute("aria-label", $("expandSequence").title);
  }
  $("expandSequence").onclick = $("progressions").onclick = (e) => {
    const open = $("editor").hidden;
    expand(open);
    if (open && e.currentTarget === $("progressions")) $("studio").scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  function enterStudy() {
    if (!items.length || studioMode) return;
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
    document.querySelector(".instrument").scrollIntoView({ block: "nearest" });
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
  closeStudy = () => {
    stop();
    leaveStudy();
  };
  $("studyToggle").onclick = () => studioMode ? closeStudy() : enterStudy();
  function editButton(id, text, title, disabled = false) {
    return `<button type="button" class="sub" id="${id}" aria-label="${title}" title="${title}" ${disabled ? "disabled" : ""}>${text}</button>`;
  }
  function moveStep(from, to) {
    if (playing || from === to || from < 0 || to < 0 || Math.max(from, to) >= items.length) return;
    const list = items.slice();
    const [item] = list.splice(from, 1);
    list.splice(to, 0, item);
    commit(list, to);
    $("orderStatus").textContent = analyses[to].symbol + " na posição " + (to + 1) + " de " + items.length;
  }
  const cancelDrag = enableStepDrag($("timeline"), () => !playing && items.length > 1, moveStep);
  for (const example of ["Dm7 G7 C7M", "C G Am F", "Bm7(b5) E7 Am7"]) {
    const btn = document.createElement("button");
    btn.className = "sub";
    btn.textContent = example;
    btn.onclick = () => addInput(example);
    document.querySelector(".starter div").append(btn);
  }
  function revealStep(index) {
    const list = $("timeline"), card = list.children[index];
    if (!card) return;
    if (compact.matches) {
      if (card.offsetTop < list.scrollTop) list.scrollTop = card.offsetTop;
      else if (card.offsetTop + card.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = card.offsetTop + card.offsetHeight - list.clientHeight;
      return;
    }
    if (card.offsetLeft < list.scrollLeft) list.scrollLeft = card.offsetLeft;
    else if (card.offsetLeft + card.offsetWidth > list.scrollLeft + list.clientWidth)
      list.scrollLeft = card.offsetLeft + card.offsetWidth - list.clientWidth;
  }
  function drawTimeline() {
    cancelDrag();
    const list = $("timeline");
    list.replaceChildren();
    $("seqUndo").disabled = !history.length;
    $("seqClear").disabled = $("runLoop").disabled = !items.length;
    $("stepCount").textContent = String(items.length);
    $("studio").classList.toggle("hasSteps", !!items.length);
    $("orderHint").classList.toggle("canMove", items.length > 1);
    if (!items.length) chooseTool("input");
    else if ($("editor").dataset.tool === "input" && !$("addSymbols").value) chooseTool("chord");
    $("editBar").hidden = !items.length;
    const starter = document.querySelector(".starter");
    starter.hidden = !!items.length;
    if (!items.length) {
      list.innerHTML = '<span class="emptySequence">Monte um acorde no braço ou digite cifras em Editar.</span>';
      return;
    }
    items.forEach((item2, i) => {
      const card = document.createElement("button");
      const count = duration(item2);
      card.className = "step";
      card.title = analyses[i].symbol + " · Segure e arraste para reordenar";
      card.dataset.size = analyses[i].symbol.length > 7 ? "long" : analyses[i].symbol.length > 4 ? "medium" : "normal";
      card.setAttribute("aria-label", i + 1 + " de " + items.length + ", " + analyses[i].symbol + ", " + count + (count === 1 ? " tempo" : " tempos"));
      card.setAttribute("aria-pressed", String(i === selected));
      card.innerHTML = `<small>${String(i + 1).padStart(2, "0")}</small><strong>${symbolHTML(analyses[i].symbol)}</strong><span>${count} ${count === 1 ? "tempo" : "tempos"}</span><b></b>`;
      card.onclick = () => {
        if (playing) return;
        selected = i;
        scaleChoice = "";
        expand(true);
        drawTimeline();
        suggest();
        drawStudy();
      };
      list.append(card);
    });
    revealStep(selected);
    const item = items[selected];
    $("editBar").innerHTML = `<div class="stepProperties">
      ${editButton("previewStep", icon("play", 16), "Ouvir acorde selecionado")}
      <strong class="${analyses[selected].symbol.length > 4 ? "wide" : ""}">${symbolHTML(analyses[selected].symbol)}</strong>
      <select id="duration" aria-label="Duração do acorde"><option value="0">1 compasso</option>${Array.from({ length: 16 }, (_, i) => '<option value="' + (i + 1) + '">' + (i + 1) + (i ? " tempos" : " tempo") + "</option>").join("")}</select>
      ${editButton("moveLeft", icon("back", 16), "Mover para a esquerda", !selected)}
      ${editButton("moveRight", icon("forward", 16), "Mover para a direita", selected === items.length - 1)}</div>
      ${editButton("loadStep", "No braço", "Carregar esta posição no braço")}
      ${editButton("replaceStep", "Trocar", "Trocar cifra")}
      ${editButton("duplicate", "Duplicar", "Duplicar acorde")}
      ${editButton("removeStep", "Remover", "Remover acorde")}`;
    $("duration").value = String(item.beats || 0);
    $("duration").onchange = () => {
      const list2 = items.slice();
      list2[selected] = { ...item, beats: Number($("duration").value) };
      commit(list2, selected);
    };
    $("previewStep").onclick = () => Guitar.play(notesOf(item), prefs.volume, prefs.delay);
    $("moveLeft").onclick = () => moveStep(selected, selected - 1);
    $("moveRight").onclick = () => moveStep(selected, selected + 1);
    $("duplicate").onclick = () => commit([...items.slice(0, selected + 1), item, ...items.slice(selected + 1)], selected + 1);
    $("removeStep").onclick = () => commit(items.filter((_, i) => selected !== i), selected);
    $("loadStep").onclick = () => {
      const { beats, ...shape } = structuredClone(item);
      fitted(shape);
    };
    $("replaceStep").onclick = () => {
      modal("Trocar cifra", '<form id="swapForm"><input id="swap" aria-label="Nova cifra" autocomplete="off" maxlength="28"><button class="primary">Aplicar</button></form><p id="swapError"></p>');
      $("swap").value = analyses[selected].symbol;
      $("swap").select();
      $("swapForm").onsubmit = (e) => {
        e.preventDefault();
        const match = resolve($("swap").value, item.tuning);
        if (!match) {
          $("swapError").textContent = "Não encontrei esta cifra na afinação selecionada.";
          return;
        }
        closeModal();
        replace(match.shape);
      };
    };
  }
  function replace(shape) {
    commit(items.map((s, i) => i === selected ? { ...shape, beats: s.beats } : s), selected);
  }
  function suggest() {
    const area = $("suggestions");
    area.replaceChildren();
    if (!items.length) return;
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
    const next = T.next(analyses).flatMap((n) => {
      const rec = resolve(n.symbol);
      return rec ? [{ ...rec, why: n.why }] : [];
    });
    group("Próximos acordes", next, true);
    group("Substituir " + analyses[selected].symbol, findSubs(analyses[selected], analyses, selected, items[selected].tuning), false);
  }
  function drawStudy() {
    const show = !!items.length;
    $("studyBar").hidden = $("studyHint").hidden = !show;
    if (!show) return;
    const scope = $("scope");
    scope.options[0].disabled = !whole.length;
    if (!whole.length) scope.value = "each";
    const follow = scope.value === "each";
    const i = follow && playing && active >= 0 ? active : selected;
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
    updateNow(playing && active >= 0 ? active : selected);
  }
  function updateNow(index) {
    const name = analyses[index].symbol;
    const next = analyses[index + 1] || (config.loop && items.length > 1 ? analyses[0] : null);
    $("nowPlaying").innerHTML = `<strong>${symbolHTML(name)}</strong>${next ? " → " + symbolHTML(next.symbol) : ""}`;
    const current = analyses[index].tones.map((t) => t.pc);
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
  function mark(index, beat) {
    const cards = $("timeline").children;
    if (active !== index) {
      if (active >= 0) cards[active]?.classList.remove("running");
      active = index;
      updateNow(index);
      revealStep(index);
    }
    cards[index].classList.add("running");
    cards[index].lastElementChild.style.width = 100 * (beat + 1) / duration(items[index]) + "%";
    if ($("scope").value === "each" && contextIndex !== index) drawStudy();
  }
  function stop() {
    Guitar.stopBacking();
    playing = false;
    document.body.classList.remove("practicing");
    $("runLoop").innerHTML = icon("play", 17) + "Tocar";
    $("timeline").querySelector(".running")?.classList.remove("running");
    active = -1;
    leaveStudy();
    revealStep(selected);
  }
  function play() {
    if (!items.length) return;
    if ($("metronome").getAttribute("aria-checked") === "true") $("metronome").click();
    if ($("tuner").getAttribute("aria-pressed") === "true") $("tuner").click();
    enterStudy();
    cancelDrag();
    playing = true;
    if (compact.matches && $("editor").dataset.tool !== "rhythm") chooseTool("scales");
    document.body.classList.add("practicing");
    $("timeline").scrollLeft = 0;
    $("runLoop").innerHTML = icon("stop", 17) + "Parar";
    Guitar.backing(
      items.map((item) => ({ pitches: notesOf(item), beats: duration(item) })),
      { ...config, meter: barLength(), volume: prefs.volume },
      ({ index, beat }) => mark(index, beat),
      stop
    ).catch(() => {
      stop();
      setStatus("Não foi possível iniciar o áudio.");
    });
  }
  $("runLoop").onclick = () => playing ? stop() : play();
  $("seqMeter").innerHTML = $("meter").innerHTML;
  function sync() {
    $("seqTempo").value = config.bpm;
    $("seqMeter").value = config.meter;
    $("rhythm").value = config.rhythm;
    $("pulse").setAttribute("aria-pressed", config.click);
    $("loop").setAttribute("aria-pressed", config.loop);
  }
  function updateConfig(key, value) {
    const resume = playing;
    stop();
    config[key] = value;
    storeSeq();
    sync();
    drawTimeline();
    if (resume) play();
  }
  $("seqTempo").onchange = (e) => updateConfig("bpm", Math.min(300, Math.max(20, Math.round(+e.target.value) || config.bpm)));
  $("seqMeter").onchange = (e) => updateConfig("meter", e.target.value);
  $("rhythm").onchange = (e) => updateConfig("rhythm", e.target.value);
  $("loop").onclick = () => updateConfig("loop", !config.loop);
  $("pulse").onclick = () => updateConfig("click", !config.click);
  function drawStudio() {
    setStatus("");
    analyses = items.map(selectedChord);
    whole = T.compatible(analyses);
    following = analyses.map((c) => T.compatible([c]));
    if (whole.length && $("scope").options[0].disabled) $("scope").value = "all";
    sync();
    drawTimeline();
    suggest();
    drawStudy();
  }
  window.addEventListener("pagehide", stop);
  for (const el of [$("range"), $("notes"), $("intervals")]) {
    el.addEventListener(el.id === "range" ? "change" : "click", () => {
      if (studioMode && items.length) updateNow(active >= 0 ? active : selected);
    });
  }
  window.addEventListener("resize", () => {
    if (studioMode && items.length) updateNow(active >= 0 ? active : selected);
  });
  arrangeEditor();
  relatedView();
  syncProgression();
})();
function enableStepDrag(list, enabled, move) {
  let drag = null;
  let suppressClick = false;
  function start2(target, p, pointer, touch) {
    suppressClick = false;
    if (!enabled() || drag) return;
    const source = target.closest(".step");
    if (!source || !list.contains(source)) return;
    const cards = Array.from(list.children);
    const from = cards.indexOf(source);
    const current = { source, cards, from, to: from, x: p.clientX, y: p.clientY, pointer, touch, timer: 0 };
    drag = current;
    current.timer = window.setTimeout(() => {
      if (drag !== current || !enabled() || !source.isConnected) return cancel();
      const box = source.getBoundingClientRect();
      const ghost = source.cloneNode(true);
      ghost.classList.add("stepGhost");
      ghost.setAttribute("aria-hidden", "true");
      ghost.tabIndex = -1;
      ghost.style.width = box.width + "px";
      ghost.style.height = box.height + "px";
      document.body.append(ghost);
      current.ghost = ghost;
      source.classList.add("lifted");
      list.classList.add("ordering");
      cards.forEach((card, i) => card.style.order = String(i));
      suppressClick = true;
      if (pointer !== void 0 && source.hasPointerCapture(pointer) === false) {
        try {
          source.setPointerCapture(pointer);
        } catch {
          cancel();
          return;
        }
      }
      position(current);
      current.frame = requestAnimationFrame(autoScroll);
    }, pointer === void 0 ? 330 : 220);
  }
  function position(d) {
    const box = list.getBoundingClientRect();
    const outside = d.x < box.left - 36 || d.x > box.right + 36 || d.y < box.top - 48 || d.y > box.bottom + 48;
    d.ghost.style.transform = "translate3d(" + d.x + "px," + d.y + "px,0) translate(-50%," + (d.touch === void 0 ? "-58%" : "-93%") + ") scale(1.06)";
    d.ghost.classList.toggle("outside", outside);
    if (outside) {
      d.to = -1;
      return;
    }
    let nearest = Infinity, index = d.from;
    for (const card of d.cards) {
      const rect = card.getBoundingClientRect();
      const distance = Math.hypot(d.x - rect.left - rect.width / 2, d.y - rect.top - rect.height / 2);
      if (distance < nearest) {
        nearest = distance;
        index = Number(card.style.order);
      }
    }
    if (d.to === index) return;
    d.to = index;
    const order = d.cards.slice();
    order.splice(d.from, 1);
    order.splice(index, 0, d.source);
    order.forEach((card, i) => card.style.order = String(i));
  }
  function autoScroll() {
    const d = drag;
    if (!d?.ghost) return;
    const rect = list.getBoundingClientRect();
    const speed = (pos, low, high) => pos < low + 22 ? -6 : pos > high - 22 ? 6 : 0;
    if (d.to >= 0) {
      const x = list.scrollLeft, y = list.scrollTop;
      if (list.scrollWidth > list.clientWidth) list.scrollLeft += speed(d.x, rect.left, rect.right);
      if (list.scrollHeight > list.clientHeight) list.scrollTop += speed(d.y, rect.top, rect.bottom);
      if (x !== list.scrollLeft || y !== list.scrollTop) position(d);
    }
    d.frame = requestAnimationFrame(autoScroll);
  }
  function update(p, e) {
    const d = drag;
    if (!d) return;
    if (!d.ghost) {
      if (Math.hypot(p.clientX - d.x, p.clientY - d.y) > 9) cancel();
      return;
    }
    if (e.cancelable) e.preventDefault();
    d.x = p.clientX;
    d.y = p.clientY;
    position(d);
  }
  function finish(drop) {
    const d = drag;
    if (!d) return;
    drag = null;
    clearTimeout(d.timer);
    if (!d.ghost) return;
    cancelAnimationFrame(d.frame);
    d.ghost.remove();
    d.cards.forEach((card) => card.style.removeProperty("order"));
    d.source.classList.remove("lifted");
    list.classList.remove("ordering");
    if (d.pointer !== void 0 && d.source.hasPointerCapture(d.pointer)) d.source.releasePointerCapture(d.pointer);
    if (drop && d.to >= 0 && enabled()) move(d.from, d.to);
  }
  function cancel() {
    finish(false);
  }
  list.addEventListener("click", (event) => {
    if (suppressClick && event.detail) {
      event.stopImmediatePropagation();
      event.preventDefault();
      suppressClick = false;
    }
  }, true);
  list.addEventListener("contextmenu", (event) => {
    if (enabled()) event.preventDefault();
  });
  list.addEventListener("touchstart", (event) => {
    if (event.touches.length !== 1) return cancel();
    const p = event.touches[0];
    start2(event.target, p, void 0, p.identifier);
  }, { passive: true });
  list.addEventListener("touchmove", (event) => {
    if (!drag) return;
    const p = event.touches[0];
    if (event.touches.length !== 1 || p.identifier !== drag.touch) return cancel();
    update(p, event);
  }, { passive: false });
  list.addEventListener("touchend", (event) => {
    if (!drag || drag.touch === void 0) return;
    if (drag.ghost && event.cancelable) event.preventDefault();
    finish(!event.touches.length);
  }, { passive: false });
  list.addEventListener("touchcancel", cancel);
  list.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" && e.button === 0) start2(e.target, e, e.pointerId);
  });
  window.addEventListener("pointermove", (e) => {
    if (drag?.pointer === e.pointerId) update(e, e);
  });
  window.addEventListener("pointerup", (e) => {
    if (drag?.pointer === e.pointerId) finish(true);
  });
  list.addEventListener("pointercancel", (e) => {
    if (drag?.pointer === e.pointerId) cancel();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drag) {
      cancel();
      e.stopImmediatePropagation();
    }
  }, true);
  document.addEventListener("touchstart", (event) => {
    if (event.touches.length > 1) cancel();
  }, { passive: true, capture: true });
  window.addEventListener("blur", cancel);
  window.addEventListener("pagehide", cancel);
  window.addEventListener("resize", cancel);
  return cancel;
}
