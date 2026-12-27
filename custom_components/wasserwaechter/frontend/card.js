/* Wasserwächter: the card for dashboards. The big part (texts, chart, watering window) comes from panel.js,
   and only when a dashboard really shows this card.
     type: custom:wasserwaechter-card
     zone: Tomatoes        # name or id; left out: all zones in short
     zones: [Lawn, Hedge]  # in the short list: only these
     title: Garden         # heading of the short list
     water: true           # several zones as one panel, with watering, rain, winter and devices
     chart: false          # hide the curve
     readings: false       # hide the extra sensors
     controls: false       # hide the settings of the automation
     language: de          # de or en; left out: as in the app */
const VER = new URL(import.meta.url).search, PANEL = `/wasserwaechter_static/panel.js${VER}`;
let ready;
const load = () => (ready ||= import(PANEL).then(({ WasserwaechterPanel, FAM, esc }) => {
  const CSS = `:host{display:block;min-height:0!important;background:none!important}:host .shell{container-type:inline-size;background:var(--surface);color:var(--ink);border-radius:var(--ha-card-border-radius,18px);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden}
.top{display:flex;align-items:center;gap:14px;background:var(--band);color:#F6FAF2;padding:12px 16px}.top .face{width:46px;height:60px;object-fit:contain;flex:none}.top>div{flex:1;min-width:0}.top button.nm{border:0;background:none;color:inherit;padding:0;text-align:left;font:800 22px/1.15 var(--display);overflow-wrap:anywhere}.top button.nm:hover{text-decoration:underline}.top p{margin:4px 0 0;font-size:14.7px;color:var(--soft)}.top :focus-visible{outline-color:var(--hi)}.top .fbad{flex:none}
.in2{padding:14px 16px 16px;display:grid;grid-template-columns:minmax(0,1fr);gap:14px}.main{display:grid;grid-template-columns:minmax(96px,132px) minmax(0,1fr);gap:16px;align-items:center}.pot{width:100%;display:block}.pot text{font:700 9px var(--body)}.pot .pc{font:800 21px var(--display);fill:#fff;paint-order:stroke;stroke:rgba(10,20,30,.55);stroke-width:3px}
.facts{margin:0;display:grid;gap:7px}.facts div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding-bottom:6px}.facts div:last-child{border:0;padding:0}.facts dt{color:var(--muted);font-size:14.4px}.facts dd{margin:0;font-weight:700;text-align:right}
.in2 .acts .btn{flex:1 1 auto}.in2 svg.chart{height:200px}.in2 .vals{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}.in2 .val{padding:9px 12px}.in2 .val b{font-size:18px}.fold{border:0;background:none;padding:10px 0;width:100%;text-align:left;font:700 16px var(--display);border-top:1px solid var(--line);display:flex;justify-content:space-between}.box{padding:18px 16px;color:var(--muted)}
.li{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;padding:10px 0;border-top:1px solid var(--line);text-align:left}.li:first-child{border:0}.li span{flex:1;min-width:0}.li b{display:block;font:700 16.5px var(--display)}.li small{color:var(--muted);font-size:14px}.li em{font:800 20px var(--display);font-style:normal}.li:hover b{text-decoration:underline}
.gz{display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}.in2>.bar{margin:0}.gz:first-child{border:0;padding-top:0}.gz>.sico{width:26px;height:26px}.gz .nm2{border:0;background:none;padding:0;text-align:left;font:700 17px var(--display);overflow-wrap:anywhere}.gz .nm2:hover{text-decoration:underline}.gz p{margin:2px 0 0;font-size:14.4px;color:var(--muted)}.gz p.run{color:var(--ink);font-weight:700}.gz em{font:800 18px var(--display);font-style:normal;margin-left:8px}
.sway{transform-origin:60px 74px}@media(prefers-reduced-motion:no-preference){.sway{animation:sw 5s ease-in-out infinite}.fall{animation:fl 1.1s ease-in infinite}.fall.b{animation-delay:.4s}.fall.c{animation-delay:.75s}}@keyframes sw{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}@keyframes fl{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(44px);opacity:0}}
@container(max-width:330px){.main{grid-template-columns:88px minmax(0,1fr);gap:12px}.top button.nm{font-size:19px}.top .fbad{display:none}}`;

  /* The plant in its pot: the filling is the soil moisture, the marks are start and stop. */
  function pot(z, n, stage) {
    const top = 80, h = 56, y = (v) => top + h - (v / 100) * h, c = z.cfg, v = z.moisture, wet = z.open || z.run;
    const mk = (x, col) => (x ? `<path d="M22 ${y(x)}h76" stroke="${col}" stroke-width="1.6" stroke-dasharray="4 3"/><text x="118" y="${y(x) + 3}" text-anchor="end" fill="var(--muted)">${n(x, 0)}</text>` : "");
    return `<svg class="pot" viewBox="0 0 120 142" aria-hidden="true"><defs><clipPath id="pc"><path d="M27 80h66l-7 52a5 5 0 0 1-5 4H39a5 5 0 0 1-5-4z"/></clipPath></defs>
      <g class="sway">${FAM.plant(stage)}</g>
      <path d="M27 80h66l-7 52a5 5 0 0 1-5 4H39a5 5 0 0 1-5-4z" fill="#7A4A33"/><g clip-path="url(#pc)">${v == null ? "" : `<rect x="20" y="${y(v)}" width="80" height="${top + h - y(v) + 4}" fill="var(--wat)" opacity=".85"/>`}</g>
      <rect x="21" y="72" width="78" height="11" rx="4" fill="#B5694A"/>${mk(c.start, "#FFC04D")}${mk(c.stop, "#A9DB62")}${wet ? `<g fill="var(--wat)"><path class="fall" d="M46 30c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z"/><path class="fall b" d="M60 26c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z"/><path class="fall c" d="M74 30c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z"/></g>` : ""}<text class="pc" x="60" y="117" text-anchor="middle">${v == null ? "?" : n(v, 0) + " %"}</text></svg>`;
  }

  class View extends WasserwaechterPanel {
    constructor() { super(); this._bar.el.remove(); this._bar.el = document.createElement("div"); const s = document.createElement("style"); s.textContent = CSS; this.shadowRoot.querySelector("style").after(s); this.$("m").removeAttribute("role"); this._c = {}; }
    set config(c) { this._c = c; this._note = null; this._render(); }
    get de() { const l = this._c?.language; return l === "de" || l === "en" ? l === "de" : super.de; }
    connectedCallback() { this._clock = setInterval(() => this._render(), 30000); if (this._hass) this._connect(); }
    /* Wait a little before asking again, for example while Home Assistant starts. */
    _connect() { if (this._sub || this._rest) return; super._connect(); this._sub.then(() => { this._gone = false; }, () => { this._gone = true; this._rest = setTimeout(() => { this._rest = null; if (this.isConnected) this._connect(); }, 15000); this._render(); }); }
    _readHash() {}
    _upd() {}
    _open(id) { FAM.open("/wasserwaechter" + (id ? "#" + encodeURIComponent(id) : "")); }
    _find(x) { const q = String(x).trim().toLowerCase(); return this._s.zones.find((z) => z.id === q || z.cfg.name.toLowerCase() === q); }
    _render() {
      const m = this.$("m"); if (!m) return; const put = (x) => { m.innerHTML = `<div class="shell">${x}</div>`; };
      if (!this._s) { put(`<div class="box">${esc(this.t(this._gone ? "c_gone" : "loading"))}</div>`); return; }
      const want = this._c.zone, z = want ? this._find(want) : null;
      if (want && !z) { put(`<div class="box">${esc(this.t("c_zone", want))}</div>`); return; }
      const act = this.shadowRoot.activeElement, key = act && m.contains(act) && act.dataset.a ? `[data-a="${act.dataset.a}"]${act.dataset.id ? `[data-id="${act.dataset.id.replace(/["\\]/g, "\\$&")}"]` : ""}` : "";
      this._sel = z ? z.id : ""; put(z ? this._one(z) : this._c.water ? this._garden() : this._all());
      if (key) m.querySelector(key)?.focus({ preventScroll: true });
      if (z?.cfg.moisture && this._c.chart !== false) this._chart(z);
    }
    /* The growth stage of the linked planting in Blattwächter. */
    _stage(z) { const k = z.cfg.planting; return (k && Object.values(this._hass.states).find((s) => s.attributes.guardian === "blattwaechter" && s.attributes.planting === k)?.attributes.growth) || "young"; }
    _noteBar() { return this._note ? `<div class="bar ${this._note[0] ? "bad" : ""}" role="status" style="margin:0">${esc(this._note[1])}</div>` : ""; }
    _one(z) {
      const c = z.cfg, run = this._runText(z), r = this._last(z), w = this._s.can_write, flows = z.open || z.run || z.pump_on, f = [], ctl = this._c.controls === false ? "" : this._ctl(z), ex = this._c.readings === false || !c.extras.length ? "" : this._vals(z, true);
      f.push([this.t("last"), r ? `${this._ago(r.end || r.start)}<br><small class="muted" style="font-weight:400">${esc(this._amount(r))}</small>` : esc(this.t("never"))]);
      f.push([this.t("todayN"), `${z.today} / ${c.max_day}`]);
      if (z.dry_at && !run) f.push([this.t("needs"), esc(this._until(z.dry_at)).replace(/ (?=\S+$)/, "&nbsp;")]);
      if (z.moisture2 != null) f.push([this.t("moisture2"), `${this.n(z.moisture2, 0)} %`]);
      if (c.tank) f.push([this.t("tank"), esc(this.t(z.tank_empty ? "tankEmpty" : "tankOk"))]);
      if (z.litres_today) f.push([this.t("litres"), `${this.n(z.litres_today, 2)} L`]);
      const chips = [z.light_off && this.t("lampOff"), c.kind === "garden" && this._s.settings.winter && this.t("winterC"), c.kind === "garden" && this._s.raining && this.t("raining")].filter(Boolean);
      return `<div class="top">${this.face(z.level)}<div><button class="nm" data-a="open" data-id="${esc(z.id)}" title="${esc(this.t("openApp"))}">${esc(c.name)}</button><p aria-live="polite">${run ? `<b>${esc(run)}</b>` : esc(this._advice(z))}</p></div>${this._badge(z.level)}</div>
        <div class="in2">${this._noteBar()}${z.warnings.length ? this._warns([z]) : ""}${chips.length ? `<div class="chips" style="margin:0">${chips.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div>` : ""}
        <div class="${c.moisture ? "main" : ""}">${c.moisture ? `<div role="img" aria-label="${esc(this.t("moisture"))}: ${z.moisture == null ? "–" : this.n(z.moisture, 0) + " %"}">${pot(z, (v, d) => this.n(v, d), this._stage(z))}</div>` : ""}<dl class="facts">${f.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b}</dd></div>`).join("")}</dl></div>
        <div class="acts">${w && c.outlet && !run ? `<button class="btn go" data-a="water" data-id="${esc(z.id)}">${esc(this.t("waterDots"))}</button>` : ""}${flows && w ? `<button class="btn halt" data-a="stop" ${this._halting ? "disabled" : ""}>■ ${esc(this.t(this._halting ? "stopping" : "stop"))}</button>` : ""}<button class="btn" data-a="open" data-id="${esc(z.id)}">${esc(this.t("openApp"))}</button></div>
        ${c.moisture && this._c.chart !== false ? `<div><div class="ch"><h2>${esc(this.t("chart"))}</h2><div class="seg">${["48", "14"].map((x) => `<button data-a="range" data-id="${x}" aria-pressed="${x === this._range}">${esc(this.t(x === "48" ? "h48" : "d14"))}</button>`).join("")}</div></div><div id="ch" style="min-height:200px"></div><p class="sm muted tip" id="tip" style="margin:6px 0 0">${esc(this.t("drops"))}</p></div>` : ""}
        ${ex ? `<div class="vals">${ex}</div>` : ""}${ctl ? `<div><button class="fold" data-a="fold" aria-expanded="${!!this._fold}">${esc(this.t("ctl"))}<span aria-hidden="true">${this._fold ? "−" : "+"}</span></button>${this._fold ? `<p class="sm muted">${esc(this.t("ctlP"))}</p>${ctl}` : ""}</div>` : ""}</div>`;
    }
    _all() {
      const zs = this._picked(), flows = zs.some((z) => z.open || z.run || z.pump_on), lvl = ["poor", "fair", "good"].find((l) => zs.some((z) => z.level === l)) || "unknown";
      return `<div class="top">${this.face(lvl)}<div><button class="nm" data-a="open" data-id="" title="${esc(this.t("openApp"))}">${esc(this._c.title || "Wasserwächter")}</button><p>${esc(this.t("sub_" + lvl))}</p></div>${this._badge(lvl)}</div><div class="in2">${this._noteBar()}<div>${zs.map((z) => `<button class="li" data-a="open" data-id="${esc(z.id)}">${FAM.icon[z.level] || FAM.icon.unknown}<span><b>${esc(z.cfg.name)}</b><small>${esc(this._runText(z) || this._advice(z))}</small></span>${z.moisture == null ? "" : `<em>${this.n(z.moisture, 0)} %</em>`}</button>`).join("") || `<span class="muted">${esc(this.t("empty"))}</span>`}</div>${flows && this._s.can_write ? `<div class="acts"><button class="btn halt" data-a="stop">■ ${esc(this.t("stop"))}</button></div>` : ""}</div>`;
    }
    /* Several zones as one panel: watering, stop, rain and winter, sensors, and the devices behind them. */
    _picked() { const pick = [].concat(this._c.zones || []); return pick.length ? pick.map((x) => this._find(x)).filter(Boolean) : this._s.zones; }
    _valves() { return this._c.zone ? super._valves() : super._valves().filter((z) => this._picked().includes(z)); }
    _garden() {
      const s = this._s, zs = this._picked(), w = s.can_write, garden = zs.some((z) => z.cfg.kind === "garden"), lvl = ["poor", "fair", "good"].find((l) => zs.some((z) => z.level === l)) || "unknown", pumps = s.pumps.filter((p) => zs.some((z) => z.cfg.pump === p.id)), flows = !!s.program || pumps.some((p) => p.on || p.run) || zs.some((z) => z.open || z.run), chips = [];
      if (garden) { if (s.raining) chips.push(this.t("raining")); else { if (s.rained) chips.push(this.t("rainedC")); if (s.rain_mm) chips.push(this.t("rainmm", this.n(s.rain_mm))); } if (s.outside != null) chips.push(this.t("outsideC", this.n(s.outside))); if (s.settings.winter) chips.push(this.t("winterC")); }
      const row = (z) => {
        const c = z.cfg, run = this._runText(z), r = this._last(z), old = r ? `${this.t("last")}: ${this._ago(r.end || r.start)}, ${this._amount(r)}` : this.t("never");
        return `<div class="gz">${FAM.icon[z.level] || FAM.icon.unknown}<div><button class="nm2" data-a="open" data-id="${esc(z.id)}" title="${esc(this.t("openApp"))}">${esc(c.name)}</button>${z.moisture == null ? "" : `<em>${this.n(z.moisture, 0)} %</em>`}${run ? `<p class="run">${esc(run)}</p>` : `${z.warnings.length || c.moisture ? `<p>${esc(this._advice(z))}</p>` : ""}<p>${esc(old).replace(/ (?=\S+$)/, "&nbsp;")}</p>`}</div>${w && c.outlet && !run && !s.program ? `<button class="btn" data-a="water" data-id="${esc(z.id)}" aria-label="${esc(this.t("waterDots"))} ${esc(c.name)}">${esc(this.t("waterDots"))}</button>` : "<span></span>"}</div>`;
      };
      const idle = w && !flows, go = idle && this._valves().length > 1, S = this._hass.states, seen = new Set(), show = (e, l) => { const x = S[e]; if (!e || seen.has(e)) return ""; seen.add(e); return `<button class="val" data-a="info" data-id="${esc(e)}"><small>${esc(l || x?.attributes.friendly_name || e)}</small><b>${esc(x ? (this._hass.formatEntityState ? this._hass.formatEntityState(x) : x.state) : "–")}</b></button>`; };
      const ex = this._c.readings === false ? "" : zs.flatMap((z) => z.cfg.extras).map((e) => show(e)).join(""), dev = this._c.controls === false ? "" : zs.map((z) => show(z.cfg.outlet, z.cfg.name) + show(z.cfg.pump) + show(z.cfg.pump_power)).join("");
      return `<div class="top">${this.face(lvl)}<div><button class="nm" data-a="open" data-id="" title="${esc(this.t("openApp"))}">${esc(this._c.title || "Wasserwächter")}</button><p aria-live="polite">${esc(flows ? this.t("running") : this.t("sub_" + lvl))}</p></div>${this._badge(lvl)}</div>
        <div class="in2">${this._noteBar()}${this._bars()}${chips.length ? `<div class="chips" style="margin:0">${chips.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div>` : ""}
        <div>${zs.map(row).join("") || `<span class="muted">${esc(this.t("empty"))}</span>`}</div>
        ${go || (flows && w) || (idle && pumps.length) ? `<div class="acts">${go ? `<button class="btn ${s.settings.winter && garden ? "" : "go"}" data-a="all">${esc(this.t("c_all"))}</button>` : ""}${idle && pumps.length ? `<button class="btn" data-a="pump">${esc(this.t("pumpOnly"))}</button>` : ""}${flows && w ? `<button class="btn halt" data-a="stop" ${this._halting ? "disabled" : ""}>■ ${esc(this.t(this._halting ? "stopping" : "stop"))}</button>` : ""}</div>` : ""}
        ${ex ? `<div class="vals">${ex}</div>` : ""}${dev ? `<div><button class="fold" data-a="fold" aria-expanded="${!!this._fold}">${esc(this.t("c_dev"))}<span aria-hidden="true">${this._fold ? "−" : "+"}</span></button>${this._fold ? `<div class="vals">${dev}</div>` : ""}</div>` : ""}</div>`;
    }
    async _click(e) { const b = e.target.closest("[data-a]"); if (b?.dataset.a === "fold") { this._fold = !this._fold; this._render(); return; } return super._click(e); }
  }
  if (!customElements.get("wasserwaechter-card-view")) customElements.define("wasserwaechter-card-view", View);
}));

class WasserwaechterCard extends HTMLElement {
  setConfig(c) { this._c = c || {}; if (this._v) this._v.config = this._c; }
  set hass(h) { this._h = h; if (this._v) this._v.hass = h; }
  connectedCallback() {
    if (this._v) return;
    load().then(() => { if (this._v) return; const v = document.createElement("wasserwaechter-card-view"); v.config = this._c || {}; if (this._h) v.hass = this._h; this._v = v; this.replaceChildren(v); })
      .catch(() => { ready = null; this.textContent = "Wasserwächter"; });
  }
  getCardSize() { return this._c?.zone ? (this._c.chart === false ? 5 : 9) : this._c?.water ? 7 : 4; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  static getStubConfig(h) { const z = Object.values(h?.states || {}).find((s) => s.attributes.guardian === "wasserwaechter"); return z ? { zone: z.attributes.zone } : {}; }
  static getConfigElement() { return document.createElement("wasserwaechter-card-editor"); }
}

const ED = { zone: ["Zone (empty: all)", "Zone (leer: alle)"], title: ["Heading", "Überschrift"], zones: ["Only these zones (empty: all)", "Nur diese Zonen (leer: alle)"], water: ["Panel with watering", "Panel mit Gießen"], chart: ["Show the curve", "Kurve zeigen"], readings: ["Show more sensors", "Weitere Sensoren zeigen"], controls: ["Show automation settings", "Einstellungen der Automation zeigen"], language: ["Language", "Sprache"], auto: ["as in the app", "wie in der App"] };
class WasserwaechterCardEditor extends HTMLElement {
  setConfig(c) { this._c = c; this._draw(); }
  set hass(h) { this._h = h; this._draw(); }
  _draw() {
    if (!this._h || !this._c) return; const L = /^de/.test(this._h.language || "") ? 1 : 0, zones = Object.values(this._h.states).filter((s) => s.attributes.guardian === "wasserwaechter").map((s) => ({ value: s.attributes.zone, label: s.attributes.zone_name }));
    let f = this.firstChild;
    if (!f) { f = document.createElement("ha-form"); f.addEventListener("value-changed", (e) => { const v = { ...e.detail.value }; for (const k of ["zone", "title", "language", "water"]) if (!v[k]) delete v[k]; if (!v.zones?.length) delete v.zones; for (const k of ["chart", "readings", "controls"]) if (v[k] !== false) delete v[k]; this._c = v; this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: v }, bubbles: true, composed: true })); }); this.append(f); }
    f.hass = this._h; f.computeLabel = (s) => ED[s.name]?.[L] || s.name; f.data = { chart: true, readings: true, controls: true, ...this._c, ...(this._c.zones ? { zones: [].concat(this._c.zones) } : {}) };
    f.schema = [{ name: "zone", selector: { select: { mode: "dropdown", options: zones, custom_value: true } } }, ...(this._c.zone ? [{ name: "chart", selector: { boolean: {} } }, { name: "readings", selector: { boolean: {} } }, { name: "controls", selector: { boolean: {} } }] : [{ name: "title", selector: { text: {} } }, { name: "zones", selector: { select: { multiple: true, options: zones, custom_value: true } } }, { name: "water", selector: { boolean: {} } }]), { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "en", label: "English" }, { value: "de", label: "Deutsch" }] } } }];
  }
}
/* Home Assistant replaces the list of elements while it starts. What was defined before is forgotten, so wait for it. */
(function offer(tries) {
  if (!customElements.get("home-assistant") && tries < 200) { setTimeout(offer, 50, tries + 1); return; }
  if (customElements.get("wasserwaechter-card")) return;
  customElements.define("wasserwaechter-card", WasserwaechterCard); customElements.define("wasserwaechter-card-editor", WasserwaechterCardEditor);
})(0);
if (!(window.customCards || []).some((c) => c.type === "wasserwaechter-card")) {
  (window.customCards ||= []).push({ type: "wasserwaechter-card", name: "Wasserwächter", description: "One plant or bed with moisture, curve, warnings and watering, a garden panel, or all zones in short.", documentationURL: "https://github.com/DanStasiak/wasserwaechter" });
}
