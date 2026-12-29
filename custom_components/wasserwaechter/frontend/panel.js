/* Wasserwächter: the sidebar panel. Vanilla web component, no build step, nothing is loaded from outside. */
/* family:start - the look and the bar that Blattwächter, Wasserwächter, Luftwächter, Spawächter and Stromwächter share.
   This block is the same in all of these apps, so that each one works alone. */
const FAM = (() => {
  const APPS = [["blattwaechter", "Blattwächter"], ["wasserwaechter", "Wasserwächter"], ["luftwaechter", "Luftwächter"], ["spawaechter", "Spawächter"], ["stromwaechter", "Stromwächter"]];
  const TX = {
    bar: ["The guardians", "Die Wächter"], help: ["Help", "Hilfe"], menu: ["Menu", "Menü"], lang: ["Language", "Sprache"],
    good: ["All is well", "Alles gut"], fair: ["Keep an eye on it", "Im Auge behalten"], poor: ["Needs you now", "Braucht dich jetzt"], unknown: ["No reading", "Kein Messwert"], neutral: ["Nothing to judge yet", "Noch nichts zu beurteilen"],
    own: ["Open in its own window", "In eigenem Fenster öffnen"], src: ["Source code", "Quellcode"], coffee: ["Buy me a coffee", "Spendier mir einen Kaffee"], paypal: ["Support via PayPal", "Mit PayPal unterstützen"],
    using: ["You are using {a}.", "Du nutzt {a}."], ai: ["Written by AI. It only advises and can be wrong.", "Von KI geschrieben. Sie rät nur und kann sich irren."],
    swapQ: ["Replace old dashboard cards with ours", "Alte Dashboard-Karten durch unsere ersetzen"],
    swap: [["Go through the page card by card and ask: do I read a value here, press a button, or change a setting? A card nobody uses can go.", "See who knows it already: plants belong to Blattwächter, watering to Wasserwächter, air to Luftwächter, the hot tub to Spawächter, solar system, battery and use at night to Stromwächter. Cameras or heating stay as they are.", "Give each card one of four marks. Replace: ours shows the same and does the same. Move in: a single sensor that can join a zone or a planting under more sensors. Remove: it is dead or stands on another page too. Keep: everything else.", "One panel for each thing you look after. A plant gets the card of Blattwächter with the tabs Plant, Water and Air. A garden with several zones gets the panel of Wasserwächter, a room the card of Luftwächter, a hot tub the card of Spawächter.", "Check the buttons before you replace anything. If the old card can do something that ours cannot, keep it.", "Look behind the buttons. Open the automation and see which sensor it reads. Now and then one measures one bed and waters another.", "Make a copy: open the dashboard, tap the pencil, then the three dots and the raw configuration editor, and save the text.", "Put our card next to the old one and use both for a few days. Then hide the old card under Visibility in its settings, and delete it only when nobody misses it."], ["Geh die Seite Karte für Karte durch und frag dich: Lese ich hier einen Wert, drücke ich einen Knopf oder ändere ich eine Einstellung? Was niemand nutzt, kann weg.", "Schau, wer es schon kann: Pflanzen gehören zu Blattwächter, Gießen zu Wasserwächter, Luft zu Luftwächter, der Whirlpool zu Spawächter, Solaranlage, Batterie und Nachtverbrauch zu Stromwächter. Kameras oder Heizung bleiben, wie sie sind.", "Gib jeder Karte eine von vier Marken. Ersetzen: Unsere zeigt dasselbe und kann dasselbe. Einziehen: ein einzelner Sensor, der bei einer Zone oder Pflanzung unter weitere Sensoren passt. Entfernen: Er ist tot oder steht schon auf einer anderen Seite. Behalten: alles andere.", "Ein Panel für jedes Ding, um das du dich kümmerst. Eine Pflanze bekommt die Karte von Blattwächter mit den Reitern Pflanze, Wasser und Luft. Ein Garten mit mehreren Zonen bekommt das Panel von Wasserwächter, ein Raum die Karte von Luftwächter, ein Whirlpool die Karte von Spawächter.", "Prüfe die Knöpfe, bevor du etwas ersetzt. Kann die alte Karte etwas, das unsere nicht kann, dann behalte sie.", "Schau hinter die Knöpfe. Öffne die Automation und sieh nach, welchen Sensor sie liest. Manchmal misst eine in einem Beet und gießt ein anderes.", "Mach eine Kopie: Dashboard öffnen, auf den Stift tippen, dann auf die drei Punkte und den Raw-Konfigurationseditor, und den Text speichern.", "Leg unsere Karte neben die alte und nutze ein paar Tage beide. Blende die alte dann in ihren Einstellungen unter Sichtbarkeit aus, und lösche sie erst, wenn sie niemand vermisst."]],
    howQ: ["Switch between the guardians", "Zwischen den Wächtern wechseln"],
    how: [["The bar at the top shows every guardian that is installed. Tap one to open it.", "The small faces show how things stand there. An orange or red dot means: have a look.", "The language you pick in the bar counts for all guardians in this browser. Light and dark follow Home Assistant."], ["Die Leiste oben zeigt jeden Wächter, der installiert ist. Tippe auf einen, um ihn zu öffnen.", "Die kleinen Gesichter zeigen, wie es dort steht. Ein oranger oder roter Punkt heißt: Schau mal nach.", "Die Sprache, die du in der Leiste wählst, gilt für alle Wächter in diesem Browser. Hell und dunkel folgt Home Assistant."]],
  };
  const REPO = { blattwaechter: "blattwaechter", wasserwaechter: "wasserwaechter", luftwaechter: "luftwaechter-ha", spawaechter: "spawaechter", stromwaechter: "stromwaechter" };
  const RANK = { neutral: 0, unknown: 0, good: 1, fair: 2, poor: 3 };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private window */ } };
  /* One language for all guardians: the choice in the bar, else the old choice of this app, else Home Assistant. */
  const lang = (hass, old) => { for (const v of [get("waechter-lang"), old && get(old)]) if (v === "de" || v === "en") return v; return /^de/.test(hass?.language || "") ? "de" : "en"; };
  const tx = (k, l) => TX[k][l === "de" ? 1 : 0];
  const own = () => new URLSearchParams(location.search).has("window");
  const face = (app, lv) => `/${app}_static/mascot/${RANK[lv] == null ? "unknown" : lv}.svg`;
  /* How things stand in each app, from the entities described in docs/FAMILY.md. */
  function levels(states) {
    const out = {}, up = (a, v) => { if (!(a in out) || RANK[v] > RANK[out[a]]) out[a] = v; };
    for (const s of Object.values(states || {})) {
      const a = s.attributes; if (!a) continue;
      if (a.guardian === "wasserwaechter") up("wasserwaechter", RANK[a.level] ? a.level : "good");
      else if (a.guardian === "spawaechter" || a.guardian === "stromwaechter") up(a.guardian, a.level in RANK ? a.level : "good");
      else if (a.guardian === "luftwaechter") up("luftwaechter", RANK[s.state] ? s.state : "unknown");
      else if (a.guardian === "blattwaechter") up("blattwaechter", s.state === "on" ? ((a.reasons || []).some((r) => r === "health_poor" || r === "soil_dry") ? "poor" : "fair") : "good");
      else if (a.planting && "judged_on" in a && RANK[s.state]) up("blattwaechter", s.state);
    }
    return out;
  }
  function open(path) { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
  /* Home Assistant scrolls the window; in its own window the page scrolls itself. */
  function top(host, smooth) { const o = { top: 0, behavior: smooth ? "smooth" : "auto" }; host.scrollTo(o); window.scrollTo(o); }
  function fonts(app) {
    if (typeof FontFace === "undefined" || !document.fonts || document.fonts.waechter) return; document.fonts.waechter = true;
    const L = "U+0000-00FF, U+2000-206F, U+20AC, U+2080-2089, U+2122", X = "U+0100-02BA, U+1E00-1EFF";
    for (const [n, f, w] of [["Figtree", "figtree", "300 900"], ["Gabarito", "gabarito", "400 900"]])
      for (const [p, r] of [["latin", L], ["latin-ext", X]]) document.fonts.add(new FontFace(n, `url(/${app}_static/fonts/${f}-${p}.woff2) format("woff2")`, { weight: w, unicodeRange: r, display: "swap" }));
  }
  /* The bar. opt: help(), lang(v), old (key of the old language choice). It redraws itself only when something changed. */
  class Bar {
    constructor(host, app, opt) {
      this.host = host; this.app = app; this.opt = opt; this.at = 0; fonts(app);
      this.el = document.createElement("header"); this.el.className = "fam";
      host.shadowRoot.addEventListener("click", (e) => { if (e.target.closest?.("[data-foot]")) opt.help(); });
      this.el.addEventListener("click", (e) => {
        const b = e.target.closest("[data-f]"); if (!b) return; const f = b.dataset.f;
        if (f === "menu") host.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
        else if (f === "help") opt.help();
        else if (f === "lang") { set("waechter-lang", b.dataset.v); opt.lang(b.dataset.v); this.draw(true); }
        else if (f === "go" && !(e.ctrlKey || e.metaKey || e.shiftKey || e.button)) { e.preventDefault(); if (b.dataset.v !== app) open(b.getAttribute("href")); else top(host, true); }
      });
    }
    set hass(h) { this._hass = h; this.host.dataset.app = this.app; this.host.classList.toggle("dark", Boolean(h.themes?.darkMode)); if (Date.now() - this.at > 2000) this.draw(); }
    level(v) { if (this.mine !== v) { this.mine = v; this.draw(); } }
    draw(force) {
      const h = this._hass; if (!h) return; this.at = Date.now();
      const l = lang(h, this.opt.old), lv = levels(h.states); if (this.mine) lv[this.app] = this.mine;
      const on = APPS.filter(([a]) => a === this.app || h.panels?.[a]), key = JSON.stringify([l, lv, on.map((x) => x[0]), own()]);
      if (!force && key === this.key) return; this.key = key; this.host.lang = l;
      this.el.innerHTML = `<div class="fin">${own() ? "" : `<button class="fb fmenu" id="side" data-f="menu" aria-label="${esc(tx("menu", l))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>`}
        <nav class="${on.length > 3 ? "many" : ""}" aria-label="${esc(tx("bar", l))}">${on.map(([a, n]) => { const v = lv[a] || "neutral"; return `<a href="/${a}${own() ? "?window" : ""}" data-f="go" data-v="${a}" class="lv-${v}" ${a === this.app ? 'aria-current="page"' : ""} aria-label="${n}: ${esc(tx(v, l))}" title="${n}: ${esc(tx(v, l))}"><span class="ff"><img src="${face(a, v)}" alt="" width="28" height="38"></span><span class="fn">${n}</span></a>`; }).join("")}</nav>
        <div class="fseg" role="group" aria-label="${esc(tx("lang", l))}">${["en", "de"].map((v) => `<button data-f="lang" data-v="${v}" lang="${v}" aria-pressed="${v === l}" aria-label="${v === "en" ? "English" : "Deutsch"}">${v.toUpperCase()}</button>`).join("")}</div>
        <button class="fb" id="help" data-f="help" aria-label="${esc(tx("help", l))}" title="${esc(tx("help", l))}">?</button></div>`;
    }
  }
  const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;
  /* The same last line on every page. */
  const foot = (app, l, version, extra = "") => `<footer class="ffoot">${extra}<button class="linkb" data-foot="help">${esc(tx("help", l))}</button>${link("https://github.com/DanStasiak/" + REPO[app], tx("src", l))}${link("https://buymeacoffee.com/dstasiak", tx("coffee", l))}${link("https://paypal.biz/DanStasiak", tx("paypal", l))}<span>${APPS.find((x) => x[0] === app)[1]} ${esc(version || "")}</span></footer>`;
  /* Colours: one recipe, one colour per guardian. The action colour and the status colours are the same everywhere. */
  const tokens = `:host{--display:"Gabarito","Avenir Next","Segoe UI",sans-serif;--body:"Figtree","Segoe UI",system-ui,sans-serif;--act:#BF3F0B;--actink:#fff;--good:#3B7A1C;--fair:#D99400;--poor:#D03B3B;--unk:#7A8594;--fairt:#985700;--poort:#B5302F;--goodt:#3B7A1C;--bg:#fff;--surface:#fff;--lift:0 1px 2px rgba(16,30,40,.06),0 10px 28px -12px rgba(16,30,40,.22)}
:host(.dark){--act:#FF9C66;--actink:#10281B;--good:#7DBB45;--fair:#E0A93B;--poor:#E06060;--unk:#8C97A4;--fairt:#F0B45A;--poort:#F08C86;--goodt:#A9DB62;--lift:0 1px 2px rgba(0,0,0,.3),0 12px 30px -14px rgba(0,0,0,.7);color-scheme:dark}
:host([data-app=blattwaechter]){--band:#0F3D27;--hi:#D4F07A;--soft:#BCD3BF;--tint:#EFF6DF;--line:#D5E1C6;--ink:#10281B;--muted:#526659}
:host([data-app=wasserwaechter]){--band:#0E3B5E;--hi:#9BDCFF;--soft:#B9D2E4;--tint:#E8F2FA;--line:#CBDDEA;--ink:#0F2535;--muted:#4F6475;--main:#1F87C9}
:host([data-app=luftwaechter]){--band:#38346B;--hi:#D9D0FF;--soft:#C8C5E6;--tint:#F0EEFB;--line:#D9D5EE;--ink:#1E1B3A;--muted:#5B5779;--main:#6250D6}
:host([data-app=spawaechter]){--band:#5A2145;--hi:#FFC7DC;--soft:#E8C6D6;--tint:#FBEEF4;--line:#EBD3DF;--ink:#2E1022;--muted:#735566;--main:#B93A78}
:host([data-app=stromwaechter]){--band:#4B3608;--hi:#FFD95A;--soft:#E3D3A6;--tint:#FBF3DC;--line:#E8DBB4;--ink:#2A1E04;--muted:#6B5B33;--main:#A66F00}
:host(.dark[data-app=blattwaechter]){--band:#0F3423;--bg:#0A1810;--surface:#11251A;--ink:#EAF4E3;--muted:#A3B8A7;--line:#2A4733;--tint:#1A3525}
:host(.dark[data-app=wasserwaechter]){--band:#0D3250;--bg:#081520;--surface:#0F2333;--ink:#E5F0F8;--muted:#9FB6C7;--line:#27455C;--tint:#183449;--main:#4BA9E6}
:host(.dark[data-app=luftwaechter]){--band:#2C2958;--bg:#100F1F;--surface:#1A1931;--ink:#ECEAF8;--muted:#ABA7C9;--line:#3B3862;--tint:#29264C;--main:#9A8DF0}
:host(.dark[data-app=spawaechter]){--band:#47193A;--bg:#190A13;--surface:#28121F;--ink:#F8E9F1;--muted:#C2A1B3;--line:#523044;--tint:#3A1C2E;--main:#E57BAE}
:host(.dark[data-app=stromwaechter]){--band:#3D2C07;--bg:#161005;--surface:#241B0A;--ink:#F8F0DA;--muted:#BFB08A;--line:#4D3E1C;--tint:#352910;--main:#F2BE3A}
.fam{position:sticky;top:env(safe-area-inset-top,0px);z-index:8;background:var(--band);color:#F6FAF2;font:500 16px/1.3 var(--body);padding:6px max(20px,env(safe-area-inset-right,0px)) 6px max(20px,env(safe-area-inset-left,0px));margin:0;display:block}
.fam,.fam *{box-sizing:border-box}.fam::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:env(safe-area-inset-top,0px);background:var(--band)}:host(.own) .fam{top:0;padding-top:calc(env(safe-area-inset-top,0px) + 6px)}:host(.own) .fam::before{display:none}
.fam .fin{max-width:1180px;margin:0 auto;display:flex;align-items:center;gap:8px}.fam nav{display:flex;gap:4px;flex:1;min-width:0}
.fam a{display:flex;align-items:center;gap:8px;min-height:46px;padding:3px 14px 3px 8px;border-radius:14px;color:inherit;text-decoration:none;font:700 16px var(--display)}.fam a:hover{background:rgba(255,255,255,.08)}.fam a[aria-current]{background:rgba(255,255,255,.17)}
.fam .ff{position:relative;display:block;width:28px;height:38px;flex:none}.fam .ff img{width:28px;height:38px;object-fit:contain;display:block}.fam .lv-fair .ff::after,.fam .lv-poor .ff::after{content:"";position:absolute;right:-4px;top:0;width:10px;height:10px;border-radius:50%;border:2px solid var(--band);background:#F2B233}.fam .lv-poor .ff::after{background:#FF6B5E}
.fam button{font:700 14.7px var(--display);color:inherit;border:0;cursor:pointer;background:none}.fam .fb{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.15);font-size:16.8px;flex:none;padding:0;display:grid;place-items:center}.fam .fb svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.fam .fmenu{display:none;background:none}:host(.narrow) .fam .fmenu{display:grid}
.fam .fseg{display:flex;border-radius:22px;background:rgba(255,255,255,.12);padding:3px;flex:none}.fam .fseg button{min-width:38px;min-height:38px;border-radius:19px;padding:0 8px}.fam .fseg [aria-pressed=true]{background:var(--hi);color:#10281B}
.fam :focus-visible{outline:3px solid var(--hi);outline-offset:2px}
@media(max-width:700px){.fam{padding-inline:max(8px,env(safe-area-inset-left,0px)) max(8px,env(safe-area-inset-right,0px))}.fam .fin{gap:3px}.fam a{padding-inline:6px;gap:6px;font-size:15px}.fam .fb{width:40px;height:44px;border-radius:22px}.fam a:not([aria-current]) .fn{display:none}.fam nav{gap:2px}.fam .fseg button{min-width:40px}.fam .fseg [aria-pressed=true]{display:none}}
@media(max-width:384px){.fam .fn{display:none}}@media(max-width:460px){.fam nav.many .fn{display:none}}
@media print{.fam{display:none}}`;
  /* Header, cards, buttons, windows: the parts Wasserwächter and Luftwächter draw in the style of Blattwächter. */
  const parts = `:host{display:block;min-height:calc(100vh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));min-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));background:var(--bg);color:var(--ink);font:16px/1.5 var(--body);--primary-background-color:var(--bg);--primary-text-color:var(--ink);--card-background-color:var(--surface);--secondary-background-color:var(--tint);--divider-color:var(--line);--primary-color:var(--main)}
:host(.own){position:fixed;inset:0;z-index:9;overflow:auto}*{box-sizing:border-box}[hidden]{display:none!important}button,input,select{font:inherit;color:inherit}button{cursor:pointer}:focus-visible{outline:3px solid var(--main);outline-offset:3px}.band :focus-visible{outline-color:var(--hi)}
.band{background:var(--band);color:#F6FAF2;padding:18px max(20px,env(safe-area-inset-right,0px)) 26px max(20px,env(safe-area-inset-left,0px))}.bin{max-width:1180px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:16px 20px}.band .face{width:84px;height:110px;flex:none;object-fit:contain;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))}.band .ti{flex:1 1 260px;min-width:0}
.band h1{font:800 clamp(32px,5vw,49.6px)/1 var(--display);margin:0;overflow-wrap:anywhere}.band .tagl{font-size:17.6px;font-weight:500;color:var(--hi);margin:6px 0 0}.band .sub{font-size:14.7px;color:var(--soft);margin:5px 0 0}.band.slim .face{width:62px;height:82px}.band.slim h1{font-size:clamp(25.6px,4vw,36.8px)}
.tally{display:flex;flex-wrap:wrap;gap:8px;margin:0}.tally div{background:rgba(255,255,255,.1);border-radius:14px;padding:10px 16px;min-width:104px}.tally dt{font-size:13.1px;color:var(--soft)}.tally dd{margin:0;font:800 27.2px/1.1 var(--display);font-variant-numeric:tabular-nums;text-align:left}.tally dd small{font:600 13.6px var(--body);margin-left:4px;opacity:.85}.tally div{display:flex;flex-direction:column-reverse;justify-content:flex-end}
.wrap{max-width:1220px;margin:0 auto;padding:22px max(20px,env(safe-area-inset-right,0px)) 48px max(20px,env(safe-area-inset-left,0px))}
.wrap h2,.wrap h3,.dlg h2,.dlg h3,dialog h2,dialog h3{font-family:var(--display);font-weight:700;color:var(--ink);opacity:1}
.fbtn{border:0;border-radius:999px;min-height:44px;padding:8px 20px;font-weight:700;display:inline-flex;align-items:center;gap:8px;background:none;color:var(--act);box-shadow:inset 0 0 0 1.5px var(--act);white-space:nowrap}
.fupd{background:var(--band);padding:0 20px}.fupd:empty{display:none}.fupd>*{max-width:1180px;margin:0 auto}.ubar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;background:var(--hi);color:#10281B;border-radius:14px;padding:10px 16px;font-weight:600}.ubar a{color:inherit}.ubar button{border:0;border-radius:999px;min-height:40px;padding:6px 18px;background:#10281B;color:#fff;font-weight:700;margin-left:auto}
.ffoot{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;border-top:1px solid var(--line);margin-top:28px;padding-top:16px;font-size:14.4px;color:var(--muted)}.ffoot a{color:inherit}.linkb{border:0;background:none;padding:0;min-height:36px;color:var(--act);font-weight:600;text-decoration:underline;text-underline-offset:3px}
.sico{width:1.15em;height:1.15em;vertical-align:-.2em;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none}.sico.good{color:var(--goodt)}.sico.fair{color:var(--fairt)}.sico.poor{color:var(--poort)}
.tagl .fbad{margin-right:8px;vertical-align:2px}.fbad{display:inline-block;border-radius:999px;padding:3px 12px;font-size:13.1px;font-weight:700;color:#fff;white-space:nowrap}.fbad.b-good{background:#2F6E1B}.fbad.b-fair{background:#8F5600}.fbad.b-poor{background:#B5302F}.fbad.b-unknown,.fbad.b-neutral{background:#5E6A75}
@media(max-width:640px){.band{padding-top:12px;padding-bottom:20px}.bin{align-items:flex-start;gap:14px 16px}.band .face{width:64px;height:84px}.band.slim .face{width:52px;height:68px}.band h1{font-size:32px}.band .ti{flex-basis:200px}.tally{width:100%}.tally div{flex:1 1 0;min-width:0;padding:9px 11px}.tally dd{font-size:22.4px}.wrap,.band{padding-left:16px;padding-right:16px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
  const I = (d, c = "") => `<svg class="sico ${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const icon = {
    good: I('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16 9.8"/>', "good"), fair: I('<path d="M12 4 2.8 20h18.4z"/><path d="M12 10v4.5M12 17.3v.1"/>', "fair"), poor: I('<path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2z"/><path d="M12 7.5v5.2M12 16.3v.1"/>', "poor"), unknown: I('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.6c-.7.3-1 .8-1 1.6M12 16.6v.1"/>'),
    bell: I('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>'), window: I('<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18M4 12h16"/>'), lock: I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), clock: I('<circle cx="12" cy="13" r="8"/><path d="M12 8.5V13l3 2M9.5 2.5h5"/>'), drop: I('<path d="M12 3c4 5 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2-6 6-11z"/>'), leaf: I('<path d="M5 19C4 10 10 5 20 4c0 10-5 16-13 14M5 21c1-5 4-8 8-10"/>'),
  };
  /* A plant in its growth stage, drawn on 120 x 80 with the soil at the bottom. */
  const STAGES = { seedling: ["Seedling", "Keimling"], young: ["Young plant", "Jungpflanze"], stretch: ["Stretching", "Streckung"], flower: ["Flowering", "Blüte"], bud: ["Buds, fruit", "Knospen, Früchte"], ripe: ["Ready to harvest", "Erntereif"] };
  function plant(stage) {
    const G = "#6DB33F", D = "#4E8F2B", s = STAGES[stage] ? stage : "young";
    const leaf = (x, y, dx, dy, w, c = G) => { const mx = x + dx * .5, my = y + dy * .5, n = Math.hypot(dx, dy) || 1, ox = (-dy / n) * w, oy = (dx / n) * w; return `<path d="M${x} ${y}Q${(mx + ox).toFixed(1)} ${(my + oy).toFixed(1)} ${x + dx} ${y + dy}Q${(mx - ox).toFixed(1)} ${(my - oy).toFixed(1)} ${x} ${y}z" fill="${c}" stroke="${D}" stroke-width="1"/>`; };
    const pair = (y, l, up, w, c) => leaf(60, y, -l, -up, w, c) + leaf(60, y, l, -up, w, c), stem = (y, w) => `<path d="M60 80Q58 ${(80 + y) / 2} 60 ${y}" stroke="${D}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    const twig = (y, x, t) => `<path d="M60 ${y}Q${(60 + x) / 2} ${y - 3} ${x} ${t}" stroke="${D}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    const bloom = (x, y, r) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r}" rx="${r * .62}" ry="${r * .9}" fill="#fff" stroke="#E3A9C4" stroke-width=".7" transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="#F2B233"/>`;
    const bud = (x, y, r, a, b) => `<path d="M${x} ${y - r * 1.5}C${x + r * 1.25} ${y - r * .7} ${x + r} ${y + r} ${x} ${y + r}C${x - r} ${y + r} ${x - r * 1.25} ${y - r * .7} ${x} ${y - r * 1.5}z" fill="${a}" stroke="${b}" stroke-width="1"/><path d="M${x - r * .7} ${y}Q${x} ${y + r * .55} ${x + r * .7} ${y}M${x - r * .55} ${y - r * .55}Q${x} ${y} ${x + r * .55} ${y - r * .55}" stroke="${b}" stroke-width=".8" fill="none"/>`;
    const body = pair(66, 27, 3, 8) + pair(52, 29, 9, 9) + pair(37, 23, 9, 8) + twig(58, 36, 40) + twig(58, 84, 40), tips = [[60, 15, 1], [36, 36, .8], [84, 36, .8], [45, 25, .7], [75, 25, .7]];
    const all = {
      seedling: () => stem(60, 2.4) + pair(61, 13, 5, 6, "#8CCB4E") + leaf(60, 60, -5, -9, 3.4) + leaf(60, 60, 5, -9, 3.4),
      young: () => stem(38, 3) + pair(66, 20, 5, 7) + pair(53, 21, 9, 7.5) + leaf(60, 40, -10, -14, 5) + leaf(60, 40, 10, -14, 5) + leaf(60, 40, 0, -17, 5),
      stretch: () => stem(14, 3) + pair(68, 20, 5, 6) + pair(53, 23, 9, 6) + pair(38, 20, 10, 5.5) + pair(25, 14, 9, 4.5) + leaf(60, 16, 0, -14, 4),
      flower: () => stem(20, 3.2) + body + tips.map(([x, y, k]) => bloom(x, y, 5.2 * k)).join(""),
      bud: () => stem(20, 3.4) + body + tips.map(([x, y, k]) => bud(x, y, 7 * k, "#A9CF5B", "#5E8F2C")).join(""),
      ripe: () => stem(20, 3.6) + pair(66, 27, 0, 8, "#A8BE45") + pair(52, 29, 7, 9) + pair(37, 23, 8, 8) + twig(58, 36, 40) + twig(58, 84, 40) + tips.map(([x, y, k]) => bud(x, y, 9.4 * k, "#E98A3A", "#A9501B")).join("") + '<path d="M100 12v9M95.500 16.500h9M18 22v7M14.500 25.500h7" stroke="#F2B233" stroke-width="1.8" stroke-linecap="round"/>',
    };
    return `<g>${all[s]()}</g>`;
  }
  /* All stages in a row; the one the plant is in stands out. */
  function strip(stage, l) {
    const ks = Object.keys(STAGES), at = ks.indexOf(stage); if (at < 0) return ""; const n = (k) => STAGES[k][l === "de" ? 1 : 0];
    return `<div role="img" aria-label="${esc(n(stage))} (${at + 1}/${ks.length})" style="text-align:center"><div style="display:flex;align-items:flex-end;gap:2px">${ks.map((k, i) => `<div style="flex:${i === at ? 2.1 : 1} 1 0;min-width:0;${i === at ? "" : `opacity:${i < at ? .75 : .32};`}${i > at ? "filter:grayscale(.8);" : ""}"><svg viewBox="14 0 92 82" style="display:block;width:100%;max-height:120px" aria-hidden="true">${plant(k)}<path d="M20 81h80" stroke="#8A5A3C" stroke-width="3" stroke-linecap="round"/></svg></div>`).join("")}</div><div style="display:flex;gap:4px;margin-top:7px">${ks.map((k, i) => `<i style="flex:${i === at ? 2.1 : 1};height:5px;border-radius:3px;background:${i <= at ? "var(--good,#5C9C31)" : "var(--line,#D5E1C6)"};opacity:${i < at ? .5 : 1}"></i>`).join("")}</div><b style="display:block;margin-top:7px;font:700 17px var(--display,inherit)">${esc(n(stage))}</b></div>`;
  }
  return { STAGES, plant, strip, Bar, lang, levels, open, top, own, face, foot, tokens, parts, icon, tx, esc, set, TX, rank: RANK };
})();
/* family:end */

/* Number fields are text fields: phones offer a comma or a point depending on their region, and a real
   number field silently refuses the other one. null: empty, NaN: not a number. */
const numOf = (i) => { const t = i.value.replace(/\s/g, "").replace(",", "."); return t === "" ? null : /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN; };
const T = {
  numRange: ["Enter a number from {a} to {b}.", "Gib eine Zahl von {a} bis {b} ein."], numWhole: ["Enter a whole number from {a} to {b}.", "Gib eine ganze Zahl von {a} bis {b} ein."],
  sub_good: ["All zones have what they need.", "Alle Zonen haben, was sie brauchen."],
  sub_fair: ["One look is worth it.", "Ein Blick lohnt sich."],
  sub_poor: ["Something needs you now.", "Hier wirst du jetzt gebraucht."],
  sub_unknown: ["Nothing to judge yet.", "Noch nichts zu beurteilen."],
  ...Object.fromEntries(["good", "fair", "poor", "unknown"].map((k) => [k, FAM.TX[k]])), tagl: ["Watches every watering, in pots and in the garden", "Passt auf jedes Gießen auf, im Topf und im Garten"], zonesN: ["Zones", "Zonen"], waterN: ["Waterings today", "Gießvorgänge heute"], using: FAM.TX.using,
  donow: ["Do now", "Jetzt tun"], nothing: ["Nothing to do.", "Nichts zu tun."],
  help: ["Help", "Hilfe"], settings: ["Settings", "Einstellungen"], stop: ["Stop all water", "Alles Wasser stoppen"], stopping: ["Stopping …", "Stoppe …"],
  allClosed: ["All closed.", "Alles ist zu."], left: ["This does not close: {a}. Please close the water by hand.", "Das geht nicht zu: {a}. Bitte das Wasser von Hand schließen."],
  stopnote: ["Your own automations may start again later.", "Deine eigenen Automationen können später wieder starten."],
  add: ["Add a zone", "Zone hinzufügen"], empty: ["No zones yet", "Noch keine Zonen"],
  emptyText: ["A zone is one pot, one bed or one lawn. Tell me what waters it and which probe sits in its soil. Your automations keep watering as before; I watch, write it down and warn you.", "Eine Zone ist ein Topf, ein Beet oder ein Rasen. Sag mir, was sie gießt und welcher Fühler in ihrer Erde steckt. Deine Automationen gießen weiter wie bisher; ich passe auf, schreibe mit und warne dich."],
  emptyRead: ["An administrator can add zones here.", "Ein Administrator kann hier Zonen anlegen."],
  water: ["Water", "Gießen"], waterNow: ["Water now", "Jetzt gießen"], waterDots: ["Water …", "Gießen …"], running: ["Water is running", "Wasser läuft"], back: ["All zones", "Alle Zonen"], close: ["Close", "Schließen"],
  save: ["Save", "Speichern"], cancel: ["Cancel", "Abbrechen"], del: ["Delete this zone", "Diese Zone löschen"], delSure: ["Really delete it, with its log?", "Wirklich löschen, samt Protokoll?"],
  moisture: ["Soil moisture", "Bodenfeuchte"], moisture2: ["Second probe", "Zweiter Fühler"], tank: ["Water tank", "Wassertank"], tankOk: ["has water", "hat Wasser"], tankEmpty: ["empty", "leer"], power: ["Pump power", "Pumpenleistung"],
  todayN: ["Today", "Heute"], litres: ["Water today", "Wasser heute"], of: ["of {a} allowed", "von {a} erlaubt"], last: ["Last", "Zuletzt"], never: ["No watering seen yet", "Noch kein Gießen gesehen"],
  now: ["just now", "gerade eben"], mAgo: ["{a} min ago", "vor {a} min"], hAgo: ["{a} h ago", "vor {a} h"], dAgo: ["{a} days ago", "vor {a} Tagen"],
  portions: ["{a} portions", "{a} Portionen"], portion1: ["1 portion", "1 Portion"], other: ["by another source", "durch andere Quelle"], manual: ["by hand here", "von Hand hier"], pending: ["effect not known yet", "Wirkung noch offen"], noeff: ["soil did not get wetter", "Erde wurde nicht feuchter"],
  log: ["Log", "Protokoll"], logEmpty: ["Every watering appears here by itself, no matter who starts it.", "Hier erscheint jedes Gießen von selbst, egal wer es startet."], more: ["Show more", "Mehr zeigen"],
  readings: ["Readings", "Messwerte"], chart: ["Soil moisture over time", "Bodenfeuchte im Verlauf"], h48: ["48 h", "48 h"], d14: ["14 days", "14 Tage"], nohist: ["No history for this time.", "Kein Verlauf für diese Zeit."], loading: ["Loading …", "Lade …"], drops: ["Blue lines: waterings. Green area: from your start to your stop value.", "Blaue Linien: Gießvorgänge. Grüner Bereich: von deinem Start- bis zu deinem Stoppwert."],
  noprobe: ["No probe", "Kein Fühler"], limits: ["Your limits", "Deine Grenzen"], start: ["Water below", "Gießen unter"], stopAt: ["Stop at", "Aufhören bei"], raining: ["It is raining", "Es regnet"], rainmm: ["{a} mm of rain expected in 12 h", "{a} mm Regen in 12 h erwartet"],
  leftMin: ["{a} min left", "noch {a} min"], turn: ["{a} given", "{a} gegeben"], upTo: ["up to {a} %", "bis {a} %"],
  askAi: ["Ask the AI", "KI fragen"], aiBusy: ["The AI is thinking …", "Die KI denkt nach …"], aiBy: FAM.TX.ai, aiTip: ["Next step", "Nächster Schritt"],
  adv_rest: ["Harvested. I stay quiet until something new grows here.", "Geerntet. Ich bleibe still, bis hier etwas Neues wächst."], restT: ["Harvested", "Geerntet"], restP: ["The planting linked to this zone is harvested, so I no longer warn about dry soil, the probe or the tank. Running water, the pump and faults I still watch.", "Die verknüpfte Pflanzung ist geerntet. Darum warne ich nicht mehr vor trockener Erde, wegen des Fühlers oder des Tanks. Laufendes Wasser, die Pumpe und Störungen behalte ich weiter im Blick."], restN: ["Something new in this pot? Choose its planting in the settings, or none, and I wake up.", "Wächst hier etwas Neues? Wähle in den Einstellungen die neue Pflanzung oder keine, dann wache ich wieder auf."],
  dryIn: ["Needs water in about {a}.", "Braucht in etwa {a} Wasser."], hours: ["{a} h", "{a} h"], hour1: ["1 h", "1 h"], days: ["{a} days", "{a} Tagen"], lineTake: ["Take over {a} % from Blattwächter", "{a} % aus Blattwächter übernehmen"], lineDiff: ["Blattwächter has another limit for this plant: {a} %.", "Blattwächter hat für diese Pflanze eine andere Grenze: {a} %."],
  adv_ok: ["Fine for now.", "Passt gerade."], adv_soon: ["Below your start value.", "Unter deinem Startwert."], adv_rain: ["Below your start value, but rain is coming.", "Unter deinem Startwert, aber Regen kommt."], adv_none: ["Watching what waters it.", "Ich sehe, was hier gießt."], adv_wait: ["The probe gives no reading right now.", "Der Fühler liefert gerade keinen Wert."], adv_wet: ["Wet enough.", "Feucht genug."],
  amountMin: ["How many minutes?", "Wie viele Minuten?"], amountPort: ["How many portions?", "Wie viele Portionen?"], target: ["Until {a} % is reached (at most {b} portions)", "Bis {a} % erreicht sind (höchstens {b} Portionen)"], usePump: ["Use the pump (off: water from the mains)", "Pumpe benutzen (aus: Wasser aus der Leitung)"],
  sure: ["I know. Water anyway.", "Ich weiß. Trotzdem gießen."], cannot: ["Not possible right now", "Geht gerade nicht"], careful: ["Better wait", "Besser warten"],
  safeOpen: ["It closes by itself after this time, at the latest after {a} min. A fault or an empty tank ends it at once.", "Es schließt danach von selbst, spätestens nach {a} min. Eine Störung oder ein leerer Tank beendet es sofort."], safePress: ["Between two portions I wait {a} min and look at the probe again.", "Zwischen zwei Portionen warte ich {a} min und schaue wieder auf den Fühler."],
  upReady: ["Wasserwächter {a} is ready.", "Wasserwächter {a} ist da."], upNew: ["What is new", "Was ist neu"], upNow: ["Update now", "Jetzt aktualisieren"], upBusy: ["Updating …", "Aktualisiere …"], upFail: ["The update did not work. Try it under Settings, Updates.", "Das Update hat nicht geklappt. Versuche es unter Einstellungen, Updates."], upRestart: ["Wasserwächter {a} is installed. Restart Home Assistant to use it.", "Wasserwächter {a} ist installiert. Starte Home Assistant neu, um sie zu nutzen."], upDo: ["Restart Home Assistant", "Home Assistant neu starten"], upSure: ["Tap again: restart Home Assistant", "Noch einmal tippen: Home Assistant neu starten"],
  lost: ["No connection. The page shows the last known state.", "Keine Verbindung. Die Seite zeigt den letzten bekannten Stand."], own: FAM.TX.own, menu: ["Menu", "Menü"],
  ctl: ["Automation settings", "Einstellungen der Automation"], ctlP: ["These values belong to your automation. I use the same ones.", "Diese Werte gehören deiner Automation. Ich nutze dieselben."], less: ["Less", "Weniger"], moreV: ["More", "Mehr"], auto: ["Waters by itself", "Gießt von selbst"], on: ["on", "an"], off: ["off", "aus"], openApp: ["Open Wasserwächter", "Wasserwächter öffnen"], lampOff: ["Light off, the plants sleep", "Licht aus, die Pflanzen schlafen"],
  c_all: ["Water everything", "Alles gießen"], c_dev: ["Valves and pump", "Ventile und Pumpe"], c_gone: ["Wasserwächter does not answer right now.", "Wasserwächter antwortet gerade nicht."], c_zone: ["There is no zone called {a}.", "Es gibt keine Zone namens {a}."], needs: ["Needs water in about", "Braucht Wasser in etwa"],
  s_follow: ["Values from your automation", "Werte aus deiner Automation"], h_follow: ["If your automation keeps its limits in helpers, pick them here. I then use the same values, and you can change them on the page of the zone.", "Hat deine Automation ihre Grenzen in Helfern, wähle sie hier. Dann nutze ich dieselben Werte, und du kannst sie auf der Seite der Zone ändern."], f_auto: ["Automation that waters here", "Automation, die hier gießt"], h_auto: ["To switch it on and off on the page of the zone.", "Zum Ein- und Ausschalten auf der Seite der Zone."],
  s_zone: ["Name and place", "Name und Ort"], s_water: ["What waters it", "Was hier gießt"], s_soil: ["Soil", "Erde"], s_limits: ["Safety limits", "Sicherheitsgrenzen"], s_more: ["More", "Mehr"],
  f_name: ["Name", "Name"], f_kind: ["Kind", "Art"], k_pot: ["Pot (indoors or covered)", "Topf (drinnen oder überdacht)"], k_garden: ["Garden (gets rain)", "Garten (bekommt Regen)"],
  f_outlet: ["Valve, switch or button", "Ventil, Schalter oder Taster"], h_outlet: ["A valve or switch stays open for minutes. A button gives one fixed portion per press.", "Ein Ventil oder Schalter bleibt minutenlang offen. Ein Taster gibt je Druck eine feste Portion."],
  f_pump: ["Pump switch", "Pumpenschalter"], h_pump: ["Only if a pump must run too. It starts first and stops last.", "Nur wenn auch eine Pumpe laufen muss. Sie startet zuerst und stoppt zuletzt."], f_pump_power: ["Power of the pump (W)", "Leistung der Pumpe (W)"], h_pump_power: ["Warns when the pump is on but does not work.", "Warnt, wenn die Pumpe an ist, aber nicht arbeitet."], f_pump_min_w: ["Working pump draws at least", "Laufende Pumpe braucht mindestens"],
  f_tank: ["Tank sensor", "Tanksensor"], h_tank: ["A level, or a sensor that turns on when the tank is empty.", "Ein Füllstand, oder ein Sensor, der bei leerem Tank an ist."], f_tank_min: ["Empty below (level sensors)", "Leer unter (bei Füllstand)"], f_faults: ["Fault sensors", "Störungssensoren"], h_faults: ["On means: something is wrong, for example a blocked outlet or a leak. Watering stops at once.", "An heißt: Etwas stimmt nicht, zum Beispiel verstopft oder undicht. Das Gießen endet sofort."],
  f_moisture: ["Moisture probe", "Feuchtefühler"], h_moisture: ["The probe that sits in this soil, not in the one next to it.", "Der Fühler, der in dieser Erde steckt, nicht in der daneben."], f_moisture2: ["Second probe", "Zweiter Fühler"], f_wet2: ["Second probe: wet from", "Zweiter Fühler: nass ab"], f_start: ["Water below", "Gießen unter"], h_start: ["Drier than this for hours gives a warning.", "Ist es stundenlang trockener, warne ich."], f_stop: ["Stop at", "Aufhören bei"], f_dry_hours: ["Warn after so many hours too dry", "Warnen nach so vielen Stunden zu trocken"], f_min_rise: ["Watering worked from this rise", "Gewirkt hat es ab diesem Anstieg"], h_min_rise: ["0 switches this check off.", "0 schaltet diese Prüfung ab."],
  f_minutes: ["Usual time", "Übliche Dauer"], f_longest: ["Never longer than", "Nie länger als"], h_longest: ["Hard limit. Also warns when anyone leaves the valve open longer.", "Harte Grenze. Warnt auch, wenn jemand anders das Ventil länger offen lässt."], f_pause: ["Pause between waterings", "Pause zwischen zwei Mal"], h_pause: ["Water needs at least 10 minutes to reach the probe.", "Wasser braucht mindestens 10 Minuten bis zum Fühler."], f_max_run: ["Portions in one go, at most", "Portionen am Stück, höchstens"], f_max_day: ["Per day, at most", "Am Tag höchstens"], f_max_days: ["Remind me after days without water", "Erinnern nach Tagen ohne Wasser"], h_max_days: ["0 means never.", "0 heißt nie."],
  f_light: ["Grow light", "Pflanzenlampe"], h_light: ["While it is off the plants sleep, and I advise against watering.", "Ist sie aus, schlafen die Pflanzen, und ich rate vom Gießen ab."], f_latest: ["Better not after", "Besser nicht nach"], f_flow_p: ["Litres per portion", "Liter je Portion"], f_flow_o: ["Litres per minute", "Liter je Minute"], h_flow: ["Measure it once with a jug. 0 means unknown.", "Einmal mit dem Messbecher messen. 0 heißt unbekannt."], f_planting: ["Planting in Blattwächter", "Pflanzung in Blattwächter"], h_planting: ["Then dry soil is reported once, by me, and Blattwächter shows my warnings at the plant. After the harvest this zone goes quiet. With the litres above, every watering goes into its care log.", "Trockene Erde melde dann nur noch ich, und Blattwächter zeigt meine Warnungen an der Pflanze. Nach der Ernte wird diese Zone still. Mit den Litern oben kommt jedes Gießen in ihr Pflegeprotokoll."], f_ai: ["Offer AI advice for this zone", "KI-Rat für diese Zone anbieten"], none: ["none", "keine"],
  cur: ["Now: {a}", "Jetzt: {a}"], notfound: ["Not found in Home Assistant", "In Home Assistant nicht gefunden"], addZoneT: ["New zone", "Neue Zone"], editZoneT: ["Zone settings", "Einstellungen der Zone"],
  f_rain: ["Rain sensor", "Regensensor"], h_rain: ["On, or more than 0, means rain. More exact than the weather.", "An, oder mehr als 0, heißt Regen. Genauer als das Wetter."], f_weather: ["Weather", "Wetter"], h_weather: ["For rain now and in the next 12 hours.", "Für Regen jetzt und in den nächsten 12 Stunden."], f_rain_mm: ["Enough rain from", "Genug Regen ab"], houseT: ["Rain and weather", "Regen und Wetter"], moveT: ["Move to another Home Assistant", "Umzug in ein anderes Home Assistant"], moveP: ["The file holds your zones, limits and the log. After loading it, pick your devices again where names differ.", "Die Datei enthält Zonen, Grenzen und Protokoll. Wähle nach dem Laden deine Geräte neu aus, wo Namen abweichen."], exp: ["Save as file", "Als Datei speichern"], imp: ["Load a file", "Datei laden"], impOk: ["Loaded: {a} zones, {b} waterings.", "Geladen: {a} Zonen, {b} Gießvorgänge."], saved: ["Saved.", "Gespeichert."],
  all: ["Water the garden …", "Garten gießen …"], allT: ["Water the garden", "Garten gießen"], allP: ["One zone after the other, each for its usual time, with {a} min pause in between.", "Eine Zone nach der anderen, jede für ihre übliche Dauer, mit {a} min Pause dazwischen."], allNone: ["Pick at least one zone.", "Wähle mindestens eine Zone."], progress: ["Watering in turn: {a} of {b}", "Gießen der Reihe nach: {a} von {b}"], skipped: ["Skipped", "Übersprungen"],
  pumpOnly: ["Pump only …", "Nur Pumpe …"], pumpT: ["Pump only", "Nur Pumpe"], pumpP: ["For watering with a hose or a can. All valves stay closed. The pump switches off by itself, at the latest after {a} min.", "Zum Gießen mit Schlauch oder Kanne. Alle Ventile bleiben zu. Die Pumpe schaltet von selbst ab, spätestens nach {a} min."], pumpGo: ["Start the pump", "Pumpe starten"], pumpRun: ["{a} is running, {b} min left", "{a} läuft, noch {b} min"],
  days7: ["7 days", "7 Tage"], days30: ["30 days", "30 Tage"], more_s: ["More sensors", "Weitere Sensoren"], outsideC: ["{a} °C outside", "{a} °C draußen"], winterC: ["Winter mode", "Winterpause"], rainedC: ["It rained not long ago", "Es hat vor Kurzem geregnet"],
  frost_soon: ["Frost is coming ({a} °C). Drain the pump and the lines, take in the hoses, close the outside tap.", "Frost kommt ({a} °C). Pumpe und Leitungen entleeren, Schläuche hereinholen, Außenhahn schließen."], frost_do: ["Done, start winter mode", "Erledigt, Winterpause starten"], spring: ["No more frost in sight. Put pump and hoses back, look for frost damage and try each zone once.", "Kein Frost mehr in Sicht. Pumpe und Schläuche wieder anschließen, nach Frostschäden sehen und jede Zone einmal testen."], spring_do: ["Done, start the season", "Erledigt, Saison starten"],
  f_dry_back: ["Let it dry for", "Trocknen lassen"], h_dry_back: ["Hours after a watering in which I advise against the next one. 0 means no.", "So viele Stunden nach dem Gießen rate ich vom nächsten ab. 0 heißt aus."], f_extras: ["More sensors", "Weitere Sensoren"], h_extras: ["Shown on the zone, for example soil temperature or conductivity.", "Werden bei der Zone gezeigt, zum Beispiel Bodentemperatur oder Leitwert."],
  f_rain_both: ["Count rain only when sensor and weather agree (dew can wet a sensor)", "Regen nur zählen, wenn Sensor und Wetter übereinstimmen (Tau macht Sensoren nass)"], f_rain_hold: ["No watering after rain for", "Nach Regen nicht gießen für"], f_outside: ["Outside temperature", "Außentemperatur"], h_outside: ["Empty: from the weather.", "Leer: vom Wetter."], f_frost: ["Frost warning from", "Frostwarnung ab"], f_winter: ["Winter mode: the garden sleeps, no reminders to water it", "Winterpause: Der Garten schläft, keine Erinnerung ans Gießen"], f_between: ["Pause between two zones", "Pause zwischen zwei Zonen"], f_pump_minutes: ["Pump only: usual time", "Nur Pumpe: übliche Dauer"], f_pump_longest: ["Pump only: never longer than", "Nur Pumpe: nie länger als"], runT: ["Pump and watering in turn", "Pumpe und Gießen der Reihe nach"], seasonT: ["Frost and winter", "Frost und Winter"],
  howT: ["How do I …", "Wie geht das …"], meanT: ["What do the readings mean?", "Was bedeuten die Werte?"], warnT: ["What do the warnings mean?", "Was bedeuten die Warnungen?"], causes: ["Possible causes", "Mögliche Ursachen"], todo: ["What helps", "Was hilft"], faceNote: ["The drop on his head shows how things stand: full is good, half full needs a look, almost empty needs you.", "Der Tropfen auf seinem Kopf zeigt, wie es steht: voll ist gut, halb voll braucht einen Blick, fast leer braucht dich."], safeT: ["How I keep it safe", "So bleibt es sicher"],
  safeL: [["I never water on my own. Only you, or an automation you build with my action, can start it.", "Every start checks fault, tank, probe, pause and daily limit. These cannot be overruled.", "A valve is closed by time, checked, and closed again if it did not listen. After a crash I close what I had opened.", "If Home Assistant itself is off, nobody can close a valve. Set an automatic off time in the device too, if it has one."], ["Ich gieße nie von selbst. Nur du, oder eine Automation, die du mit meiner Aktion baust, kann es starten.", "Jeder Start prüft Störung, Tank, Fühler, Pause und Tagesgrenze. Das lässt sich nicht übergehen.", "Ein Ventil schließt nach Zeit, wird geprüft und noch einmal geschlossen, falls es nicht hört. Nach einem Absturz schließe ich, was ich geöffnet hatte.", "Ist Home Assistant selbst aus, kann niemand ein Ventil schließen. Stelle auch im Gerät eine automatische Abschaltzeit ein, falls es eine hat."]],
  guide: ["Full guide", "Ganze Anleitung"], news: ["What is new", "Was ist neu"], bug: ["Report a problem", "Problem melden"], coffee: FAM.TX.coffee, paypal: ["Support via PayPal", "Mit PayPal unterstützen"], keys: ["Keys: ← → switch zone, ? help, Esc close", "Tasten: ← → Zone wechseln, ? Hilfe, Esc schließen"],
};
/* text, what to do */
const WARN = {
  stuck_open: [["The valve or pump does not close", "Close the water by hand. I keep trying every half minute."], ["Ventil oder Pumpe geht nicht zu", "Schließe das Wasser von Hand. Ich versuche es jede halbe Minute weiter."]],
  open_long: [["Water runs longer than your limit", "Press Stop all water, then see what left it open."], ["Wasser läuft länger als deine Grenze", "Drücke Alles Wasser stoppen und sieh nach, was es offen ließ."]],
  pump_idle: [["The pump is on but draws no power", "Check plug, fuse and dry-run protection of the pump."], ["Die Pumpe ist an, braucht aber keinen Strom", "Prüfe Stecker, Sicherung und Trockenlaufschutz der Pumpe."]],
  tank_empty: [["The water tank is empty", "Refill it. Until then nothing is watered from here."], ["Der Wassertank ist leer", "Fülle ihn auf. Bis dahin wird von hier nichts gegossen."]],
  fault: [["The watering device reports a fault", "Look for a blocked hose, a leak or a locked device."], ["Das Gerät meldet eine Störung", "Suche nach verstopftem Schlauch, Leck oder gesperrtem Gerät."]],
  no_effect: [["Watered, but the soil did not get wetter", "See if water really arrives at the plant and if the probe sits deep enough."], ["Gegossen, aber die Erde wurde nicht feuchter", "Sieh nach, ob wirklich Wasser ankommt und ob der Fühler tief genug steckt."]],
  dry: [["Too dry for hours, and nobody watered", "Water now, and check why your automation did not."], ["Seit Stunden zu trocken, und niemand hat gegossen", "Gieße jetzt und prüfe, warum deine Automation es nicht tat."]],
  pump_alone: [["The pump runs while all valves here are closed", "Switch it off, unless it feeds a valve I do not know."], ["Die Pumpe läuft, obwohl alle Ventile hier zu sind", "Schalte sie aus, außer sie versorgt ein Ventil, das ich nicht kenne."]],
  too_many: [["Watered more often today than you allow", "Check the start value and the probe."], ["Heute öfter gegossen, als du erlaubst", "Prüfe Startwert und Fühler."]],
  probe_gone: [["The moisture probe gives no real reading", "Push it back into the soil, check cable and battery."], ["Der Feuchtefühler liefert keinen echten Wert", "Stecke ihn wieder in die Erde, prüfe Kabel und Batterie."]],
  outlet_gone: [["The valve or button does not answer", "Check its power and network."], ["Ventil oder Taster antwortet nicht", "Prüfe Strom und Netzwerk des Geräts."]],
  not_watered: [["No water for more days than you wanted", "Water it, or raise the number of days."], ["Länger kein Wasser, als du wolltest", "Gieße, oder erhöhe die Zahl der Tage."]],
};
const CODE = {
  busy: ["Water is already running here.", "Hier läuft schon Wasser."], pump_busy: ["The pump is busy with another zone.", "Die Pumpe ist mit einer anderen Zone beschäftigt."], too_soon: ["The last watering is too recent.", "Es wurde gerade erst gegossen."], day_max: ["The daily limit is reached.", "Die Tagesgrenze ist erreicht."], no_outlet: ["No valve or button is set.", "Kein Ventil oder Taster eingestellt."], outlet_gone: ["The valve or button does not answer.", "Ventil oder Taster antwortet nicht."], fault: ["The device reports a fault.", "Das Gerät meldet eine Störung."], tank_empty: ["The tank is empty.", "Der Tank ist leer."], probe_gone: ["The probe gives no real reading.", "Der Fühler liefert keinen echten Wert."],
  wet: ["The soil is wet enough.", "Die Erde ist feucht genug."], raining: ["It is raining.", "Es regnet."], rain_soon: ["Rain is expected soon.", "Bald wird Regen erwartet."], light_off: ["The light is off, the plants sleep.", "Das Licht ist aus, die Pflanzen schlafen."], late: ["It is late for watering.", "Es ist spät zum Gießen."],
  too_much: ["More than your limit allows.", "Mehr, als deine Grenze erlaubt."], no_target: ["This needs a probe and a stop value.", "Dafür braucht es Fühler und Stoppwert."], start_stop: ["The start value must be below the stop value.", "Der Startwert muss unter dem Stoppwert liegen."], minutes_longest: ["The usual time is longer than your limit.", "Die übliche Dauer ist länger als deine Grenze."], outlet_pump: ["Valve and pump must be different devices.", "Ventil und Pumpe müssen verschiedene Geräte sein."], outlet_used: ["Another zone already uses this valve or button.", "Eine andere Zone nutzt dieses Ventil oder diesen Taster schon."], too_many_zones: ["There are too many zones.", "Es sind zu viele Zonen."], invalid: ["Something does not fit: {a}", "Etwas passt nicht: {a}"], wrong_file: ["This is not a Wasserwächter file.", "Das ist keine Wasserwächter-Datei."], unauthorized: ["Only administrators may do this.", "Das dürfen nur Administratoren."], no_ai: ["No AI is set up in Home Assistant.", "In Home Assistant ist keine KI eingerichtet."], ai_failed: ["The AI gave no answer. Try again later.", "Die KI hat nicht geantwortet. Versuche es später."], device_error: ["The device did not react.", "Das Gerät hat nicht reagiert."],
  harvested: ["The planting here is harvested.", "Die Pflanzung hier ist geerntet."],
  dry_back: ["The soil should dry a little longer.", "Die Erde soll noch etwas trocknen."], frost: ["It is freezing or close to it.", "Es friert oder ist kurz davor."], winter: ["Winter mode is on. Is the pump connected again?", "Winterpause ist an. Ist die Pumpe wieder angeschlossen?"], rained: ["It rained not long ago.", "Es hat vor Kurzem geregnet."], pump_on: ["The pump is already on.", "Die Pumpe ist schon an."], pump_gone: ["The pump switch does not answer.", "Der Pumpenschalter antwortet nicht."], no_zones: ["There is no garden zone with a valve.", "Es gibt keine Gartenzone mit Ventil."], interrupted: ["interrupted by a restart", "durch Neustart unterbrochen"],
  stopped: ["stopped", "gestoppt"], closed_elsewhere: ["closed by someone else", "von anderer Stelle geschlossen"], not_opened: ["did not open", "ging nicht auf"], not_closed: ["did not close", "ging nicht zu"], max_run: ["limit reached before the target", "Grenze vor dem Ziel erreicht"], other_watering: ["ended: something else watered too", "beendet: etwas anderes goss auch"],
};
/* question, steps, where the button goes: "zone:section", "add", "house", or a Home Assistant path */
const HOW = [
  [["Add a pot or a bed", "Einen Topf oder ein Beet hinzufügen"], [["Tap Add a zone and give it a name.", "Under What waters it, pick the valve, switch or button. Start typing its name and choose from the list.", "Under Soil, pick the probe that sits in this soil and enter when to water and when to stop."], ["Tippe auf Zone hinzufügen und gib ihr einen Namen.", "Wähle unter Was hier gießt Ventil, Schalter oder Taster. Tippe den Anfang des Namens und wähle aus der Liste.", "Wähle unter Erde den Fühler, der in dieser Erde steckt, und trage ein, ab wann gegossen und wann aufgehört wird."]], "add", ["Add a zone", "Zone hinzufügen"]],
  [["Change which sensor or valve is used", "Einen anderen Sensor oder ein anderes Ventil nehmen"], [["Open the zone, then Settings.", "Clear the field and choose another one. Below each field you see what it reads right now."], ["Öffne die Zone, dann Einstellungen.", "Leere das Feld und wähle etwas anderes. Unter jedem Feld steht, was es gerade meldet."]], "zone:water", ["Open the settings", "Einstellungen öffnen"]],
  [["Set when it is too dry", "Einstellen, wann es zu trocken ist"], [["Open the zone, Settings, Soil.", "Water below is your start value, Stop at is wet enough. Watch the chart for a week and adjust."], ["Öffne die Zone, Einstellungen, Erde.", "Gießen unter ist dein Startwert, Aufhören bei heißt feucht genug. Schau eine Woche auf den Verlauf und passe an."]], "zone:soil", ["Open Soil", "Erde öffnen"]],
  [["Water by hand", "Von Hand gießen"], [["Open the zone and tap Water.", "Choose minutes or portions. Reasons against it are listed there.", "Stop all water ends everything at once."], ["Öffne die Zone und tippe auf Gießen.", "Wähle Minuten oder Portionen. Was dagegen spricht, steht dort.", "Alles Wasser stoppen beendet sofort alles."]], "", ""],
  [["Water all garden zones at once", "Alle Gartenzonen auf einmal gießen"], [["On the first page tap Water the garden and pick the zones.", "They run one after the other, each for its usual time. The pause between them is under Settings."], ["Tippe auf der ersten Seite auf Garten gießen und wähle die Zonen.", "Sie laufen nacheinander, jede für ihre übliche Dauer. Die Pause dazwischen steht in den Einstellungen."]], "all", ["Water the garden", "Garten gießen"]],
  [["Use only the pump, for a hose", "Nur die Pumpe nutzen, für den Schlauch"], [["On the first page tap Pump only and choose the minutes. It switches off by itself.", "The button appears once a zone has a pump."], ["Tippe auf der ersten Seite auf Nur Pumpe und wähle die Minuten. Sie schaltet von selbst ab.", "Der Knopf erscheint, sobald eine Zone eine Pumpe hat."]], "pump", ["Pump only", "Nur Pumpe"]],
  [["Prepare for winter", "Den Winter vorbereiten"], [["Pick your weather in Settings. When frost comes, a note on the first page tells you what to do.", "Tap Done and winter mode starts: no reminders for the garden until spring."], ["Wähle in den Einstellungen dein Wetter. Kommt Frost, sagt dir ein Hinweis auf der ersten Seite, was zu tun ist.", "Tippe auf Erledigt, und die Winterpause beginnt: keine Erinnerungen für den Garten bis zum Frühling."]], "house", ["Open settings", "Einstellungen öffnen"]],
  [["Connect a cistern pump", "Eine Zisternenpumpe anschließen"], [["Enter the pump switch in every zone it feeds.", "If the plug measures power, add that too. Then I notice a pump that does not work.", "When watering by hand you can leave the pump out and use mains water."], ["Trage den Pumpenschalter in jeder Zone ein, die sie versorgt.", "Misst die Steckdose die Leistung, trage auch das ein. Dann merke ich, wenn die Pumpe nicht arbeitet.", "Beim Gießen von Hand kannst du die Pumpe weglassen und Leitungswasser nehmen."]], "zone:water", ["Open What waters it", "Was hier gießt öffnen"]],
  [["Take rain into account", "Regen berücksichtigen"], [["Open Settings and pick your weather, and your rain sensor if you have one.", "Zones of the kind Garden then advise against watering when it rains or enough rain is coming."], ["Öffne Einstellungen und wähle dein Wetter und, falls vorhanden, deinen Regensensor.", "Zonen der Art Garten raten dann vom Gießen ab, wenn es regnet oder genug Regen kommt."]], "house", ["Open rain and weather", "Regen und Wetter öffnen"]],
  [["Put a card on a dashboard", "Eine Karte aufs Dashboard legen"], [["Open any dashboard, tap the pencil, then Add card. Search for Wasserwächter.", "Choose a zone and save. The card shows the pot, the curve and the warnings, and administrators can water from it.", "Leave the zone empty and the card lists all zones in short.", "For a garden, leave the zone empty and switch on Panel with watering: every zone gets a Water button, with Water everything, Stop, rain and winter mode."], ["Öffne ein Dashboard, tippe auf den Stift und dann auf Karte hinzufügen. Suche nach Wasserwächter.", "Wähle eine Zone und speichere. Die Karte zeigt Topf, Kurve und Warnungen, und Administratoren können dort gießen.", "Lass die Zone leer, dann zeigt die Karte alle Zonen in Kurzform.", "Für den Garten: Zone leer lassen und Panel mit Gießen einschalten. Jede Zone bekommt einen Knopf zum Gießen, dazu Alles gießen, Stopp, Regen und Winterpause."]], "", ["", ""]],
  [["Get a message on my phone", "Eine Nachricht aufs Handy bekommen"], [["Import the blueprint Wasserwächter - a zone needs attention from the guide and make an automation from it.", "Pick the attention entities of your zones and your phone as the action."], ["Importiere aus der Anleitung den Blueprint „Wasserwächter - a zone needs attention“ und erstelle daraus eine Automation.", "Wähle die Entitäten Aufmerksamkeit deiner Zonen und als Aktion dein Handy."]], "/config/blueprint/dashboard", ["Open blueprints", "Blueprints öffnen"]],
  [["Be asked before watering", "Vor dem Gießen gefragt werden"], [["Import the blueprint Wasserwächter - ask me before watering from the guide.", "On dry days your phone asks once, and one tap waters. Rain, frost and an empty tank are respected."], ["Importiere aus der Anleitung den Blueprint „Wasserwächter - ask me before watering“.", "An trockenen Tagen fragt dein Handy einmal, und ein Tipp gießt. Regen, Frost und leerer Tank werden beachtet."]], "/config/blueprint/dashboard", ["Open blueprints", "Blueprints öffnen"]],
  [["Work together with Blattwächter", "Mit Blattwächter zusammenarbeiten"], [["Open the zone, Settings, More, and choose its planting.", "Dry soil is then reported once, by me. Blattwächter shows my warnings on the page of the plant.", "When you set the planting to Harvested, Drying or Storage, this zone goes quiet."], ["Öffne die Zone, Einstellungen, Mehr, und wähle ihre Pflanzung.", "Trockene Erde melde dann nur noch ich. Blattwächter zeigt meine Warnungen auf der Seite der Pflanze.", "Stellst du die Pflanzung auf Geerntet, Trocknung oder Lagerung, wird diese Zone still."]], "zone:more", ["Open More", "Mehr öffnen"]],
  [["Count litres", "Liter zählen"], [["Let it run into a jug for one minute, or give one portion, and measure.", "Enter the number under More in the zone settings."], ["Lass es eine Minute in einen Messbecher laufen, oder gib eine Portion, und miss nach.", "Trage die Zahl in den Einstellungen der Zone unter Mehr ein."]], "zone:more", ["Open More", "Mehr öffnen"]],
  [["Ask the AI", "Die KI fragen"], [["Open a zone and tap Ask the AI. It reads the values and the last waterings and names one next step.", "No button? Then Home Assistant has no AI yet. Add one, for example OpenAI, Anthropic, Google or Ollama, and choose it under Settings, System, General, AI suggestions."], ["Öffne eine Zone und tippe auf KI fragen. Sie liest die Werte und die letzten Gießvorgänge und nennt einen nächsten Schritt.", "Kein Knopf da? Dann hat Home Assistant noch keine KI. Füge eine hinzu, zum Beispiel OpenAI, Anthropic, Google oder Ollama, und wähle sie unter Einstellungen, System, Allgemein, KI-Vorschläge."]], "/config/general", ["Open general settings", "Allgemeine Einstellungen öffnen"]],
];
const MEAN = [
  ["moisture", [["How much water the soil holds. The scale differs from probe to probe, so compare a probe only with itself.", "Falls slowly: normal use. Falls at once to 0: the probe came out of the soil.", "Note the value when the pot feels light, and use it as your start value."], ["Wie viel Wasser die Erde hält. Die Skala ist bei jedem Fühler anders, vergleiche ihn deshalb nur mit sich selbst.", "Sinkt langsam: normaler Verbrauch. Fällt plötzlich auf 0: Der Fühler ist aus der Erde gerutscht.", "Merke dir den Wert, wenn der Topf leicht wird, und nimm ihn als Startwert."]]],
  ["tank", [["What is left for watering.", "Empty faster than usual: a leak, or a warm week.", "Refill before the weekend, and look for wet spots if it empties overnight."], ["Was zum Gießen noch da ist.", "Schneller leer als sonst: ein Leck oder eine warme Woche.", "Fülle vor dem Wochenende auf und suche nasse Stellen, wenn er über Nacht leer wird."]]],
  ["power", [["Shows whether the pump really works.", "On but close to 0 W: unplugged, blocked, or its own protection has switched it off.", "Compare with the value of a normal watering."], ["Zeigt, ob die Pumpe wirklich arbeitet.", "An, aber fast 0 W: nicht eingesteckt, blockiert oder vom eigenen Schutz abgeschaltet.", "Vergleiche mit dem Wert beim normalen Gießen."]]],
  ["todayN", [["Portions, or waterings of a valve, since midnight, whoever started them.", "Many in one day: start value too high, too little per portion, or a probe in a dry spot.", "Water less often but more thoroughly."], ["Portionen, oder Gießvorgänge eines Ventils, seit Mitternacht, egal wer sie startete.", "Viele an einem Tag: Startwert zu hoch, Portion zu klein oder Fühler an trockener Stelle.", "Lieber seltener, dafür gründlich gießen."]]],
];
const GH = "https://github.com/DanStasiak/wasserwaechter";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const LEVELS = ["poor", "fair", "unknown", "good"];
const FAIRW = new Set(["pump_alone", "too_many", "probe_gone", "outlet_gone", "not_watered"]);
const FIELDS = {
  zone: ["name", "kind"],
  water: ["outlet", "pump", "pump_power", "pump_min_w", "tank", "tank_min", "faults"],
  soil: ["moisture", "start", "stop", "dry_hours", "min_rise", "moisture2", "wet2", "extras"],
  limits: ["minutes", "longest", "pause", "max_run", "max_day", "dry_back", "max_days"],
  follow: ["auto", "start_from", "stop_from", "pause_from", "max_run_from", "max_day_from", "dry_back_from"],
  more: ["flow", "light", "latest", "planting", "ai"],
};
const ENT = {
  outlet: [["button", "input_button", "switch", "valve", "input_boolean"]], pump: [["switch", "input_boolean"]], pump_power: [["sensor"], ["power"]], tank: [["sensor", "binary_sensor", "input_number"]], faults: [["binary_sensor"]],
  moisture: [["sensor", "input_number"], ["moisture", "humidity"]], moisture2: [["sensor", "input_number"], ["moisture", "humidity"]], light: [["light", "switch", "binary_sensor", "input_boolean"]], rain: [["binary_sensor", "sensor"]], weather: [["weather"]], outside: [["sensor", "input_number"], ["temperature"]], auto: [["automation", "input_boolean", "switch"]], ...Object.fromEntries(["start", "stop", "pause", "max_run", "max_day", "dry_back"].map((k) => [k + "_from", [["input_number", "number", "sensor"]]])), extras: [["sensor", "binary_sensor", "light", "switch", "fan", "update", "input_number"], ["temperature", "conductivity", "illuminance", "humidity"]],
};
const UNIT = { start: "%", stop: "%", wet2: "%", min_rise: "%", minutes: "min", longest: "min", pause: "min", dry_hours: "h", max_days: "d", pump_min_w: "W", rain_mm: "mm", flow: "L", dry_back: "h", rain_hold: "h", frost: "°C", between: "min", pump_minutes: "min", pump_longest: "min" };
const RANGE = { start: [1, 99], stop: [1, 99], wet2: [1, 99], min_rise: [0, 50], minutes: [0.5, 240], longest: [1, 240], pause: [10, 1440], dry_hours: [1, 240], max_days: [0, 365], pump_min_w: [0, 5000], tank_min: [0, 100000], max_run: [1, 20], max_day: [1, 100], flow: [0, 1000], rain_mm: [0.1, 100], dry_back: [0, 240], rain_hold: [0, 240], frost: [-20, 15], between: [0, 120], pump_minutes: [1, 240], pump_longest: [1, 240] };
const DEF = { name: "", kind: "pot", outlet: "", pump: "", pump_power: "", pump_min_w: 5, moisture: "", moisture2: "", tank: "", tank_min: 10, faults: [], light: "", start: null, stop: null, wet2: null, pause: 15, max_run: 6, max_day: 8, minutes: 10, longest: 30, latest: "", dry_hours: 6, max_days: 0, min_rise: 3, flow: 0, planting: "", ai: true, dry_back: 0, extras: [], auto: "", start_from: "", stop_from: "", pause_from: "", max_run_from: "", max_day_from: "", dry_back_from: "" };
/* Limits that may live in a helper of your automation */
const FOLLOW = ["start", "stop", "pause", "max_run", "max_day", "dry_back"];
const HOUSE = new Set(["rain", "weather", "outside"]), LISTS = new Set(["faults", "extras"]), CHECKS = new Set(["ai", "rain_both", "winter"]);

const CSS = `:host{--wat:var(--main);--card:var(--surface)}
h2{font-size:19.2px;line-height:1.25;margin:0 0 10px}h3{font-size:16px;margin:14px 0 4px}p{margin:0 0 8px}.muted{color:var(--muted)}.sm{font-size:14.4px}a{color:var(--act)}
.acts{display:flex;gap:8px;flex-wrap:wrap}.btn{border:0;border-radius:999px;min-height:44px;padding:8px 20px;font-weight:700;background:none;color:var(--act);box-shadow:inset 0 0 0 1.5px var(--act);white-space:nowrap}.btn:hover{background:var(--tint)}.btn[disabled]{opacity:.5;cursor:default}
.band .btn{color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.5)}.band .btn:hover{background:rgba(255,255,255,.1)}.btn.go,.band .btn.go{background:var(--act);color:var(--actink);box-shadow:none}.btn.go:hover{filter:brightness(1.08)}.btn.halt,.band .btn.halt{background:#D03B3B;color:#fff;box-shadow:none}.btn.icon{width:40px;min-height:40px;height:40px;padding:0;border-radius:12px;background:var(--tint);color:var(--ink);box-shadow:none}
.card,.zone{background:var(--surface);border-radius:22px;padding:20px 22px;box-shadow:var(--lift),inset 0 0 0 1px var(--line)}.card{margin-top:16px}.bar{display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap;background:var(--tint);border-radius:14px;padding:12px 16px;margin-bottom:14px;box-shadow:inset 5px 0 0 var(--wat)}.bar.bad{box-shadow:inset 5px 0 0 var(--poor)}
.todo{list-style:none;margin:0;padding:0;display:grid;gap:14px}.todo li{display:grid;grid-template-columns:24px 1fr;gap:12px}.todo li>.sico{width:24px;height:24px}.todo b{font-weight:700}.todo button.nm{border:0;background:none;padding:0;text-align:left;font-weight:700;color:var(--act);text-decoration:underline;text-underline-offset:3px}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}.chip{background:var(--tint);border-radius:999px;padding:6px 16px;font-size:14.7px;font-weight:500}
.zones{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:16px}.zone{display:flex;flex-direction:column;gap:10px}.zone.poor{box-shadow:var(--lift),inset 0 0 0 2px var(--poor)}.zone.fair{box-shadow:var(--lift),inset 0 0 0 2px var(--fair)}
.zh{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.zh button{border:0;background:none;padding:0;font:700 20px/1.2 var(--display);text-align:left;flex:1;min-width:0;overflow-wrap:anywhere}.zh button:hover{text-decoration:underline}
.big{font:800 36.8px/1 var(--display);font-variant-numeric:tabular-nums}.big small{font:400 15.2px var(--body);color:var(--muted);margin-left:6px}.meter{position:relative;height:12px;border-radius:6px;background:var(--tint);box-shadow:inset 0 0 0 1px var(--line);margin:4px 0 20px}.meter .fill{position:absolute;inset:0 auto 0 0;border-radius:6px;background:var(--wat)}.meter .mk{position:absolute;top:-3px;width:3px;height:18px;margin-left:-1px;background:var(--ink);border-radius:2px}.meter .lb{position:absolute;top:16px;font-size:12.5px;color:var(--muted);transform:translateX(-50%);white-space:nowrap}
.zone .foot{margin-top:auto;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}.run{color:var(--wat);font-weight:700}
.cols{display:grid;gap:16px}.cols>.card{margin:0;min-width:0}@media(min-width:860px){.cols{grid-template-columns:1fr 1fr}.wide{grid-column:1/-1}}
.vals{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}.val{border:0;text-align:left;border-radius:14px;padding:12px 14px;background:var(--tint);display:flex;flex-direction:column;justify-content:flex-start;width:100%}.val small{display:block;color:var(--muted);font-size:13.6px}.val b{font:800 24px/1.2 var(--display);font-variant-numeric:tabular-nums}.val i{font-style:normal;font-size:13.1px;color:var(--muted);display:block}button.val:hover{box-shadow:inset 0 0 0 1.5px var(--main)}
.seg{display:inline-flex;gap:6px}.seg button{border:0;border-radius:999px;background:none;box-shadow:inset 0 0 0 1.5px var(--line);padding:6px 16px;min-height:40px;font-weight:500}.seg [aria-pressed=true]{background:var(--band);color:#F6FAF2;box-shadow:none}:host(.dark) .seg [aria-pressed=true]{background:var(--hi);color:#10281B}.ch{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}.ch h2{margin:0}
svg.chart{display:block;width:100%;height:220px;touch-action:pan-y}svg.chart text{font-size:12px;fill:var(--muted)}.tip{min-height:22px}
.log{list-style:none;margin:0;padding:0}.log .day{font:700 15.2px var(--display);margin:14px 0 4px}.log .day:first-child{margin-top:0}.log .r{display:grid;grid-template-columns:52px 1fr auto;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.log .r span:last-child{white-space:nowrap;font-variant-numeric:tabular-nums}.warnt{color:var(--poort)}
.wrap dl{margin:0;display:grid;grid-template-columns:1fr auto;gap:8px 14px}.wrap dt{color:var(--muted)}.wrap dd{margin:0;font-weight:700;text-align:right}
dialog{border:0;border-radius:18px;padding:0;width:min(600px,calc(100vw - 24px));max-height:calc(100dvh - 2*max(16px,env(safe-area-inset-top,0px) + 8px,env(safe-area-inset-bottom,0px) + 8px));background:var(--surface);color:var(--ink);overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35)}dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:rgba(8,16,24,.55)}.dh{display:flex;align-items:center;gap:10px;padding:16px 20px 10px}.dh h2{flex:1;margin:0;font-size:20.8px}.db{padding:2px 20px 18px;overflow:auto}.df{display:flex;gap:8px;justify-content:flex-end;padding:12px 20px 16px;border-top:1px solid var(--line);flex-wrap:wrap}.df .btn:first-child:not(:only-child).left{margin-right:auto;color:var(--poort);box-shadow:inset 0 0 0 1.5px var(--poort)}
details{border-top:1px solid var(--line)}summary{padding:12px 0;font-weight:700;cursor:pointer;list-style:none;display:flex;gap:10px;align-items:baseline}summary::-webkit-details-marker{display:none}summary::before{content:"›";font:700 19.2px var(--display)}details[open]>summary::before{transform:rotate(90deg)}details[open]{padding-bottom:12px}details ol{margin:0 0 10px;padding-left:22px}details li{margin-bottom:5px}
.fg{display:grid;gap:14px 12px;grid-template-columns:1fr 1fr}.fl{display:block;min-width:0}.fl.full{grid-column:1/-1}.fl>span{display:block;font-weight:700;font-size:15.2px;margin-bottom:4px}.fl small{display:block;color:var(--muted);margin-top:4px;font-size:13.6px}.fl small.rd{color:var(--goodt);font-weight:600}.fl small.bad{color:var(--poort)}.in{width:100%;min-height:44px;border:1.5px solid var(--line);border-radius:12px;background:var(--bg);padding:8px 12px}.fl>.un,.un{display:flex;align-items:center;gap:8px}.un .in{flex:1;min-width:0}.fl .in+.in{margin-top:6px}@media(max-width:480px){.fg{grid-template-columns:1fr}}
.cb{display:flex;gap:10px;align-items:flex-start;padding:8px 0}.cb input{width:22px;height:22px;flex:none;margin:1px 0 0;accent-color:var(--act)}.msg{color:var(--poort);font-weight:700;flex-basis:100%}.msg.ok{color:var(--goodt)}.why{border-radius:14px;padding:12px 16px;background:var(--tint);margin-bottom:12px}.why ul{margin:4px 0 0;padding-left:20px}.why.hard{box-shadow:inset 5px 0 0 var(--poor)}.why.soft{box-shadow:inset 5px 0 0 var(--fair)}
.faces{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;font-size:13.1px;margin:4px 0 12px}.faces img{height:64px;display:block;margin:0 auto 4px}.links{display:flex;gap:6px 18px;flex-wrap:wrap;margin-top:12px}.press .only-open,.open .only-press{display:none}
.emptyb{text-align:center;padding:34px 20px}.emptyb img{height:150px}.emptyb p{max-width:52ch;margin:10px auto 18px}
.cr{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid var(--line);min-height:56px}.cl{flex:1;min-width:0;text-align:left;border:0;background:none;padding:0}.cs{display:flex;align-items:center;gap:6px}.cv{border:0;background:none;padding:0;min-width:74px;min-height:40px;text-align:center;font:700 19px var(--display);font-variant-numeric:tabular-nums}.cv small{font:500 13.6px var(--body);color:var(--muted)}.cr .btn.icon{font-size:20px}
.sw{border:0;width:52px;height:30px;border-radius:15px;background:var(--unk);padding:3px;flex:none}.sw i{display:block;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s}.sw[aria-checked=true]{background:var(--act)}.sw[aria-checked=true] i{transform:translateX(22px)}
@media(prefers-reduced-motion:no-preference){.run::before{animation:dr 1.2s infinite}}.run::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50% 50% 50% 0;transform:rotate(135deg);background:currentColor;margin-right:8px}@keyframes dr{50%{opacity:.25}}`;

class WasserwaechterPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>${FAM.tokens}${FAM.parts}${CSS}</style><div id="up" class="fupd"></div><div id="m" role="main"></div><dialog id="d"></dialog>`;
    this._bar = new FAM.Bar(this, "wasserwaechter", { help: () => this._help(), lang: () => { this._d.close(); this._upd(); this._render(); } }); this.shadowRoot.querySelector("style").after(this._bar.el);
    this._log = []; this._hist = {}; this._ai = {}; this._range = "48"; this._shown = 12;
    const r = this.shadowRoot;
    r.addEventListener("click", (e) => this._click(e));
    r.addEventListener("input", (e) => this._input(e));
    r.addEventListener("change", (e) => this._changed(e));
    r.addEventListener("submit", (e) => { e.preventDefault(); this._submit(e.target); });
    this._d = r.getElementById("d");
    this._d.addEventListener("close", () => { this._d.innerHTML = ""; });
    this._keys = (e) => this._key(e); this._pop = () => { this._readHash(); this._render(); };
  }
  $(id) { return this.shadowRoot.getElementById(id); }
  set hass(h) { const old = this._hass; this._hass = h; this._bar.hass = h; if (!this._sub && this.isConnected) this._connect(); const s = this._updSig(); if (s !== this._us || !old) { this._us = s; this._upd(); } if (old && old.connected !== h.connected) this._upd(); }
  set panel(p) { this._version = p?.config?.version; }
  set narrow(n) { this.classList.toggle("narrow", !!n); }
  connectedCallback() {
    this.classList.toggle("own", new URLSearchParams(location.search).has("window")); this._readHash();
    window.addEventListener("keydown", this._keys); window.addEventListener("hashchange", this._pop); window.addEventListener("popstate", this._pop);
    this._clock = setInterval(() => this._render(), 30000); if (this._hass) this._connect();
  }
  disconnectedCallback() {
    clearInterval(this._clock); window.removeEventListener("keydown", this._keys); window.removeEventListener("hashchange", this._pop); window.removeEventListener("popstate", this._pop);
    if (this._sub) this._sub.then((f) => f()).catch(() => {}); this._sub = null;
  }
  _connect() {
    this._sub = this._hass.connection.subscribeMessage((d) => { if (d.log) this._log = d.log; this._s = d; this._render(); }, { type: "wasserwaechter/subscribe" });
    this._sub.catch(() => { this._sub = null; });
  }
  _ws(kind, more) { return this._hass.callWS({ type: `wasserwaechter/${kind}`, ...more }); }
  get de() { return FAM.lang(this._hass) === "de"; }
  t(k, a, b) { const v = (T[k] || CODE[k] || [k, k])[this.de ? 1 : 0]; return typeof v === "string" ? v.replace("{a}", a ?? "").replace("{b}", b ?? "") : v; }
  _err(e) { const c = e?.code; return CODE[c] ? this.t(c, String(e.message || "").slice(0, 120)) : this.t("device_error"); }
  n(v, d = 1) { return v == null ? "–" : Number(v).toLocaleString(this.de ? "de" : "en", { maximumFractionDigits: d }); }
  _readHash() { this._sel = decodeURIComponent(location.hash.slice(1)); }
  _open(id) { history.pushState(null, "", location.pathname + location.search + (id ? "#" + encodeURIComponent(id) : "")); this._sel = id; this._shown = 12; this._note = null; this._render(); FAM.top(this); }
  _zone(id = this._sel) { return this._s?.zones.find((z) => z.id === id); }
  face(l) { return `<img class="face" src="/wasserwaechter_static/mascot/${l}.svg" alt="">`; }

  /* ---- update bar ---- */
  _newer(a, b) { const p = (v) => String(v || "").replace(/^v/, "").split(".").map(Number), q = p(a), w = p(b); for (let i = 0; i < 3; i++) if ((q[i] || 0) !== (w[i] || 0)) return (q[i] || 0) > (w[i] || 0); return false; }
  _updEnt() { return Object.values(this._hass?.states || {}).find((s) => s.entity_id.startsWith("update.") && /wasserw(ä|ae|a)chter/i.test(s.entity_id + " " + (s.attributes.title || ""))); }
  _updSig() { const s = this._updEnt(); return s ? [s.state, s.attributes.installed_version, s.attributes.latest_version, s.attributes.in_progress].join() : ""; }
  _upd() {
    let h = ""; const s = this._updEnt(), a = s?.attributes || {}, bar = (x) => `<div class="ubar" role="status">${x}</div>`;
    if (this._hass?.connected === false) h = `<div class="ubar" role="status">${esc(this.t("lost"))}</div>`;
    if (s && this._version && this._hass.user?.is_admin) {
      if (this._newer(a.installed_version, this._version)) h += bar(`<span>${esc(this.t("upRestart", a.installed_version))}</span><button class="btn" data-a="restart">${esc(this.t(this._sure ? "upSure" : "upDo"))}</button>`);
      else if (s.state === "on" && this._newer(a.latest_version, this._version)) h += this._upMsg === "fail" ? bar(esc(this.t("upFail"))) : this._upMsg || a.in_progress ? bar(esc(this.t("upBusy"))) : bar(`<span>${esc(this.t("upReady", String(a.latest_version).replace(/^v/, "")))}</span>${/^https:\/\/github\.com\//.test(a.release_url || "") ? `<a href="${esc(a.release_url)}" target="_blank" rel="noopener noreferrer">${esc(this.t("upNew"))}</a>` : ""}<button class="btn" data-a="update" data-id="${esc(s.entity_id)}">${esc(this.t("upNow"))}</button>`);
    }
    this.$("up").innerHTML = h;
  }

  /* ---- pages ---- */
  _render() {
    if (!this._s) return;
    const m = this.$("m"), act = this.shadowRoot.activeElement, key = act && m.contains(act) ? `[data-a="${act.dataset.a}"]${act.dataset.id ? `[data-id="${CSS_escape(act.dataset.id)}"]` : ""}` : "";
    const z = this._zone();
    this._bar.level(this._s.zones.length ? this._worst() : "neutral");
    m.innerHTML = `${z ? this._zonePage(z) : this._home()}${FAM.foot("wasserwaechter", this.de ? "de" : "en", this._version, this.classList.contains("own") ? "" : `<button class="linkb" data-a="own">${esc(this.t("own"))}</button>`)}</div>`;
    if (key) m.querySelector(key)?.focus({ preventScroll: true });
    if (z?.cfg.moisture) this._chart(z);
  }
  _worst() { const l = LEVELS.find((x) => this._s.zones.some((z) => z.level === x)) || "unknown"; return this._s.notices.length && l !== "poor" ? "fair" : l; }
  _flows() { return !!this._s.program || this._s.zones.some((z) => z.open || z.run || z.pump_on); }
  _valves() { return this._s.zones.filter((z) => !z.press && z.cfg.outlet); }
  _left(run) { return Math.max(0, Math.ceil(run.amount - (Date.now() - new Date(run.started)) / 60000)); }
  _bars() {
    const s = this._s, p = s.program, nm = (id) => this._zone(id)?.cfg.name || id, bar = (x) => `<div class="bar" role="status">${x}</div>`; let h = "";
    if (p) h += bar(`<span class="run">${esc(this.t("progress", p.at + 1, p.order.length))}: ${esc(nm(p.order[p.at]))}</span>`);
    const lp = s.last_program, sk = Object.entries((p || lp)?.skipped || {}); if (sk.length && (p || this._lpSeen !== JSON.stringify(lp))) h += bar(`<span>${esc(this.t("skipped"))}: ${sk.map(([k, c]) => `${esc(nm(k))} (${esc(this.t(c))})`).join(", ")}</span>${p ? "" : `<button class="btn" data-a="seen">${esc(this.t("close"))}</button>`}`);
    for (const x of s.pumps) if (x.run) h += bar(`<span class="run">${esc(this.t("pumpRun", x.name, this._left(x.run)))}</span>`);
    return h;
  }
  _notes() { return this._s.notices.map((n) => `<li>${FAM.icon.fair}<div>${esc(this.t(n, this.n(this._s.low_soon)))}${this._s.can_write ? `<br><button class="btn" style="margin-top:8px" data-a="winter" data-id="${n === "frost_soon" ? 1 : ""}">${esc(this.t(n === "frost_soon" ? "frost_do" : "spring_do"))}</button>` : ""}</div></li>`).join(""); }
  _head(level, title, sub, back) {
    const s = this._s, start = new Date().setHours(0, 0, 0, 0), l = s.zones.reduce((a, z) => a + z.litres_today, 0), fig = (k, v, u = "") => `<div><dt>${esc(k)}</dt><dd>${v}${u ? `<small>${esc(u)}</small>` : ""}</dd></div>`;
    const tally = back || !s.zones.length ? "" : `<dl class="tally">${fig(this.t("zonesN"), s.zones.length)}${fig(this.t("waterN"), this._log.filter((r) => new Date(r.start) >= start).length)}${l ? fig(this.t("litres"), this.n(l), "L") : ""}</dl>`;
    const acts = `${back ? `<button class="btn" data-a="home">← ${esc(this.t("back"))}</button>` : ""}${back || ""}${this._flows() && s.can_write ? `<button class="btn halt" data-a="stop" ${this._halting ? "disabled" : ""}>■ ${esc(this.t(this._halting ? "stopping" : "stop"))}</button>` : ""}${!back && s.can_write ? `${s.zones.length ? `<button class="btn go" data-a="add">${esc(this.t("add"))}</button>` : ""}<button class="btn" data-a="house">${esc(this.t("settings"))}</button>` : ""}`;
    return `<div class="band ${back ? "slim" : ""}"><div class="bin">${this.face(level)}<div class="ti"><h1>${esc(title)}</h1><p class="tagl">${back ? this._badge(level) : esc(this.t("tagl"))}</p><p class="sub" aria-live="polite">${esc(sub)}</p></div>${tally}${acts ? `<div class="acts" style="flex-basis:100%">${acts}</div>` : ""}</div></div><div class="wrap">${this._note ? `<div class="bar ${this._note[0] ? "bad" : ""}" role="status">${esc(this._note[1])}</div>` : ""}`;
  }
  _warns(zs, names) {
    const rows = zs.flatMap((z) => z.warnings.map((w) => [z, w])).sort((a, b) => FAIRW.has(a[1]) - FAIRW.has(b[1]));
    const notes = names ? this._notes() : "";
    if (!rows.length && !notes) return `<p class="muted" style="margin:0">${esc(this.t("nothing"))}</p>`;
    return `<ul class="todo">${notes}${rows.map(([z, w]) => { const [x, y] = WARN[w][this.de ? 1 : 0]; return `<li>${FAM.icon[FAIRW.has(w) ? "fair" : "poor"]}<div>${names ? `<button class="nm" data-a="open" data-id="${esc(z.id)}">${esc(z.cfg.name)}</button>: ` : ""}<b>${esc(x)}.</b><br><span class="muted">${esc(y)}</span></div></li>`; }).join("")}</ul>`;
  }
  _home() {
    const s = this._s, lvl = this._worst();
    if (!s.zones.length) return this._head("neutral", "Wasserwächter", this.t("sub_unknown")) + `<div class="card emptyb"><img src="/wasserwaechter_static/mascot/good.svg" alt=""><h2>${esc(this.t("empty"))}</h2><p>${esc(this.t("emptyText"))}</p>${s.can_write ? `<button class="btn go" data-a="add">${esc(this.t("add"))}</button>` : `<p class="muted">${esc(this.t("emptyRead"))}</p>`}</div>`;
    const chips = [];
    if (s.raining) chips.push(this.t("raining")); else { if (s.rained) chips.push(this.t("rainedC")); if (s.rain_mm) chips.push(this.t("rainmm", this.n(s.rain_mm))); }
    if (s.outside != null) chips.push(this.t("outsideC", this.n(s.outside))); if (s.settings.winter) chips.push(this.t("winterC"));
    const idle = s.can_write && !s.program && !s.pumps.some((x) => x.run), act = [idle && this._valves().length > 1 ? `<button class="btn ${s.settings.winter ? "" : "go"}" data-a="all">${esc(this.t("all"))}</button>` : "", idle && s.pumps.some((x) => !x.on) ? `<button class="btn" data-a="pump">${esc(this.t("pumpOnly"))}</button>` : ""].join("");
    return this._head(lvl === "good" ? "good" : lvl, "Wasserwächter", this.t("sub_" + lvl)) + this._bars() + (act ? `<div class="acts" style="margin-bottom:16px">${act}</div>` : "") + (lvl === "good" ? "" : `<section class="card" style="margin:0 0 16px"><h2>${esc(this.t("donow"))}</h2>${this._warns(s.zones, true)}</section>`) + `${chips.length ? `<div class="chips">${chips.map((c) => `<span class="chip">${esc(c)}</span>`).join("")}</div>` : ""}
      <div class="zones">${s.zones.map((z) => this._card(z)).join("")}</div>
      <section class="card"><h2>${esc(this.t("log"))}</h2>${this._logList(this._log, true)}</section>`;
  }
  _badge(l) { return `<span class="fbad b-${l}">${esc(this.t(l))}</span>`; }
  _meter(z) {
    const c = z.cfg, mk = (v) => (v ? `<span class="mk" style="left:${v}%"></span><span class="lb" style="left:${v}%">${this.n(v)}</span>` : "");
    return `<div class="meter" role="img" aria-label="${esc(this.t("moisture"))} ${this.n(z.moisture)} %"><span class="fill" style="width:${z.moisture ?? 0}%"></span>${mk(c.start)}${mk(c.stop)}</div>`;
  }
  _advice(z) {
    const c = z.cfg, v = z.moisture;
    if (z.warnings.length) return WARN[z.warnings[0]][this.de ? 1 : 0][0] + ".";
    if (z.rest) return this.t("adv_rest");
    if (v == null) return this.t(c.moisture ? "adv_wait" : "adv_none");
    if (c.start && v < c.start) return this.t(z.soft.includes("rain_soon") || z.soft.includes("raining") ? "adv_rain" : "adv_soon");
    const text = this.t(c.stop && v >= c.stop ? "adv_wet" : "adv_ok"); return z.dry_at ? `${text} ${this.t("dryIn", this._until(z.dry_at))}` : text;
  }
  _until(x) { const h = Math.max(1, Math.round((new Date(x) - Date.now()) / 3600000)); return h < 36 ? this.t("hours", h) : this.t("days", this.n(Math.round(h / 12) / 2)); }
  /* The dry limit of the linked planting, from the attention entity of Blattwächter (docs/FAMILY.md). Any integration or template may fill that attribute, so only a real number counts. */
  _line(planting) { const s = planting && Object.values(this._hass.states).find((x) => x.attributes.guardian === "blattwaechter" && x.attributes.planting === planting); const v = s?.attributes?.water_line; return typeof v === "number" && v > 0 && v <= 100 ? v : null; }
  _runText(z) {
    const r = z.run; if (!r) return z.open ? this.t("running") : "";
    if (z.press) return `${this.t("running")} · ${this.t("turn", r.done)}${r.amount ? ` / ${r.amount}` : z.cfg.stop ? ` · ${this.t("upTo", this.n(z.cfg.stop))}` : ""}`;
    return `${this.t("running")} · ${this.t("leftMin", this._left(r))}`;
  }
  _amount(r) { const a = r.presses ? (r.presses === 1 ? this.t("portion1") : this.t("portions", r.presses)) : r.end ? (r.minutes < 1 ? `${Math.round((new Date(r.end) - new Date(r.start)) / 1000)} s` : `${this.n(r.minutes)} min`) : this.t("running"); return a + (r.litres ? ` · ${this.n(r.litres, 2)} L` : ""); }
  _ago(x) { const m = Math.round((Date.now() - new Date(x)) / 60000); return m < 2 ? this.t("now") : m < 90 ? this.t("mAgo", m) : m < 2880 ? this.t("hAgo", Math.round(m / 60)) : this.t("dAgo", Math.round(m / 1440)); }
  _last(z) { for (let i = this._log.length - 1; i >= 0; i--) if (this._log[i].zone === z.id) return this._log[i]; return null; }
  _card(z) {
    const run = this._runText(z), r = this._last(z);
    return `<article class="zone ${z.level}"><div class="zh"><button data-a="open" data-id="${esc(z.id)}">${esc(z.cfg.name)}</button>${this._badge(z.level)}</div>${z.cfg.moisture ? `<div class="big">${this.n(z.moisture, 0)}<small>% ${esc(this.t("moisture"))}</small></div>${this._meter(z)}` : ""}
      <div>${run ? `<span class="run">${esc(run)}</span>` : esc(this._advice(z))}</div><div class="foot"><span class="sm muted">${r ? `${esc(this.t("last"))}: ${esc(this._ago(r.end || r.start))}, ${esc(this._amount(r))}` : esc(this.t("never"))}</span>${this._s.can_write && z.cfg.outlet && !run ? `<button class="btn" data-a="water" data-id="${esc(z.id)}">${esc(this.t("waterDots"))}</button>` : ""}</div></article>`;
  }
  _logList(rows, names) {
    if (!rows.length) return `<p class="muted" style="margin:0">${esc(this.t("logEmpty"))}</p>`;
    const loc = this.de ? "de" : "en-GB", name = (id) => (id === "hose" ? this.t("pumpT") : this._zone(id)?.cfg.name || id); let day = "";
    const all = [...rows].reverse(), html = all.slice(0, this._shown).map((r) => {
      const d = new Date(r.start), k = d.toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" }), head = k !== day ? `<li class="day">${esc(k)}</li>` : ""; day = k;
      const bits = [this._amount(r), this.t(r.by === "manual" ? "manual" : "other")]; if (r.note) bits.push(this.t(r.note));
      const m = r.before != null && r.after != null ? `${this.n(r.before, 0)} → ${this.n(r.after, 0)} %` : "";
      return `${head}<li class="r"><span class="muted">${d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" })}</span><span>${names ? `<b>${esc(name(r.zone))}</b> · ` : ""}${esc(bits.join(" · "))}${r.result === "no_effect" ? ` · <span class="warnt">${esc(this.t("noeff"))}</span>` : !r.result && r.end && this._zone(r.zone)?.cfg.moisture ? ` · <span class="muted">${esc(this.t("pending"))}</span>` : ""}</span><span>${m}</span></li>`;
    }).join("");
    return `<ul class="log">${html}</ul>${all.length > this._shown ? `<button class="btn" style="margin-top:10px" data-a="more">${esc(this.t("more"))}</button>` : ""}`;
  }
  /* The values of the automation behind this zone, changed with the rights of the person who looks. */
  _ctl(z) {
    const c = z.cfg, S = this._hass.states, rows = [], b = (a, id, t, x) => `<button class="btn icon" data-a="${a}" data-id="${esc(id)}" aria-label="${esc(t)}">${x}</button>`;
    if (c.auto && S[c.auto]) { const on = S[c.auto].state === "on"; rows.push(`<div class="cr"><button class="cl" data-a="info" data-id="${esc(c.auto)}">${esc(this.t("auto"))}</button><button class="sw" role="switch" aria-checked="${on}" aria-label="${esc(this.t("auto"))}" data-a="flip" data-id="${esc(c.auto)}"><i></i></button></div>`); }
    for (const k of FOLLOW) {
      const id = c[k + "_from"], s = id && S[id]; if (!s) continue; const l = this.t("f_" + k), v = `<button class="cv" data-a="info" data-id="${esc(id)}">${Number.isNaN(parseFloat(s.state)) ? "–" : this.n(parseFloat(s.state))}<small>${esc(UNIT[k] ? " " + UNIT[k] : "")}</small></button>`;
      rows.push(`<div class="cr"><span class="cl">${esc(l)}</span>${/^(input_)?number\./.test(id) ? `<span class="cs">${b("dec", id, `${this.t("less")}: ${l}`, "−")}${v}${b("inc", id, `${this.t("moreV")}: ${l}`, "+")}</span>` : v}</div>`);
    }
    return rows.join("");
  }
  async _step(id, up) {
    const s = this._hass.states[id], a = s?.attributes || {}, step = Number(a.step) || 1, now = this._pend?.[id] ?? parseFloat(s?.state); if (Number.isNaN(now)) return;
    const v = Math.min(a.max ?? 1e9, Math.max(a.min ?? 0, Math.round((now + (up ? step : -step)) / step) * step)); (this._pend ||= {})[id] = v;
    const el = [...this.shadowRoot.querySelectorAll(".cv")].find((x) => x.dataset.id === id); if (el) el.firstChild.textContent = this.n(v);
    clearTimeout(this._pt?.[id]); (this._pt ||= {})[id] = setTimeout(async () => { try { await this._hass.callService(id.split(".")[0], "set_value", { entity_id: id, value: Number(v.toFixed(4)) }); } catch (x) { this._flash(true, this._err(x)); } setTimeout(() => { delete this._pend[id]; this._render(); }, 700); }, 500);
  }
  _vals(z, only) {
    const c = z.cfg, val = (e, l, v, x = "") => (e ? `<button class="val" data-a="info" data-id="${esc(e)}">` : `<div class="val">`) + `<small>${esc(l)}</small><b>${v}</b><i>${esc(x)}</i>` + (e ? "</button>" : "</div>");
    const vals = [];
    if (c.moisture) vals.push(val(c.moisture, this.t("moisture"), `${this.n(z.moisture, 0)} %`));
    if (c.moisture2) vals.push(val(c.moisture2, this.t("moisture2"), `${this.n(z.moisture2, 0)} %`));
    if (c.tank) vals.push(val(c.tank, this.t("tank"), z.tank != null ? this.n(z.tank) + esc(" " + (this._hass.states[c.tank]?.attributes.unit_of_measurement || "")) : esc(this.t(z.tank_empty ? "tankEmpty" : "tankOk")), z.tank != null && z.tank_empty ? this.t("tankEmpty") : ""));
    if (c.pump_power) vals.push(val(c.pump_power, this.t("power"), `${this.n(z.power, 0)} W`));
    vals.push(val("", this.t("todayN"), z.today + " ×", this.t("of", c.max_day))); if (c.flow) vals.push(val("", this.t("litres"), this.n(z.litres_today, 2) + " L"));
    for (const [k, d] of [["days7", z.week], ["days30", z.month]]) vals.push(val("", this.t(k), (z.press ? d.presses : d.count) + " ×", d.litres ? `${this.n(d.litres)} L` : d.minutes ? `${this.n(d.minutes, 0)} min` : ""));
    if (only) vals.length = 0;
    for (const e of c.extras) { const x = this._hass.states[e]; vals.push(val(e, x?.attributes.friendly_name || e, esc(x ? (this._hass.formatEntityState ? this._hass.formatEntityState(x) : x.state) : "–"))); }
    return vals.join("");
  }
  _zonePage(z) {
    const c = z.cfg, w = this._s.can_write, run = this._runText(z), ai = this._ai[z.id], ctl = this._ctl(z);
    const lim = [c.start && [this.t("start"), `${this.n(c.start)} %`], c.stop && [this.t("stopAt"), `${this.n(c.stop)} %`], ...(z.press ? [[this.t("f_max_run"), c.max_run]] : [[this.t("f_minutes"), `${this.n(c.minutes)} min`], [this.t("f_longest"), `${this.n(c.longest)} min`]]), [this.t("f_max_day"), c.max_day], [this.t("f_pause"), `${this.n(c.pause)} min`], c.dry_back && [this.t("f_dry_back"), `${this.n(c.dry_back)} h`], c.latest && [this.t("f_latest"), c.latest]].filter(Boolean);
    const zacts = `${w && c.outlet && !run ? `<button class="btn go" data-a="water" data-id="${esc(z.id)}">${esc(this.t("waterDots"))}</button>` : ""}${w && this._s.ai && c.ai ? `<button class="btn" data-a="ai" data-id="${esc(z.id)}" ${ai?.busy ? "disabled" : ""}>${esc(this.t(ai?.busy ? "aiBusy" : "askAi"))}</button>` : ""}${w ? `<button class="btn" data-a="edit" data-id="${esc(z.id)}">${esc(this.t("settings"))}</button>` : ""} `;
    return this._head(z.level, c.name, run || this._advice(z), zacts) + `<div class="cols">${z.warnings.length ? `<section class="card wide"><h2>${esc(this.t("donow"))}</h2>${this._warns([z])}</section>` : ""}${z.rest ? `<section class="card wide"><h2>${esc(this.t("restT"))}</h2><p>${esc(this.t("restP"))}</p><p style="margin:0">${esc(this.t("restN"))}</p>${w ? `<p style="margin:10px 0 0"><button class="btn" data-a="edit" data-id="${esc(z.id)}">${esc(this.t("settings"))}</button></p>` : ""}</section>` : ""}${ai && !ai.busy ? `<section class="card wide" aria-live="polite"><h2>${esc(this.t("askAi"))}</h2>${ai.fail ? `<p>${esc(ai.fail)}</p>` : `<p>${esc(ai.text)}</p>${ai.tip ? `<p><b>${esc(this.t("aiTip"))}:</b> ${esc(ai.tip)}</p>` : ""}<p class="muted sm" style="margin:0">${esc(this.t("aiBy"))}</p>`}</section>` : ""}
      ${c.moisture ? `<section class="card wide"><div class="ch"><h2>${esc(this.t("chart"))}</h2><div class="seg">${["48", "14"].map((r) => `<button data-a="range" data-id="${r}" aria-pressed="${r === this._range}">${esc(this.t(r === "48" ? "h48" : "d14"))}</button>`).join("")}</div></div><div id="ch" style="min-height:220px"></div><p class="sm muted tip" id="tip" style="margin:6px 0 0">${esc(this.t("drops"))}</p></section>` : ""}
      <section class="card"><h2>${esc(this.t("readings"))}</h2><div class="vals">${this._vals(z)}</div></section>${ctl ? `<section class="card"><h2>${esc(this.t("ctl"))}</h2><p class="sm muted">${esc(this.t("ctlP"))}</p>${ctl}</section>` : ""}<section class="card"><h2>${esc(this.t("limits"))}</h2><dl>${lim.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>${this._line(c.planting) && this._line(c.planting) !== c.start ? `<p class="sm muted" style="margin:10px 0 0">${esc(this.t("lineDiff", this.n(this._line(c.planting))))}</p>` : ""}</section>
      <section class="card wide"><h2>${esc(this.t("log"))}</h2>${this._logList(this._log.filter((r) => r.zone === z.id))}</section></div>`;
  }

  /* ---- chart ---- */
  async _chart(z) {
    const id = z.cfg.moisture, key = id + this._range, h = this._hist[key];
    if (h) this._draw(z, h.pts); else this.$("ch").innerHTML = `<p class="muted">${esc(this.t("loading"))}</p>`;
    if (this._hbusy === key || (h && Date.now() - h.at < 120000)) return;
    this._hbusy = key; let pts = [];
    const start = new Date(Date.now() - (this._range === "48" ? 48 : 336) * 3600000).toISOString();
    try {
      if (this._range === "14") pts = ((await this._hass.callWS({ type: "recorder/statistics_during_period", start_time: start, statistic_ids: [id], period: "hour", types: ["mean"] }))[id] || []).map((r) => [r.start, r.mean]);
      if (!pts.length) pts = ((await this._hass.callWS({ type: "history/history_during_period", start_time: start, entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false }))[id] || []).map((r) => [(r.lu ?? r.lc) * 1000, parseFloat(r.s)]);
    } catch (e) { pts = []; }
    this._hbusy = ""; this._hist[key] = { at: Date.now(), pts: pts.map((p) => (p[1] > 0 && p[1] < 100 ? p : [p[0], null])) };
    const now = this._zone(); if (now?.cfg.moisture === id) this._draw(now, this._hist[key].pts);
  }
  _draw(z, pts) {
    const el = this.$("ch"); if (!el) return; const c = z.cfg, vals = pts.map((p) => p[1]).filter((v) => v != null);
    if (!vals.length) { el.innerHTML = `<p class="muted">${esc(this.t("nohist"))}</p>`; return; }
    const W = Math.max(280, el.clientWidth), H = 220, L = 34, B = 22, now = Date.now(), t0 = now - (this._range === "48" ? 48 : 336) * 3600000;
    const lo = Math.max(0, Math.floor((Math.min(...vals, c.start || 100) - 5) / 10) * 10), hi = Math.min(100, Math.ceil((Math.max(...vals, c.stop || 0) + 5) / 10) * 10);
    const x = (t) => L + ((t - t0) / (now - t0)) * (W - L - 6), y = (v) => 8 + ((hi - v) / (hi - lo)) * (H - B - 8);
    let d = "", pen = false; for (const [t, v] of pts) { if (v == null) { pen = false; continue; } d += `${pen ? "L" : "M"}${x(Math.max(t, t0)).toFixed(1)} ${y(v).toFixed(1)}`; pen = true; } if (pen) d += `L${x(now).toFixed(1)} ${y(vals[vals.length - 1]).toFixed(1)}`;
    const step = hi - lo > 50 ? 20 : 10, loc = this.de ? "de" : "en-GB"; let g = ""; for (let v = lo; v <= hi; v += step) g += `<line x1="${L}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".13"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
    const day = new Date(t0); day.setHours(24, 0, 0, 0); const every = this._range === "48" ? 1 : W < 520 ? 3 : 2; let i = 0;
    for (; day < now; day.setDate(day.getDate() + 1), i++) if (i % every === 0 && x(+day) < W - 40) g += `<line x1="${x(+day)}" x2="${x(+day)}" y1="8" y2="${H - B}" stroke="currentColor" opacity=".13"/><text x="${x(+day) + 4}" y="${H - 6}">${esc(day.toLocaleDateString(loc, { weekday: "short", day: "numeric" }))}</text>`;
    const rows = this._log.filter((r) => r.zone === z.id && new Date(r.start) >= t0);
    el.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(this.t("chart"))}">${c.start && c.stop ? `<rect x="${L}" width="${W - L - 6}" y="${y(c.stop)}" height="${y(c.start) - y(c.stop)}" fill="var(--good)" opacity=".14"/>` : ""}${g}${rows.map((r) => `<line x1="${x(+new Date(r.start))}" x2="${x(+new Date(r.start))}" y1="8" y2="${H - B}" stroke="var(--wat)" stroke-width="2" stroke-dasharray="3 3" opacity=".8"/>`).join("")}<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><line id="cur" y1="8" y2="${H - B}" stroke="currentColor" opacity="0"/></svg>`;
    const svg = el.firstChild; svg.onpointermove = (e) => {
      const b = svg.getBoundingClientRect(), t = t0 + ((((e.clientX - b.left) * W) / b.width - L) / (W - L - 6)) * (now - t0); let p = null; for (const q of pts) if (q[1] != null && q[0] <= t) p = q; if (!p) return;
      const r = rows.find((q) => Math.abs(new Date(q.start) - t) < (now - t0) / 60), cur = svg.querySelector("#cur"); cur.setAttribute("x1", x(t)); cur.setAttribute("x2", x(t)); cur.setAttribute("opacity", ".5");
      this.$("tip").textContent = `${new Date(t).toLocaleString(loc, { weekday: "short", hour: "2-digit", minute: "2-digit" })}: ${this.n(p[1])} %${r ? ` · ${this.t("water")}: ${this._amount(r)}` : ""}`;
    };
    svg.onpointerleave = () => { svg.querySelector("#cur").setAttribute("opacity", "0"); const q = this.$("tip"); if (q) q.textContent = this.t("drops"); };
  }

  /* ---- dialogs ---- */
  _dlg(title, body, foot, form) {
    const top = `<div class="dh"><h2 id="dt">${esc(title)}</h2><button type="button" class="btn icon" data-a="close" aria-label="${esc(this.t("close"))}">✕</button></div>`;
    const x = `${top}<div class="db">${body}</div>${foot ? `<div class="df">${foot}</div>` : ""}`;
    this._d.innerHTML = form ? `<form data-form="${form}" novalidate style="display:contents">${x}</form>` : x;
    this._d.setAttribute("aria-labelledby", "dt"); if (!this._d.open) this._d.showModal(); this._d.querySelector(".db").scrollTop = 0;
  }
  _say(text, ok) { const f = this._d.querySelector(".df"); if (!f) return; let m = f.querySelector(".msg"); if (!m) { m = document.createElement("div"); m.setAttribute("role", "alert"); f.prepend(m); } m.className = "msg" + (ok ? " ok" : ""); m.textContent = text; }
  _reading(id) { if (!id) return ""; const s = this._hass.states[id]; if (!s) return `<small class="bad">${esc(this.t("notfound"))}</small>`; const v = s.entity_id.includes("button.") ? s.attributes.friendly_name || id : (this._hass.formatEntityState ? this._hass.formatEntityState(s) : s.state); return `<small class="rd">${esc(this.t("cur", v))}</small>`; }
  _choices(k) {
    const [doms, cls] = ENT[k], all = Object.values(this._hass.states).filter((s) => doms.includes(s.entity_id.split(".")[0])), fit = (s) => !cls || cls.includes(s.attributes.device_class) || s.entity_id.startsWith("input_number.");
    return all.sort((a, b) => fit(b) - fit(a) || a.entity_id.localeCompare(b.entity_id)).slice(0, 1500).map((s) => `<option value="${esc(s.entity_id)}">${esc(s.attributes.friendly_name || "")}</option>`).join("");
  }
  _field(k, v, cls = "") {
    if (k.endsWith("_from")) return `<label class="fl full"><span>${esc(this.t("f_" + k.slice(0, -5)))}</span>${this._ent(k, v)}<span class="now" style="margin:0">${this._reading(v)}</span></label>`;
    const help = T["h_" + k] ? `<small>${esc(this.t("h_" + k))}</small>` : "", lab = (l = this.t("f_" + k)) => `<span>${esc(l)}</span>`;
    if (k === "kind") return `<label class="fl">${lab()}<select class="in" name="kind">${["pot", "garden"].map((o) => `<option value="${o}" ${o === v ? "selected" : ""}>${esc(this.t("k_" + o))}</option>`).join("")}</select></label>`;
    if (CHECKS.has(k)) return `<label class="cb fl full"><input type="checkbox" name="${k}" ${v ? "checked" : ""}><span style="font-weight:400;margin:0">${esc(this.t("f_" + k))}</span></label>`;
    if (k === "name") return `<label class="fl">${lab()}<input class="in" name="name" maxlength="60" value="${esc(v)}" autocomplete="off"></label>`;
    if (k === "latest") return `<label class="fl">${lab()}<input class="in" type="time" name="latest" value="${esc(v)}"></label>`;
    if (k === "planting") {
      const all = Object.values(this._hass.states).filter((s) => s.attributes.planting && "judged_on" in s.attributes); if (!all.length && !v) return "";
      return `<label class="fl full">${lab()}<select class="in" name="planting"><option value="">${esc(this.t("none"))}</option>${[...new Map([...(v ? [[v, v]] : []), ...all.map((s) => [s.attributes.planting, s.attributes.friendly_name || s.attributes.planting])])].map(([a, b]) => `<option value="${esc(a)}" ${a === v ? "selected" : ""}>${esc(b)}</option>`).join("")}</select>${help}</label>`;
    }
    if (LISTS.has(k)) return `<div class="fl full" role="group" aria-label="${esc(this.t("f_" + k))}">${lab()}${[...v, ""].map((x) => this._ent(k, x)).join("")}${help}</div>`;
    if (ENT[k]) return `<label class="fl full">${lab()}${this._ent(k, v)}<span class="now" style="margin:0">${this._reading(v)}</span>${help}</label>`;
    const [a, b] = RANGE[k];
    const flow = k === "flow" ? `<span class="only-press">${esc(this.t("f_flow_p"))}</span><span class="only-open">${esc(this.t("f_flow_o"))}</span>` : lab();
    return `<label class="fl ${cls}">${flow}<span class="un" style="font-weight:400;margin:0">${this._num(k, a, b, v, k === "max_run" || k === "max_day" ? "data-whole=1" : "")}${UNIT[k] || ""}</span>${help}</label>${k === "start" ? `<div class="fl full" id="line" hidden></div>` : ""}`;
  }
  _lineHint() {
    const f = this._d.querySelector("form"), box = this._d.querySelector("#line"); if (!box) return;
    const l = this._line(f.planting?.value), on = l && numOf(f.start) !== l; box.hidden = !on;
    box.innerHTML = on ? `<button type="button" class="btn" data-a="line" data-id="${esc(l)}">${esc(this.t("lineTake", this.n(l)))}</button>` : "";
  }
  _num(k, a, b, v, extra = "") { return `<input class="in" inputmode="${a < 0 ? "text" : "decimal"}" autocomplete="off" data-num name="${k}" data-min="${a}" data-max="${b}" value="${v == null ? "" : this.de ? String(v).replace(".", ",") : v}" ${extra}>`; }
  _numBad(i) {
    const v = numOf(i), a = +i.dataset.min, b = +i.dataset.max, bad = v !== null && !(v >= a && v <= b && (!i.dataset.whole || Number.isInteger(v)));
    i.setCustomValidity(bad ? this.t(i.dataset.whole ? "numWhole" : "numRange", this.n(a), this.n(b)) : ""); if (bad) i.addEventListener("input", () => i.setCustomValidity(""), { once: true }); return bad;
  }
  _ent(k, v) { return `<input class="in" name="${k}" list="l-${k}" value="${esc(v)}" placeholder="${ENT[k][0][0]}. …" autocomplete="off" spellcheck="false" autocapitalize="off" ${LISTS.has(k) ? `aria-label="${esc(this.t("f_" + k))}"` : ""}>`; }
  _zoneForm(id, sec) {
    const c = { ...DEF, ...(id ? this._zone(id).cfg : {}) }, only = { minutes: "only-open", longest: "only-open", max_run: "only-press" }; this._edit = id; this._sure2 = false;
    const lists = Object.keys(ENT).filter((k) => !HOUSE.has(k)).map((k) => `<datalist id="l-${k}">${this._choices(k)}</datalist>`).join("");
    const body = Object.entries(FIELDS).map(([s, ks], i) => `<details data-s="${s}" ${(sec ? s === sec : id ? i < 1 : i < 3) ? "open" : ""}><summary>${esc(this.t("s_" + s))}</summary>${s === "follow" ? `<p class="sm muted">${esc(this.t("h_follow"))}</p>` : ""}<div class="fg">${ks.map((k) => this._field(k, c[k], only[k])).join("")}</div></details>`).join("");
    this._dlg(this.t(id ? "editZoneT" : "addZoneT"), body + lists, `${id ? `<button type="button" class="btn left" data-a="del">${esc(this.t("del"))}</button>` : ""}<button type="button" class="btn" data-a="close">${esc(this.t("cancel"))}</button><button class="btn go">${esc(this.t("save"))}</button>`, "zone");
    this._press(); this._lineHint(); if (sec) this._d.querySelector(`[data-s="${sec}"]`)?.scrollIntoView({ block: "start" }); else if (!id) this._d.querySelector("[name=name]").focus();
  }
  _press() { const f = this._d.querySelector("form"), v = f?.outlet?.value || ""; if (!f?.outlet) return; const b = /^(input_)?button\./.test(v); f.classList.toggle("press", b); f.classList.toggle("open", !b); }
  _houseForm() {
    const c = this._s.settings;
    const part = (t, ks) => `<h2 style="margin-top:20px">${esc(this.t(t))}</h2><div class="fg">${ks.map((k) => this._field(k, c[k])).join("")}</div>`;
    this._dlg(this.t("settings"), `${part("houseT", ["rain", "weather", "rain_both", "rain_mm", "rain_hold"])}${part("runT", ["between", "pump_minutes", "pump_longest"])}${part("seasonT", ["outside", "frost", "winter"])}${[...HOUSE].map((k) => `<datalist id="l-${k}">${this._choices(k)}</datalist>`).join("")}<h2 style="margin-top:22px">${esc(this.t("moveT"))}</h2><p>${esc(this.t("moveP"))}</p><div class="acts"><button type="button" class="btn" data-a="export">${esc(this.t("exp"))}</button><button type="button" class="btn" data-a="import">${esc(this.t("imp"))}</button><input type="file" id="file" accept=".json,application/json" hidden></div>`, `<button type="button" class="btn" data-a="close">${esc(this.t("cancel"))}</button><button class="btn go">${esc(this.t("save"))}</button>`, "house");
  }
  _waterForm(id) {
    const z = this._zone(id), c = z.cfg; this._edit = id; const list = (k, cls, title) => (z[k].length ? `<div class="why ${cls}"><b>${esc(this.t(title))}</b><ul>${z[k].map((x) => `<li>${esc(this.t(x))}</li>`).join("")}</ul></div>` : "");
    const can = !z.hard.length, target = z.press && c.stop && c.moisture;
    const amount = z.press
      ? `<label class="fl"><span>${esc(this.t("amountPort"))}</span><select class="in" name="amount">${target ? `<option value="0">${esc(this.t("target", this.n(c.stop), c.max_run))}</option>` : ""}${Array.from({ length: c.max_run }, (_, i) => `<option value="${i + 1}" ${i ? "" : "selected"}>${i + 1}</option>`).join("")}</select></label><p class="sm muted" style="margin-top:10px">${esc(this.t("safePress", this.n(c.pause)))}</p>`
      : `<label class="fl"><span>${esc(this.t("amountMin"))}</span><span class="un" style="font-weight:400;margin:0">${this._num("amount", 0.5, c.longest, c.minutes)}min</span></label><p class="sm muted" style="margin-top:10px">${esc(this.t("safeOpen", this.n(c.longest)))}</p>`;
    this._dlg(`${c.name}: ${this.t("water")}`, list("hard", "hard", "cannot") + (can ? list("soft", "soft", "careful") + amount + (c.pump && !z.press ? `<label class="cb"><input type="checkbox" name="pump" checked><span>${esc(this.t("usePump"))}</span></label>` : "") + (z.soft.length ? `<label class="cb"><input type="checkbox" name="sure"><span>${esc(this.t("sure"))}</span></label>` : "") : ""), `<button type="button" class="btn" data-a="close">${esc(this.t(can ? "cancel" : "close"))}</button>${can ? `<button class="btn go" ${z.soft.length ? "disabled" : ""}>${esc(this.t("waterNow"))}</button>` : ""}`, "water");
  }
  _allForm() {
    const zs = this._valves(), garden = zs.filter((z) => z.cfg.kind === "garden"), pre = garden.length ? garden : zs, pump = zs.some((z) => z.cfg.pump);
    this._dlg(this.t("allT"), `<p>${esc(this.t("allP", this.n(this._s.settings.between)))}</p>${zs.map((z) => { const why = [...z.hard, ...z.soft]; return `<label class="cb"><input type="checkbox" name="zones" value="${esc(z.id)}" ${pre.includes(z) && !z.hard.length ? "checked" : ""}><span><b>${esc(z.cfg.name)}</b> · ${this.n(z.cfg.minutes)} min${why.length ? `<br><small class="${z.hard.length ? "warnt" : "muted"}">${why.map((x) => esc(this.t(x))).join(" ")}</small>` : ""}</span></label>`; }).join("")}${pump ? `<label class="cb" style="border-top:1px solid var(--line)"><input type="checkbox" name="pump" checked><span>${esc(this.t("usePump"))}</span></label>` : ""}<label class="cb" id="surebox"><input type="checkbox" name="sure"><span>${esc(this.t("sure"))}</span></label>`, `<button type="button" class="btn" data-a="close">${esc(this.t("cancel"))}</button><button class="btn go">${esc(this.t("waterNow"))}</button>`, "all"); this._allCheck();
  }
  _allCheck() {
    const f = this._d.querySelector("form"), on = [...f.querySelectorAll("[name=zones]:checked")].map((i) => this._zone(i.value)), soft = on.some((z) => z.soft.length), sure = f.querySelector("[name=sure]"); f.querySelector("#surebox").hidden = !soft; f.querySelector("#surebox").style.display = soft ? "" : "none"; f.querySelector(".btn.go").disabled = !on.length || (soft && !sure.checked);
  }
  _pumpForm() {
    const c = this._s.settings, ps = this._s.pumps, one = ps[0], hard = ps.length === 1 ? one.hard : [];
    this._dlg(this.t("pumpT"), `${hard.length ? `<div class="why hard"><b>${esc(this.t("cannot"))}</b><ul>${hard.map((x) => `<li>${esc(this.t(x))}</li>`).join("")}</ul></div>` : ""}${ps.length > 1 ? `<label class="fl" style="margin-bottom:12px"><span>${esc(this.t("f_pump"))}</span><select class="in" name="which">${ps.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")}</select></label>` : `<p><b>${esc(one.name)}</b></p><input type="hidden" name="which" value="${esc(one.id)}">`}<label class="fl"><span>${esc(this.t("amountMin"))}</span><span class="un" style="font-weight:400;margin:0">${this._num("amount", 0.5, c.pump_longest, c.pump_minutes)}min</span></label><p class="sm muted" style="margin-top:10px">${esc(this.t("pumpP", this.n(c.pump_longest)))}</p>`, `<button type="button" class="btn" data-a="close">${esc(this.t("cancel"))}</button><button class="btn go" ${hard.length ? "disabled" : ""}>${esc(this.t("pumpGo"))}</button>`, "pump");
  }
  _help() {
    const L = this.de ? 1 : 0, w = this._s?.can_write, z = this._zone(), ln = (u, l) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(this.t(l))}</a>`, cur = { moisture: z?.moisture != null && `${this.n(z.moisture, 0)} %`, tank: z?.tank != null && this.n(z.tank), power: z?.power != null && `${this.n(z.power, 0)} W`, todayN: z && z.today + " ×" };
    this._dlg(this.t("help"), `<div class="faces">${["good", "fair", "poor", "unknown"].map((l) => `<span><img src="/wasserwaechter_static/mascot/${l}.svg" alt="">${esc(this.t(l))}</span>`).join("")}</div><p>${esc(this.t("faceNote"))}</p>
      <h2 style="margin-top:18px">${esc(this.t("howT"))}</h2>${[...HOW, [FAM.TX.swapQ, FAM.TX.swap, "", ""], [FAM.TX.howQ, FAM.TX.how, "", ""]].map((q) => `<details><summary>${esc(q[0][L])}</summary><ol>${q[1][L].map((s) => `<li>${esc(s)}</li>`).join("")}</ol>${q[2] && w ? `<button type="button" class="btn" data-a="goto" data-id="${esc(q[2])}">${esc(q[3][L])}</button>` : ""}</details>`).join("")}
      <h2 style="margin-top:22px">${esc(this.t("safeT"))}</h2><ul style="padding-left:20px;margin:0">${this.t("safeL").map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <h2 style="margin-top:22px">${esc(this.t("meanT"))}</h2>${MEAN.map(([k, x]) => `<h3>${esc(this.t(k))}${cur[k] ? ` <span class="muted" style="font-weight:400">· ${esc(this.t("cur", cur[k]))}</span>` : ""}</h3><p>${esc(x[L][0])}</p><p><b>${esc(this.t("causes"))}:</b> ${esc(x[L][1])}</p><p><b>${esc(this.t("todo"))}:</b> ${esc(x[L][2])}</p>`).join("")}
      <h2 style="margin-top:22px">${esc(this.t("warnT"))}</h2>${Object.values(WARN).map((x) => `<h3>${esc(x[L][0])}</h3><p>${esc(x[L][1])}</p>`).join("")}
      <p class="sm muted" style="margin-top:16px">${esc(this.t("keys"))}</p><p class="sm muted">${esc(this.t("using", "Wasserwächter " + (this._version || "")))}</p><p class="links">${ln(L ? GH + "/blob/main/README.de.md" : GH, "guide")}${ln(GH + "/blob/main/CHANGELOG.md", "news")}${ln(GH + "/issues", "bug")}${ln("https://buymeacoffee.com/dstasiak", "coffee")}${ln("https://paypal.biz/DanStasiak", "paypal")}</p>`);
  }
  _goto(to) {
    if (to.startsWith("/")) { this._d.close(); history.pushState(null, "", to); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); return; }
    const [a, sec] = to.split(":"); if (a === "add") this._zoneForm(null); else if (a === "house") this._houseForm(); else if (a === "all") { if (this._valves().length) this._allForm(); else this._zoneForm(null, "water"); } else if (a === "pump") { if (this._s.pumps.length) this._pumpForm(); else this._zoneForm(this._s.zones[0]?.id || null, "water"); } else { const z = this._zone() || this._s.zones[0]; if (z) this._zoneForm(z.id, sec); else this._zoneForm(null, sec); }
  }

  /* ---- actions ---- */
  _flash(bad, text) { this._note = [bad, text]; this._render(); clearTimeout(this._nt); if (!bad) this._nt = setTimeout(() => { this._note = null; this._render(); }, 9000); }
  async _click(e) {
    const b = e.target.closest("[data-a]"); if (!b) { if (e.target === this._d) this._d.close(); return; }
    const id = b.dataset.id;
    switch (b.dataset.a) {
      case "open": this._open(id); break;
      case "home": this._open(""); break;
      case "own": window.open(`${location.pathname}?window${location.hash}`, "wasserwaechter", "popup,width=1180,height=900"); break;
      case "more": this._shown += 40; this._render(); break;
      case "help": this._help(); break;
      case "goto": this._goto(id); break;
      case "close": this._d.close(); break;
      case "line": this._d.querySelector("[name=start]").value = id; this._lineHint(); break;
      case "add": this._zoneForm(null); break;
      case "edit": this._zoneForm(id); break;
      case "house": this._houseForm(); break;
      case "water": this._waterForm(id); break;
      case "all": this._allForm(); break;
      case "pump": this._pumpForm(); break;
      case "seen": this._lpSeen = JSON.stringify(this._s.last_program); this._render(); break;
      case "winter": try { await this._ws("save_settings", { data: { ...this._s.settings, winter: !!id } }); } catch (x) { this._flash(true, this._err(x)); } break;
      case "range": this._range = id; this._render(); break;
      case "dec": case "inc": this._step(id, b.dataset.a === "inc"); break;
      case "flip": b.setAttribute("aria-checked", String(this._hass.states[id]?.state !== "on")); try { await this._hass.callService(id.split(".")[0], this._hass.states[id]?.state === "on" ? "turn_off" : "turn_on", { entity_id: id }); } catch (x) { this._flash(true, this._err(x)); } break;
      case "info": this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: id } })); break;
      case "stop": this._halting = true; this._render(); try { const r = await this._ws("stop"); this._halting = false; this._flash(r.left.length > 0, r.left.length ? this.t("left", r.left.join(", ")) : `${this.t("allClosed")} ${this.t("stopnote")}`); } catch (x) { this._halting = false; this._flash(true, this._err(x)); } break;
      case "del": if (!this._sure2) { this._sure2 = true; b.textContent = this.t("delSure"); break; } try { await this._ws("delete_zone", { zone: this._edit }); this._d.close(); this._open(""); } catch (x) { this._say(this._err(x)); } break;
      case "ai": this._ai[id] = { busy: true }; this._render(); try { this._ai[id] = await this._ws("ask_ai", { zone: id }); } catch (x) { this._ai[id] = { fail: this._err(x) }; } this._render(); break;
      case "export": try { const u = URL.createObjectURL(new Blob([JSON.stringify(await this._ws("export"), null, 1)], { type: "application/json" })), a = document.createElement("a"); a.href = u; a.download = `wasserwaechter-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); } catch (x) { this._say(this._err(x)); } break;
      case "import": this.$("file").click(); break;
      case "update": this._upMsg = "busy"; this._upd(); try { await this._hass.callService("update", "install", { entity_id: id }); this._upMsg = ""; } catch (x) { this._upMsg = "fail"; } this._upd(); break;
      case "restart": if (!this._sure) { this._sure = true; this._upd(); break; } this._sure = false; this._hass.callService("homeassistant", "restart", {}); this._upd(); break;
    }
  }
  _input(e) {
    const f = e.target;
    if (f.name === "outlet") this._press();
    if (f.name === "planting" || f.name === "start") this._lineHint();
    if (this._d.querySelector("[data-form=all]") && f.type === "checkbox") { this._allCheck(); return; }
    if (f.list && !LISTS.has(f.name)) { const n = f.parentNode.querySelector(".now"); if (n) n.innerHTML = this._hass.states[f.value] ? this._reading(f.value) : ""; }
    if (LISTS.has(f.name)) { const all = [...this._d.querySelectorAll(`[name=${f.name}]`)]; if (f.value && f === all[all.length - 1] && all.length < (f.name === "extras" ? 20 : 10)) f.insertAdjacentHTML("afterend", this._ent(f.name, "")); }
    if (f.name === "sure") this._d.querySelector(".btn.go").disabled = !f.checked;
  }
  async _changed(e) {
    if (e.target.id !== "file") return; const file = e.target.files[0]; e.target.value = ""; if (!file) return;
    try { let data; try { data = JSON.parse(await file.text()); } catch (x) { throw { code: "wrong_file" }; } const r = await this._ws("import", { data }); this._d.close(); this._flash(false, this.t("impOk", r.zones, r.log)); } catch (x) { this._say(this._err(x)); }
  }
  async _submit(f) {
    const go = f.querySelector(".btn.go"), kind = f.dataset.form; if (go.disabled) return; const data = {};
    const bad = [...f.querySelectorAll("[data-num]")].find((i) => i.offsetParent !== null && this._numBad(i)) || (kind === "zone" && !f.querySelector("[name=name]").value.trim() ? f.querySelector("[name=name]") : null);
    if (bad) { bad.closest("details")?.setAttribute("open", ""); bad.focus(); bad.reportValidity(); if (bad.name === "name") this._say(this.t("invalid", this.t("f_name"))); return; }
    go.disabled = true; this._note = null;
    try {
      if (kind === "water") { await this._ws("water", { zone: this._edit, amount: (numOf(f.querySelector("[name=amount]")) ?? 0), pump: f.querySelector("[name=pump]")?.checked ?? true, sure: f.querySelector("[name=sure]")?.checked ?? false }); this._d.close(); return; }
      if (kind === "pump") { await this._ws("pump", { pump: f.querySelector("[name=which]").value, minutes: (numOf(f.querySelector("[name=amount]")) ?? 0) }); this._d.close(); return; }
      if (kind === "all") { await this._ws("water_all", { zones: [...f.querySelectorAll("[name=zones]:checked")].map((i) => i.value), pump: f.querySelector("[name=pump]")?.checked ?? true, sure: f.querySelector("[name=sure]").checked }); this._d.close(); return; }
      for (const i of f.querySelectorAll("[name]")) { if (LISTS.has(i.name)) continue; const v = i.type === "checkbox" ? i.checked : "num" in i.dataset ? numOf(i) : i.value.trim(); if (v === null && !["start", "stop", "wet2"].includes(i.name)) continue; data[i.name] = v; }
      if (kind === "house") { await this._ws("save_settings", { data: { ...this._s.settings, ...data } }); this._d.close(); return; }
      for (const k of LISTS) data[k] = [...f.querySelectorAll(`[name=${k}]`)].map((i) => i.value.trim()).filter(Boolean);
      const r = await this._ws("save_zone", { zone: this._edit || null, data }); this._d.close(); this._hist = {}; if (!this._edit) this._open(r.zone);
    } catch (x) { go.disabled = false; this._say(this._err(x)); }
  }
  _key(e) {
    if (this._d.open || e.ctrlKey || e.metaKey || e.altKey || !this._s) return; const p = e.composedPath()[0]; if (/^(INPUT|SELECT|TEXTAREA)$/.test(p?.tagName || "") || p?.isContentEditable) return;
    if (e.key === "?") { e.preventDefault(); this._help(); } else if (this._zone() && e.key === "Escape") this._open("");
    else if (this._zone() && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { const all = this._s.zones, i = all.findIndex((z) => z.id === this._sel); this._open(all[(i + (e.key === "ArrowRight" ? 1 : all.length - 1)) % all.length].id); }
  }
}
const CSS_escape = (s) => String(s).replace(/["\\]/g, "\\$&");
if (!customElements.get("wasserwaechter-panel")) customElements.define("wasserwaechter-panel", WasserwaechterPanel);
export { WasserwaechterPanel, FAM, esc };
