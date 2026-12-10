(function () {
  "use strict";
  var L = window.Learn, K = L.kit, h = K.h, M = K.Motion;
  var DAY = 864e5, CN = ["картка", "картки", "карток"];
  var W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587];
  var EASE = "cubic-bezier(.22,.8,.2,1)", EASE_IN = "cubic-bezier(.5,0,.85,.35)";

  function noop() { return; }
  function data() {
    var d = K.get("cards", {});
    if (!d || typeof d !== "object" || Array.isArray(d)) d = {};
    d.decks = Array.isArray(d.decks) ? d.decks : [];
    d.cards = Array.isArray(d.cards) ? d.cards : [];
    return d;
  }
  function deckOf(d, id) { return d.decks.filter(function (x) { return x.id === id; })[0]; }
  function ofDeck(d, id) { return d.cards.filter(function (c) { return c.deck === id; }); }
  function idsOf(cs) { return cs.map(function (c) { return c.id; }); }
  function isDue(c, now) { return (c.due || 0) <= now; }
  function flat(s) { return String(s || "").replace(/<[^>]*>/g, " ").replace(/\$/g, "").replace(/\s+/g, " ").trim(); }
  function clamp(v) { return Math.max(1, Math.min(10, v)); }
  function grade(c, good) {
    var now = Date.now(), g = good ? 3 : 1, s = c.stab, t, r;
    if (!c.reps || !s) {
      c.stab = W[g - 1];
      c.diff = clamp(W[4] - (g - 3) * W[5]);
    } else {
      t = Math.max(0, (now - (c.last || now)) / DAY);
      r = Math.pow(1 + 19 / 81 * t / s, -.5);
      c.stab = good ? s * (1 + Math.exp(W[8]) * (11 - c.diff) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1)) : Math.min(s, W[11] * Math.pow(c.diff, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
      c.diff = clamp(W[7] * W[4] + (1 - W[7]) * (c.diff - W[6] * (g - 3)));
    }
    c.stab = Math.max(.1, Math.round(c.stab * 1000) / 1000);
    c.diff = Math.round(c.diff * 1000) / 1000;
    c.reps = (c.reps || 0) + 1;
    if (!good) c.lapses = (c.lapses || 0) + 1;
    c.last = now;
    c.due = good ? now + Math.max(1, Math.round(c.stab)) * DAY : now;
  }
  function blank(deck) { return {id: K.uid(), deck: deck, front: "", back: "", itemId: "", page: 0, t: Date.now(), due: 0, stab: 0, diff: 0, reps: 0, lapses: 0, last: 0}; }
  function create() {
    var d = data(), deck = {id: K.uid(), title: "", itemId: "", subject: "", t: Date.now()};
    d.decks.push(deck);
    K.set("cards", d);
    K.go(["cards", "browse", deck.id]);
  }
  function setTitle(id, v) {
    var d = data();
    d.decks.forEach(function (x) { if (x.id === id) x.title = v; });
    K.set("cards", d);
  }
  function unused(d, k) { return !k.title && !ofDeck(d, k.id).length; }
  function dropDeck(id) {
    var d = data(), run = K.get("cards.run", null);
    d.cards.forEach(function (c) { if (c.deck === id && c.img) K.idb.del("cimg:" + c.id).catch(noop); });
    d.cards = d.cards.filter(function (c) { return c.deck !== id; });
    d.decks = d.decks.filter(function (x) { return x.id !== id; });
    K.set("cards", d);
    if (run && run.deck === id) K.set("cards.run", null);
  }
  function gone(scr) {
    scr.title("Колода");
    scr.actions([]);
    scr.el.textContent = "";
    scr.el.appendChild(K.empty("Цієї колоди вже немає.", "До карток", function () { K.go(["cards"]); }));
  }
  function tf(x) { return "translateX(" + x + "px) rotate(" + x * .035 + "deg)"; }
  function bind(el, o) {
    var x0 = 0, y0 = 0, x = 0, vx = 0, t0 = 0, on = 0, gen = 0;
    var put = function (v) {
      x = v;
      el.style.transform = v ? tf(v) : "";
      if (!o.ln) return;
      o.ly.style.setProperty("--p", Math.max(0, Math.min(1, v / 110)).toFixed(3));
      o.ln.style.setProperty("--p", Math.max(0, Math.min(1, -v / 110)).toFixed(3));
    };
    var up = function (e) {
      var was = on, g;
      on = 0;
      if (was === 1 && e.type === "pointerup") { o.tap(); return; }
      if (was !== 2) return;
      if ((Math.abs(x) > 110 || Math.abs(vx) > .5 && vx * x > 0 && Math.abs(x) > 24) && o.fling(x > 0, vx, x) !== false) return;
      g = ++gen;
      M.spring(x, 0, vx * 1000, function (v) { if (g === gen) put(v); });
    };
    el.addEventListener("pointerdown", function (e) {
      on = 0;
      if (e.button || e.target.closest("button")) return;
      gen++;
      x0 = e.clientX - x; y0 = e.clientY; t0 = e.timeStamp; vx = 0; on = 1;
    });
    el.addEventListener("pointermove", function (e) {
      var v = e.clientX - x0;
      if (!on) return;
      if (on === 1) {
        if (Math.abs(e.clientY - y0) > 12 && Math.abs(v - x) < 8) { on = 0; return; }
        if (Math.abs(v - x) < 8 || !o.can()) return;
        on = 2;
        el.setPointerCapture(e.pointerId);
      }
      vx = (v - x) / Math.max(1, e.timeStamp - t0);
      t0 = e.timeStamp;
      put(v);
    });
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }
  function face(c, back, o) {
    var s = back ? c.back : c.front;
    return h("div", {class: "c-face" + (back ? " back" : "") + (c.html ? " q" : "")}, [
      o.tools ? h("div", {class: "c-top"}, [h("span", {class: "c-tools"}, o.tools())]) : null,
      h("div", {class: "c-txt" + (!c.html && flat(s).length > 110 ? " long" : ""), html: c.html ? s : K.rich(s)})
    ]);
  }
  function card(c, o, urls) {
    var front = face(c, false, o), img, key = c.pic || c.img && "cimg:" + c.id;
    if (key) {
      img = h("img", {class: "c-img", alt: ""});
      front.insertBefore(img, front.querySelector(".c-txt"));
      K.idb.get(key).then(function (b) {
        var u;
        if (!b) return;
        u = URL.createObjectURL(b);
        urls.push(u);
        img.src = u;
      }, noop);
    }
    return h("div", {class: "c-card"}, [front, face(c, true, o)]);
  }
  function turn(el, on) {
    el.classList.toggle("flipped", on);
    el.style.transform = on ? "rotateY(180deg)" : "";
    if (M.on() && el.animate) el.animate([{transform: on ? "none" : "rotateY(180deg)"}, {transform: on ? "rotateY(180deg)" : "none"}], {duration: 420, easing: EASE});
  }

  function list(el) {
    var d = data(), decks = d.decks.filter(function (k) { return !unused(d, k); });
    el.textContent = "";
    if (!decks.length) {
      K.add(el, K.blank("Флеш-карток поки немає. Створи свою першу колоду.", [K.link("plus", "Створити колоду", create)]));
      return;
    }
    K.add(el, [
      K.sec("Колоди", K.link("plus", "Нова колода", create)),
      h("div", {class: "c-decks", role: "list"}, decks.map(function (k) {
        var title = k.title || "Без назви";
        return h("div", {class: "c-deck", role: "listitem"}, [
          h("button", {class: "c-deck-m", onclick: function () { K.go(["cards", ofDeck(data(), k.id).some(filled) ? "play" : "browse", k.id]); }}, [
            h("span", {class: "c-deck-i"}, K.pict("deck")),
            h("span", {class: "c-deck-b"}, [h("span", {class: "c-deck-t", text: title}), h("span", {class: "c-deck-s", text: K.pl(ofDeck(d, k.id).length, CN)})])
          ]),
          K.ib("pen", "Редагувати колоду: " + title, function () { K.go(["cards", "browse", k.id]); }),
          K.ib("trash", "Видалити колоду: " + title, function () {
            K.confirm("Видалити колоду?", [h("b", {text: "«" + title + "»"}), " і всі її картки зникнуть з цього пристрою."], "Видалити", function () { dropDeck(k.id); list(el); }, "trash");
          })
        ]);
      }))
    ]);
  }
  function filled(c) { return !!(c.front || c.back || c.img); }
  function play(scr, id) {
    var deck = deckOf(data(), id), cs = deck ? ofDeck(data(), id).filter(filled) : [], i, j, x;
    if (!cs.length) { gone(scr); return; }
    for (i = cs.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); x = cs[i]; cs[i] = cs[j]; cs[j] = x; }
    review(scr, {title: deck.title || "Без назви", cards: cs, home: ["cards"], keep: true});
  }
  function view(scr, id) {
    var urls = [], at = 0, cur = null, drag = null, el = null, flipped = false, writing = false, edit = null, fill = noop, quitW = noop, resume = noop;
    var stage = h("div", {class: "c-stage"}), strip = h("div", {class: "c-strip", role: "toolbar", "aria-label": "Картки колоди"});
    var cards = function () { return ofDeck(data(), id); };
    var stored = function (d, cid) { return d.cards.filter(function (y) { return y.id === cid; })[0]; };
    var place = function (nw, dir, x) {
      var old = drag;
      drag = nw;
      stage.appendChild(nw);
      if (old) {
        old.style.pointerEvents = "none";
        M.run(old, dir ? [{opacity: 1, transform: tf(x || 0)}, {opacity: 0, transform: tf(-dir * (stage.offsetWidth * .5 + 80))}] : [{opacity: 1}, {opacity: 0, transform: "scale(.94)"}], dir && x ? 200 : 220, EASE_IN, 0, "both").then(function () { old.remove(); });
      }
      M.run(nw, [{opacity: 0, transform: dir ? "translateX(" + dir * 48 + "px)" : "scale(.96)"}, {opacity: 1, transform: "none"}], 260, EASE, old ? 60 : 0);
    };
    var settle = function () {
      var d, c;
      if (!edit) return;
      d = data();
      c = stored(d, edit);
      edit = null;
      if (!c || c.front || c.back || c.img) return;
      d.cards.splice(d.cards.indexOf(c), 1);
      K.set("cards", d);
    };
    var chips = function (cs) {
      var on;
      strip.textContent = "";
      cs.forEach(function (c, k) {
        var here = writing ? edit === c.id : k === at;
        strip.appendChild(h("button", {class: "c-chip" + (here ? " on" : ""), "aria-label": "Картка " + (k + 1), "aria-current": here ? "true" : null, text: String(k + 1), onclick: function () { if (writing || !here) open(c.id, writing || k > at ? 1 : -1); }}));
      });
      strip.appendChild(h("button", {class: "c-chip add" + (writing && !edit ? " on" : ""), "aria-label": "Нова картка", onclick: function () { if (writing && !edit) resume(); else write(null, 1); }}, K.icon("plus")));
      on = strip.querySelector(".on");
      if (on) strip.scrollLeft = on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2;
    };
    var show = function (i, dir, x) {
      var cs, c;
      settle();
      cs = cards();
      if (!cs.length) { write(null, dir); return; }
      at = Math.max(0, Math.min(cs.length - 1, i));
      c = cur = cs[at];
      flipped = false;
      writing = false;
      el = card(c, {tools: function () {
        return [K.ib("pen", "Редагувати картку", function () { write(c, 0); }), K.ib("trash", "Видалити картку", function () { drop(c); })];
      }}, urls);
      place(h("div", {class: "c-drag", tabindex: "0", "aria-label": "Запитання: " + flat(c.front)}, el), dir, x);
      bind(drag, {tap: flip, can: function () { return true; }, fling: function (right, vx, dx) { return nav(right ? -1 : 1, dx); }});
      chips(cs);
    };
    var open = function (cid, dir) {
      settle();
      show(Math.max(0, idsOf(cards()).indexOf(cid)), dir);
    };
    var nav = function (d, x) {
      if (writing || at + d < 0 || at + d >= cards().length) return false;
      show(at + d, d, x);
    };
    var flip = function () {
      if (!cur || writing) return;
      flipped = !flipped;
      turn(el, flipped);
      drag.setAttribute("aria-label", flipped ? "Відповідь: " + flat(cur.back) : "Запитання: " + flat(cur.front));
    };
    var drop = function (c) {
      K.confirm("Видалити картку?", "Картка зникне з цього пристрою.", "Видалити", function () {
        var d = data(), x = stored(d, c.id);
        if (!x) return;
        d.cards.splice(d.cards.indexOf(x), 1);
        K.set("cards", d);
        if (x.img) K.idb.del("cimg:" + x.id).catch(noop);
        show(at, 0);
      }, "trash");
    };
    var write = function (c, dir) {
      var back = false, mine;
      settle();
      mine = edit = c ? c.id : null;
      var q = h("textarea", {class: "c-in", rows: "1", placeholder: " ", "aria-label": "Запитання", enterkeyhint: "next"});
      var a = h("textarea", {class: "c-in", rows: "1", placeholder: " ", "aria-label": "Відповідь", enterkeyhint: "done"});
      var field = function (box, hint) { return h("label", {class: "c-field"}, [h("span", {class: "c-hint", "aria-hidden": "true", html: K.esc(hint) + "<i>.</i><i>.</i><i>.</i>"}), h("span", {class: "c-slot"}, box)]); };
      var pic = h("span", {class: "c-pic"}), shot = h("div", {class: "c-shot"});
      var w = h("div", {class: "c-card"}, [
        h("div", {class: "c-face c-edit"}, [h("div", {class: "c-top"}, [h("span"), h("span", {class: "c-tools"}, [pic, K.ib("flip", "До відповіді", function () { side(true); })])]), shot, field(q, "Почни писати запитання тут")]),
        h("div", {class: "c-face back c-edit"}, [h("div", {class: "c-top"}, [h("span"), h("span", {class: "c-tools"}, K.ib("flip", "До запитання", function () { side(false); }))]), field(a, "Напиши відповідь тут")])
      ]);
      var keep = function (patch) {
        var d = data(), x = stored(d, mine), made = !x, f = q.value.trim(), b = a.value.trim();
        if (made) {
          if (!f && !b && !patch) return;
          x = blank(id);
          d.cards.push(x);
          mine = edit = x.id;
          at = ofDeck(d, id).length - 1;
        }
        x.front = f;
        x.back = b;
        if (patch) patch(x);
        K.set("cards", d);
        if (made) chips(cards());
      };
      var fit = function (t) {
        t.style.height = "auto";
        t.style.height = t.scrollHeight + "px";
      };
      var photo = function () {
        var x = stored(data(), mine), im;
        pic.textContent = "";
        shot.textContent = "";
        if (!x || !x.img) {
          pic.appendChild(K.ib("image", "Додати фото", function () {
            K.pick("image/*").then(K.shrink).then(function (o) {
              if (!w.isConnected) return;
              keep(function (y) { y.img = 1; });
              return K.idb.set("cimg:" + mine, o.blob).then(photo);
            }).catch(noop);
          }));
          return;
        }
        pic.appendChild(K.ib("close", "Прибрати фото", function () {
          keep(function (y) { delete y.img; });
          K.idb.del("cimg:" + mine).catch(noop);
          photo();
        }));
        im = shot.appendChild(h("img", {class: "c-img", alt: "Фото до картки"}));
        K.idb.get("cimg:" + mine).then(function (b) {
          var u;
          if (!b) return;
          u = URL.createObjectURL(b);
          urls.push(u);
          im.src = u;
        }, noop);
      };
      var side = function (on) {
        if (back !== on) { back = on; turn(w, on); }
        (on ? a : q).focus({preventScroll: true});
        fit(on ? a : q);
      };
      resume = function () { (back ? a : q).focus({preventScroll: true}); };
      cur = null;
      el = w;
      writing = true;
      place(h("div", {class: "c-drag c-write"}, w), dir);
      chips(cards());
      quitW = function () {
        var all;
        settle();
        all = cards();
        if (!all.length) { K.go(["cards"]); return; }
        show(mine && idsOf(all).indexOf(mine) >= 0 ? idsOf(all).indexOf(mine) : all.length - 1, -1);
      };
      fill = function () {
        var x = stored(data(), mine), k;
        if (!back) { if (q.value.trim() || x && x.img) side(true); else q.focus(); return; }
        if (!a.value.trim()) { a.focus(); return; }
        keep();
        if (c) { open(mine, 0); return; }
        write(null, 1);
        k = strip.children[strip.children.length - 2];
        if (k) M.enter(k, {y: 6, dur: 300});
      };
      [q, a].forEach(function (t) {
        t.addEventListener("input", function () { fit(t); keep(); });
        t.addEventListener("keydown", function (e) {
          e.stopPropagation();
          if (e.key === "Escape") { e.preventDefault(); quitW(); }
          else if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); fill(); }
          else if (e.key === "Backspace" && t === a && !a.value) { e.preventDefault(); side(false); }
        });
      });
      if (c) { q.value = c.front; a.value = c.back; }
      photo();
      q.focus({preventScroll: true});
      setTimeout(function () { if (w.isConnected && !back) q.focus({preventScroll: true}); }, 0);
      fit(q);
      fit(a);
    };
    var enter = function () {
      var cs = cards();
      if (K.get("cards.add", "") === id || !cs.length) { K.set("cards.add", ""); write(null, 0); return; }
      show(at, 0);
    };
    if (!deckOf(data(), id)) { gone(scr); return; }
    var name = h("input", {class: "b-name", value: deckOf(data(), id).title, placeholder: "Назва колоди", "aria-label": "Назва колоди", maxlength: "60", autocomplete: "off", enterkeyhint: "done",
      oninput: function () { setTitle(id, name.value.trim()); },
      ondblclick: function () { name.select(); },
      onkeydown: function (e) {
        e.stopPropagation();
        if (e.key !== "Enter" && e.key !== "Escape" || e.isComposing) return;
        e.preventDefault();
        name.blur();
        if (writing) resume();
      }});
    scr.t.textContent = "";
    scr.t.appendChild(name);
    K.add(scr.el, [stage, strip]);
    stage.addEventListener("mousedown", function (e) { if (writing && !e.target.closest("button, textarea")) e.preventDefault(); });
    stage.addEventListener("click", function (e) { if (writing && !e.target.closest("button, textarea")) resume(); });
    scr.keys = function (e) {
      var k = e.key, onBtn = e.target.closest && e.target.closest("button");
      if (writing) {
        if (k === "Escape") { e.preventDefault(); quitW(); }
        else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) resume();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((k === " " || k === "Enter") && !onBtn) { e.preventDefault(); flip(); }
      else if (k === "ArrowLeft") nav(-1);
      else if (k === "ArrowRight") nav(1);
      else if (k === "Delete" && cur) drop(cur);
    };
    scr.show = function () { if (!writing) enter(); };
    scr.on(function () {
      var d, k;
      settle();
      d = data();
      k = deckOf(d, id);
      urls.forEach(function (u) { URL.revokeObjectURL(u); });
      if (k && unused(d, k)) dropDeck(id);
    });
    enter();
  }

  function review(scr, temp) {
    var run = temp ? null : K.get("cards.run", null), d = temp ? {cards: temp.cards, decks: []} : data(), now = Date.now(), byId = {}, urls = [], cur = null, flipped = false, drag = null, el = null, deck, home;
    var prog = h("span", {class: "c-prog", "aria-live": "polite"}), stage = h("div", {class: "c-stage"});
    var no = h("button", {class: "c-sw no", type: "button", "aria-label": "Ще раз (свайп ліворуч)", onclick: function () { answer(false); }}, [K.icon("back"), h("span", {text: "Ще раз"})]);
    var yes = h("button", {class: "c-sw yes", type: "button", "aria-label": "Знаю (свайп праворуч)", onclick: function () { answer(true); }}, [h("span", {text: "Знаю"}), K.icon("next")]);
    var dock = scr.dock([no, yes]);
    var reveal = function (on) {
      dock.classList.toggle("on", on);
      no.disabled = yes.disabled = !on;
      no.style.removeProperty("--p");
      yes.style.removeProperty("--p");
    };
    var nudge = function () {
      var n = +K.get("cards.nudge", 0);
      if (n >= 3 || !M.on() || !drag) return;
      K.set("cards.nudge", n + 1);
      M.run(drag, [{transform: "none"}, {transform: tf(-26), offset: .3}, {transform: tf(26), offset: .7}, {transform: "none"}], 1100, "cubic-bezier(.45,0,.55,1)", 450);
    };
    var type = function (box, wait) {
      var nodes = [], walk, all = 0, t0 = 0, dur;
      if (!box || !M.on() || box.querySelector("math, img, .lx-tex")) return;
      walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) { nodes.push([walk.currentNode, walk.currentNode.data]); all += walk.currentNode.data.length; }
      if (!all || all > 160) return;
      dur = Math.min(900, 140 + all * 22);
      nodes.forEach(function (n) { n[0].data = ""; });
      box.classList.add("typing");
      setTimeout(function () { requestAnimationFrame(function step(ts) {
        var k, left;
        t0 = t0 || ts;
        k = Math.round(Math.min(1, (ts - t0) / dur) * all);
        left = k;
        nodes.forEach(function (n) { var c = Math.max(0, Math.min(n[1].length, left)); n[0].data = n[1].slice(0, c); left -= c; });
        if (k < all && box.isConnected) requestAnimationFrame(step);
        else box.classList.remove("typing");
      }); }, wait || 0);
    };
    var flip = function () {
      if (!cur) return;
      flipped = !flipped;
      turn(el, flipped);
      drag.setAttribute("aria-label", flipped ? "Відповідь: " + flat(cur.back) : "Запитання: " + flat(cur.front));
      if (flipped && no.disabled) { reveal(true); type(el.querySelector(".back .c-txt"), 160); nudge(); }
    };
    var mount = function () {
      scr.el.textContent = "";
      stage.textContent = "";
      K.add(scr.el, [stage]);
      scr.actions([prog]);
      show();
    };
    var finish = function () {
      if (!temp) K.set("cards.run", null);
      cur = null;
      K.go(home, true);
    };
    var show = function () {
      var c;
      while (run.i < run.queue.length && !byId[run.queue[run.i]]) run.i++;
      if (run.i >= run.queue.length) { finish(); return; }
      c = cur = byId[run.queue[run.i]];
      flipped = false;
      reveal(false);
      K.tick(prog, Math.min(run.ok + 1, run.total) + " / " + run.total);
      el = card(c, {}, urls);
      drag = h("div", {class: "c-drag", tabindex: "0", "aria-label": "Запитання: " + flat(c.front)}, [el]);
      stage.appendChild(drag);
      M.run(drag, [{opacity: 0, transform: "scale(.96)"}, {opacity: 1, transform: "none"}], 220);
      bind(drag, {tap: flip, can: function () { return flipped; }, fling: function (good, vx, x) { answer(good, vx, x); }, ly: yes, ln: no});
    };
    var answer = function (good, vx, x) {
      var c = cur, old = drag, dd, i, w;
      if (!c) return;
      cur = null;
      dd = temp && !temp.keep ? {cards: []} : data();
      i = idsOf(dd.cards).indexOf(c.id);
      if (i >= 0) {
        grade(dd.cards[i], good);
        K.set("cards", dd);
        byId[c.id] = dd.cards[i];
      }
      if (good) run.ok++;
      else { run.miss[c.id] = 1; run.queue.push(c.id); }
      run.i++;
      if (!temp) K.set("cards.run", run);
      old.style.pointerEvents = "none";
      w = (good ? 1 : -1) * (stage.offsetWidth * .6 + 120);
      M.run(old, [{opacity: 1, transform: tf(x || 0)}, {opacity: 0, transform: tf(w)}], vx ? Math.max(160, Math.min(300, 200 / Math.abs(vx))) : 220, vx ? "linear" : EASE_IN, 0, "both").then(function () { old.remove(); });
      show();
    };
    var start = function (ids) {
      run = {deck: deck ? deck.id : "", queue: ids.slice(), i: 0, total: ids.length, ok: 0, miss: {}};
      if (!temp && ids.length) K.set("cards.run", run);
      mount();
    };
    dock.classList.add("mid", "ends");
    d.cards.forEach(function (c) { byId[c.id] = c; });
    deck = !temp && run && run.deck ? deckOf(d, run.deck) : null;
    home = temp ? temp.home : deck ? ["cards", "browse", deck.id] : ["cards"];
    scr.title(temp ? temp.title : deck ? deck.title || "Без назви" : "Повторення");
    scr.keys = function (e) {
      var k = e.key, onBtn = e.target.closest && e.target.closest("button");
      if (!cur || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((k === " " || k === "Enter") && !onBtn) { e.preventDefault(); flip(); }
      else if (!no.disabled && (k === "1" || k === "ArrowLeft")) answer(false);
      else if (!no.disabled && (k === "2" || k === "ArrowRight")) answer(true);
    };
    scr.on(function () { urls.forEach(function (u) { URL.revokeObjectURL(u); }); });
    if (run && run.queue && run.i < run.queue.length) mount();
    else start(idsOf(d.cards.filter(function (c) { return temp || isDue(c, now); })));
  }

  L.def("cards", {
    list: list,
    open: function (scr, p) {
      if (p[0] === "review") review(scr);
      else if (p[0] === "browse") view(scr, p[1]);
      else if (p[0] === "play") play(scr, p[1]);
      else scr.el.appendChild(K.empty("Такого екрана немає.", "До карток", function () { K.go(["cards"]); }));
    }
  });
})();
