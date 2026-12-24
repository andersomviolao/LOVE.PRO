"use strict";
function $(id) {
  return document.getElementById(id);
}
const paths = {
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  sequence: '<path d="M3 6h14M3 12h9M3 18h9"/><path d="m16 11 6 4-6 4z"/>',
  repeat: '<path d="m15 3 4 4-4 4M4 12V9q0-2 2-2h13M9 21l-4-4 4-4m11-1v3q0 2-2 2H5"/>',
  scaleNotes: '<path d="M8 17V5l13-3v12M8 9l13-3"/><ellipse cx="5" cy="18" rx="3" ry="2.6"/><ellipse cx="18" cy="15" rx="3" ry="2.6"/>',
  swapVertical: '<path d="M7 20V4L3 8m4-4 4 4m6-4v16l4-4m-4 4-4-4"/>',
  voicings: '<path d="M4 21V3h16v18M12 3v18M4 10h16M4 17h16"/><g fill="currentColor"><circle cx="12" cy="7" r="1.6"/><circle cx="4" cy="14" r="1.6"/><circle cx="20" cy="14" r="1.6"/></g>',
  substitutes: '<path d="M3 6h2c6 0 8 12 14 12h2m-4-4 4 4-4 4M3 18h2c2 0 3.5-1.5 5-3.5m4-5C15.5 7.5 17 6 19 6h2m-4-4 4 4-4 4"/>',
  arp: '<path d="M2 19h4v-5h5V9h5V4h6"/>',
  history: '<path d="M3 5v5h5M3.5 10a9 9 0 1 1 1 7M12 7v5l3.2 2"/>',
  heart: '<path d="M20.6 5.9a5.55 5.55 0 0 0-7.86 0L12 6.7l-.76-.8a5.55 5.55 0 1 0-7.85 7.86L12 22l8.6-8.24a5.56 5.56 0 0 0 0-7.86Z" transform="translate(0 -1)"/>',
  settings: '<path d="m9.5 4 .65-2h3.7l.65 2 2.2 1.3 2.2-.4 1.9 3.2-1.55 1.75v4.3l1.55 1.75-1.9 3.2-2.2-.4-2.2 1.3-.65 2h-3.7l-.65-2-2.2-1.3-2.2.4-1.9-3.2 1.55-1.75v-4.3L3.2 8.1l1.9-3.2 2.2.4Z"/><circle cx="12" cy="12" r="3.45"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/>',
  tune: '<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  forward: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  undo: '<path d="M3.5 11h11a6 6 0 0 1 0 12H11M9 5.5 3.5 11 9 16.5" transform="translate(0 -2)"/>',
  eraser: '<path d="m3 12 9-9q1.5-1.5 3 0l6 6q1.5 1.5 0 3l-8.5 8.5H8.4L3 15q-1.5-1.5 0-3M7.5 7.5l9 9M12 20.5h10"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  play: '<path fill="currentColor" stroke="none" d="M5.5 4.5q0-2.8 2.5-1.4L21 11q1.7 1 0 2L8 20.9q-2.5 1.4-2.5-1.4Z"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>'
};
function icon(name, size = 20) {
  return `<svg aria-hidden="true" class="${name}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
document.querySelectorAll("[data-icon]").forEach((el) => {
  const key = el.dataset.icon;
  el.outerHTML = icon(key, { mic: 17, down: 16, tune: 17, settings: 22, eraser: 18, play: 18 }[key]);
});
const tunings = {
  "Padrão": [40, 45, 50, 55, 59, 64],
  "Drop D": [38, 45, 50, 55, 59, 64],
  "Meio tom abaixo": [39, 44, 49, 54, 58, 63],
  "Um tom abaixo": [38, 43, 48, 53, 57, 62],
  "Drop C": [36, 43, 48, 53, 57, 62],
  "DADGAD": [38, 45, 50, 55, 57, 62],
  "Sol aberto": [38, 43, 50, 55, 59, 62],
  "Ré aberto": [38, 45, 50, 54, 57, 62],
  "Mi aberto": [40, 47, 52, 56, 59, 64]
};
const H = Harmony;
const standard = tunings["Padrão"];
const demo = { frets: [-1, 3, 5, 4, 5, 3], tuning: standard, root: null };
const defaults = { style: "auto", volume: 70, delay: 0.045, sound: true, intervals: false, flip: true, rightToLeft: true, bpm: 90, meter: "4/4" };
const libraryData = window.__ACORDES_DATA__;
function read(key, fallback) {
  if (libraryData) return libraryData[key] ?? fallback;
  try {
    return JSON.parse(localStorage.getItem("acordes." + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
let saveQueue = Promise.resolve();
function write(key, value) {
  if (libraryData && window.__TAURI__) {
    libraryData[key] = value;
    const snapshot = structuredClone(value);
    saveQueue = saveQueue.then(() => window.__TAURI__.core.invoke("save_value", { key, value: snapshot })).catch(() => toast("Não foi possível salvar a biblioteca no computador."));
    return;
  }
  try {
    localStorage.setItem("acordes." + key, JSON.stringify(value));
  } catch {
    toast("Não foi possível salvar neste navegador.");
  }
}
let state = { frets: Array(6).fill(-1), tuning: read("current", demo).tuning, root: null };
let prefs = { ...defaults, ...read("prefs", {}), notation: "br" };
let favorites = read("favorites", []);
let recent = read("recent", []);
let start = 1, cols, chord, candidates, currentPlay, timerHistory, timerToast;
const undos = [];
let mapMode = null, mapRoot = 0, mapType = read("scaleType", "Maior"), previousStart = 1;
let studioMode = false, relatedView = inversions;
let syncProgression = () => {
}, closeStudy = () => {
};
if (!Object.hasOwn(H.scales, mapType)) mapType = "Maior";
const notesOf = (s) => H.pitches(s.frets, s.tuning);
function symbolHTML(text) {
  return text.replace(/\((?:sem [35]ª|omit[35])\)/g, '<sup class="omission">$&</sup>');
}
function identify(s) {
  const list = H.analyze(notesOf(s), prefs.style === "auto" && s.style ? s.style : prefs.style);
  for (const c of list) {
    if (c.symbolBR && c.symbolBR !== c.symbol) {
      const br = prefs.notation === "br";
      c.alias = br ? c.symbol : c.symbolBR;
      if (br) {
        c.symbol = c.symbolBR;
        c.base = c.baseBR;
      }
    }
  }
  return list;
}
const keyOf = (s) => [s.frets, s.tuning, s.root ?? identify(s)[0]?.root].join("|");
const tuningName = (values) => Object.keys(tunings).find((key) => tunings[key].join() === values.join()) || "Personalizada";
const shapeText = (frets) => frets.map((f) => f === -1 ? "×" : f).join(" ");
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(timerToast);
  timerToast = setTimeout(() => $("toast").classList.remove("show"), message.length > 48 ? 5200 : 2100);
}
function remember() {
  if (!chord || chord.tones.length < 2) return;
  recent = [state, ...recent.filter((s) => keyOf(s) !== keyOf(state))].slice(0, 40);
  write("recent", recent);
}
function change(next, { fit = false, undo = false } = {}) {
  if (studioMode) closeStudy();
  Guitar.stop();
  if (mapMode) {
    mapMode = null;
    start = Math.min(previousStart, 25 - cols);
  }
  if (!undo) {
    undos.push(state);
    if (undos.length > 100) undos.shift();
  }
  state = next;
  write("current", { tuning: state.tuning });
  if (fit) fitPosition();
  render();
  clearTimeout(timerHistory);
  timerHistory = setTimeout(remember, 850);
}
function fitPosition() {
  const played = state.frets.filter((f) => f > 0);
  start = played.length && Math.max(...played) > cols ? Math.max(1, Math.min(25 - cols, Math.min(...played) - 1)) : 1;
}
function selectFret(i, f) {
  const frets = state.frets.slice();
  frets[i] = frets[i] === f ? -1 : f;
  change({ ...state, frets, root: null, style: "auto" });
  if (prefs.sound && frets[i] >= 0) Guitar.play([state.tuning[i] + f], prefs.volume, 0);
}
function drawBoard() {
  const rtl = prefs.rightToLeft;
  $("board").dir = rtl ? "rtl" : "ltr";
  $("lower").title = rtl ? "Descer meio tom (→)" : "Descer meio tom (←)";
  $("raise").title = rtl ? "Subir meio tom (←)" : "Subir meio tom (→)";
  const label = tuningName(state.tuning);
  $("tuning").querySelector("span").textContent = label === "Padrão" ? "Afinação padrão" : label;
  if ($("range").options.length !== 25 - cols) {
    $("range").replaceChildren(...Array.from({ length: 25 - cols }, (_, i) => new Option("Casas " + (i + 1) + " – " + (i + cols), String(i + 1))));
  }
  $("range").value = String(start);
  $("raise").disabled = $("lower").disabled = !chord;
  $("notes").setAttribute("aria-pressed", String(!prefs.intervals));
  $("intervals").setAttribute("aria-pressed", prefs.intervals);
  const widths = Array.from({ length: cols }, (_, i) => 0.958 ** i);
  const total = widths.reduce((a, b) => a + b);
  const frets = widths.map((w, i) => ({ n: start + i, width: 100 * w / total }));
  let end = 0, markup = '<div class="neck">';
  markup += start === 1 ? '<b class="nut"></b>' : '<b class="wire" style="inset-inline-start:0"></b>';
  for (const { width } of frets) {
    end += width;
    markup += `<b class="wire" style="inset-inline-start:${end}%"></b>`;
  }
  for (let j = 0; j < 6; j++) {
    const i = prefs.flip ? j : 5 - j;
    const open = state.tuning[i];
    const openTone = chord?.tones.find((t) => t.pc === H.mod(open));
    const f = mapMode ? openTone ? 0 : -1 : state.frets[i];
    const off = f > 0 && (f < start || f >= start + cols);
    const offLeft = rtl ? f >= start + cols : f < start;
    const str = 6 - i + "ª corda";
    const isRoot = H.mod(open) === chord?.root;
    const name = H.note(open, prefs.style);
    const action = off ? "Mostrar casa " + f : f === 0 ? "Abafar corda" : "Tocar corda solta";
    const displayed = !f && openTone ? prefs.intervals ? openTone.label : openTone.name : name;
    markup += `<div class="string ${i < 3 ? "wound" : ""}" style="--gauge:${[5.6, 5, 4, 5, 4, 3.5][i]}px">
      <span class="stringName"><bdi>${displayed}</bdi></span>
      <button class="state" data-i="${i}" data-f="${off ? f : 0}" data-off="${off}" aria-label="${str}, ${name}. ${mapMode ? "Ouvir corda solta" : action}" title="${str} · ${name} · ${mapMode ? "Ouvir corda solta" : action}">
      ${off ? `<span class="outside" dir="ltr">${offLeft ? "‹" + f : f + "›"}</span>` : f < 0 ? mapMode ? "" : icon("x", 22) : `<b class="ring ${f > 0 ? "ghost" : isRoot ? "root" : ""}"></b>`}</button>`;
    for (const { n, width } of frets) {
      const pc = H.mod(open + n);
      const tone = chord?.tones.find((t) => t.pc === pc);
      const pitchName = tone?.name || H.note(pc, prefs.style);
      const text = prefs.intervals && tone ? tone.label : pitchName;
      const marked = mapMode ? !!tone : n === f;
      markup += `<button class="cell" style="width:${width}%" data-i="${i}" data-f="${n}" aria-pressed="${marked}" aria-label="${str}, casa ${n}, ${pitchName}" title="${pitchName} · casa ${n}"><span class="marker ${pc === chord?.root ? "root" : ""} ${!marked ? "hint" : ""} ${text.length > 2 ? "long" : ""}">${text}</span></button>`;
    }
    markup += "</div>";
  }
  markup += '</div><div class="fretNumbers">' + frets.map(({ n, width }) => `<span class="${[0, 3, 5, 7, 9].includes(n % 12) ? "guide" : ""}" style="width:${width}%">${n}</span>`).join("") + "</div>";
  const focus = document.activeElement?.dataset;
  $("board").innerHTML = markup;
  if (focus?.i) $("board").querySelector(`[data-i="${focus.i}"][data-f="${focus.f}"]`)?.focus({ preventScroll: true });
}
$("board").onclick = (e) => {
  const el = e.target.closest("button");
  if (!el) return;
  const { i, f, off } = el.dataset;
  if (mapMode) {
    Guitar.play([state.tuning[+i] + Number(f)], prefs.volume, 0);
    return;
  }
  if (off === "true") {
    start = Math.min(25 - cols, Math.max(1, +f - 1));
    drawBoard();
  } else selectFret(+i, +f);
};
function sizeBoard() {
  const width = $("board").clientWidth;
  const count = width > 800 ? 12 : width > 610 ? 10 : width > 460 ? 8 : width > 340 ? 6 : 5;
  if (cols !== count) {
    cols = count;
    fitPosition();
    drawBoard();
  }
}
$("range").onchange = () => {
  start = Number($("range").value);
  drawBoard();
};
const transposeBack = /* @__PURE__ */ new WeakMap();
function shift(delta) {
  if (!chord) return;
  if (mapMode) {
    mapRoot = H.mod(mapRoot + delta);
    Guitar.stop();
    render();
    return;
  }
  const back = transposeBack.get(state);
  function apply(next) {
    if (next !== back?.previous) transposeBack.set(next, { previous: state, delta });
    const active = next.frets.filter((f) => f > 0);
    if (active.length) {
      const low = Math.min(...active), high = Math.max(...active);
      if (high - low < cols) start = Math.max(high - cols + 1, Math.min(start, low));
      else start = Math.max(1, Math.min(25 - cols, delta > 0 ? high - cols + 1 : low));
    }
    change(next);
  }
  if (back?.delta === -delta) {
    apply(back.previous);
    return;
  }
  const root = H.mod(chord.root + delta);
  const frets = H.transpose(state.frets, state.tuning, delta);
  if (frets) {
    const different = state.frets.some((f, i) => f >= 0 && f + delta !== frets[i]);
    apply({ ...state, frets, root });
    if (different) toast("Notas redistribuídas entre as cordas para manter a altura.");
    return;
  }
  const alt = H.transpose(state.frets, state.tuning, delta - 12 * delta);
  const where = delta < 0 ? "acima" : "abaixo";
  modal("Limite do braço", `<p>Não há como ${delta < 0 ? "descer" : "subir"} meio tom em todas as notas nesta afinação.</p>
    ${alt ? `<p>Você pode tocar o resultado uma oitava ${where} da altura pedida, mantendo o mesmo baixo e os intervalos.</p><button class="primary" id="octave">Usar uma oitava ${where}</button>` : ""}
    <button class="sub" id="cancelShift">Manter posição atual</button>`);
  $("cancelShift").onclick = closeModal;
  if (alt) $("octave").onclick = () => {
    closeModal();
    apply({ ...state, frets: alt, root });
  };
}
$("lower").onclick = () => shift(-1);
$("raise").onclick = () => shift(1);
$("clear").onclick = () => change({ ...state, frets: Array(6).fill(-1), root: null }, { fit: true });
$("undo").onclick = () => {
  if (undos.length) change(undos.pop(), { undo: true, fit: true });
};
for (const key of ["notes", "intervals"]) $(key).onclick = () => {
  prefs.intervals = key === "intervals";
  write("prefs", prefs);
  drawBoard();
};
function diagram(frets, target, tuning = state.tuning) {
  const top = Math.max(...frets) > 4 ? Math.min(...frets.filter((f) => f > 0)) : 1;
  const rows = Math.max(4, Math.max(...frets) - top + 1);
  const step = 68 / rows;
  let svg = `<svg class="diagram" viewBox="0 0 112 100" role="img" aria-label="Casas da sexta à primeira corda: ${shapeText(frets)}">`;
  if (top > 1) svg += `<text x="1" y="${25 + step / 2}" font-size="10" fill="#c0bfc4">${top}ª</text>`;
  for (let j = 0; j <= rows; j++) {
    svg += `<path d="M21 ${21 + j * step}h80" stroke="${j === 0 && top === 1 ? "#cccbd0" : "#73737a"}" stroke-width="${j === 0 && top === 1 ? 3 : 1}"/>`;
  }
  frets.forEach((f, i) => {
    const x = 21 + i * 16;
    const bass = H.mod(tuning[i] + f) === target && tuning[i] + f === Math.min(...H.pitches(frets, tuning));
    const fill = bass ? "var(--gold)" : "#eff5fa";
    svg += `<path d="M${x} 21v68" stroke="#898990"/>`;
    if (f === 0) svg += `<circle cx="${x}" cy="10" r="3.5" fill="none" stroke="${fill}" stroke-width="1.8"/>`;
    else if (f < 0) svg += `<path d="M${x - 3} 7l6 6m0-6-6 6" stroke="#a3a3ad" stroke-width="1.6" stroke-linecap="round"/>`;
    else svg += `<circle cx="${x}" cy="${21 + (f - top + 0.5) * step}" r="5.8" fill="${fill}"/>`;
  });
  return svg + "</svg>";
}
function listen(btn, frets, tuning = state.tuning) {
  if (btn.id === "play" && !mapMode) {
    btn.classList.add("playing");
    Guitar.layer(H.pitches(frets, tuning), prefs.volume, prefs.delay, () => btn.classList.remove("playing"));
    return;
  }
  const same = btn === currentPlay;
  Guitar.stop();
  if (same) return;
  const original = btn.innerHTML;
  currentPlay = btn;
  btn.classList.add("playing");
  btn.innerHTML = icon("stop", btn.id === "play" ? 18 : 16) + (btn.id === "play" ? "Parar" : "");
  const base = 48 + mapRoot;
  const sequence = mapMode ? [...chord.tones.map((t) => base + H.mod(t.pc - mapRoot)).sort((a, b) => a - b), base + 12] : H.pitches(frets, tuning);
  function lightNote(pitch) {
    document.querySelectorAll(".sounding").forEach((el) => el.classList.remove("sounding"));
    if (pitch == null || !mapMode) return;
    const pc = H.mod(pitch);
    const index = chord.tones.findIndex((t) => t.pc === pc);
    $("tones").children[index]?.classList.add("sounding");
    $("board").querySelectorAll("button").forEach((el) => {
      if (H.mod(state.tuning[+el.dataset.i] + Number(el.dataset.f)) === pc) el.classList.add("sounding");
    });
  }
  Guitar.play(sequence, prefs.volume, mapMode ? 0.32 : prefs.delay, () => {
    lightNote(null);
    btn.classList.remove("playing");
    btn.innerHTML = original;
    currentPlay = null;
  }, mapMode ? lightNote : null);
}
function inversions() {
  $("cards").replaceChildren();
  for (const [degree, word] of [[3, "terça"], [5, "quinta"], [7, "sétima"]]) {
    const target = chord?.tones.find((t) => t.degree === degree);
    const frets = target && H.findShape(chord.tones, target.pc, state.tuning);
    const card = document.createElement("article");
    card.className = "invCard";
    const caption = `<div class="caption">Baixo na ${word}</div>`;
    if (!chord) {
      card.classList.add("empty");
      card.innerHTML = `<div>${caption}<span>${(degree - 1) / 2}ª inversão</span></div>`;
    } else if (!frets) {
      const msg = chord.tones.length < 2 ? "Selecione mais notas no braço." : !target ? "O acorde não contém " + word + "." : "Sem posição na extensão pesquisada.";
      card.innerHTML = `<div class="unavailable">${caption}<p>${msg}</p></div>`;
    } else {
      const name = chord.base + "/" + target.name;
      card.innerHTML = `<div>${caption}
        <h3 class="${name.length > 9 ? "small" : ""}">${symbolHTML(chord.base)}<span>/${target.name}</span></h3>
        <button class="load" aria-label="Aplicar ${name}" title="Aplicar ${name} · ${shapeText(frets)}"></button>
        <button class="preview" title="Ouvir ${name}" aria-label="Ouvir ${name}">${icon("play", 15)}</button></div>${diagram(frets, target.pc)}`;
      card.querySelector(".load").onclick = () => {
        change({ ...state, root: chord.root, frets }, { fit: true });
        $("board").scrollIntoView({ block: "nearest" });
      };
      card.querySelector(".preview").onclick = (e) => listen(e.currentTarget, frets);
    }
    $("cards").appendChild(card);
  }
}
function syncSave() {
  const active = favorites.some((s) => keyOf(s) === keyOf(state));
  $("save").classList.toggle("active", active);
  $("save").setAttribute("aria-pressed", active);
  $("save").title = active ? "Remover dos favoritos" : "Adicionar aos favoritos";
  $("save").setAttribute("aria-label", $("save").title);
}
function switchMap(mode) {
  if (studioMode) {
    closeStudy();
    return;
  }
  Guitar.stop();
  if (!mapMode) previousStart = start;
  if (!mode) start = Math.min(previousStart, 25 - cols);
  else mapRoot = chord?.root ?? Number(read("scaleRoot", 0));
  mapMode = mode;
  render();
}
$("scales").onclick = () => switchMap(mapMode === "scale" ? null : "scale");
$("arpeggio").onclick = () => switchMap(mapMode ? null : "arp");
$("leaveMap").onclick = () => switchMap(null);
$("scaleType").replaceChildren(...Object.keys(H.scales).map((s) => new Option(s, s)));
$("scaleType").onchange = () => {
  mapType = $("scaleType").value;
  write("scaleType", mapType);
  Guitar.stop();
  render();
};
$("scaleRoot").onchange = () => {
  mapRoot = Number($("scaleRoot").value);
  Guitar.stop();
  render();
};
function render() {
  candidates = identify(state);
  chord = candidates.find((c) => c.root === state.root) || candidates[0];
  const returnLabel = chord ? "Voltar ao acorde" : "Voltar";
  const scale = mapMode === "scale";
  if (scale) {
    chord = H.scale(mapRoot, mapType, prefs.style);
    $("scaleRoot").replaceChildren(...Array.from({ length: 12 }, (_, n) => {
      const name = H.scale(n, mapType, prefs.style).symbol;
      return new Option(name + " · " + H.fullName(name), String(n));
    }));
    $("scaleRoot").value = String(mapRoot);
    $("scaleType").value = mapType;
    if (!studioMode) write("scaleRoot", mapRoot);
  } else if (mapMode === "arp") {
    const offset = mapRoot - chord.root;
    chord = H.analyze(notesOf(state).map((n) => n + offset), prefs.style).find((c) => c.root === mapRoot);
    if (prefs.notation === "br" && chord.symbolBR) chord.symbol = chord.symbolBR;
  }
  document.body.classList.toggle("mapping", !!mapMode);
  $("scales").setAttribute("aria-pressed", String(scale));
  $("scaleChooser").hidden = !scale;
  $("tuning").hidden = scale;
  $("leaveMap").hidden = !mapMode;
  $("leaveMap").lastChild.textContent = returnLabel;
  $("undo").hidden = $("clear").hidden = $("mutedKey").hidden = !!mapMode;
  $("arpeggio").hidden = !!mapMode || !chord || chord.tones.length < 2;
  $("wave").toggleAttribute("hidden", !!mapMode || !$("arpeggio").hidden);
  if (!currentPlay) $("play").innerHTML = icon("play", 18) + (scale ? "Ouvir escala" : mapMode ? "Ouvir arpejo" : "Ouvir acorde");
  drawBoard();
  $("result").classList.toggle("empty", !chord);
  const text = chord?.symbol || "Monte um acorde";
  $("symbol").innerHTML = "<span>" + symbolHTML(text) + "</span>" + (!mapMode && candidates.length > 1 ? icon("down", 20) : "");
  const width = text.replace(/ \((?:sem [35]ª|omit[35])\)/g, "....").length;
  $("symbol").className = width >= 11 ? "long" : width >= 7 ? "medium" : "";
  $("symbol").disabled = !!mapMode || candidates.length < 2;
  $("symbol").title = $("symbol").disabled ? "" : "Ver interpretações";
  $("symbol").setAttribute("aria-label", text + (!$("symbol").disabled ? " · Ver interpretações" : ""));
  $("description").textContent = mapMode === "arp" ? "Arpejo · " + chord.title : chord?.title || "Clique nas casas. Use o × para soltar a corda.";
  $("tones").hidden = !chord;
  $("tones").innerHTML = chord ? chord.tones.map((t) => `<div class="tone" title="${H.fullName(t.name)} · ${t.description}"><strong>${t.name}</strong>${t.label}</div>`).join("") : "";
  $("save").hidden = !!mapMode || !chord;
  $("clear").disabled = $("play").disabled = !chord;
  $("undo").disabled = !undos.length;
  syncSave();
  document.querySelector(".inversions").hidden = !!mapMode;
  if (!mapMode) relatedView();
  syncProgression();
}
$("play").onclick = () => listen($("play"), state.frets);
$("save").onclick = () => {
  const saved = $("save").classList.contains("active");
  favorites = saved ? favorites.filter((s) => keyOf(s) !== keyOf(state)) : [state, ...favorites];
  write("favorites", favorites);
  syncSave();
  toast(saved ? "Removido dos favoritos" : "Acorde salvo nos favoritos");
};
$("wave").innerHTML = Array.from({ length: 49 }, (_, i) => {
  const env = Math.sin(i * Math.PI / 48);
  const height = 3 + env ** 1.5 * (13 + 34 * Math.cos(i * 0.22) ** 2 + 18 * Math.sin(i * 8.9) ** 2);
  return `<path d="M${4 * i + 4} ${38 - height / 2}v${height}" stroke="var(--accent)" opacity="${0.08 + 0.46 * env}" stroke-width="2.15" stroke-linecap="round"/>`;
}).join("");
function modal(title, html) {
  Guitar.stop();
  $("modalTitle").textContent = title;
  $("content").innerHTML = html;
  if (!$("modal").open) $("modal").showModal();
}
const closeModal = () => $("modal").close();
$("close").onclick = closeModal;
$("modal").onclick = (e) => {
  const rect = $("modal").getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) closeModal();
};
function entry(title, details, apply, remove) {
  const el = document.createElement("div");
  el.className = "entry";
  el.innerHTML = `<button><strong>${symbolHTML(title)}</strong><small>${symbolHTML(details)}</small></button>${remove ? `<button class="icon" aria-label="Remover ${title}">${icon("x", 17)}</button>` : ""}`;
  el.firstElementChild.onclick = () => {
    closeModal();
    apply();
  };
  if (remove) el.lastElementChild.onclick = remove;
  $("content").appendChild(el);
}
$("symbol").onclick = () => {
  modal("Interpretações", "<p>As mesmas notas podem formar acordes diferentes. Escolha a tônica para recalcular as inversões.</p>");
  for (const c of candidates) entry(c.symbol + (c === chord ? " ✓" : ""), c.title + (c.alias ? " · Também " + c.alias : ""), () => change({ ...state, root: c.root }));
};
function library(isFav) {
  const list = isFav ? favorites : recent;
  modal(isFav ? "Favoritos" : "Histórico", list.length ? "" : isFav ? "<p>Use o coração ao lado da cifra para guardar uma posição aqui.</p>" : "<p>Os acordes com duas ou mais notas distintas aparecem aqui após uma breve pausa.</p>");
  list.forEach((s, i) => {
    const guesses = identify(s);
    const result = guesses.find((c) => c.root === s.root) || guesses[0];
    entry(result.symbol, shapeText(s.frets) + " · " + tuningName(s.tuning), () => change(s, { fit: true }), () => {
      list.splice(i, 1);
      write(isFav ? "favorites" : "recent", list);
      syncSave();
      library(isFav);
    });
  });
}
$("favorites").onclick = () => library(true);
$("history").onclick = () => library(false);
function options(data, value) {
  return Object.entries(data).map(([v, label]) => `<option value="${v}" ${String(value) === v ? "selected" : ""}>${label}</option>`).join("");
}
$("settings").onclick = () => {
  modal("Configurações", `
    <label class="row">Som ao clicar<input type="checkbox" id="sound" ${prefs.sound ? "checked" : ""}></label>
    <label class="row">Volume<input type="range" min="0" max="100" id="volume" value="${prefs.volume}"></label>
    <label class="row">Reprodução<select id="delay">${options({ "0": "Simultânea", "0.045": "Batida", "0.24": "Arpejo" }, prefs.delay)}</select></label>
    <label class="row">Cifras<select id="notation">${options({ international: "Internacional · Cmaj7", br: "Brasileira · C7M" }, prefs.notation)}</select></label>
    <label class="row">Acidentes<select id="style">${options({ auto: "Automático", sharp: "Preferir #", flat: "Preferir b" }, prefs.style)}</select></label>
    <label class="row">6ª corda no topo<input type="checkbox" id="flip" ${prefs.flip ? "checked" : ""}></label>
    <label class="row">Braço da direita para a esquerda<input type="checkbox" id="rightToLeft" ${prefs.rightToLeft ? "checked" : ""}></label>
    <button class="sub" id="help">Como usar</button><button class="primary" id="ok">Concluir</button>`);
  for (const k of ["sound", "volume", "delay", "style", "notation", "flip", "rightToLeft"]) $(k).onchange = () => {
    const input = $(k);
    prefs[k] = input instanceof HTMLInputElement && input.type === "checkbox" ? input.checked : ["style", "notation"].includes(k) ? input.value : Number(input.value);
    write("prefs", prefs);
    render();
  };
  $("ok").onclick = closeModal;
  $("help").onclick = () => {
    modal("Como usar", `<p><strong>Love ${"1.5.0"}</strong> · Monte um acorde no braço ou digite uma cifra em <strong>Buscar cifra</strong>.</p>
    <p>Toque em uma casa para prender a corda. Toque nela de novo para abafar. Use o círculo ou o × para alternar entre solta e abafada. Cada toque em <strong>Ouvir acorde</strong> soma um novo ataque ao som anterior.</p>
    <details open><summary>Progressão de acordes</summary>
      <p>Abra <strong>Progressões</strong> e escolha 4/4. Digite <strong>Am — Gm —</strong> e pressione Enter. Cada traço é uma pausa. Arraste a borda direita de Am sobre a primeira pausa para fazê-lo durar dois tempos.</p>
      <p>Sem barras ou traços, cada cifra ocupa um compasso. Toque no + de uma célula para inserir um acorde ou uma pausa de um tempo. Para mover um bloco no celular, segure e arraste pelo centro.</p>
      <p>Escolha a batida, o timbre e a execução. Toque na régua para definir o início e em <strong>Tocar</strong> para ouvir. Você pode editar ou recolher o painel enquanto a sequência toca.</p>
      <p><strong>Pausar</strong> guarda a posição. <strong>Parar</strong> volta ao início. <strong>Loop</strong> repete a sequência. As setas curvas desfazem e refazem edições.</p>
      <p>Em 6/8, 9/8 e 12/8, cada tempo da progressão reúne três colcheias. Os baixos tocam uma nota por vez e respeitam a inversão da cifra.</p>
    </details>
    <details><summary>Braço e transposição</summary>
      <p>Mude a direção do braço e a posição da 6ª corda em Configurações. As setas transpõem o acorde em meio tom. Use Casas para mudar a região visível. Se uma nota ficar fora da tela, toque no número ao lado do nome da corda para voltar a ela.</p>
      <p>Use a barra de espaço para ouvir, Ctrl + Z para desfazer e Esc para fechar um painel.</p>
    </details>
    <details><summary>Cifras, intervalos e escalas</summary>
      <p>Toque na cifra para escolher uma interpretação. Os intervalos são relativos à tônica. M e m indicam maior e menor, J indica justo, A indica aumentado e d indica diminuto.</p>
      <p>Com duas notas distintas, o Love sugere a mais grave como fundamental. Em G(♭5) <sup class="omission">(sem 3ª)</sup>, o Ré bemol é a quinta diminuta de Sol. Na cifra internacional, a indicação é <sup class="omission">(omit3)</sup>.</p>
      <p>Em Escalas, escolha a tônica e o tipo. Em Arpejo, veja todas as posições das notas do acorde. Toque em uma casa para ouvi-la. Voltar restaura a posição inicial.</p>
    </details>
    <details><summary>Afinador e metrônomo</summary>
      <p>Ative o afinador e toque uma corda por vez. A barra indica o desvio em cents. À esquerda, aperte a corda. À direita, afrouxe. O centro verde indica afinação.</p>
      <p>O metrônomo acima do braço destaca o início do compasso e conta a figura do denominador. Em 6/8, ele marca seis colcheias por compasso.</p>
    </details>
    <button id="info" class="sub">Sobre as inversões</button>
    <button id="example" class="primary">Carregar exemplo ${prefs.notation === "br" ? "C7M" : "Cmaj7"}</button>`);
    $("modal").scrollTop = 0;
    $("info").onclick = showInversionsHelp;
    $("example").onclick = () => {
      closeModal();
      change(demo, { fit: true });
    };
  };
};
const showInversionsHelp = () => modal("Inversões", `<p>A nota mais grave define o baixo. Na primeira inversão é a terça, na segunda é a quinta e na terceira é a sétima.</p>
<p>Nos diagramas, o baixo aparece em dourado. Da esquerda para a direita, as linhas vão da sexta à primeira corda. O círculo vazio indica corda solta e × indica corda abafada.</p>
<p>Ouça pelo botão de reprodução ou clique no cartão para aplicar a posição. O aplicativo mantém as notas que você selecionou. Se faltar um grau, sua inversão fica indisponível.</p>`);
$("tuning").onclick = () => {
  const sets = Object.fromEntries([...Object.keys(tunings), "Personalizada"].map((n) => [n, n]));
  modal("Afinação", `<select id="preset" aria-label="Afinação">${options(sets, tuningName(state.tuning))}</select>
    <p>Da sexta à primeira corda</p><div class="custom"></div>
    <button id="apply" class="primary">Aplicar afinação</button>`);
  function strings(t) {
    const values = {};
    for (let m = 28; m <= 76; m++) values[m] = H.note(m, prefs.style) + (Math.floor(m / 12) - 1);
    document.querySelector(".custom").innerHTML = t.map((n, i) => `<label>${6 - i}ª corda<select>${options(values, n)}</select></label>`).join("");
  }
  strings(state.tuning);
  const custom = document.querySelector(".custom");
  custom.onchange = () => {
    $("preset").value = "Personalizada";
  };
  $("preset").onchange = () => strings(tunings[$("preset").value] || state.tuning);
  $("apply").onclick = () => {
    const tuning = [...custom.querySelectorAll("select")].map((el) => +el.value);
    closeModal();
    change({ ...state, tuning, root: null });
  };
};
document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || $("modal").open || e.target.matches("input,select")) return;
  if (e.target.closest("#studio") && !e.altKey) {
    if ((e.ctrlKey || e.metaKey) && ["z", "y"].includes(e.key.toLowerCase())) {
      e.preventDefault();
      $(e.shiftKey || e.key.toLowerCase() === "y" ? "seqRedo" : "seqUndo").click();
      return;
    }
    if (e.key.startsWith("Arrow")) return;
  }
  if (studioMode) {
    if (e.key === "Escape") closeStudy();
    if (e.code === "Space" && !e.repeat && !e.target.matches("button:focus-visible")) {
      e.preventDefault();
      $("runLoop").click();
    }
    return;
  }
  if (e.key === "Escape" && mapMode) switchMap(null);
  if (!e.ctrlKey && !e.altKey && !e.metaKey && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    const raiseKey = prefs.rightToLeft ? "ArrowLeft" : "ArrowRight";
    shift(e.key === raiseKey ? 1 : -1);
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    $("undo").click();
  }
  if (e.code === "Space" && !e.repeat && !e.target.matches("button:focus-visible")) {
    e.preventDefault();
    $("play").click();
  }
});
window.addEventListener("resize", sizeBoard);
sizeBoard();
render();
Practice.connect(prefs, () => write("prefs", prefs), toast);
function chooseOrientation() {
  const saved = read("prefs", {});
  if (saved.orientationSet || typeof saved.flip === "boolean" || typeof saved.rightToLeft === "boolean") return;
  const form = $("orientation"), dialog = $("welcome");
  const preview = $("neckPreview");
  const left = () => form.elements.namedItem("side").value === "left";
  const top = () => form.elements.namedItem("six").value === "top";
  function update() {
    preview.dir = left() ? "rtl" : "ltr";
    preview.setAttribute("aria-label", `Casa 1 à ${left() ? "direita" : "esquerda"}, sexta corda ${top() ? "em cima" : "embaixo"}`);
    preview.innerHTML = Array.from({ length: 6 }, (_, i) => {
      const n = top() ? 6 - i : i + 1;
      return `<div style="--gauge:${0.8 + n * 0.44}px"><bdi>${n}ª  ${H.note(state.tuning[6 - n])}</bdi><i></i></div>`;
    }).join("") + "<footer><b>1</b><b>2</b><b>3</b><b>4</b></footer>";
  }
  form.onchange = update;
  dialog.oncancel = (e) => e.preventDefault();
  form.onsubmit = () => {
    Object.assign(prefs, { rightToLeft: left(), flip: top(), orientationSet: true });
    write("prefs", prefs);
    render();
  };
  update();
  dialog.showModal();
}
chooseOrientation();
