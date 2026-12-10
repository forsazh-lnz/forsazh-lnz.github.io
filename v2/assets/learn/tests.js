(function () {
  "use strict";
  var L = window.Learn, K = L.kit, h = K.h, M = K.Motion, doc = document;
  var LET = "АБВГД", NM = ["завдання", "завдання", "завдань"], banks = {};
  var TYPES = [["single", "Одна відповідь"], ["match", "Відповідність"], ["short", "Коротка відповідь"], ["order", "Послідовність"]];
  var KIND = {single: "Познач одну відповідь", short: "Впиши відповідь", match: "Добери пару для кожного рядка", order: "Розташуй за порядком"};
  var PERM = {2: [1, 0], 3: [1, 2, 0], 4: [2, 0, 3, 1], 5: [3, 0, 4, 1, 2]};
  var P = "practice";

  function data() {
    var d = K.get("tests", {});
    if (!d || typeof d !== "object" || Array.isArray(d)) d = {};
    d.tests = Array.isArray(d.tests) ? d.tests.filter(function (t) { return t && t.src !== "deck"; }) : [];
    d.results = Array.isArray(d.results) ? d.results : [];
    return d;
  }
  function shuffle(a) {
    for (var i = a.length - 1, j, x; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function putTest(t) {
    var d = data(), i = d.tests.map(function (x) { return x.id; }).indexOf(t.id);
    if (i < 0) d.tests.push(t); else d.tests[i] = t;
    K.set("tests", d);
  }
  function dropPic(q) { if (q.img) K.idb.del(q.img).catch(function () { return; }); }
  function showPic(im, key) {
    K.idb.get(key).then(function (b) {
      if (!b) return;
      var u = URL.createObjectURL(b);
      im.onload = function () { URL.revokeObjectURL(u); };
      im.src = u;
    }).catch(function () { return; });
  }
  function figure(key) {
    var im = h("img", {class: "t-pic", alt: "Фото до запитання", draggable: "false"});
    showPic(im, key);
    return im;
  }
  function dropTest(id) {
    var d = data();
    d.tests.forEach(function (x) { if (x.id === id) (x.tasks || []).forEach(dropPic); });
    d.tests = d.tests.filter(function (x) { return x.id !== id; });
    K.set("tests", d);
  }
  function usable(t) {
    var c = Object.assign({}, t);
    c.tasks = (t.tasks || []).filter(function (q) { return q.ok !== false; });
    return c;
  }
  function find(id) {
    var t = data().tests.filter(function (x) { return x.id === id; })[0];
    return Promise.resolve(t && usable(t));
  }
  function has(v) { return Array.isArray(v) ? v.some(function (x) { return x != null; }) : v != null && String(v).trim() !== ""; }
  function norm(s) { return String(s == null ? "" : s).replace(/\s/g, "").replace(/[−–]/g, "-").replace(/,/g, ".").toLowerCase(); }
  function earn(q, v) {
    var p = q.points || 1, a = q.answer, ok = 0, x, y;
    if (!has(v)) return 0;
    if (q.type === "single") return v === a ? p : 0;
    if (q.type === "short") {
      x = norm(v);
      return [a].concat(q.alt || []).some(function (z) {
        y = norm(z);
        return x === y || !isNaN(x) && !isNaN(y) && +x === +y;
      }) ? p : 0;
    }
    a.forEach(function (c, i) { if (v[i] === c) ok++; });
    return q.type === "match" ? Math.round(p * ok / a.length) : Math.floor(p * ok / a.length);
  }
  function optionText(s) {
    if (!String(s).includes("$")) return String(s);
    var el = h("span", {html: K.rich(s)});
    K.each(el.querySelectorAll(".fx-f"), function (f) { f.firstElementChild.after("/"); });
    K.each(el.querySelectorAll("sup, sub"), function (p) { p.prepend(p.tagName === "SUP" ? "^" : "_"); });
    return el.textContent;
  }
  function fmt(q, v) {
    if (!has(v)) return "—";
    if (q.type === "single") return q.options[v];
    if (q.type === "short") return String(v);
    if (q.type === "match") return q.left.map(function (left, k) { return left + " → " + (q.right[v[k]] || "—"); }).join("\n");
    return q.items.map(function (_, rank) { return q.items[v.indexOf(rank)] || "—"; }).join(" → ");
  }
  function mins(sec) { return sec < 60 ? sec + "\u00a0с" : Math.round(sec / 60) + "\u00a0хв"; }
  function calm(s) {
    var up, low;
    s = String(s == null ? "" : s);
    up = (s.match(/[A-ZА-ЯҐЄІЇ]/g) || []).length;
    low = (s.match(/[a-zа-яґєії]/g) || []).length;
    if (up < low * 2 || s.indexOf("$") >= 0 || !/[A-ZА-ЯҐЄІЇ]{5,}/.test(s)) return s;
    return s.toLocaleLowerCase("uk").replace(/(^[^a-zа-яґєії]*|[.!?]\s+|«\s*)([a-zа-яґєії])/g, function (m, a, b) { return a + b.toLocaleUpperCase("uk"); });
  }
  function gone(scr) {
    scr.title("Тест");
    scr.el.appendChild(K.empty("Цього тесту вже немає.", "До тестів", function () { K.go([P]); }));
  }

  // Any test opens two ways: the NMT run with answer sheet, or as swipe flashcards.
  function start(t) {
    var run = K.get("tests.run", null);
    if (run && run.testId !== t.id && data().tests.some(function (x) { return x.id === run.testId; })) {
      K.sheet({title: "Є незавершений тест", cls: "lx-ask", lead: K.icon("clock"), body: [
        h("p", {class: "lx-note", text: "«" + run.title + "» ще триває."}),
        h("div", {class: "lx-acts"}, [
          K.btn("Почати новий", "sec", function () { K.set("tests.run", null); K.go([P, "run", t.id]); }),
          K.btn("Продовжити", "pri", function () { K.go([P, "run", run.testId]); })
        ])
      ]});
      return;
    }
    K.go([P, "run", t.id]);
  }
  function subj(k) { var l = k && K.look(k); return l && l !== K.look("other") ? l[0] : ""; }
  function create() {
    var t = {id: K.uid(), title: "Новий тест", minutes: 0, tasks: [], t: Date.now()};
    putTest(t);
    K.go([P, "build", t.id]);
  }
  function acts(t, own) {
    return [
      t.src !== "t" ? K.ib("pen", "Редагувати: " + t.title, function () { K.go([P, "build", t.id]); }) : null,
      K.ib("trash", "Видалити: " + t.title, function () {
        K.confirm("Видалити тест?", [h("b", {text: "«" + t.title + "»"}), " зникне з цього пристрою."], "Видалити", function () { dropTest(t.id); K.refresh(); }, "trash");
      })
    ];
  }
  function list(el) {
    var d = data();
    var books = d.tests.filter(function (t) { return t.src === "book"; }).sort(function (a, b) { return b.t - a.t; });
    var theirs = K.byGrade(d.tests.filter(function (t) { return t.src === "t"; }), function (t) { return [t.grade]; });
    var mine = d.tests.filter(function (t) { return !t.src; });
    var row = function (t) {
      var u = usable(t), n = u.tasks.length, own = !t.src;
      return {
        t: t.title || "Тест",
        s: t.src === "t" ? "Від учителя" : t.book || subj(t.subject) || (n ? K.pl(n, NM) : "Ще без завдань"),
        subject: t.subject || "",
        glyph: "quiz",
        go: function () { if (n) start(u); else if (own) K.go([P, "build", t.id]); },
        acts: acts(t, own)
      };
    };
    var rows = books.concat(mine, theirs).map(row);
    var make = [K.link("book", "З підручника", function () { K.go([P, "pick"]); }), K.link("pen", "Свій тест", create)];
    P = "practice";
    el.textContent = "";
    K.add(el, rows.length ? [K.sec("Мої тести", make), K.items(rows)] : K.blank("Тестів поки немає. Ти можеш створити тест, додаючи запитання власноруч, або згенерувати його автоматично до будь-якого розділу книги.", make));
  }
  function chapters(scr, id) {
    var host = K.host(), book = (host.books ? host.books() : []).filter(function (b) { return String(b.id) === String(id); })[0], busy = false;
    var box = h("div", {class: "tc-list"}), err = h("p", {class: "lx-err", role: "status"});
    var skeleton = function () {
      var i;
      box.textContent = "";
      for (i = 0; i < 7; i++) box.appendChild(h("div", {class: "tc-sk", style: "--w:" + [72, 54, 63, 48, 68, 58, 44][i] + "%"}));
    };
    var pick = function (btn, c, to) {
      if (busy) return;
      busy = true;
      K.tick(err, "");
      var label = btn.lastChild, was = label.textContent;
      box.classList.add("busy");
      btn.classList.add("on");
      btn.setAttribute("aria-busy", "true");
      label.textContent = "Читаю…";
      fromBank({itemId: id, book: book.title, subject: book.subject || "", title: c.t, from: c.p, to: to}).then(function (tid) {
        if (scr.dead) return;
        if (tid) K.go([P, "run", tid], true); else read(btn, c, to, was);
      }, function () {
        if (!scr.dead) nope(btn, was, "net");
      });
    };
    var read = function (btn, c, to, was) {
      var nums = [], k = Math.min(14, to - c.p + 1), j;
      for (j = 0; j < k; j++) nums.push(k > 1 ? c.p + Math.round(j * (to - c.p) / (k - 1)) : c.p);
      Promise.resolve().then(function () { return host.text(id, c.p, to, nums); }).then(function (txt) {
        return make({itemId: id, book: book.title, subject: book.subject || "", title: c.t, from: c.p, to: to, pages: txt.pages, nums: txt.nums});
      }).then(function (tid) {
        if (!scr.dead) K.go([P, "run", tid], true);
      }, function (e) {
        if (!scr.dead) nope(btn, was, e === "few" ? "few" : "net", c);
      });
    };
    var nope = function (btn, was, why, c) {
      busy = false;
      box.classList.remove("busy");
      btn.classList.remove("on");
      btn.removeAttribute("aria-busy");
      btn.lastChild.textContent = was;
      K.tick(err, why === "few" ? "Для розділу «" + calm(c.t) + "» поки немає запитань. Обери інший." : "Не вдалося завантажити запитання. Перевір інтернет і спробуй ще раз.");
      err.scrollIntoView({block: "nearest", behavior: M.on() ? "smooth" : "auto"});
    };
    var row = function (c, to, num, text, all) {
      var btn = h("button", {class: "tc-row" + (all ? " all" : ""), onclick: function () { pick(btn, c, to); }}, [
        h("b", {class: "tc-num"}, all ? K.icon("test") : num),
        h("span", {class: "tc-t", text: text}),
        h("em", {class: "tc-p"})
      ]);
      return btn;
    };
    var leaf = function (x) {
      var t = calm(x.c.t), m = t.match(/^(§\s*[\d–-]+|\d{1,3}(?:[–-]\d{1,3})?)[.)]?\s+(.+)$/);
      return row(x.c, x.to, m ? m[1] : "", m ? m[2] : t);
    };
    var group = function (g) {
      var t = calm(g.c.t), m = t.match(/^(тема|розділ|глава|частина|§)\s*(\d+|[IVXІ]+(?![а-яіїєґ]))\s*[.:)—–-]*\s*(.*)$/i), name = m && m[3] ? m[3] : t;
      if (name === name.toLocaleUpperCase("uk")) name = name.toLocaleLowerCase("uk");
      name = name.charAt(0).toLocaleUpperCase("uk") + name.slice(1);
      var n = g.kids.length, para = g.kids.every(function (x) { return /^\s*§/.test(x.c.t); });
      var body = h("div", {class: "tc-body", hidden: true}, [row(g.c, g.to, "", m && /^тема$/i.test(m[1]) ? "Тест за всю тему" : m && m[1] === "§" ? "Тест за весь параграф" : "Тест за весь розділ", true)].concat(g.kids.map(leaf)));
      var head = h("button", {class: "tc-head", "aria-expanded": "false", onclick: function () { if (!busy) unfold(sec, body.hidden); }}, [
        h("span", {class: "tc-badge"}, m ? m[2] : K.icon("book")),
        h("span", {class: "tc-hx"}, [h("span", {class: "tc-h", text: name}), n ? h("span", {class: "tc-s", text: K.pl(n, para ? ["параграф", "параграфи", "параграфів"] : ["пункт", "пункти", "пунктів"])}) : null]),
        K.icon("next")
      ]);
      var sec = h("section", {class: "tc-group"}, [head, body]);
      return sec;
    };
    var unfold = function (sec, on) {
      K.each(box.querySelectorAll(".tc-group.open"), function (x) { if (x !== sec) unfold(x, false); });
      sec.classList.toggle("open", on);
      sec.firstChild.setAttribute("aria-expanded", String(on));
      sec.lastChild.hidden = !on;
      if (!on) return;
      M.enter(sec.lastChild, {y: -4, dur: 140});
      if (sec.getBoundingClientRect().top < 56) sec.scrollIntoView({block: "start", behavior: M.on() ? "smooth" : "auto"});
    };
    var show = function (toc) {
      var list = (toc.list || []).filter(function (c) { return c && c.t && c.p >= 1; }), n = toc.pages || book.pages || 0, groups = [], g = null;
      if (scr.dead) return;
      box.textContent = "";
      var nested = list.some(function (c) { return c.l; });
      var isHead = function (c, i) { return nested ? !c.l && !!(list[i + 1] && list[i + 1].l) : /^\s*(тема|розділ|глава|частина)(?![а-яіїєґ])/i.test(c.t); };
      list.forEach(function (c, i) {
        var head = isHead(c, i), next = list.slice(i + 1).filter(function (x, j) { return (head && !nested ? isHead(x, i + 1 + j) : (x.l || 0) <= (c.l || 0)) && x.p >= c.p; })[0], to = Math.max(c.p, next ? next.p - 1 : n || c.p + 9);
        if (head) { groups.push(g = {c: c, to: to, kids: []}); return; }
        if (nested && !c.l) { g = null; return; }
        if (!g) groups.push(g = {c: null, kids: []});
        g.kids.push({c: c, to: to});
      });
      groups.forEach(function (x, i) {
        var el = x.c ? group(x) : h("section", {class: "tc-group solo"}, h("div", {class: "tc-body"}, x.kids.map(leaf)));
        box.appendChild(el);
        if (i < 12) M.enter(el, {y: 4, dur: 180, delay: i * 12});
      });
      if (groups.length === 1 && groups[0].c) unfold(box.firstChild, true);
    };
    var fail = function (e) {
      if (scr.dead) return;
      box.textContent = "";
      box.appendChild(K.empty(/missing/i.test(String(e && (e.name || e.message) || "")) ? "Файл цієї книжки зараз недоступний, тому зміст не відкрився." : "Не вдалося завантажити зміст. Перевір інтернет.", "Спробувати ще", function () { load(); }));
    };
    var load = function () {
      skeleton();
      Promise.resolve().then(function () { return host.toc(id); }).then(show, fail);
    };
    scr.title(book ? book.title : "Зміст");
    if (!book || !host.toc) {
      scr.el.appendChild(K.empty("Цієї книжки тут уже немає.", "До підручників", function () { K.go([P, "pick"]); }));
      return;
    }
    K.add(scr.el, h("div", {class: "tc"}, [err, box]));
    load();
  }
  function pickBook(scr) {
    var host = K.host(), books = host.books ? host.books() : [], fc = host.facets ? host.facets() : {}, keys = ["grade", "subject"].filter(function (k) { return fc[k]; });
    var sel = {}, open = "", grid = h("div", {class: "grid"}), panel = h("aside", {class: "fpanel", "aria-label": "Фільтри"}), count = h("p", {class: "lx-note t-count", role: "status"});
    var ic = function (n) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
    var values = function (k) {
      var seen = {}, f = fc[k];
      books.forEach(function (b) { f.of(b).forEach(function (v) { if (v) seen[v] = 1; }); });
      return f.order.filter(function (v) { return seen[v]; }).concat(Object.keys(seen).filter(function (v) { return f.order.indexOf(v) < 0; }));
    };
    var paint = function () {
      panel.textContent = "";
      keys.forEach(function (k) {
        var f = fc[k], on = sel[k], vals = values(k), w = f.words || [k, k, [k, k, k]], pills = h("div", {class: "pills"});
        var head = h("button", {class: "fhead", type: "button", "aria-expanded": String(open === k)});
        var group = h("div", {class: "fgroup" + (open === k ? " open" : "") + (on.length ? " set" : "")}, [head, h("div", {class: "fbody", role: "group", "aria-label": w[1]}, h("div", {class: "fbody-in"}, h("div", {class: "pills-wrap"}, pills)))]);
        if (vals.length < 2 && !on.length) return;
        head.innerHTML = '<span class="flabel">' + K.esc(on.length === 1 ? w[0] : w[1]) + '</span><span class="fval">' + K.esc(on.length ? (on.length === 1 ? f.label(on[0]) : K.pl(on.length, w[2])) : "Усі") + "</span>" + ic("chevron");
        head.classList.remove("lx-b");
        head.addEventListener("click", function () { open = open === k ? "" : k; paint(); });
        [""].concat(vals).forEach(function (v) {
          var b = h("button", {class: "pill", type: "button", "aria-pressed": String(v ? on.indexOf(v) >= 0 : !on.length)});
          b.classList.remove("lx-b");
          b.innerHTML = ic("check") + "<span>" + K.esc(v ? f.label(v) : "Усі") + "</span>";
          b.addEventListener("click", function () {
            var i = on.indexOf(v);
            if (!v) on.length = 0; else if (i < 0) on.push(v); else on.splice(i, 1);
            paint();
            fill();
          });
          pills.appendChild(b);
        });
        panel.appendChild(group);
      });
      panel.hidden = !panel.firstChild;
    };
    var fill = function () {
      var shown = books.filter(function (b) { return keys.every(function (k) { return !sel[k].length || fc[k].of(b).some(function (v) { return sel[k].indexOf(v) >= 0; }); }); });
      grid.textContent = "";
      count.textContent = K.pl(shown.length, ["підручник", "підручники", "підручників"]);
      shown.forEach(function (b, i) {
        var card = h("article", {class: "card"}), a, go = function () { K.go([P, "pick", String(b.id)]); };
        card.innerHTML = '<a class="card-link" role="link" tabindex="0"><span class="bk">' + (host.cover ? host.cover(b) : "") + '</span><h3 class="card-title">' + K.esc(b.title) + '</h3></a><div class="card-meta"><span class="card-info">' + (host.info ? host.info(b) : "") + "</span></div>";
        a = card.firstChild;
        a.addEventListener("click", go);
        a.addEventListener("pointerdown", function () { if (host.toc) Promise.resolve().then(function () { return host.toc(b.id); }).catch(function () { return null; }); });
        a.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
        grid.appendChild(card);
        if (first && i < 12) M.enter(card, {y: 6, dur: 180, delay: i * 12});
      });
      if (!shown.length) grid.appendChild(h("p", {class: "lx-note", text: "Нічого не знайдено."}));
      first = false;
    }, first = true;
    keys.forEach(function (k) { sel[k] = []; });
    scr.title("Обери підручник");
    if (books.length) {
      K.add(scr.el, [count, h("div", {class: "catalog"}, [panel, grid])]);
      paint();
      fill();
    } else scr.el.appendChild(K.empty("Підручники з’являться, щойно завантажиться бібліотека.", "До практики", function () { K.go([P]); }));
  }

  function runScreen(scr, id, rev) {
    find(id).then(function (t) {
      if (scr.dead) return;
      if (!t || !t.tasks.length) { gone(scr); return; }
      var N = t.tasks.length, run = rev ? {testId: id, cur: 0, ans: rev.ans || {}} : K.get("tests.run", null), limit = rev ? 0 : (t.minutes || 0) * 60000;
      var finished = !!rev, secs = 0, t0 = Date.now(), usedBase, qid = "question-" + K.uid();
      if (!run || run.testId !== id) run = {testId: id, title: t.title, cur: 0, ans: {}, used: 0, t: Date.now()};
      run.ans = run.ans || {};
      run.cur = Math.max(0, Math.min(run.cur || 0, N - 1));
      usedBase = run.used || 0;

      var clockEl = h("span"), pill = h("span", {class: "t-timer", role: "timer", "aria-label": limit ? "Залишилось часу" : "Минуло часу"}, [K.icon("clock"), clockEl]);
      function finBtn(fn) { return h("button", {class: "lx-btn t-sh-finish t-fin", onclick: fn}, [K.icon("flag"), h("span", {text: "Завершити тест"})]); }
      function sheetBox(onGo, onFin) {
        var grid = h("nav", {class: "t-nums", "aria-label": "Перейти до завдання"}), end = rev ? K.btn("Пройти ще раз", "pri t-sh-finish", again) : finBtn(onFin);
        var box = h("div", {class: "t-sheet"}, [
          h("h4", {class: "t-sh-title", text: rev ? "Відповіді" : "Бланк відповідей"}),
          rev ? h("p", {class: "t-sh-note", text: "Бали: " + rev.got + " з " + rev.max}) : null,
          grid,
          end
        ]);
        return {el: box, paint: function () {
          var on, all = rev || t.tasks.every(function (_, i) { return full(i); });
          end.classList.toggle("pri", all);
          grid.replaceChildren.apply(grid, t.tasks.map(function (_, i) {
            var good = rev && earn(t.tasks[i], run.ans[i]) >= (t.tasks[i].points || 1);
            return h("button", {class: "t-num" + (rev ? (good ? " good" : " bad") : full(i) ? " saved" : "") + (i === run.cur ? " on" : ""), "aria-label": "Завдання " + (i + 1) + ". " + (rev ? (good ? "Правильно" : "Помилка") : full(i) ? "Збережено" : "Без відповіді"), "aria-current": i === run.cur ? "step" : null, onclick: function () { onGo(i); }}, [String(i + 1)]);
          }));
          on = grid.querySelector(".on");
          if (on && grid.scrollWidth > grid.clientWidth) grid.scrollLeft = on.offsetLeft - grid.clientWidth / 2 + on.offsetWidth / 2;
        }};
      }
      var asideBox = N > 1 ? sheetBox(move, finish) : null;
      var stage = h("section", {class: "t-task", "aria-labelledby": qid});
      var actions = N === 1 ? h("div", {class: "t-actions"}, [rev ? K.btn("Пройти ще раз", "pri t-sh-finish", again) : finBtn(finish)]) : null;
      function again() { K.go([P, "run", id], true); }
      function reveal(q, v) {
        var ok = earn(q, v) >= (q.points || 1), tail = [];
        if (q.type === "single") K.each(stage.querySelectorAll(".t-opt"), function (o, k) {
          o.querySelector("input").disabled = true;
          o.classList.toggle("ok", k === q.answer);
          o.classList.toggle("bad", k === v && k !== q.answer);
        });
        else if (q.type === "short") {
          var w = stage.querySelector(".t-write");
          w.querySelector("input").readOnly = true;
          w.classList.add(ok ? "ok" : "bad");
          if (!ok) {
            var two = h("div", {class: "t-two"});
            w.querySelector("input").placeholder = "Без відповіді";
            w.parentNode.insertBefore(two, w);
            K.add(two, [
              h("div", {class: "t-col"}, [h("span", {class: "t-cap", text: "Твоя відповідь"}), w]),
              h("div", {class: "t-col"}, [h("span", {class: "t-cap good", text: "Правильна відповідь"}), h("div", {class: "t-write ok t-ans"}, [h("i", {class: "t-key", "aria-hidden": "true"}, K.icon("check")), h("span", {class: "t-given", html: K.rich(fmt(q, q.answer))})])])
            ]);
          }
        } else if (q.type === "match") {
          K.each(stage.querySelectorAll(".t-grid .t-gr"), function (row, r) {
            if (!r) return;
            K.each(row.querySelectorAll(".t-pair"), function (b, j) {
              var k = r - 1, mine = Array.isArray(v) && v[k] === j;
              b.disabled = true;
              b.classList.remove("used");
              b.classList.toggle("right", q.answer[k] === j);
              b.classList.toggle("wrong", mine && q.answer[k] !== j);
            });
          });
        } else {
          K.each(stage.querySelectorAll(".t-opt"), function (b) { b.disabled = true; });
          if (!ok) tail.push(h("p", {class: "t-right", html: K.rich("Правильний порядок: " + fmt(q, q.answer))}));
          var hint = stage.querySelector(".lx-note");
          if (hint) hint.remove();
        }
        if (q.explain) tail.push(h("details", {class: "t-why"}, [h("summary", {text: "Пояснення"}), h("p", {class: "lx-note", html: K.rich(q.explain)})]));
        K.add(stage, tail);
      }
      function save() { if (!rev) K.set("tests.run", run); }
      function ready() { if (asideBox) asideBox.paint(); else if (actions && !rev) actions.firstChild.classList.toggle("pri", full(0)); }
      function used() { return usedBase + Date.now() - t0; }
      function edit(value) {
        run.ans[run.cur] = value;
        save();
        ready();
      }
      function full(i) {
        var q = t.tasks[i], v = run.ans[i];
        return q.type === "single" || q.type === "short" ? has(v) : Array.isArray(v) && (q.left || q.items).every(function (_, k) { return v[k] != null; });
      }
      function step() { if (run.cur === N - 1) finish(); else move(run.cur + 1); }      function answer(q, v) {
        if (q.type === "single") return h("div", {class: "t-opts", role: "radiogroup", "aria-labelledby": qid}, q.options.map(function (o, k) {
          return h("label", {class: "t-opt"}, [h("input", {class: "t-radio", type: "radio", name: qid, checked: v === k, "aria-label": optionText(o), onchange: function () { edit(k); }}), h("i", {class: "t-key", "aria-hidden": "true", text: LET[k]}), h("span", {html: K.rich(o)})]);
        }));
        if (q.type === "short") return h("label", {class: "t-write"}, [h("i", {class: "t-key", "aria-hidden": "true"}, K.icon("pen")), h("input", {class: "t-short", type: "text", inputmode: /^\d+(?:[.,]\d+)?$/.test(q.answer) ? "decimal" : "text", enterkeyhint: run.cur === N - 1 ? "done" : "next", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Відповідь", "aria-describedby": qid, placeholder: "Впиши відповідь", value: v == null ? "" : v, oninput: function () { edit(this.value); }})]);
        var values = Array.isArray(v) ? v.slice() : [];
        if (q.type === "match") {
          var sets = [], tick = function () {
            sets.forEach(function (set, k) {
              K.each(set.querySelectorAll("button"), function (x, j) {
                x.setAttribute("aria-checked", String(values[k] === j));
                x.classList.toggle("used", values[k] !== j && values.indexOf(j) >= 0);
              });
            });
          };
          var column = function (list, mark) {
            return h("ol", {class: "t-col"}, list.map(function (x, i) { return h("li", null, [h("b", {text: mark(i)}), h("span", {html: K.rich(x)})]); }));
          };
          var head = h("div", {class: "t-gr", "aria-hidden": "true"}, [h("b")].concat(q.right.map(function (_, j) { return h("b", {text: LET[j]}); })));
          var grid = h("div", {class: "t-grid", style: "--n:" + q.right.length}, [head].concat(q.left.map(function (left, k) {
            var set = h("div", {class: "t-gr", role: "radiogroup", "aria-label": optionText(left)}, [h("b", {"aria-hidden": "true", text: k + 1})].concat(q.right.map(function (right, j) {
              return h("button", {class: "t-pair", role: "radio", "aria-label": LET[j] + ": " + optionText(right), onclick: function () {
                var on = values[k] === j;
                q.left.forEach(function (_, i) { if (values[i] === j) values[i] = null; });
                values[k] = on ? null : j;
                edit(values.slice());
                tick();
              }}, K.icon("check"));
            })));
            sets.push(set);
            return set;
          })));
          var brief = q.left.concat(q.right).every(function (x) { return String(x).length <= 16; });
          tick();
          return [h("div", {class: "t-cols" + (brief ? " brief" : "")}, [column(q.left, function (i) { return i + 1; }), column(q.right, function (i) { return LET[i]; })]), grid];
        }
        var group = h("div", {class: "t-opts", role: "group", "aria-labelledby": qid});
        var names = q.items.map(optionText);
        function mark() {
          K.each(group.children, function (button, k) {
            var rank = values[k], on = rank != null;
            button.firstChild.textContent = on ? rank + 1 : "";
            button.setAttribute("aria-pressed", String(on));
            button.setAttribute("aria-label", (on ? "Позиція " + (rank + 1) + ": " : "") + names[k]);
          });
        }
        q.items.forEach(function (item, k) {
          group.appendChild(h("button", {class: "t-opt", onclick: function () {
            var order = q.items.map(function (_, j) { return j; }).filter(function (j) { return values[j] != null; }).sort(function (a, b) { return values[a] - values[b]; });
            var at = order.indexOf(k);
            if (at < 0) order.push(k); else order.splice(at, 1);
            values = q.items.map(function (_, j) { var pos = order.indexOf(j); return pos < 0 ? null : pos; });
            edit(values);
            mark();
          }}, [h("span", {class: "t-rank", "aria-hidden": "true"}), h("span", {html: K.rich(item)})]));
        });
        mark();
        return [h("p", {class: "lx-note", text: "Обирай по черзі. Повторний натиск скасовує вибір."}), group];
      }
      function show(focus) {
        var i = run.cur, q = t.tasks[i];
        var prompt = q.text || (q.type === "match" ? "Добери пари." : q.type === "order" ? "Визнач порядок." : "Дай відповідь за фото.");
        var title = h("h3", {class: "t-text", id: qid, tabindex: "-1", "aria-label": optionText(prompt), html: K.rich(prompt)});
        stage.replaceChildren(title);
        if (q.type !== "short") stage.appendChild(h("p", {class: "t-kind", text: KIND[q.type] || ""}));
        if (q.img) stage.appendChild(figure(q.img));
        K.add(stage, answer(q, run.ans[i]));
        if (rev) reveal(q, run.ans[i]);
        ready();
        if (focus) title.focus();
      }
      function move(i) {
        var dir = i > run.cur ? 1 : -1;
        if (i < 0 || i >= N || i === run.cur) return;
        run.cur = i;
        save();
        show(true);
        M.enter(stage, {x: dir * 6, dur: 200});
      }
      function finish() {
        var miss = t.tasks.map(function (_, i) { return i + 1; }).filter(function (n) { return !full(n - 1); }), s;
        if (!miss.length) { done(); return; }
        s = K.confirm("Завершити тест?", miss.length === N ? "Ще немає жодної відповіді." : ["Без відповіді: ", h("b", {text: miss.join(", ")})], "Завершити", done, "flag");
      }
      function done() {
        var d = data(), got = 0, max = 0, r;
        if (finished) return;
        finished = true;
        t.tasks.forEach(function (q, i) { got += earn(q, run.ans[i]); max += q.points || 1; });
        r = {id: K.uid(), testId: id, title: t.title, got: got, max: max, t: Date.now(), spent: Math.round(used() / 1000), ans: run.ans};
        d.results.push(r);
        if (d.results.length > 40) d.results.shift();
        K.set("tests", d);
        K.set("tests.run", null);
        K.go([P, "result", r.id], true);
      }
      function two(n) { return (n < 10 ? "0" : "") + n; }
      function clock() {
        var u = used(), left = limit ? Math.max(0, limit - u) : u, s = Math.floor(left / 1000), txt = (s >= 3600 ? Math.floor(s / 3600) + ":" + two(Math.floor(s % 3600 / 60)) : Math.floor(s / 60)) + ":" + two(s % 60);
        if (clockEl.textContent !== txt) clockEl.textContent = txt;
        if (limit && left < 300000 && !pill.classList.contains("low")) {
          pill.classList.add("low");
          M.run(pill, [{transform: "scale(1)"}, {transform: "scale(1.08)"}, {transform: "scale(1)"}], 600);
        }
        if (limit && !left) done();
      }
      function pause() {
        if (doc.hidden) { usedBase = used(); run.used = usedBase; if (!finished) save(); }
        t0 = Date.now();
      }
      var iv = rev ? 0 : setInterval(function () {
        if (doc.hidden) return;
        clock();
        if (++secs % 5 === 0 && !finished) { run.used = used(); save(); }
      }, 1000);
      doc.addEventListener("visibilitychange", pause);
      scr.on(function () {
        clearInterval(iv);
        doc.removeEventListener("visibilitychange", pause);
        if (!finished) { run.used = used(); save(); }
      });
      scr.keys = function (e) {
        var k = e.key, tg = e.target, n;
        if ((finished && !rev) || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || !scr.view.contains(tg)) return;
        if (k === "Enter" && tg.matches(".t-short")) { e.preventDefault(); step(); return; }
        if (tg.matches("input, select, textarea")) return;
        if (k === "ArrowRight" || k === "ArrowLeft") { e.preventDefault(); move(run.cur + (k === "ArrowRight" ? 1 : -1)); }
        else if (!rev && t.tasks[run.cur].type === "single" && k.length === 1) {
          n = "12345".indexOf(k);
          if (n < 0) n = "абвгд".indexOf(k.toLowerCase());
          var radio = stage.querySelectorAll("input[type=radio]")[n];
          if (radio) { radio.checked = true; edit(n); }
        }
      };
      scr.title(rev ? "Результат" : t.title);
      scr.actions(limit ? pill : []);
      K.add(scr.el, h("div", {class: "t-run"}, [asideBox && asideBox.el, stage, actions]));
      save();
      if (!rev) clock();
      show(0);
    });
  }

  function resultView(scr, rid) {
    var r = resultOf(rid);
    scr.title("Результат");
    if (!r) { gone(scr); return; }
    runScreen(scr, r.testId, r);
  }
  function resultOf(rid) { return data().results.filter(function (x) { return x.id === rid; })[0]; }
  function resultScreen(scr, rid) {
    var r = resultOf(rid);
    scr.title("Результат");
    if (!r) { gone(scr); return; }
    find(r.testId).then(function (t) {
      var topics = new Map(), wrong = false;
      if (scr.dead) return;
      if (t) t.tasks.forEach(function (q, i) {
        var got = earn(q, (r.ans || {})[i]), max = q.points || 1, name = t.topics && t.topics[q.topic];
        if (got < max) wrong = true;
        if (!name) return;
        var row = topics.get(name) || {got: 0, max: 0};
        row.got += got;
        row.max += max;
        topics.set(name, row);
      });
      K.add(scr.el, h("div", {class: "t-result"}, [
        h("h3", {class: "lx-h2", text: "Бали: " + r.got + " з " + r.max}),
        topics.size ? h("details", null, [h("summary", {text: "За темами"}), h("dl", {class: "t-topics"}, Array.from(topics, function (entry) {
          return h("div", {class: "t-topic"}, [h("dt", {text: entry[0]}), h("dd", {text: entry[1].got + " / " + entry[1].max})]);
        }))]) : null,
        t ? h("div", {class: "lx-acts"}, [wrong ? K.btn("Переглянути помилки", "sec", function () { K.go([P, "review", rid]); }) : null, K.btn("Пройти ще раз", "quiet", function () { K.go([P, "run", r.testId], true); })]) : null
      ]));
    });
  }
  function reviewScreen(scr, rid) {
    var r = resultOf(rid);
    scr.title("Помилки");
    if (!r) { gone(scr); return; }
    find(r.testId).then(function (t) {
      var out = [];
      if (scr.dead) return;
      if (!t) { gone(scr); return; }
      t.tasks.forEach(function (q, i) {
        var v = (r.ans || {})[i], e = earn(q, v), card;
        if (e >= (q.points || 1)) return;
        card = h("div", {class: "lx-card t-task"}, [
          h("div", {class: "t-meta"}, [h("span", {text: "Завдання " + (i + 1)}), h("span", {text: e + " з " + (q.points || 1)})]),
          q.text ? h("p", {class: "t-text", html: K.rich(q.text)}) : null,
          q.img ? figure(q.img) : null,
          h("p", {class: "t-text t-bad", html: K.rich("Твоя відповідь: " + fmt(q, v))}),
          h("p", {class: "t-text", html: K.rich("Правильна відповідь: " + fmt(q, q.answer))}),
          q.explain ? h("details", null, [h("summary", {text: "Пояснення"}), h("p", {class: "lx-note", html: K.rich(q.explain)})]) : null,
          null
        ]);
        if (out.length < 8) M.enter(card, {y: 8, delay: out.length * 25});
        out.push(card);
      });
      scr.el.appendChild(out.length ? h("div", {class: "t-rev"}, out) : K.empty("Помилок немає.", "До тестів", function () { K.go([P]); }));
    });
  }

  function blankEd() { return {opts: ["", ""], right: -1, pairs: [["", ""], ["", ""]], extra: "", ans: "", seq: ["", ""]}; }
  function draft(q) {
    if (q.ed) return q.ed;
    var e = blankEd();
    if (q.options) { e.opts = q.options.slice(); e.right = q.answer; }
    else if (q.items) q.items.forEach(function (item, i) { e.seq[q.answer[i]] = item; });
    else if (q.left) {
      e.pairs = q.left.map(function (item, i) { return [item, q.right[q.answer[i]]]; });
      e.extra = q.right.find(function (_, i) { return !q.answer.includes(i); }) || "";
    } else if (q.type === "short") e.ans = String(q.answer == null ? "" : q.answer);
    return e;
  }
  function derive(q) {
    var e = q.ed, trim = function (s) { return String(s == null ? "" : s).trim(); }, text = !!trim(q.text) || !!q.img, p;
    delete q.options; delete q.left; delete q.right; delete q.items; delete q.letters;
    if (q.type === "single") {
      var ids = e.opts.map(function (_, k) { return k; }).filter(function (k) { return trim(e.opts[k]); });
      q.options = ids.map(function (k) { return trim(e.opts[k]); });
      q.letters = ids.length;
      q.answer = ids.indexOf(e.right);
      q.points = 1;
      q.ok = text && ids.length >= 2 && q.answer >= 0;
    } else if (q.type === "short") {
      p = q.answer;
      q.answer = trim(e.ans);
      if (norm(p) !== norm(q.answer)) delete q.alt;
      q.points = 2;
      q.ok = text && !!q.answer;
    } else if (q.type === "order") {
      var seq = e.seq.map(trim).filter(Boolean);
      p = PERM[seq.length] || seq.map(function (_, i) { return i; });
      q.items = p.map(function (k) { return seq[k]; });
      q.answer = p.slice();
      q.points = 3;
      q.ok = seq.length >= 2;
    } else {
      var rows = e.pairs.filter(function (pair) { return trim(pair[0]) || trim(pair[1]); });
      var rights = rows.map(function (pair) { return trim(pair[1]); });
      if (trim(e.extra)) rights.push(trim(e.extra));
      p = PERM[rights.length] || rights.map(function (_, i) { return i; });
      q.left = rows.map(function (pair) { return trim(pair[0]); });
      q.right = p.map(function (k) { return rights[k]; });
      q.answer = rows.map(function (_, i) { return p.indexOf(i); });
      q.points = rows.length;
      q.ok = rows.length >= 2 && q.left.every(Boolean) && rights.every(Boolean);
    }
  }
  function buildScreen(scr, id) {
    var t = data().tests.filter(function (x) { return x.id === id; })[0];
    if (!t || t.src === "t") { gone(scr); return; }
    var KINDS = [["single", "з варіантами відповіді"], ["short", "з відкритою відповіддю"], ["match", "на відповідність"]];
    var keep = K.debounce(function () { t.t = Date.now(); putTest(t); }, 250);
    var name = h("input", {class: "b-name", placeholder: "Назва тесту", "aria-label": "Назва тесту", maxlength: "80", value: t.title === "Новий тест" ? "" : t.title, oninput: function () { t.title = name.value.trim() || "Новий тест"; keep(); }});
    var listEl = h("div", {class: "b-list"}), err = h("p", {class: "lx-err", role: "status"});
    var grow = function (el) { el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; };
    var empty = function (q) {
      var e = q.ed || draft(q);
      return !(q.text || "").trim() && !q.img && !e.opts.some(Boolean) && !e.ans && !e.seq.some(Boolean) && !e.extra && !e.pairs.some(function (p) { return p.some(Boolean); });
    };
    function task(q) {
      var e = q.ed = draft(q), area = h("div", {class: "b-area"}), card;
      var change = function () { derive(q); keep(); card.classList.remove("bad"); };
      var text = K.dots(h("textarea", {class: "b-q", rows: "1", placeholder: "Почни писати запитання тут", "aria-label": "Запитання", oninput: function () { q.text = text.value; grow(text); change(); }}));
      var line = function (label, value, set, ph) {
        return K.dots(h("input", {class: "b-in", placeholder: ph || label, "aria-label": label, value: value, autocomplete: "off", oninput: function () { set(this.value); change(); }}));
      };
      var shot = h("div", {class: "b-shot"});
      var photo = function () {
        shot.textContent = "";
        shot.hidden = !q.img;
        if (!q.img) return;
        K.add(shot, [figure(q.img), K.ib("close", "Прибрати фото", function () { dropPic(q); delete q.img; photo(); change(); })]);
      };
      var addPhoto = function () {
        K.pick("image/*").then(K.shrink).then(function (o) {
          var key = "timg:" + K.uid();
          if (!card.isConnected) return;
          return K.idb.set(key, o.blob).then(function () { dropPic(q); q.img = key; photo(); change(); });
        }).catch(function () { return; });
      };
      var fields = function (focus) {
        var single = q.type === "single", pairs = q.type === "match", list = single ? e.opts : pairs ? e.pairs : e.seq, ins;
        area.textContent = "";
        if (q.type === "short") { area.appendChild(line("Правильна відповідь", e.ans, function (v) { e.ans = v; })); return; }
        list.forEach(function (item, k) {
          if (pairs) {
            area.appendChild(h("div", {class: "b-pair"}, [h("span", {class: "b-key", text: String(k + 1)}), line("Умова " + (k + 1), item[0], function (v) { item[0] = v; }, "Умова"), h("span", {class: "b-arrow", "aria-hidden": "true"}, K.icon("next")), line("Відповідь " + (k + 1), item[1], function (v) { item[1] = v; }, "Відповідь")]));
            return;
          }
          var row = h("div", {class: "b-row"}, [h("span", {class: "b-key", text: single ? LET[k] : String(k + 1)}), line((single ? "Варіант " : "Крок ") + (k + 1), item, function (v) { list[k] = v; }, single ? "Варіант відповіді" : "Крок " + (k + 1))]);
          if (single) row.appendChild(h("button", {class: "b-mark", "aria-pressed": String(e.right === k), "aria-label": "Правильний варіант " + LET[k], onclick: function () {
            e.right = k;
            K.each(area.querySelectorAll(".b-mark"), function (x, i) { x.setAttribute("aria-pressed", String(i === k)); });
            change();
          }}, K.icon("check")));
          area.appendChild(row);
        });
        if (pairs && e.extra) area.appendChild(h("div", {class: "b-pair extra"}, [h("span", {class: "b-key", text: "+"}), h("span", {class: "b-arrow", "aria-hidden": "true"}), line("Зайва відповідь", e.extra, function (v) { e.extra = v; })]));
        if (list.length < (pairs && e.extra ? 4 : 5)) area.appendChild(K.link("plus", single ? "Варіант" : pairs ? "Рядок" : "Крок", function () {
          list.push(pairs ? ["", ""] : "");
          fields(true);
        }));
        if (!focus) return;
        ins = area.querySelectorAll(pairs ? ".b-pair:not(.extra)" : ".b-row");
        ins[ins.length - 1].querySelector(".b-in").focus();
      };
      card = h("section", {class: "b-task"}, [
        h("div", {class: "b-tools"}, [
          K.ib("image", "Додати фото", addPhoto),
          K.ib("trash", "Видалити запитання", function () {
            t.tasks.splice(t.tasks.indexOf(q), 1);
            dropPic(q);
            keep();
            M.leave(card, {y: -6}).then(function () { card.remove(); });
          })
        ]),
        text, shot, area
      ]);
      text.value = q.text || "";
      photo();
      fields();
      card._q = q;
      return card;
    }
    var add = function (type, first) {
      var q = {type: type, text: "", ed: blankEd(), ok: false}, c;
      t.tasks.push(q);
      c = task(q);
      listEl.appendChild(c);
      if (first) { setTimeout(function () { if (c.isConnected) c.querySelector(".b-q").focus({preventScroll: true}); }, M.on() ? 420 : 0); return; }
      M.enter(c, {y: 8});
      c.querySelector(".b-q").focus({preventScroll: true});
      c.scrollIntoView({block: "nearest", behavior: M.on() ? "smooth" : "auto"});
    };
    scr.t.textContent = "";
    scr.t.appendChild(name);
    t.tasks.forEach(function (q) { listEl.appendChild(task(q)); });
    K.add(scr.el, h("div", {class: "b-wrap"}, [
      h("div", {class: "b-main"}, [listEl, err]),
      h("aside", {class: "b-side"}, [h("h3", {class: "b-side-t", text: "Додай запитання"}), h("div", {class: "b-kinds"}, KINDS.map(function (k) {
        return h("button", {class: "b-kind", onclick: function () { add(k[0]); }}, [h("span", {text: k[1]}), K.icon("plus")]);
      }))])
    ]));
    K.each(listEl.querySelectorAll(".b-q"), grow);
    if (!t.tasks.length) add("single", true);
    scr.on(function () {
      keep.now();
      t.tasks = t.tasks.filter(function (q) { return !empty(q); });
      if (!t.tasks.length && t.title === "Новий тест") dropTest(t.id); else { t.t = Date.now(); putTest(t); }
    });
  }

  function bank(itemId) {
    if (!banks[itemId]) banks[itemId] = Promise.race([
      fetch("/qbank/" + encodeURIComponent(itemId) + ".json").then(function (r) {
        if (r.status === 404) return [];
        if (!r.ok) throw new Error("bank");
        return r.json();
      }),
      new Promise(function (_, no) { setTimeout(no, 20000, new Error("slow")); })
    ]).catch(function (e) { delete banks[itemId]; throw e; });
    return banks[itemId];
  }
  function draw(parts) {
    var left = parts.map(function (s) { return {s: s, q: shuffle(s.q.slice()), n: 0}; }), seen = {}, out = [];
    var take = function (type, want) {
      var pool, from, q, key;
      while (want > 0) {
        pool = shuffle(left.filter(function (x) { return x.q.some(function (y) { return y.type === type; }); })).sort(function (a, b) { return a.n - b.n; });
        if (!pool.length) return;
        from = pool[0];
        q = from.q.splice(from.q.map(function (y) { return y.type; }).indexOf(type), 1)[0];
        key = norm(q.q);
        if (seen[key]) continue;
        seen[key] = 1;
        from.n++;
        want--;
        out.push({q: q, s: from.s});
      }
    };
    take("match", parts.length > 3 ? 2 : 1);
    take("short", 2);
    take("single", 12 - out.length);
    return ["single", "short", "match"].reduce(function (all, type) {
      return all.concat(out.filter(function (x) { return x.q.type === type; }).sort(function (a, b) { return a.s.from - b.s.from; }));
    }, []);
  }
  function ready(q) {
    var lit = function (v) { return String(v).replace(/\$/g, "\uff04"); }, text = lit(q.q), order;
    if (q.type === "short") return {type: "short", text: text, answer: String(q.answer), alt: (q.alt || []).map(String), points: 1};
    order = shuffle((q.type === "single" ? q.options : q.pairs).map(function (_, i) { return i; }));
    if (q.type === "single") return {type: "single", text: text, options: order.map(function (i) { return lit(q.options[i]); }), answer: order.indexOf(q.answer), points: 1};
    return {type: "match", text: text, left: q.pairs.map(function (x) { return lit(x[0]); }), right: order.map(function (i) { return lit(q.pairs[i][1]); }), answer: q.pairs.map(function (_, i) { return order.indexOf(i); }), points: 3};
  }
  function fromBank(o) {
    return bank(o.itemId).then(function (list) {
      var picked = draw(list.filter(function (s) { return s.from <= o.to && s.to >= o.from; })), topics = {}, tasks, t;
      if (picked.length < 5) return null;
      tasks = picked.map(function (x) {
        var task = ready(x.q), key = "p" + x.s.from + "-" + x.s.to;
        topics[key] = x.s.t ? calm(x.s.t) : "с. " + x.s.from + "–" + x.s.to;
        task.topic = key;
        task.ref = {itemId: o.itemId, page: x.s.from};
        return task;
      });
      t = {id: K.uid(), src: "book", itemId: o.itemId, book: o.book || "", subject: o.subject || "", from: o.from, to: o.to, title: calm(o.title || o.book || "Перевірка"), minutes: 0, topics: topics, tasks: tasks, t: Date.now()};
      putTest(t);
      return t.id;
    });
  }

  // Book check: cloze, definition, match and number tasks from the text of a chapter.
  var STOP = " також тому котрий яких якими якого якому якої якій інших інший інша інше інші можна можуть може більше менше дуже завжди кожен кожна кожне кожної кожного своїх свого своєї своїм своєю своєму власне тобто зокрема наприклад зазвичай особливо найбільш оскільки завдяки внаслідок протягом залежно відповідно складається становить називають називається існують відбувається відбуваються утворюються утворюється належать перебувають ";
  function make(o) {
    var pages = o.pages || [], nums = o.nums || pages.map(function (_, i) { return o.from + i; });
    var AZ = "A-Za-zА-ЯҐЄІЇа-яґєії", WORD = new RegExp("[" + AZ + "][" + AZ + "’'ʼ-]*[" + AZ + "]", "g"), LETTER = new RegExp("[" + AZ + "]", "g"), CYR = /[А-ЯҐЄІЇа-яґєії]/, LAT = /[A-Za-z]/;
    var YEAR = /(^|[\s(«])(1\d{3}|20[0-2]\d)(?=\s?(?:рр?\.|році|року|роках|роки|рік)(?=[\s.,;:)]|$))/;
    var UNIT = /(^|[\s(«])(\d{1,4}(?:[,.]\d+)?)(?=\s?(?:%|°|км|кг|см|мм|млн|млрд|тис\.|м|г|л|т|років|роки|рік|століть|днів|дні|годин|хвилин|разів|рази)(?=[\s.,;:)²³]|$))/;
    var ASK = /^(Що|Як|Яка|Яке|Який|Які|Яких|Якими|Якою|Чому|Чим|Де|Коли|Хто|Скільки|Навіщо|Чи|Звідки|Куди|[УВ] чому|Для чого|З чого|Від чого|На що|До чого|За що|What|Why|How|Who|Where|When|Which)\s/;
    var TASK = /^(Мал|Рис|Табл|Схема|Завдання|Запитання|Вправа|Fig|Table|Exercise|§|\d)|^[^\s]+(йте|ьте|іть|їть|чте|вте|рте|жте|ште|іться|теся|уй|юй|яй)[,\s]|^(Переглянь|Розглянь|Визнач|Знайди|Опиши|Назви|Поясни|Напиши|Запиши|Обери|Вибери|Наведи|Доведи|Склади|Зверни|Перевір|Дізнайся|Уяви|Обговори|Розкажи|Познач|Вкажи|Укажи|Оціни|Створи|Досліди|Прочитай|Пригадай|Виконай|Згадай|Подумай|Запам’ятай|Порівняй|Обчисли|Виміряй|Поміркуй|Підпиши|Розфарбуй|Зачитай|Занотуй|Проаналізуй|Ознайомся|Досліджуй|Вимірюй|Дай)[,\s]/;
    var LEAN = /^(Він|Вона|Воно|Вони|Це|Ці|Цей|Ця|Цього|Цьому|Цим|Цій|Цих|Цими|Такі|Такий|Така|Таке|Таких|Такими|Тому|Отже|Однак|Але|Проте|Крім|Наприклад|Також|Саме|Тут|Там|Їх|Їхні|Його|Її|Їм|Ним|Нею|Ней|Ними|Усе це|This|These|It|They|He|She|However|Also)[\s,]/;
    var VERB = /(ть|ться|ли|ла|ло|лися|лась|лося|ють|уть|ять|ать|ає|ує|яє|ює|ить|їть|ив|ав|ув|яв|ив|ться)$/;
    var ABBR = /(^|[\s(])([A-ZА-ЯҐЄІЇ]|ім|див|рис|мал|табл|напр|грец|лат|англ|нім|франц|ст|рр?|тис|млн|млрд|проф|акад|вул|обл|т\.\s?[дін]|та ін|і т)\.$/;
    var MORE = " який яка яке які якщо коли тоді через після перед серед треба потрібно бути було були була буде будуть мають його вона вони воно цього цьому цієї цими ними того тієї таким таких такий така таке такі лише тільки навіть проте однак адже саме свої своє свою свій їхній їхні їхня різні різних різними певний певним певна певні тощо зокрема насамперед завдяки даний дана дане весь вся всі усе чимало низка between their there which would about these those other where when what with from that this have been were also than them they into more most some such only ";
    var REF = new RegExp("(^|[^" + AZ + "])(цей|ця|ці|цього|цієї|цьому|цим|цими|цих|такий|така|таке|такі|такого|такої|таким|таких|вище|нижче|наведен[а-яіїє]*|зображен[а-яіїє]*|малюнк[а-яіїє]*|рисунк[а-яіїє]*|таблиц[а-яіїє]*|схем[а-яіїє]*|параграф[а-яіїє]*|підручник[а-яіїє]*|this|these|above|below|figure|table)(?![" + AZ + "])", "i");
    var BEND = /(ий|ій|ого|ому|ими|ої|ою|их|им|ть|ться|ли|ла|ло|ють|уть|ять|ать|ає|ує|яє|ює|ить|їть|ив|ав|ув|яв|ючи|ачи|вши)$/;
    var key = function (w) { return w.toLocaleLowerCase("uk"); };
    var stem = function (w) {
      w = key(w).replace(/[’'ʼ]/g, "");
      var n = w.length;
      return n > 8 ? w.slice(0, n - 3) : n > 5 ? w.slice(0, n - 2) : n > 4 ? w.slice(0, n - 1) : w;
    };
    var stop = function (w) { w = " " + key(w) + " "; return STOP.indexOf(w) >= 0 || MORE.indexOf(w) >= 0; };
    var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    var upper = function (w) { return w.charAt(0) !== key(w).charAt(0); };
    var tail = function (w) { return /ться$/.test(w) ? w.slice(-5) : /ть$/.test(w) ? w.slice(-3) : w.slice(-2) + (/[аеєиіїоуюяaeiouy]/.test(w.charAt(w.length - 3)) ? "v" : "c"); };
    var diff = function (a, b) {
      var m = a.length, n = b.length, i, j, prev, cur;
      if (Math.abs(m - n) > 4) return 9;
      prev = [];
      for (j = 0; j <= n; j++) prev[j] = j;
      for (i = 1; i <= m; i++) {
        cur = [i];
        for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        prev = cur;
      }
      return prev[n];
    };
    var lineSeen = {}, inner = {}, df = {}, words = {}, sents = [], defs = [], tasks = [], usedS = {}, usedW = {}, perPage = {}, topics = {}, paras, repeat, pool, want, t;
    paras = pages.map(function (pg) {
      return String(pg || "").replace(/\u00ad\s*\n\s*/g, "").replace(/\u00ad/g, "").split(/\n{2,}/).map(function (b) {
        return b.split("\n").map(function (l) { return l.replace(/\s+/g, " ").trim(); }).filter(Boolean);
      });
    });
    paras.forEach(function (pg) {
      var seen = {};
      pg.forEach(function (b) {
        b.forEach(function (l) {
          var k = l.replace(/\d+/g, "#"), ws = l.match(WORD) || [];
          if (!seen[k]) { seen[k] = 1; lineSeen[k] = (lineSeen[k] || 0) + 1; }
          ws.slice(1, -1).forEach(function (w) { inner[key(w)] = 1; });
        });
      });
    });
    repeat = Math.max(3, Math.ceil(pages.length * 0.5));
    paras.forEach(function (pg, pi) {
      var page = nums[pi], lens = [], mid, known = Object.keys(inner);
      pg.forEach(function (b) { b.forEach(function (l) { lens.push(l.length); }); });
      lens.sort(function (a, b) { return a - b; });
      mid = lens[Math.floor(lens.length / 2)] || 0;
      pg.forEach(function (b) {
        var buf = "";
        var flush = function () {
          var parts = buf.replace(/\s*\((?:див\.\s*)?(?:мал|рис|табл|схем[аиу]|с)\.?\s*\d[^)]{0,24}\)/gi, "").replace(/\s+/g, " ").trim().split(/(?<=[.!?…])\s+(?=[A-ZА-ЯҐЄІЇ«“"])/), out = [];
          buf = "";
          parts.forEach(function (x) {
            var k = out.length - 1;
            if (k >= 0 && ABBR.test(out[k])) out[k] += " " + x; else out.push(x);
          });
          out.forEach(function (x) {
            var ws;
            x = x.trim();
            if (x.length < 40 || x.length > 200 || !/^[«“"]?[A-ZА-ЯҐЄІЇ]/.test(x) || !/[.!…]$/.test(x) || x.indexOf("?") >= 0 || TASK.test(x) || ASK.test(x)) return;
            if (/(^|\s)(див|мал|рис|табл|схем|с)\.\s*\d/i.test(x) || REF.test(x)) return;
            if (/https?:|www\.|: «|[<>=@\\^~|{}[\]&\u0000-\u001f\ufffd]/.test(x) || (x.match(LETTER) || []).length < x.length * 0.7 || (x.match(/[()]/g) || []).length > 4) return;
            ws = x.match(WORD) || [];
            if (ws.length < 6 || ws.filter(function (w) { return !stop(w); }).length < Math.max(4, ws.length * 0.35)) return;
            if (ws.some(function (w) { return LAT.test(w) && CYR.test(w); })) return;
            if (CYR.test(x) && (/(^|\s)[a-z](\s|$)/.test(x) || !(/\s[—–-]\s|\s(є|це)\s/.test(x) || ws.some(function (w) { return VERB.test(w); })))) return;
            sents.push({s: x, p: page, w: ws});
          });
        };
        b.forEach(function (l, i) {
          var next = b[i + 1], end, head, joined, min;
          if (/^[\d\s.|–—-]+$/.test(l) || (l.length < 80 && lineSeen[l.replace(/\d+/g, "#")] >= repeat)) return;
          if (l.length < mid * 0.55 && !/[.!?…:;,—–-]$/.test(l) && l.split(" ").length <= 4 && (!next || /^[A-ZА-ЯҐЄІЇ«“"]/.test(next))) { flush(); return; }
          if (!buf) { buf = l; return; }
          if (/[а-яґєіїa-z][-‐]$/.test(buf) && /^[а-яґєіїa-z]/.test(l)) { buf = buf.slice(0, -1) + l; return; }
          end = (/[а-яґєії’'ʼ]+$/.exec(buf) || [""])[0];
          head = (/^[а-яґєії’'ʼ]+/.exec(l) || [""])[0];
          joined = end + head;
          min = Math.max(end.length + 1, 6);
          buf += (end.length >= 2 && head.length >= 2 && !inner[head] && !/[^а-яґєії’'ʼ]/.test(buf.slice(-end.length - 1, -end.length).replace(" ", "")) &&
            (inner[joined] || (!inner[end] && min <= joined.length && known.some(function (w) { return w.length >= joined.length - 2 && w.slice(0, min) === joined.slice(0, min); }))) ? "" : " ") + l;
        });
        flush();
      });
    });
    sents.forEach(function (x) {
      var seen = {};
      x.w.forEach(function (w, i) {
        var k, st;
        if (w.length < 5 || stop(w)) return;
        k = key(w);
        st = stem(w);
        if (!seen[st]) { seen[st] = 1; df[st] = (df[st] || 0) + 1; }
        words[k] = words[k] || {w: k, st: st, n: 0, up: 0, orig: w};
        words[k].n++;
        if (i > 0 && upper(w)) { words[k].up++; words[k].orig = w; }
      });
    });
    var common = Math.max(3, sents.length * 0.3);
    var weight = function (w) {
      var n = df[stem(w)] || 0, l = Math.min(w.length, 11);
      return w.length < 5 || stop(w) ? 0 : n > common ? 0.15 * l : n >= 2 ? (2 + Math.min(n, 5)) * l : w.length >= 7 ? 0.5 * l : 0;
    };
    var proper = function (x) { return x.up > 0 && x.up >= x.n * 0.6; };
    var topic = function (p) { topics["p" + p] = "с. " + p; return "p" + p; };
    var add = function (q, x, also) {
      q.points = q.points || 1;
      q.topic = topic(x.p);
      q.ref = {itemId: o.itemId, page: x.p};
      q.explain = q.explain || x.s + " (с. " + x.p + ")";
      tasks.push(q);
      usedS[x.s] = 1;
      perPage[x.p] = (perPage[x.p] || 0) + 1;
      if (also) also.forEach(function (y) { usedS[y.s] = 1; });
    };
    var fresh = function () {
      return sents.filter(function (x) { return !usedS[x.s] && !x.skip; }).sort(function (a, b) { return b.k / (1 + 0.6 * (perPage[b.p] || 0)) - a.k / (1 + 0.6 * (perPage[a.p] || 0)); });
    };
    var wordRe = function (w) { return new RegExp("(^|[^" + AZ + "’'ʼ-])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![" + AZ + "’'ʼ-])"); };
    var rivals = function (w, x) {
      var k = key(w), st = stem(w), name = !!words[k] && proper(words[k]), low = key(x.s), own = {}, list, pick = [], i, y;
      x.w.forEach(function (y) { own[stem(y)] = 1; });
      list = pool.filter(function (y) {
        return y.w !== k && !own[y.st] && proper(y) === name && Math.abs(y.w.length - k.length) <= 4 && low.indexOf(y.w) < 0 && diff(y.w, k) >= 2 &&
          (name ? y.w.slice(-1) === k.slice(-1) || y.n > 1 : tail(y.w) === tail(k) && !BEND.test(y.w) && (df[y.st] || 0) >= 2);
      }).sort(function (a, b) { return (df[b.st] || 0) - (df[a.st] || 0); });
      for (i = 0; i < list.length && pick.length < 3; i++) {
        y = list[i];
        if (pick.some(function (z) { return z.st === y.st || diff(z.w, y.w) < 2; })) continue;
        pick.push(y);
      }
      if (pick.length < 3) return null;
      return shuffle(pick.slice()).map(function (y) { return name ? y.orig : y.w; });
    };
    var gap = function (x) {
      var low = key(x.s), list = x.w.slice(1).filter(function (w, i, a) {
        return weight(w) > 0 && a.indexOf(w) === i && !usedW[stem(w)] && low.split(key(w)).length === 2 && (upper(w) || !BEND.test(key(w)) && (df[stem(w)] || 0) >= 2);
      }).sort(function (a, b) { return weight(b) - weight(a); }), i, r;
      if (x.pref && !usedW[stem(x.pref)]) list.unshift(x.pref);
      for (i = 0; i < list.length && i < 4; i++) if ((r = rivals(list[i], x))) return {word: list[i], rivals: r};
      return null;
    };
    var numRivals = function (v, year, after) {
      var s = String(v).replace(",", "."), dec = (s.split(".")[1] || "").length, n = +s, cap = year ? 2029 : /^\s?%/.test(after || "") ? 100 : Infinity;
      var steps = year ? [-30, -20, -12, -10, -7, -5, -3, -2, -1, 1, 2, 3, 5, 7, 10, 12, 20, 30].map(function (d) { return n + d; })
        : dec ? [n * 2, n / 2, n + 1, n - 1, n * 10, n / 10, n + 0.5, n * 1.5]
        : [n - 2, n - 1, n + 1, n + 2, n * 2, Math.round(n / 2), n + 10, n - 10, n * 10, n + 5, n - 5, n - 20];
      return shuffle(steps.map(function (d) { return dec ? d.toFixed(dec) : String(Math.round(d)); }).filter(function (d, i, a) { return +d > 0 && +d !== n && a.indexOf(d) === i && +d <= cap; }))
        .slice(0, 3).map(function (d) { return String(v).indexOf(",") >= 0 ? d.replace(".", ",") : d; });
    };
    var fill = function (upto, mark, fn) {
      for (var tries = 0, left, ok, i; tasks.length < upto && tries++ < 40;) {
        left = fresh().filter(function (x) { return !x[mark]; });
        ok = false;
        for (i = 0; i < left.length && !ok; i++) if (fn(left[i])) ok = true; else left[i][mark] = 1;
        if (!ok) break;
      }
    };
    var coin = Math.random() < 0.5, yes = 0, no = 0;
    pool = Object.keys(words).map(function (k) { return words[k]; }).filter(function (x) { return (df[x.st] >= 2 || x.w.length >= 7) && df[x.st] <= common; });
    sents.forEach(function (x) {
      var seen = {}, sum = 0, lean = LEAN.test(x.s), skip = x.skip = lean || REF.test(x.s);
      var dash = skip ? null : /^([A-ZА-ЯҐЄІЇ][^—–.,:;()]{2,58}?)\s+[—–-]\s+(?:це\s+)?([^—–]{15,200})\.$/.exec(x.s) || /^([A-Z][^—–.,:;()]{2,48}?)\s+(?:is|are)\s+((?:a|an|the)\s[^—–]{15,200})\.$/.exec(x.s);
      var called = skip || dash ? null : /^([A-ZА-ЯҐЄІЇ][^—–.,:;()]{2,48}?)\s+(називають|називається|називаються)\s+([^—–]{15,200})\.$/.exec(x.s);
      var named = dash || called ? null : /\s(?:називають|називається|називаються|мають назву|має назву|дістало назву|отримало назву)\s+([^—–.,:;()]{3,48})\.$/.exec(x.s);
      x.w.forEach(function (w) { var st = stem(w); if (!seen[st]) { seen[st] = 1; sum += weight(w); } });
      x.k = sum / Math.sqrt(x.w.length || 1) * (lean ? 0.45 : 1) * (dash || called || named || /\sце\s|\sє\s|складаєть|поділяють/.test(x.s) ? 1.3 : 1);
      if (dash && dash[1].split(/\s+/).length <= 5 && !/\d/.test(dash[1]) && dash[2].length <= 140 && (dash[2].match(WORD) || []).length >= 3) defs.push({q: "Що таке «" + dash[1].trim() + "»?", term: dash[1].trim(), def: cap(dash[2].trim()), nom: true, o: x});
      else if (called && called[1].split(/\s+/).length <= 4 && !/\d/.test(called[1]) && called[3].length <= 140 && (called[3].match(WORD) || []).length >= 3) defs.push({q: "Закінчи речення: «" + called[1].trim() + " " + called[2] + " …»", term: called[1].trim(), def: cap(called[3].trim()), o: x});
      else if (named) x.pref = (named[1].match(WORD) || []).pop();
    });
    want = Math.max(5, Math.min(8, Math.round(sents.length / 3)));
    if (defs.length >= 3) shuffle(defs.slice()).slice(0, 2).forEach(function (d) {
      var other = shuffle(defs.filter(function (y) { return y !== d && y.def !== d.def && y.def.length <= 120; })).sort(function (a, b) { return (!b.nom == !d.nom) - (!a.nom == !d.nom); }).slice(0, 3).map(function (y) { return y.def; }), opts = shuffle([d.def].concat(other));
      if (other.length >= 2) add({type: "single", text: d.q, options: opts, answer: opts.indexOf(d.def)}, d.o);
    });
    (function () {
      var free = defs.filter(function (d) { return d.nom && !usedS[d.o.s]; }), pick, right;
      if (free.length < 4) return;
      pick = shuffle(free.slice()).slice(0, 3);
      right = shuffle(pick.map(function (d) { return d.def; }).concat(shuffle(free.filter(function (d) { return pick.indexOf(d) < 0; }))[0].def));
      add({
        type: "match", points: 3,
        text: "Добери визначення до кожного поняття.",
        left: pick.map(function (d) { return d.term; }),
        right: right,
        answer: pick.map(function (d) { return right.indexOf(d.def); }),
        explain: pick.map(function (d) { return d.o.s; }).join(" ")
      }, pick[0].o, pick.map(function (d) { return d.o; }));
    })();
    fill(tasks.length + 2, "nonum", function (x) {
      var y = YEAR.exec(x.s), m = y || UNIT.exec(x.s), alt = m && numRivals(m[2], !!y, x.s.slice(m.index + m[0].length)), opts;
      if (!alt || alt.length < 3 || (x.s.match(/\d+/g) || []).length > 3 || !y && /^[12]$/.test(m[2]) || x.s.length > 180) return false;
      opts = [m[2]].concat(alt).sort(function (a, b) { return +a.replace(",", ".") - +b.replace(",", "."); });
      add({type: "single", text: "Яке число пропущено? " + x.s.slice(0, m.index + m[1].length) + "_____" + x.s.slice(m.index + m[0].length), options: opts, answer: opts.indexOf(m[2])}, x);
      return true;
    });
    fill(Math.min(Math.max(want - 2, tasks.length + 2), tasks.length + 4), "nogap", function (x) {
      var g, opts;
      if (x.s.length > 180) return false;
      g = gap(x);
      if (!g) return false;
      opts = shuffle([g.word].concat(g.rivals));
      usedW[stem(g.word)] = 1;
      add({type: "single", text: "Яке слово пропущено? " + x.s.replace(wordRe(g.word), "$1_____"), options: opts, answer: opts.indexOf(g.word)}, x);
      return true;
    });
    fill(Math.min(Math.max(want, tasks.length + 1), tasks.length + 4), "nofact", function (x) {
      var lie = coin ? no <= yes : no < yes, s = x.s, m, alt;
      if (x.s.length > 200) return false;
      if (lie) {
        if ((m = YEAR.exec(s) || UNIT.exec(s)) && (alt = numRivals(m[2], YEAR.test(s), s.slice(m.index + m[0].length))[0])) s = s.slice(0, m.index + m[1].length) + alt + s.slice(m.index + m[0].length);
        else lie = false;
      }
      if (!lie && yes > no) return false;
      if (lie) no++; else yes++;
      add({type: "single", text: "Чи правильне твердження? «" + s + "»", options: ["Так", "Ні"], answer: lie ? 1 : 0, explain: (lie ? "У підручнику: " : "") + x.s + " (с. " + x.p + ")"}, x);
      return true;
    });
    tasks = (function () {
      var seenT = {}, keep = [];
      tasks.forEach(function (q) {
        var tx = key(q.text || "").replace(/[^а-яіїєґa-z0-9]/g, ""), u, bad = 0;
        if (tx.length < 12 || String(q.text || "").length > 220 || seenT[tx]) bad = 1;
        if (!bad && q.type === "single") {
          q.options = (q.options || []).map(function (s) { return String(s == null ? "" : s).trim(); });
          u = q.options.map(key);
          if (q.answer == null || q.answer < 0 || q.answer >= q.options.length) bad = 1;
          else if (q.options.length < 2 || q.options.some(function (s, i) { return !s || s.length > 110; })) bad = 1;
          else if (u.some(function (s, i) { return u.indexOf(s) !== i; })) bad = 1;
          else if (q.options.some(function (s, i) {
            return i !== q.answer && s.length >= 5 && !/^[\d\s.,%°−–-]+$/.test(s) && !/^[\d\s.,%°−–-]+$/.test(q.options[q.answer]) && diff(key(s), key(q.options[q.answer])) < 2;
          })) bad = 1;
        }
        if (!bad && q.type === "match") {
          u = (q.right || []).map(key);
          if ((q.left || []).length < 2 || q.right.length !== q.left.length || (q.answer || []).length !== q.left.length) bad = 1;
          else if (u.some(function (s, i) { return u.indexOf(s) !== i; })) bad = 1;
          else if (q.answer.some(function (v) { return v < 0 || v >= q.right.length; })) bad = 1;
          else if (q.left.map(key).some(function (s, i, a) { return a.indexOf(s) !== i; })) bad = 1;
        }
        if (!bad) { seenT[tx] = 1; keep.push(q); }
      });
      return keep;
    })();
    tasks.sort(function (a, b) { return a.ref.page - b.ref.page; });
    if (tasks.length < 6) return Promise.reject("few");
    tasks.forEach(function (q) {
      q.text = calm(q.text);
      if (q.explain) q.explain = calm(q.explain);
      if (q.options) q.options = q.options.map(calm);
    });
    t = {id: K.uid(), src: "book", itemId: o.itemId, book: o.book || "", subject: o.subject || "", from: o.from, to: o.to, title: calm(o.title || o.book || "Перевірка"), minutes: 0, topics: topics, tasks: tasks, t: Date.now()};
    putTest(t);
    return Promise.resolve(t.id);
  }

  L.def("tests", {
    list: list,
    make: make,
    open: function (scr, p) {
      P = "practice";
      if (p[0] === "pick") { if (p[1]) chapters(scr, p[1]); else pickBook(scr); }
      else if (p[0] === "run") runScreen(scr, p[1] || "");
      else if (p[0] === "result" || p[0] === "review") resultView(scr, p[1]);
      else if (p[0] === "build") buildScreen(scr, p[1]);
      else gone(scr);
    }
  });
})();
