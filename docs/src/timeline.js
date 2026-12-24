class Timeline {
  constructor(actions) {
    this.actions = actions;
    this.bindGestures();
    this.scroller.onwheel = () => this.follow = false;
    this.scroller.addEventListener("touchstart", () => this.follow = false, { passive: true });
  }
  track;
  buttons = [];
  names = [];
  scroller = $("timeline");
  surface = $("track");
  active = -1;
  lastBeat = -1;
  cancel = () => {
  };
  dragging = false;
  follow = true;
  get scale() {
    return this.surface.offsetWidth / this.visibleLength;
  }
  get visibleLength() {
    return Sequence.bars(this.track) * Sequence.meter(this.track.meter).bar;
  }
  resumeFollow() {
    this.follow = true;
  }
  reveal(tick) {
    const x = tick * this.scale, list = this.scroller;
    if (x < list.scrollLeft || x > list.scrollLeft + list.clientWidth - 12)
      list.scrollLeft = Math.max(0, x - list.clientWidth * 0.18);
  }
  draw(track, chords, selected) {
    this.cancel();
    this.track = track;
    this.active = this.lastBeat = -1;
    const { beats, subdivisions, bar } = Sequence.meter(track.meter);
    const count = Sequence.bars(track) * beats;
    this.surface.style.setProperty("--cells", String(count));
    this.surface.style.setProperty("--parts", String(subdivisions));
    const ruler = $("ruler"), slots = $("slots"), blocks = $("blocks"), line = $("sequenceLine");
    ruler.replaceChildren();
    slots.replaceChildren();
    blocks.replaceChildren();
    line.replaceChildren();
    let current = 0;
    for (let i = 0; i < count; i++) {
      const tick = i * Sequence.unit, n = Math.floor(i / beats) + 1, beat = i % beats + 1;
      const button = document.createElement("button");
      button.className = beat === 1 ? "barStart" : "";
      const label = "Compasso " + n + ", tempo " + beat;
      button.title = label + " · Tocar a partir daqui";
      button.setAttribute("aria-label", button.title);
      button.innerHTML = (beat === 1 ? "<strong>" + n + "</strong>" : "") + "<span>" + beat + "</span>";
      button.onclick = () => {
        this.follow = true;
        this.actions.seek(tick);
      };
      ruler.append(button);
      while (current < track.clips.length && Sequence.end(track.clips[current]) <= tick) current++;
      const empty = !track.clips[current] || track.clips[current].start >= tick + Sequence.unit;
      const slot = document.createElement("button");
      slot.className = "slot" + (beat === 1 ? " barStart" : "");
      if (empty) {
        slot.textContent = "+";
        slot.title = label + " · Inserir acorde ou pausa";
        slot.setAttribute("aria-label", slot.title);
        slot.onclick = () => this.actions.insert(tick);
      } else {
        slot.disabled = true;
        slot.setAttribute("aria-hidden", "true");
      }
      slots.append(slot);
    }
    this.buttons = [];
    this.names = [];
    const pct = (t) => t / (count * Sequence.unit) * 100 + "%";
    if (!track.clips.length) line.textContent = "Monte um acorde no braço ou use Editar para digitar cifras.";
    track.clips.forEach((clip, i) => {
      const title = chords[i]?.symbol ?? "Pausa";
      const b = document.createElement("button");
      const beats2 = clip.ticks / Sequence.unit;
      const duration = Number(beats2.toFixed(2)).toLocaleString("pt-BR") + (beats2 === 1 ? " tempo" : " tempos");
      const position = "Compasso " + (1 + Math.floor(clip.start / bar)) + " · " + duration;
      const label = clip.shape ? symbolHTML(title) : "—";
      b.className = "step" + (!clip.shape ? " rest" : "");
      b.dataset.index = String(i);
      b.dataset.short = String(beats2 <= 1);
      b.setAttribute("aria-pressed", String(selected === i));
      b.title = title + " · " + position + " · Arraste o bloco ou ajuste as bordas";
      b.setAttribute("aria-label", title + " · " + position);
      b.innerHTML = `<i data-edge="left"></i><strong>${label}</strong><span>${duration}</span><i data-edge="right"></i>`;
      b.style.left = pct(clip.start);
      b.style.width = pct(clip.ticks);
      b.onclick = () => {
        this.follow = false;
        this.actions.select(i);
      };
      blocks.append(b);
      this.buttons.push(b);
      const name = document.createElement("button");
      name.innerHTML = label;
      name.title = title + " · " + position;
      name.onclick = () => this.actions.select(i);
      line.append(name);
      this.names.push(name);
    });
  }
  paint(tick, running) {
    const { beats } = Sequence.meter(this.track.meter);
    const beat = Math.floor(tick / Sequence.unit);
    $("playhead").style.left = Math.min(100, tick / this.visibleLength * 100) + "%";
    if (beat !== this.lastBeat) {
      this.lastBeat = beat;
      $("position").textContent = 1 + Math.floor(beat / beats) + " · " + (1 + beat % beats);
      if (running && this.follow && !this.dragging) this.reveal(tick);
    }
    let index = -1;
    if (running) {
      const { clips } = this.track;
      let lo = 0, hi = clips.length;
      while (lo < hi) {
        const mid = lo + hi >>> 1;
        if (Sequence.end(clips[mid]) <= tick) lo = mid + 1;
        else hi = mid;
      }
      if (clips[lo]?.start <= tick) index = lo;
    }
    if (index !== this.active) {
      this.buttons[this.active]?.classList.remove("running");
      this.names[this.active]?.classList.remove("running");
      this.active = index;
      this.buttons[index]?.classList.add("running");
      const name = this.names[index];
      if (name) {
        name.classList.add("running");
        const line = $("sequenceLine");
        if (name.offsetLeft < line.scrollLeft || name.offsetLeft + name.offsetWidth > line.scrollLeft + line.clientWidth)
          line.scrollLeft = name.offsetLeft;
      }
    }
    return index;
  }
  bindGestures() {
    const list = this.scroller;
    let originX = 0, originY = 0, x = 0, y = 0, scroll = 0, index = -1, timer = 0, frame = 0, pointer = -1;
    let ghost = null, edge, ignore = false, touch = false;
    let result;
    let warning = "";
    const preview = () => {
      const { clips } = this.track, item = clips[index];
      const box = list.getBoundingClientRect();
      const outside = x < box.left - 32 || x > box.right + 32 || y < box.top - 45 || y > box.bottom + 45;
      const snap = Math.round((x - originX + list.scrollLeft - scroll) / this.scale / Sequence.unit) * Sequence.unit;
      const target = Math.max(0, item.start + snap);
      warning = "";
      result = null;
      if (!outside) {
        if (edge) result = Sequence.resize(clips, index, edge, (edge === "left" ? item.start : Sequence.end(item)) + snap);
        else {
          result = Sequence.move(clips, index, target);
          if (!result) {
            const at = (x - box.left + list.scrollLeft) / this.scale;
            const to = clips.findIndex((c, i) => i !== index && at >= c.start && at < Sequence.end(c));
            if (to >= 0 && clips[to].shape) {
              result = { clips: Sequence.reorder(clips, index, to), focus: to };
              warning = "Reordenar";
            }
          }
        }
      }
      const next = result?.clips[result.focus];
      const a = next?.start ?? target;
      const width = next?.ticks ?? item.ticks;
      ghost.style.left = box.left + a * this.scale - list.scrollLeft + "px";
      ghost.style.width = width * this.scale + "px";
      ghost.style.top = this.buttons[index].getBoundingClientRect().top + "px";
      ghost.classList.toggle("blocked", !result);
      ghost.querySelector("span").textContent = warning || (!result ? "Cancelar" : Number((width / Sequence.unit).toFixed(2)) + " t");
      if (!outside && !result) warning = "O espaço está ocupado. Ajuste a borda ou mova o outro bloco.";
    };
    const autoScroll = () => {
      const box = list.getBoundingClientRect(), before = list.scrollLeft;
      if (x > box.right - 24 && x < box.right + 32) list.scrollLeft += 6;
      if (x < box.left + 24 && x > box.left - 32) list.scrollLeft -= 6;
      if (before !== list.scrollLeft) preview();
      frame = requestAnimationFrame(autoScroll);
    };
    const lift = () => {
      if (index < 0 || ghost) return;
      ignore = true;
      this.dragging = true;
      this.follow = false;
      const b = this.buttons[index];
      ghost = b.cloneNode(true);
      ghost.classList.add("stepGhost");
      ghost.tabIndex = -1;
      ghost.setAttribute("aria-hidden", "true");
      document.body.append(ghost);
      b.classList.add("lifted");
      preview();
      frame = requestAnimationFrame(autoScroll);
    };
    const begin = (target, point, id, isTouch) => {
      ignore = false;
      const el = target;
      const block = el.closest(".step");
      if (!block || index >= 0) return;
      touch = isTouch;
      pointer = id;
      edge = el.dataset.edge;
      index = Number(block.dataset.index);
      originX = x = point.clientX;
      originY = y = point.clientY;
      scroll = list.scrollLeft;
      if (isTouch && !edge) timer = window.setTimeout(lift, 320);
    };
    const finish = (drop = false) => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      const moved = ghost && drop && Math.abs(x - originX + list.scrollLeft - scroll) > 0.45 * this.scale;
      ghost?.remove();
      ghost = null;
      this.buttons[index]?.classList.remove("lifted");
      index = -1;
      pointer = -1;
      this.dragging = false;
      if (moved) {
        if (result) this.actions.drop(result.clips, result.focus);
        else if (warning) this.actions.warn(warning);
      }
    };
    const update = (point, e) => {
      if (index < 0) return;
      x = point.clientX;
      y = point.clientY;
      if (!ghost && Math.hypot(x - originX, y - originY) > 6) {
        if (touch && !edge) return finish();
        lift();
      }
      if (ghost) {
        if (e.cancelable) e.preventDefault();
        preview();
      }
    };
    this.cancel = () => finish();
    list.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "touch" && !e.button) begin(e.target, e, e.pointerId, false);
    });
    window.addEventListener("pointermove", (e) => {
      if (!touch && pointer === e.pointerId) update(e, e);
    });
    window.addEventListener("pointerup", (e) => {
      if (!touch && pointer === e.pointerId) finish(true);
    });
    list.addEventListener("pointercancel", (e) => {
      if (!touch && pointer === e.pointerId) finish();
    });
    list.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return finish();
      begin(e.target, e.touches[0], e.touches[0].identifier, true);
    }, { passive: true });
    list.addEventListener("touchmove", (e) => {
      if (touch && e.touches.length === 1 && e.touches[0].identifier === pointer) update(e.touches[0], e);
      else finish();
    }, { passive: false });
    list.addEventListener("touchend", (e) => {
      if (ghost && e.cancelable) e.preventDefault();
      finish(!e.touches.length);
    }, { passive: false });
    list.addEventListener("touchcancel", this.cancel);
    list.addEventListener("click", (e) => {
      if (ignore && e.detail) {
        e.stopImmediatePropagation();
        e.preventDefault();
        ignore = false;
      }
    }, true);
    list.oncontextmenu = (e) => {
      if (e.target.closest(".step")) e.preventDefault();
    };
    window.addEventListener("blur", this.cancel);
    window.addEventListener("resize", this.cancel);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && index >= 0) {
        finish();
        e.stopImmediatePropagation();
      }
    }, true);
  }
}
