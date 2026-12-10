(function () {
  "use strict";
  var doc = document, win = window, L = win.Learn = {};
  var base = ((doc.currentScript || {}).src || "").replace(/[^/]*$/, "");
  var EASE = "cubic-bezier(.22,.8,.2,1)", EASE_IN = "cubic-bezier(.5,0,.85,.35)";
  var TABS = [["review", "Картки", "cards"], ["practice", "Тести", "test"], ["notes", "Конспекти", "note"]];
  var HOME = {review: "review", tests: "practice", cards: "review", practice: "practice", notes: "notes", lab: "review"};
  var PARTS = {review: [["cards"]], practice: [["tests"]], notes: [["notes"]]};
  var MOD = {practice: "tests"};
  var LOOKS = {
    math: ["Математика", "math", "#edf0dc", "#68744d"], geometry: ["Геометрія", "geometry", "#edf0dc", "#68744d"],
    physics: ["Фізика", "physics", "#e8efeb", "#627d72"], biology: ["Біологія", "biology", "#e8efdc", "#647849"],
    chemistry: ["Хімія", "chemistry", "#e8eddf", "#667858"], history: ["Історія України", "history", "#f1ecdc", "#8c7f54"],
    ukrainian: ["Українська мова", "language", "#f3e9df", "#997654"], ukr_lit: ["Українська література", "ukr-lit", "#f3e9df", "#997654"],
    english: ["Англійська мова", "english", "#e9eaf1", "#62688a"], geography: ["Географія", "geography", "#e4edee", "#567779"],
    other: ["", "research", "#ecebe4", "#6c6b5e"]
  };
  var ALIAS = {algebra: "math", history_ua: "history", history_world: "history", ukr_lang: "ukrainian", language: "ukrainian", world_lit: "ukr_lit", german: "english", nature: "biology", science: "biology"};
  var host, box, ui, tab, stack, seen, sheetNow, offs, ready, CT;
  var mods = {}, loading = {}, tabN = 0, rep = false;

  function dot(x, y) { return "M" + x + " " + (y + .6) + "a.6.6 0 100-1.2.6.6 0 000 1.2z"; }
  var MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
  var ICONS = {
    back: "M15 5l-7 7 7 7",
    next: "M9 5l7 7-7 7",
    plus: "M12 5v14M5 12h14",
    filter: "M4 6h16M7 12h10M10 18h4",
    pen: '<path class="i-pen" d="M4 20h4L19 9l-4-4L4 16Zm9-13 4 4"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5v-15zM4 19.5A1.5 1.5 0 0 0 5.5 21H20"/><path class="i-lines" pathLength="1" d="M8 7.5h8M8 11h5"/>',
    grid: '<rect class="i-g1" x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect class="i-g1" x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    target: "M12 8a4 4 0 110 8 4 4 0 010-8zM12 3v3M12 18v3M3 12h3M18 12h3",
    download: "M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14",
    more: dot(5, 12) + dot(12, 12) + dot(19, 12),
    grip: dot(9, 6) + dot(15, 6) + dot(9, 12) + dot(15, 12) + dot(9, 18) + dot(15, 18),
    user: "M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c1-3.5 3.7-5 7-5s6 1.5 7 5",
    trash: '<path class="i-lid" d="M4 7h16M9 7V4.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5V7"/><path d="m6 7 1 12.2A2 2 0 0 0 9 21h6a2 2 0 0 0 2-1.8L18 7M10 11v6m4-6v6"/>',
    check: "M5 12.5l4.5 4.5L19 7.5",
    flag: '<path d="M5.5 21V4"/><path class="i-wave" d="M5.5 4.6c2.1-1.4 4.3-1.4 6.5 0s4.4 1.4 6.5 0v8.8c-2.1 1.4-4.3 1.4-6.5 0s-4.4-1.4-6.5 0"/>',
    close: "M6 6l12 12M18 6L6 18",
    search: "M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4",
    flip: '<g class="i-turn"><path d="M4.5 12a7.5 7.5 0 0 1 13.2-4.9M19.5 12a7.5 7.5 0 0 1-13.2 4.9"/><path d="M18.5 3.5v4h-4M5.5 20.5v-4h4"/></g>',
    eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 14.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
    image: '<rect x="3" y="4.5" width="18" height="15" rx="4"/><circle class="i-sun" cx="15.5" cy="9.5" r="1.6"/><path class="i-hill" d="m3.6 17.4 4.6-4.7a1.6 1.6 0 0 1 2.3 0l5.6 5.8M14.2 16.3l1.5-1.5a1.6 1.6 0 0 1 2.3 0l2.6 2.6"/>',
    test: '<path d="M9 4.5H7.5A2.5 2.5 0 0 0 5 7v12a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 19V7a2.5 2.5 0 0 0-2.5-2.5H15"/><rect x="9" y="3" width="6" height="3.2" rx="1.1"/><path class="i-ticks" pathLength="1" d="m8.8 13.6 2.3 2.3 4.2-4.4"/>',
    cards: '<path class="i-back" d="M5.5 7.5 16.3 4.6a2 2 0 0 1 2.5 1.4l.4 1.5"/><g class="i-front"><rect x="3" y="7.5" width="18" height="13" rx="2.5"/><path d="M10.3 12a1.8 1.8 0 1 1 2.5 1.7c-.5.2-.8.6-.8 1.1v.3M12 17.3h.01"/></g>',
    note: "M5 4h14v11l-5 5H5zM14 20v-5h5M8 9h8M8 13h4",
    flask: "M9 3h6m-5 0v7l-6 9a1 1 0 001 2h14a1 1 0 001-2l-6-9V3M7 16h10",
    clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  };

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function add(el, kids) {
    if (kids == null || kids === false) return el;
    if (Array.isArray(kids)) kids.forEach(function (c) { add(el, c); });
    else el.appendChild(kids.nodeType ? kids : doc.createTextNode(String(kids)));
    return el;
  }
  function h(tag, a, kids) {
    var el = doc.createElement(tag), k, v;
    for (k in a || {}) {
      v = a[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    if (tag === "button") { el.classList.add("lx-b"); el.type = "button"; }
    return add(el, kids);
  }
  var TILES = {
    quiz: '<path d="M9 4.5H7.5A2.5 2.5 0 0 0 5 7v12a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 19V7a2.5 2.5 0 0 0-2.5-2.5H15"/><rect x="9" y="3" width="6" height="3.2" rx="1.1"/><path d="m8.8 13.6 2.3 2.3 4.2-4.4"/>',
    deck: '<path d="M5.5 7.5 16.3 4.6a2 2 0 0 1 2.5 1.4l.4 1.5"/><rect x="3" y="7.5" width="18" height="13" rx="2.5"/><path d="M10.3 12a1.8 1.8 0 1 1 2.5 1.7c-.5.2-.8.6-.8 1.1v.3M12 17.3h.01"/>',
    note: '<path d="M13.5 20.5H7.5A2.5 2.5 0 0 1 5 18V6A2.5 2.5 0 0 1 7.5 3.5h9A2.5 2.5 0 0 1 19 6v9Z"/><path d="M13.5 20.5V17a2 2 0 0 1 2-2H19M8.5 8h7M8.5 11.5h7M8.5 15h2.5"/>'
  };
  function pict(n) {
    var s = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = TILES[n] || "";
    return h("span", {class: "lx-tile k-" + n}, s);
  }
  function icon(n) {
    var s = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("class", "ic");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = ICONS[n].charAt(0) === "<" ? ICONS[n] : '<path d="' + ICONS[n] + '"/>';
    return s;
  }
  function ib(n, label, fn, cls) { return h("button", {class: "lx-ib" + (cls ? " " + cls : ""), "aria-label": label, onclick: fn}, icon(n)); }
  function btn(text, cls, fn) { return h("button", {class: "lx-btn " + cls, onclick: fn}, text); }
  function cap(text) { return h("p", {class: "lx-cap", text: text}); }
  function look(subject) { return LOOKS[ALIAS[subject] || subject] || LOOKS.other; }
  function svg(cls, vb, inner) {
    var s = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", vb);
    s.setAttribute("class", cls);
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = inner;
    return s;
  }
  function mark(subject) {
    var k = subject && host && host.look ? host.look(subject) : null, own;
    return k ? [k[0], k[2], k[3]] : subject ? (own = look(subject), ["", own[2], own[3]]) : null;
  }
  function badge(subject, fallback, own) {
    var k = own ? null : mark(subject), b = h("span", {class: "lx-item-i" + (own ? " pic" : ""), style: k ? "--cover:" + k[1] + ";--cover-ink:" + k[2] : null});
    if (k && k[0]) b.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-' + esc(k[0]) + '"/></svg>';
    else b.appendChild(own ? pict(fallback) : icon(fallback || "note"));
    return b;
  }
  function items(list, fresh) {
    var g = h("div", {class: "lx-items", role: "list"});
    list.forEach(function (it, i) {
      var row = h("div", {class: "lx-item", role: "listitem"}, [
        h("button", {class: "lx-item-m", onclick: it.go}, [
          badge(it.subject, it.glyph || it.icon, !!it.glyph),
          h("span", {class: "lx-item-x"}, [h("span", {class: "lx-item-t", text: it.t}), it.s ? h("span", {class: "lx-item-s", text: it.s}) : null]),
          it.tag ? h("span", {class: "lx-tag" + (it.soft ? " soft" : ""), text: it.tag}) : null
        ]),
        it.acts || (it.more ? ib("more", "Дії: " + it.t, it.more) : null)
      ]);
      g.appendChild(row);
      if (fresh && i < 10) Motion.enter(row, {y: 8, delay: i * 25});
    });
    return g;
  }
  function sec(title, actions) { return h("div", {class: "lx-sec"}, [h("h2", {class: "lx-h2", text: title}), actions ? h("div", {class: "lx-sec-a"}, actions) : null]); }
  function link(n, text, fn) { return h("button", {class: "lx-link", onclick: fn}, [n ? icon(n) : null, text]); }
  function empty(text, label, fn) { return h("div", {class: "lx-empty"}, [h("p", {class: "lx-note", text: text}), label ? btn(label, "pri", fn) : null]); }
  function art(name, subject) {
    var k = host && host.look ? host.look(subject || "other") : look(subject || "other");
    var el = h("span", {class: "lx-art", "aria-hidden": "true", style: "--cover:" + k[2] + ";--cover-ink:" + k[3]});
    el.innerHTML = '<svg viewBox="0 0 280 160"><use href="#art-' + esc(name || k[1]) + '"/></svg>';
    return el;
  }
  function blank(text, links) {
    var row = [];
    links.forEach(function (l, i) { if (i) row.push(h("i", {"aria-hidden": "true"})); row.push(l); });
    return h("div", {class: "lx-blank"}, [h("p", {class: "lx-note", text: text}), h("div", {class: "lx-blank-a"}, row)]);
  }
  function hero(pic, title, text, action) {
    return h("section", {class: "lx-hero"}, [
      art(pic),
      h("div", {class: "lx-hero-x"}, [h("p", {class: "lx-hero-t", text: title}), text ? h("p", {class: "lx-note", text: text}) : null]),
      action
    ]);
  }
  function field(label, control) {
    var lab = /^(INPUT|TEXTAREA|SELECT)$/.test(control.tagName);
    return h(lab ? "label" : "div", {class: "lx-field"}, [h("span", {text: label}), control]);
  }
  function choice(cls, label, items, val, pick) {
    var g = h("div", {class: cls, role: "radiogroup", "aria-label": label});
    items.forEach(function (it) {
      var b = h("button", {role: "radio", "aria-checked": String(it[0] === val), text: it[1], onclick: function () {
        each(g.children, function (c) { c.setAttribute("aria-checked", String(c === b)); });
        pick(it[0]);
      }});
      g.appendChild(b);
    });
    return g;
  }
  function rows(items, fresh) {
    var l = h("div", {class: "lx-list", role: "list"});
    items.forEach(function (it, i) {
      var r = h("div", {class: "lx-row", role: "listitem"}, [
        h("button", {class: "lx-row-m" + (it.on ? " on" : ""), onclick: it.go}, [
          it.on != null ? icon("check") : null,
          h("span", {class: "lx-row-x"}, [h("span", {class: "lx-row-t", text: it.t}), it.s ? h("span", {class: "lx-row-s", text: it.s}) : null]),
          it.tag ? h("span", {class: "lx-tag" + (it.soft ? " soft" : ""), text: it.tag}) : null
        ]),
        it.more ? ib("more", "Дії", it.more) : null
      ]);
      l.appendChild(r);
      if (fresh && i < 8) Motion.enter(r, {y: 8, delay: i * 25});
    });
    return l;
  }
  function date(t) {
    var d = new Date(t);
    return d.getDate() + "\u00a0" + MONTHS[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : "");
  }
  function pl(n, f) {
    var a = n % 10, b = n % 100;
    return n + "\u00a0" + (a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]);
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function debounce(fn, ms) {
    var t = 0, run = function () { if (t) { clearTimeout(t); t = 0; fn(); } };
    var f = function () { clearTimeout(t); t = setTimeout(run, ms); };
    f.now = run;
    return f;
  }
  function get(k, fb) { var v = host.store.get("v2." + k, fb); return v == null ? fb : v; }
  function set(k, v) { host.store.set("v2." + k, v); }
  function byGrade(list, gradesOf) {
    var g = get("profile", {}).grade, hit = function (x) { return (gradesOf(x) || []).indexOf(g) >= 0 ? 0 : 1; };
    if (!g) return list;
    return list.map(function (x, i) { return [x, i]; }).sort(function (p, q) { return hit(p[0]) - hit(q[0]) || p[1] - q[1]; }).map(function (p) { return p[0]; });
  }

  function moves() {
    var m = !(host && host.calm && host.calm() === false) && !win.matchMedia("(prefers-reduced-motion: reduce)").matches && !doc.documentElement.classList.contains("tour");
    if (box) box.classList.toggle("lx-still", !m);
    return m;
  }
  function tr(x, y) { return "translate(" + (x || 0) + "px," + (y || 0) + "px)"; }
  function halt(el) { if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); }
  function anim(el, frames, dur, ease, delay, fill) {
    if (!el.animate) return Promise.resolve();
    if (!moves()) {
      frames = frames.map(function (f) { return {opacity: f.opacity == null ? 1 : f.opacity}; });
      dur = Math.min(dur, 100);
      delay = 0;
    }
    el.style.willChange = "transform, opacity";
    var a = el.animate(frames, {duration: dur, easing: ease || EASE, delay: delay || 0, fill: fill || "backwards"});
    return new Promise(function (res) {
      a.onfinish = a.oncancel = function () { el.style.willChange = ""; res(); };
    });
  }
  var Motion = {
    on: moves,
    run: anim,
    enter: function (el, o) {
      o = o || {};
      return anim(el, [{opacity: 0, transform: tr(o.x, o.y)}, {opacity: 1, transform: "none"}], o.dur || 240, EASE, o.delay);
    },
    leave: function (el, o) {
      o = o || {};
      el.style.pointerEvents = "none";
      return anim(el, [{opacity: 1, transform: "none"}, {opacity: 0, transform: tr(o.x, o.y)}], o.dur || 160, EASE_IN, 0, "both");
    },
    swap: function (out, inn, dir) {
      Motion.enter(inn, {x: 7 * dir, dur: 250});
      return Motion.leave(out, {x: -7 * dir, dur: 150});
    },
    sheet: function (el, scrim, open, pop, y) {
      var off = pop ? "translateY(8px) scale(.98)" : "translateY(12px) scale(.97)", o = 0;
      if (open) {
        anim(scrim, [{opacity: 0}, {opacity: 1}], 200);
        return anim(el, [{opacity: o, transform: off}, {opacity: 1, transform: "none"}], pop ? 200 : 260);
      }
      if (pop) {
        anim(scrim, [{opacity: 1}, {opacity: 0}], 160, "ease", 0, "both");
        return anim(el, [{opacity: 1}, {opacity: 0}], 160, "ease", 0, "both");
      }
      anim(scrim, [{opacity: 1}, {opacity: 0}], 160, EASE_IN, 0, "both");
      return anim(el, [{opacity: 1, transform: "translateY(" + (y || 0) + "px)"}, {opacity: o, transform: off}], 160, EASE_IN, 0, "both");
    },
    spring: function (from, to, v, cb, done) {
      var x = from, last = 0;
      var step = function (t) {
        var dt = Math.min(.032, last ? (t - last) / 1000 : .016);
        last = t;
        v += (-200 * (x - to) - 20.4 * v) * dt;
        x += v * dt;
        if (Math.abs(x - to) < .5 && Math.abs(v) < 20) { cb(to); if (done) done(); return; }
        cb(x);
        requestAnimationFrame(step);
      };
      if (!moves()) { cb(to); if (done) done(); return; }
      cb(from);
      requestAnimationFrame(step);
    }
  };
  function tick(el, text) {
    if (el.textContent === text) return;
    el.textContent = text;
    if (ready && text) Motion.enter(el, {y: -5, dur: 200});
  }
  function roll(el, to, from) {
    var t0 = 0, dur;
    from = from == null ? parseInt(el.textContent, 10) || 0 : from;
    if (!moves() || from === to) { el.textContent = to; return; }
    dur = Math.min(900, 320 + Math.abs(to - from) * 8);
    var f = function (t) {
      t0 = t0 || t;
      var k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && el.isConnected) requestAnimationFrame(f);
    };
    el.textContent = from;
    requestAnimationFrame(f);
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  var SYM = {};
  "alpha α beta β gamma γ delta δ pi π theta θ lambda λ mu μ omega ω phi φ sigma σ rho ρ Delta Δ cdot · times × le ≤ ge ≥ ne ≠ pm ± approx ≈ infty ∞ deg ° angle ∠ to →".split(" ").forEach(function (w, i, a) { if (i % 2 === 0) SYM[w] = a[i + 1]; });
  function tex(s) {
    var i = 0;
    function grp() {
      var r;
      if (s[i] !== "{") return atom();
      i++;
      r = seq("}");
      i++;
      return r;
    }
    function atom() {
      var c = s[i++], m, n;
      if (c == null) return "";
      if (c === "\\") {
        m = /^[a-zA-Z]+/.exec(s.slice(i));
        n = m ? m[0] : s[i] || "";
        i += n.length;
        if (n === "frac") { m = grp(); return '<span class="fx-f"><span>' + m + "</span><span>" + grp() + "</span></span>"; }
        if (n === "sqrt") return '<span class="fx-r">√<span>' + grp() + "</span></span>";
        return SYM[n] || esc(n);
      }
      if (c === "-") return "−";
      return /[a-zA-Z]/.test(c) ? "<i>" + c + "</i>" : esc(c);
    }
    function seq(end) {
      var o = "", c;
      while (i < s.length && s[i] !== end) {
        c = s[i];
        if (c === "^") { i++; o += "<sup>" + grp() + "</sup>"; }
        else if (c === "_") { i++; o += "<sub>" + grp() + "</sub>"; }
        else if (c === "{") o += grp();
        else if (c === "}") i++;
        else o += atom();
      }
      return o;
    }
    return '<span class="fx">' + seq("") + "</span>";
  }
  var UP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱᵐᵏˣᵃᵇ", UP_AS = "0123456789+−=()nimkxab", DOWN = "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₙₘₖᵢⱼₚₛₜₕₗᵣᵤᵥ", DOWN_AS = "0123456789+−=()aeoxnmkijpsthlruv";
  var FN = /^(sin|cos|tan|tg|ctg|cot|arcsin|arccos|arctg|log|lg|ln|lim|max|min|const)$/;
  var RUN = new RegExp("[A-Za-zα-ωΔπ0-9√°∠△′'" + UP + DOWN + "()\\[\\]{}|^_/+\\-−–=<>≤≥≠±·×÷∙∈∅∞→,;:.\\s]+", "g");
  var GEOMETRY = /трикутник|кут|відріз|сторон|прям|площ|точк|вектор|ромб|квадрат|паралелограм|трапец|призм|пірамід|коло|кола|радіус|діагонал|ребр|висот|медіан|бісектрис|периметр|об.єм/i;
  function ascii(run, from, to) { return run.split("").map(function (c) { return to[from.indexOf(c)]; }).join(""); }
  function shifted(tag, from, to) {
    return function (run) { return "<" + tag + " class=\"mx\">" + ascii(run, from, to) + "</" + tag + ">"; };
  }
  function plain(s) {
    s = s.replace(/(^|[(;=\s])[–-](?=\d|√|[a-zA-Z](?![a-zA-Z]))/g, "$1−")
      .replace(/ ([=<>≤≥+−×·]) /g, " $1 ")
      .replace(/\([^()\n]{1,24}\)/g, function (m) { return /[\d=;]/.test(m) ? m.replace(/ /g, " ") : m; });
    return esc(s)
      .replace(new RegExp("[" + UP + "]+", "g"), shifted("sup", UP, UP_AS))
      .replace(new RegExp("[" + DOWN + "]+", "g"), shifted("sub", DOWN, DOWN_AS))
      .replace(/\^(?:\{([^{}]{1,12})\}|\(([^()]{1,12})\)|(−?\d+|[a-z](?![a-z])))/g, "<sup class=\"mx\">$1$2$3</sup>")
      .replace(/([A-Za-z)])_(?:\{([^{}]{1,12})\}|(\d+))/g, "$1<sub class=\"mx\">$2$3</sub>");
  }
  function foreign(s) {
    return (s.match(/[A-Za-z]{3,}/g) || []).some(function (w) { return /[a-z]/.test(w) && !FN.test(w); })
      || /[A-Z][a-z]?(?:[₂-₉]|\d)|(^|[^A-Za-z])(Na|Cl|Fe|Cu|Zn|Mg|Ca|Al|Ag|Ba|Si|Br|Mn|Pb|Hg|pH)(?![a-z])/.test(s);
  }
  function isMath(c, geometry) {
    if (/^[IVXLC]+([\s–-]+[IVXLC]+)?$/.test(c)) return false;
    if (/^[–-]/.test(c) && /^[–-][a-z]{2,}$/.test(c) || /^(is|in|on|at|to|be|do|go|he|me|my|no|of|or|so|up|we|am|an|as|by|if|it|us|ed|sp)$/i.test(c)) return false;
    if (/[A-Z]{2}/.test(c) && /^[A-Z\s()]+$/.test(c)) return geometry;
    if (/[A-Za-zα-ωΔπ√]/.test(c)) return true;
    return /\d/.test(c) && /[=<>≤≥≠×÷^−√]|\d\s*[+·]\s*\d|\d\/\d|(^|[(=\s])[–-]\d/.test(c);
  }
  function core(m) {
    var a = 0, b = m.length, depth = function (s) { return s.split("(").length - s.split(")").length; }, d;
    for (;;) {
      while (a < b && (/[\s,;:.)\]}]/.test(m[a]) || /[–-]/.test(m[a]) && /\s/.test(m[a + 1] || " "))) a++;
      while (b > a && /[\s,;:.(\[{=+−–\-\/]/.test(m[b - 1])) b--;
      d = depth(m.slice(a, b));
      if (d > 0 && m[a] === "(") a++;
      else if (d < 0 && m[b - 1] === ")") b--;
      else break;
    }
    return d ? null : [a, b];
  }
  function row(src) {
    var re = new RegExp("(\\d+(?:[.,]\\d+)?)|([A-Za-z]+)|([" + UP + "]+)|([" + DOWN + "]+)|(\\s+)|([\\s\\S])", "g"), tk = [], m, pos = 0, raised = 0;
    while ((m = re.exec(src))) tk.push({k: m[1] ? "n" : m[2] ? "w" : m[3] ? "up" : m[4] ? "down" : m[5] ? "sp" : "c", v: m[0]});
    function is(v) { return tk[pos] && tk[pos].k === "c" && tk[pos].v === v; }
    function gap() { while (tk[pos] && tk[pos].k === "sp") pos++; }
    function wrap(x) { return "<mrow>" + x + "</mrow>"; }
    function out(n) {
      if (n.up != null && n.down != null) return "<msubsup>" + wrap(n.h) + wrap(n.down) + wrap(n.up) + "</msubsup>";
      if (n.up != null) return "<msup>" + wrap(n.h) + wrap(n.up) + "</msup>";
      if (n.down != null) return "<msub>" + wrap(n.h) + wrap(n.down) + "</msub>";
      return n.h;
    }
    function bare(n) { return wrap(n.inner != null && n.up == null && n.down == null ? n.inner : out(n)); }
    function group(close) {
      var inner;
      pos++;
      inner = list(close).map(out).join("");
      pos++;
      return inner;
    }
    function atom() {
      var t = tk[pos], inner;
      if (!t) return {h: "<mrow></mrow>"};
      if (t.k === "c" && t.v === "(") { inner = group(")"); return {h: wrap("<mo stretchy=\"false\">(</mo>" + wrap(inner) + "<mo stretchy=\"false\">)</mo>"), inner: inner}; }
      pos++;
      if (t.k === "n") return {h: "<mn>" + t.v + "</mn>"};
      if (t.k === "w") {
        if (FN.test(t.v)) return {h: "<mi class=\"fn\" mathvariant=\"normal\">" + t.v + "</mi>", fn: true};
        if (t.v.length > 1) tk.splice.apply(tk, [pos, 0].concat(t.v.slice(1).split("").map(function (c) { return {k: "w", v: c}; })));
        return {h: "<mi>" + t.v[0] + "</mi>"};
      }
      if (t.v === "√") {
        gap();
        inner = is("(") ? group(")") : out(scripts(atom()));
        return {h: "<msqrt>" + inner + "</msqrt>"};
      }
      if (/[α-ωΔπ]/.test(t.v)) return {h: "<mi>" + t.v + "</mi>"};
      if (t.v === "°" || t.v === "∞" || t.v === "∅") return {h: "<mi class=\"fn\" mathvariant=\"normal\">" + t.v + "</mi>"};
      return {h: "<mo" + (/[()\[\]|]/.test(t.v) ? " stretchy=\"false\"" : "") + ">" + esc(/[-–]/.test(t.v) ? "−" : t.v) + "</mo>", op: !/[)\]]/.test(t.v)};
    }
    function script() {
      var r;
      raised++;
      r = scriptBody();
      raised--;
      return r;
    }
    function scriptBody() {
      var sign = "", t;
      gap();
      if (is("{")) return group("}");
      if (is("(")) return group(")");
      if (is("-") || is("−") || is("–")) { pos++; sign = "<mo>−</mo>"; }
      t = tk[pos];
      if (t && t.k === "w") { pos++; return sign + t.v.split("").map(function (c) { return "<mi>" + c + "</mi>"; }).join(""); }
      return sign + out(atom());
    }
    function scripts(n) {
      var t;
      while ((t = tk[pos])) {
        if (t.k === "up") { pos++; n.up = (n.up || "") + row(ascii(t.v, UP, UP_AS)); }
        else if (t.k === "down") { pos++; n.down = (n.down || "") + row(ascii(t.v, DOWN, DOWN_AS)); }
        else if (is("^")) { pos++; n.up = (n.up || "") + script(); }
        else if (is("_")) { pos++; n.down = (n.down || "") + script(); }
        else break;
      }
      return n;
    }
    function list(close) {
      var nodes = [], last, t, num;
      while ((t = tk[pos]) && !(close && is(close))) {
        last = nodes[nodes.length - 1];
        if (t.k === "sp") {
          pos++;
          if (last && (last.fn || tk[pos] && tk[pos].k === "n" && /<mn>/.test(last.h))) nodes.push({h: "<mspace width=\"0.25em\"></mspace>"});
          continue;
        }
        if (/^[-–−]$/.test(t.v) && (!last || last.op)) {
          pos++;
          nodes.push({h: "<mo form=\"prefix\" lspace=\"0em\" rspace=\"0em\">−</mo>", op: true});
          continue;
        }
        if (is("/") && raised) { pos++; nodes.push({h: "<mo lspace=\"0em\" rspace=\"0em\">/</mo>", op: true}); continue; }
        if (is("/") && last) {
          pos++;
          gap();
          num = nodes.pop();
          nodes.push({h: "<mfrac>" + bare(num) + bare(scripts(atom())) + "</mfrac>"});
          continue;
        }
        nodes.push(scripts(atom()));
      }
      return nodes;
    }
    return list().map(out).join("");
  }
  function formula(c) {
    return (c.length > 28 ? c.split(/\s+(?==)/) : [c]).map(function (p) { return "<math>" + row(p) + "</math>"; }).join(" ");
  }
  function maths(s) {
    var done = "", last = 0, geometry = GEOMETRY.test(s), m, at, text;
    if (!win.MathMLElement || foreign(s)) return plain(s);
    RUN.lastIndex = 0;
    while ((m = RUN.exec(s))) {
      at = core(m[0]);
      if (!at || at[1] <= at[0]) continue;
      text = m[0].slice(at[0], at[1]);
      if (!isMath(text, geometry)) continue;
      done += plain(s.slice(last, m.index + at[0])) + (/[(\[\]]/.test(text) ? [text] : text.split(/([,;]\s+)/)).map(function (p, i) { return i % 2 ? p : isMath(p, geometry) ? formula(p) : plain(p); }).join("");
      last = m.index + at[1];
    }
    return done + plain(s.slice(last));
  }
  function rich(s) {
    return String(s || "").split(/\$([^$]+)\$/).map(function (p, i) { return i % 2 ? tex(p) : maths(p).replace(/\n/g, "<br>"); }).join("");
  }

  function crc(b) {
    var c, i, k;
    if (!CT) {
      CT = [];
      for (i = 0; i < 256; i++) { c = i; for (k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1; CT[i] = c; }
    }
    c = -1;
    for (i = 0; i < b.length; i++) c = CT[(c ^ b[i]) & 255] ^ c >>> 8;
    return (c ^ -1) >>> 0;
  }
  function saveFile(name, blob) {
    var a = h("a", {href: URL.createObjectURL(blob), download: name, hidden: true});
    box.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function pick(accept) {
    return new Promise(function (res) {
      var i = h("input", {type: "file", accept: accept, hidden: true, onchange: function () { i.remove(); if (i.files[0]) res(i.files[0]); }});
      box.appendChild(i);
      i.click();
    });
  }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var im = new Image(), u = URL.createObjectURL(file);
      im.onload = function () {
        var k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = h("canvas", {width: Math.round(im.width * k), height: Math.round(im.height * k)}), x = c.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { res({blob: b, w: c.width, h: c.height}); }, "image/jpeg", .82);
      };
      im.onerror = rej;
      im.src = u;
    });
  }
  var idb = {
    open: function () {
      return idb.db || (idb.db = new Promise(function (res, rej) {
        var r = indexedDB.open("boost-learn", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("kv"); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      }));
    },
    run: function (mode, fn) {
      return idb.open().then(function (db) {
        return new Promise(function (res, rej) {
          var q = fn(db.transaction("kv", mode).objectStore("kv"));
          q.onsuccess = function () { res(q.result); };
          q.onerror = function () { rej(q.error); };
        });
      });
    },
    get: function (k) { return idb.run("readonly", function (s) { return s.get(k); }); },
    set: function (k, v) { return idb.run("readwrite", function (s) { return s.put(v, k); }); },
    del: function (k) { return idb.run("readwrite", function (s) { return s.delete(k); }); }
  };

  function sheet(o) {
    if (sheetNow) sheetNow.close(true);
    var prev = doc.activeElement, pop = !!o.anchor, closed = false, y0 = 0, y = 0, t0 = 0, vy = 0, on = 0, r;
    var scrim = h("div", {class: "lx-scrim" + (pop ? " clear" : ""), onclick: function () { s.close(); }});
    var el = h("div", {class: "lx-sheet" + (pop ? " pop" : "") + (o.cls ? " " + o.cls : ""), role: "dialog", "aria-modal": "true", "aria-label": o.title, tabindex: "-1"}, [o.lead ? h("span", {class: "lx-ask-i", "aria-hidden": "true"}, o.lead) : null, h("h3", {class: "lx-sheet-t", text: o.title}), o.body]);
    var s = sheetNow = {el: el, close: function (now, from) {
      if (closed) return;
      closed = true;
      if (sheetNow === s) sheetNow = null;
      var fin = function () { scrim.remove(); el.remove(); };
      if (now === true) fin(); else Motion.sheet(el, scrim, false, pop, from).then(fin);
      scrim.style.pointerEvents = "none";
      if (prev && prev.isConnected && prev.focus) prev.focus({preventScroll: true});
      if (o.onclose) o.onclose();
    }};
    var put = function (v) { el.style.transform = v ? "translateY(" + v + "px)" : ""; };
    var up = function () {
      if (on === 2) {
        if (y > el.offsetHeight * .35 || vy > .5) { put(0); s.close(false, y); }
        else Motion.spring(y, 0, vy * 1000, put);
      }
      on = 0;
    };
    if (pop) {
      r = o.anchor.getBoundingClientRect();
      el.style.top = r.bottom + 8 + "px";
      el.style.right = Math.max(12, win.innerWidth - r.right) + "px";
    }
    add(box, [scrim, el]);
    if (pop) {
      var b = el.getBoundingClientRect();
      if (b.left < 12) { el.style.right = "auto"; el.style.left = "12px"; }
      if (b.bottom > win.innerHeight - 12) el.style.top = Math.max(12, r.top - 8 - el.offsetHeight) + "px";
    }
    Motion.sheet(el, scrim, true, pop);
    (el.querySelector("[autofocus]") || el).focus({preventScroll: true});
    return s;
  }
  function confirm(title, text, ok, fn, ic) {
    var bad = ic === "trash";
    var s = sheet({title: title, cls: "lx-ask" + (bad ? " bad" : ""), lead: ic ? icon(ic) : null, body: [text ? h("p", {class: "lx-note"}, text) : null, h("div", {class: "lx-acts"}, [btn("Скасувати", "sec", function () { s.close(); }), btn(ok, bad ? "danger" : "pri", function () { s.close(); fn(); })])]});
    return s;
  }
  function tell(title, text) {
    var s = sheet({title: title, cls: "lx-ask", body: [h("p", {class: "lx-note", text: text}), h("div", {class: "lx-acts"}, btn("Зрозуміло", "pri", function () { s.close(); }))]});
    return s;
  }
  function trap(e) {
    var f = sheetNow.el.querySelectorAll("button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex='0']"), a = f[0], z = f[f.length - 1], at = doc.activeElement;
    if (!a) { e.preventDefault(); return; }
    if (e.shiftKey && (at === a || at === sheetNow.el)) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && at === z) { e.preventDefault(); a.focus(); }
  }

  function keep() { return true; }
  function idx(name) { return TABS.map(function (t) { return t[0]; }).indexOf(name); }
  function line() {
    var b = ui.tabs.children[idx(tab)];
    if (b && ui.tabs.scrollWidth > ui.tabs.clientWidth) ui.tabs.scrollLeft = b.offsetLeft - 32;
  }
  function load(n) {
    return loading[n] || (loading[n] = new Promise(function (res, rej) {
      var s = h("script", {src: base + n + ".js"});
      if (mods[n]) { res(mods[n]); return; }
      s.onload = function () { res(mods[n]); };
      s.onerror = function () { delete loading[n]; s.remove(); rej(); };
      doc.head.appendChild(s);
    }));
  }
  function fill(el, name, fresh) {
    PARTS[name].forEach(function (x) {
      var part = el.appendChild(h("div", {class: "lx-part"}));
      var fail = function (e) {
        if (e) console.error(e);
        part.textContent = "";
        part.appendChild(empty("Розділ не відкрився.", "Спробувати ще", function () { delete loading[x[0]]; setTab(name, true); }));
      };
      var paint = function (m) {
        try { m.list(part, fresh, x[1]); } catch (e) { fail(e); }
      };
      if (mods[x[0]]) paint(mods[x[0]]);
      else load(x[0]).then(function (m) { if (m) paint(m); else fail(); }, function () { fail(); });
    });
  }
  function panel(name, fresh) {
    var el = h("div", {class: "lx-panel", role: "tabpanel", id: "lx-p-" + name, "aria-labelledby": "lx-t-" + name});
    fill(el, name, fresh);
    return el;
  }
  function setTab(name, quiet) {
    var i = idx(name), an = !!ui.panel && tab !== name && !quiet, n = ++tabN;
    tab = name;
    stack[0].key = name;
    softly(an, function () {
      if (n !== tabN) return;
      each(ui.tabs.querySelectorAll(".lx-tab"), function (b, k) {
        b.setAttribute("aria-selected", String(k === i));
        b.tabIndex = k === i ? 0 : -1;
      });
      line();
      if (ui.panel) ui.panel.remove();
      ui.panel = panel(name, !ready || an);
      seen[name] = 1;
      ui.panels.appendChild(ui.panel);
      if (an) { win.scrollTo(0, 0); rise(ui.root); }
    });
  }
  function rise(el) {
    el.classList.remove("enter");
    void el.offsetWidth;
    el.classList.add("enter");
    clearTimeout(rise.t);
    rise.t = setTimeout(function () { el.classList.remove("enter"); }, 1200);
  }
  function softly(on, fn) {
    if (on && doc.startViewTransition && moves() && !doc.hidden) doc.startViewTransition(fn).ready.catch(keep);
    else fn();
  }
  function pickTab(name) {
    if (name === tab) return;
    setTab(name);
    go([name], true);
  }
  function refresh() {
    if (box && tab && stack.length === 1) { ui.panel.textContent = ""; fill(ui.panel, tab, false); }
  }
  function kill(v) {
    v.dead = true;
    (v.offs || []).forEach(function (f) { f(); });
    v.view.remove();
  }
  function transit(from, to, dir, drop) {
    var a = from.view, b = to.view;
    if (dir > 0) from.scroll = win.pageYOffset;
    halt(a);
    halt(b);
    a.style.cssText = b.style.cssText = "";
    b.hidden = false;
    if (drop) kill(from); else a.hidden = true;
    if (!ready) return;
    win.scrollTo(0, dir > 0 ? 0 : to.scroll || 0);
    if (Motion.on()) Motion.run(b, [{transform: "translateX(" + 8 * dir + "px)"}, {transform: "none"}], 180);
  }
  function go(p, r) {
    rep = !!r;
    if (host.navigate) host.navigate(p, !!r); else L.route(p);
  }
  function back() {
    var n = stack.length, j = n - 2, top = stack[n - 1].path[1];
    if (n === 2 && stack[1].path[0] === "lab" && host.back) { host.back(); return; }
    while (j > 0 && (top === "run" || top === "result") && stack[j].path[1] === "pick") j--;
    go(j > 0 ? stack[j].path : [tab]);
  }
  function screen(p) {
    var s = {key: p.join("/"), path: p, offs: []};
    s.t = h("h2", {class: "lx-bar-t", tabindex: "-1"});
    s.a = h("div", {class: "lx-bar-a"});
    s.el = h("div", {class: "lx-body"});
    s.view = h("section", {class: "lx-wrap lx-screen"}, [h("header", {class: "lx-bar"}, [ib("back", "Назад", back), s.t, s.a]), s.el]);
    s.title = function (t) { s.t.textContent = t; };
    s.actions = function (n) { s.a.textContent = ""; add(s.a, n); };
    s.dock = function (n) { return s.view.appendChild(h("div", {class: "lx-dock"}, n)); };
    s.on = function (f) { s.offs.push(f); };
    return s;
  }
  function push(p, r) {
    var from = stack[stack.length - 1], s = screen(p), drop = r && stack.length > 1;
    if (tab !== HOME[p[0]]) setTab(HOME[p[0]], true);
    from.focus = doc.activeElement;
    if (drop) stack.pop();
    stack.push(s);
    ui.views.appendChild(s.view);
    transit(from, s, 1, drop);
    load(MOD[p[0]] || p[0]).then(function (m) {
      if (s.dead) return;
      try { m.open(s, p.slice(1), p[0]); } catch (e) { console.error(e); s.el.textContent = ""; s.el.appendChild(empty("Розділ не відкрився.", "Назад", back)); }
    }, function () { s.el.appendChild(empty("Розділ не відкрився.", "Назад", back)); });
    if (ready) s.t.focus({preventScroll: true});
  }
  function popTo(j) {
    var from = stack[stack.length - 1], to = stack[j];
    stack.splice(j + 1).forEach(function (v) { if (v !== from) kill(v); });
    transit(from, to, -1, true);
    if (!j) refresh(); else if (to.show) to.show();
    if (to.focus && to.focus.isConnected) to.focus.focus({preventScroll: true});
  }
  function onKey(e) {
    var top = stack[stack.length - 1];
    if (sheetNow) {
      if (e.key === "Escape") { e.preventDefault(); sheetNow.close(); }
      else if (e.key === "Tab") trap(e);
    } else if (top.keys) top.keys(e);
  }
  function tabKey(e) {
    var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, t = TABS[idx(tab) + d];
    if (!d || !t) return;
    e.preventDefault();
    pickTab(t[0]);
    ui.tabs.children[idx(t[0])].focus();
  }
  function listen(t, ev, fn, opt) {
    t.addEventListener(ev, fn, opt);
    offs.push(function () { t.removeEventListener(ev, fn, opt); });
  }
  function measure() {
    box.style.setProperty("--lx-top", Math.max(0, Math.round(box.getBoundingClientRect().top + win.pageYOffset)) + "px");
    if (tab) line();
  }

  L.mount = function (el, hst) {
    var sx = 0, sy = 0, st = 0;
    if (box) L.unmount();
    box = el;
    if (!el._noDrag) {
      el._noDrag = 1;
      el.addEventListener("dragstart", function (e) { if (e.target.matches && e.target.matches("input, textarea")) e.preventDefault(); });
      el.addEventListener("drop", function (e) { if (e.target.matches && e.target.matches("input, textarea")) e.preventDefault(); });
    }
    host = hst || {};
    if (!host.store) host.store = {
      get: function (k, fb) { try { var v = JSON.parse(localStorage.getItem("boost:" + k)); return v == null ? fb : v; } catch (e) { return fb; } },
      set: function (k, v) { try { localStorage.setItem("boost:" + k, JSON.stringify(v)); } catch (e) { return; } }
    };
    seen = {};
    offs = [];
    tab = null;
    ready = false;
    ui = {};
    el.classList.add("lx");
    ui.tabs = h("div", {class: "lx-tabs", role: "tablist", "aria-label": "Розділи", onkeydown: tabKey}, TABS.map(function (t) {
      return h("button", {class: "lx-tab", role: "tab", id: "lx-t-" + t[0], "aria-controls": "lx-p-" + t[0], "aria-selected": "false", tabindex: "-1", onclick: function () { pickTab(t[0]); }}, [icon(t[2]), t[1]]);
    }));
    ui.panels = h("div", {class: "lx-stack lx-panels"});
    ui.main = h("div", null, [ui.tabs, ui.panels]);
    ui.root = h("div", {class: "lx-wrap"}, [h("header", {class: "lx-head"}, h("h1", {class: "lx-h1", text: "Самоперевірка"})), ui.main]);
    ui.views = h("div", {class: "lx-views"}, ui.root);
    el.appendChild(ui.views);
    stack = [{key: "", view: ui.root}];
    measure();
    listen(doc, "keydown", onKey);
    listen(doc, "pointerdown", moves, true);
    listen(win, "resize", measure);
    listen(ui.panels, "touchstart", function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = e.timeStamp; }, {passive: true});
    listen(ui.panels, "touchend", function (e) {
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy, to = TABS[idx(tab) + (dx < 0 ? 1 : -1)];
      if (to && Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy) && e.timeStamp - st < 600) pickTab(to[0]);
    }, {passive: true});
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { if (box === el) measure(); });
    ["cards", "tests", "notes"].forEach(function (n) { load(n).catch(function () { return; }); });
    setTimeout(function () { if (box === el && !tab) L.route(["review"]); }, 0);
  };
  L.route = function (p) {
    var r = rep, key, j;
    rep = false;
    if (!box) return;
    p = Array.isArray(p) && HOME[p[0]] ? p.slice() : ["review"];
    if (p.length === 1) p = [HOME[p[0]]];
    key = p.join("/");
    if (sheetNow) sheetNow.close();
    if (p.length === 1) {
      if (stack.length > 1) { setTab(p[0], true); popTo(0); } else if (tab !== p[0]) setTab(p[0], !ready);
    } else if (stack[stack.length - 1].key !== key) {
      for (j = stack.length - 2; j > 0 && stack[j].key !== key; j--);
      if (j > 0) popTo(j); else push(p, r);
    }
    ready = true;
  };
  L.unmount = function () {
    if (!box) return;
    if (sheetNow) sheetNow.close(true);
    stack.slice(1).forEach(kill);
    offs.forEach(function (f) { f(); });
    box.textContent = "";
    box.classList.remove("lx", "lx-still");
    box = host = ui = stack = null;
  };
  L.addCard = function (c) {
    var d = get("cards", {}), now = Date.now(), book, deck;
    d.decks = d.decks || [];
    d.cards = d.cards || [];
    book = (host.catalog ? host.catalog() : []).filter(function (b) { return b.id === c.itemId; })[0];
    deck = d.decks.filter(function (x) { return c.itemId && x.itemId === c.itemId; })[0];
    if (!deck) {
      deck = {id: uid(), title: "З книжки: " + (book ? book.title : ""), itemId: c.itemId || "", subject: book ? book.subject : "", t: now};
      d.decks.push(deck);
    }
    d.cards.push({id: uid(), deck: deck.id, front: c.front || "", back: c.back || "", itemId: c.itemId || "", page: c.page || 0, t: now, due: 0, stab: 0, diff: 0, reps: 0, lapses: 0, last: 0});
    set("cards", d);
    refresh();
  };
  var band = null;
  L.unselect = function () {
    var b = band;
    band = null;
    if (!b) return;
    if (b.animate && !(host && host.calm && host.calm() === false)) b.animate([{opacity: 1}, {opacity: 0, transform: "translateY(8px)"}], {duration: 180, easing: EASE}).onfinish = function () { b.remove(); };
    else b.remove();
  };
  L.select = function (text, itemId, page, into, hst) {
    var inner = h("div"), q, a, err;
    text = String(text || "").replace(/\s+/g, " ").trim();
    L.unselect();
    if (!text) return;
    if (hst && !host) host = hst;
    band = h("div", {class: "lx lx-band-x", role: "region", "aria-label": "Виділений текст"}, inner);
    add(inner, h("div", {class: "lx-acts"}, [
      btn("Зробити картку", "pri", function () {
        q = h("input", {class: "lx-in", autocomplete: "off", enterkeyhint: "next", onkeydown: function (e) {
          if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); a.focus(); }
        }});
        a = h("textarea", {class: "lx-in", rows: "2"});
        a.value = text.slice(0, 600);
        err = h("p", {class: "lx-err", role: "status"});
        inner.textContent = "";
        add(inner, [field("Запитання", q), field("Відповідь", a), err, h("div", {class: "lx-acts"}, [
          btn("Зберегти", "pri", function () {
            if (!q.value.trim() || !a.value.trim()) { tick(err, q.value.trim() ? "Додай відповідь." : "Додай запитання."); (q.value.trim() ? a : q).focus(); return; }
            L.addCard({front: q.value.trim(), back: a.value.trim(), itemId: itemId, page: page});
            L.unselect();
          }),
          btn("Скасувати", "sec", L.unselect)
        ])]);
        q.focus();
      }),
      btn("Закрити", "quiet", L.unselect)
    ]));
    (into || doc.body).appendChild(band);
    if (band.animate && !(host && host.calm && host.calm() === false)) band.animate([{opacity: 0, transform: "translateY(12px)"}, {opacity: 1, transform: "none"}], {duration: 240, easing: EASE});
  };
  doc.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".lx-ib, .lx-link, .t-sh-finish, .b-kind"), s = b && b.querySelector(".ic");
    if (!s || !moves()) return;
    s.classList.remove("go");
    void s.getBoundingClientRect();
    s.classList.add("go");
    setTimeout(function () { s.classList.remove("go"); }, 1100);
  }, true);
  L.def = function (name, mod) { mods[name] = mod; };
  L.check = function (o, hst) {
    if (hst && !host) host = hst;
    return load("tests").then(function (m) { return m.make(o); });
  };
  function dots(el) {
    var base = el.placeholder, n = 0, t = 0;
    var stop = function () { clearInterval(t); t = 0; el.placeholder = base; };
    el.addEventListener("focus", function () {
      if (t || !moves()) return;
      n = 0;
      t = setInterval(function () {
        if (!el.isConnected || doc.activeElement !== el) { stop(); return; }
        el.placeholder = base + "...".slice(0, ++n % 4);
      }, 450);
    });
    el.addEventListener("blur", stop);
    return el;
  }
  L.Motion = Motion;
  L.kit = {
    dots: dots, h: h, add: add, each: each, icon: icon, pict: pict, icons: ICONS, ib: ib, btn: btn, cap: cap, empty: empty, field: field, choice: choice, rows: rows,
    svg: svg, look: look, keep: keep, items: items, sec: sec, link: link, blank: blank, hero: hero, art: art, badge: badge,
    subjects: ["math", "geometry", "physics", "biology", "chemistry", "history", "language", "ukr_lit", "english", "geography"].map(function (k) { return [k, look(k)[0]]; }),
    sheet: sheet, confirm: confirm, tell: tell, tick: tick, roll: roll, pl: pl, date: date, uid: uid, debounce: debounce, get: get, set: set, byGrade: byGrade, idb: idb,
    go: go, load: load, refresh: refresh, rich: rich, tex: tex, esc: esc, crc: crc, save: saveFile, pick: pick, shrink: shrink,
    Motion: Motion, base: base, host: function () { return host; }, box: function () { return box; }
  };
})();
