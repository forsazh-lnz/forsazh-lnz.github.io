(function () {
  "use strict";
  var L = window.Learn, K = L.kit, h = K.h, each = K.each, doc = document, win = window;
  var WN = ["слово", "слова", "слів"], LN = "p,h2,h3,li,td", TOP = /^(P|H2|H3|UL|OL|TABLE|FIGURE)$/, LIST = /^[UO]L$/;
  var WNS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", RNS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", PKG = "http://schemas.openxmlformats.org/package/2006/";
  var HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  var IC = {
    "n-h": "M6 5v14M18 5v14M6 12h12",
    "n-b": "M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z",
    "n-i": "M10 5h7M7 19h7M14 5l-4 14",
    "n-ul": "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
    "n-ol": "M10 6h10M10 12h10M10 18h10M4 5l1.5-.7V9M4 14.5h2.5L4 18.5h2.5",
    "n-chk": "M3.5 6.5L5 8l3-3.5M11 6.5h9M3.5 13.5L5 15l3-3.5M11 13.5h9M11 19.5h9",
    "n-tbl": "M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14",
    "n-fx": "M17 5H8l5 7-5 7h9",
    "n-undo": "M8 6L4 10l4 4M4 10h10a5 5 0 010 10h-3",
    "n-redo": "M16 6l4 4-4 4M20 10H10a5 5 0 000 10h3"
  };
  Object.keys(IC).forEach(function (k) { K.icons[k] = IC[k]; });

  function arr(x) { return Array.prototype.slice.call(x); }
  function index() {
    var d = K.get("notes", {});
    if (!d || typeof d !== "object" || Array.isArray(d)) d = {};
    d.docs = Array.isArray(d.docs) ? d.docs : [];
    return d;
  }
  function create() {
    var d = index(), n = {id: K.uid(), title: "", t: Date.now(), words: 0};
    d.docs.push(n);
    K.set("notes", d);
    K.go(["notes", "doc", n.id]);
  }
  function remove(id) {
    var d = index();
    d.docs = d.docs.filter(function (x) { return x.id !== id; });
    K.set("notes", d);
    K.idb.get("ndoc:" + id).then(function (html) {
      (String(html || "").match(/data-id="[^"]+"/g) || []).forEach(function (m) { K.idb.del("nimg:" + m.slice(9, -1)); });
      return K.idb.del("ndoc:" + id);
    }).catch(function () { return; });
  }
  function list(el) {
    var docs = index().docs.slice().sort(function (a, b) { return b.t - a.t; });
    el.textContent = "";
    if (!docs.length) {
      K.add(el, K.blank("Конспектів поки немає.", [K.link("plus", "Створити конспект", create)]));
      return;
    }
    K.add(el, [
      K.sec("Мої конспекти", K.link("plus", "Створити конспект", create)), K.items(docs.map(function (n) {
      var title = n.title || "Без назви";
      return {
        t: title,
        s: K.date(n.t) + ", " + K.pl(n.words || 0, WN),
        glyph: "note",
        go: function () { K.go(["notes", "doc", n.id]); },
        acts: K.ib("trash", "Видалити: " + title, function () {
          K.confirm("Видалити конспект?", [h("b", {text: "«" + title + "»"}), " зникне з цього пристрою."], "Видалити", function () { remove(n.id); K.refresh(); }, "trash");
        })
      };
    }))]);
  }

  function zip(files) {
    var enc = new TextEncoder(), parts = [], cen = [], off = 0, size = 0, end = new DataView(new ArrayBuffer(22));
    files.forEach(function (f) {
      var nm = enc.encode(f[0]), data = typeof f[1] === "string" ? enc.encode(f[1]) : f[1], c = K.crc(data), n = data.length;
      var a = new DataView(new ArrayBuffer(30)), b = new DataView(new ArrayBuffer(46));
      a.setUint32(0, 0x04034b50, true);
      a.setUint16(4, 20, true);
      a.setUint16(6, 0x0800, true);
      a.setUint16(12, 0x21, true);
      a.setUint32(14, c, true);
      a.setUint32(18, n, true);
      a.setUint32(22, n, true);
      a.setUint16(26, nm.length, true);
      b.setUint32(0, 0x02014b50, true);
      b.setUint16(4, 20, true);
      b.setUint16(6, 20, true);
      b.setUint16(8, 0x0800, true);
      b.setUint16(14, 0x21, true);
      b.setUint32(16, c, true);
      b.setUint32(20, n, true);
      b.setUint32(24, n, true);
      b.setUint16(28, nm.length, true);
      b.setUint32(42, off, true);
      parts.push(a, nm, data);
      cen.push(b, nm);
      off += 30 + nm.length + n;
      size += 46 + nm.length;
    });
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, off, true);
    return new Blob(parts.concat(cen, [end]), {type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
  }
  function xml(s) {
    return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/[&<>"]/g, function (c) { return c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&quot;"; });
  }
  function plain(node) {
    var o = "", wrap = function (s) { return s.length > 1 ? "(" + s + ")" : s; };
    each(node.childNodes, function (c) {
      if (c.nodeType === 3) o += c.data;
      else if (c.nodeType !== 1) return;
      else if (c.tagName === "SUP") o += "^" + wrap(plain(c));
      else if (c.tagName === "SUB") o += "_" + wrap(plain(c));
      else if (c.classList.contains("fx-f")) o += "(" + plain(c.firstChild) + ")/(" + plain(c.lastChild) + ")";
      else if (c.classList.contains("fx-r")) o += "√(" + plain(c.lastChild) + ")";
      else o += plain(c);
    });
    return o;
  }
  function kindOf(el) { return el.tagName === "OL" ? "ol" : el.tagName === "UL" ? el.classList.contains("chk") ? "chk" : "ul" : ""; }
  function runs(el, b, i, out) {
    out = out || [];
    each(el.childNodes, function (c) {
      var t = c.tagName;
      if (c.nodeType === 3) { if (c.data) out.push({t: c.data, b: !!b, i: !!i}); }
      else if (c.nodeType !== 1 || t === "BR") return;
      else if (c.classList.contains("fx")) out.push({n: c, b: !!b, i: !!i});
      else runs(c, b || t === "B" || t === "STRONG", i || t === "I" || t === "EM", out);
    });
    return out;
  }
  function build(ln, rs) {
    var hold = null, key = "";
    ln.textContent = "";
    rs.forEach(function (r) {
      var k = (r.b ? "b" : "") + (r.i ? "i" : ""), to, o;
      if (!r.n && !r.t) return;
      if (!k) to = ln;
      else if (k === key && hold) to = hold;
      else {
        to = doc.createElement(r.b ? "b" : "i");
        o = to;
        if (r.b && r.i) to = o.appendChild(doc.createElement("i"));
        ln.appendChild(o);
        hold = to;
      }
      key = k;
      if (!r.n && to.lastChild && to.lastChild.nodeType === 3) to.lastChild.appendData(r.t);
      else to.appendChild(r.n || doc.createTextNode(r.t));
    });
    if (!ln.firstChild) ln.appendChild(doc.createElement("br"));
  }
  function cut(rs, n) {
    var a = [], b = [];
    rs.forEach(function (r) {
      var l = r.n ? 1 : r.t.length;
      if (n >= l) { a.push(r); n -= l; }
      else if (n <= 0) { b.push(r); n = 0; }
      else {
        a.push({t: r.t.slice(0, n), b: r.b, i: r.i});
        b.push({t: r.t.slice(n), b: r.b, i: r.i});
        n = 0;
      }
    });
    return [a, b];
  }
  function size(node) {
    var n = 0;
    each(node.childNodes, function (c) {
      n += c.nodeType === 3 ? c.length : c.nodeType !== 1 || c.tagName === "BR" ? 0 : c.classList.contains("fx") ? 1 : size(c);
    });
    return n;
  }
  function para() {
    var p = doc.createElement("p");
    p.appendChild(doc.createElement("br"));
    return p;
  }

  function open(scr, id) {
    var meta = index().docs.filter(function (x) { return x.id === id; })[0];
    var urls = [], imgs = {}, hist = [], at = -1, lastSel = null, vv = win.visualViewport, mq = win.matchMedia("(max-width: 719px)");
    var title = h("input", {class: "n-title", placeholder: "Назва", maxlength: "120", autocomplete: "off", "aria-label": "Назва конспекту"});
    var tools = h("div", {class: "n-tools", role: "toolbar", "aria-label": "Форматування"});
    var ed = h("div", {class: "n-doc", contenteditable: "true", role: "textbox", "aria-multiline": "true", "aria-label": "Текст конспекту", spellcheck: "true"});

    function lines() { return arr(ed.querySelectorAll(LN)); }
    function inDoc() {
      var s = win.getSelection();
      return s.rangeCount && ed.contains(s.anchorNode) && ed.contains(s.focusNode) ? s : null;
    }
    function pos(ln, node, off) {
      var r = doc.createRange();
      if (!ln.contains(node)) return 0;
      r.selectNodeContents(ln);
      r.setEnd(node, off);
      return size(r.cloneContents());
    }
    function locate(ln, n) {
      var out = null, last = ln.lastChild;
      (function walk(el) {
        var i, c;
        for (i = 0; i < el.childNodes.length && !out; i++) {
          c = el.childNodes[i];
          if (c.nodeType === 3) { if (n <= c.length) out = [c, n]; else n -= c.length; }
          else if (c.nodeType !== 1 || c.tagName === "BR") continue;
          else if (c.classList.contains("fx")) { if (n === 0) out = [el, i]; else n -= 1; }
          else walk(c);
        }
      })(ln);
      return out || [ln, last && last.tagName === "BR" ? ln.childNodes.length - 1 : ln.childNodes.length];
    }
    function lineOf(node, off) {
      var el = node.nodeType === 1 ? node : node.parentNode, c, ln;
      if (node === ed) {
        c = ed.childNodes[off] || ed.lastChild;
        if (!c || c.nodeType !== 1) return null;
        return c.matches(LN) ? c : c.querySelector(LN);
      }
      ln = el.closest(LN);
      return ln && ed.contains(ln) ? ln : null;
    }
    function put(ln, n) {
      var x = locate(ln, n);
      win.getSelection().collapse(x[0], x[1]);
    }
    function mark() {
      var s = inDoc(), all, a, f;
      if (!s) return null;
      a = lineOf(s.anchorNode, s.anchorOffset);
      f = lineOf(s.focusNode, s.focusOffset);
      if (!a || !f) return null;
      all = lines();
      return [all.indexOf(a), pos(a, s.anchorNode, s.anchorOffset), all.indexOf(f), pos(f, s.focusNode, s.focusOffset)];
    }
    function unmark(m) {
      var all = lines(), x, y;
      if (!m || !all.length) return;
      x = locate(all[Math.max(0, Math.min(m[0], all.length - 1))], m[1]);
      y = locate(all[Math.max(0, Math.min(m[2], all.length - 1))], m[3]);
      win.getSelection().setBaseAndExtent(x[0], x[1], y[0], y[1]);
    }
    function span() {
      var s = inDoc(), r, ls, z, n, m;
      if (!s) return null;
      r = s.getRangeAt(0);
      ls = lines().filter(function (x) { return r.intersectsNode(x); });
      if (!ls.length) return {r: r, ls: ls, n: 0, m: 0};
      z = ls[ls.length - 1];
      n = pos(ls[0], r.startContainer, r.startOffset);
      m = z.contains(r.endContainer) ? pos(z, r.endContainer, r.endOffset) : size(z);
      if (ls.length > 1 && m === 0 && !r.collapsed) { ls.pop(); m = size(ls[ls.length - 1]); }
      return {r: r, ls: ls, n: n, m: m};
    }
    function wide() {
      var sp = span();
      return !!sp && (sp.ls.length !== 1 || arr(ed.querySelectorAll("figure")).some(function (f) { return sp.r.intersectsNode(f); }));
    }
    function junk(ln) {
      return arr(ln.querySelectorAll("*")).some(function (e) { return !/^(B|I|BR)$/.test(e.tagName) && !e.closest(".fx"); }) || !!ln.querySelector("b b, i i, i b");
    }
    function tidy(all) {
      var kids = arr(ed.childNodes), check = all ? lines() : [], s = inDoc(), bad = !kids.length, cur = null, lastP = null, m, c;
      if (!all && s && (c = lineOf(s.anchorNode, s.anchorOffset))) check = [c];
      kids.forEach(function (k) {
        if (k.nodeType !== 1 || !TOP.test(k.tagName) || LIST.test(k.tagName) && (!k.firstElementChild || arr(k.childNodes).some(function (x) { return x.tagName !== "LI"; }))) bad = true;
      });
      if (!bad && /^(TABLE|FIGURE)$/.test(ed.lastChild.tagName)) bad = true;
      if (!bad && !check.some(function (ln) { return !ln.firstChild || junk(ln); })) return;
      m = mark();
      kids.forEach(function (k) {
        var t = k.nodeType === 1 ? k.tagName : "", p;
        if (/^(P|H2|H3|TABLE|FIGURE)$/.test(t)) { cur = null; return; }
        if (LIST.test(t)) {
          cur = null;
          arr(k.childNodes).forEach(function (x) { if (x.tagName !== "LI") x.remove(); });
          if (!k.firstChild) k.remove();
          return;
        }
        if (t === "BR" || k.nodeType !== 1 && k.nodeType !== 3) { k.remove(); cur = null; return; }
        if (k.nodeType === 3 || /^(B|I|EM|STRONG|SPAN|A|FONT|U)$/.test(t)) {
          if (!cur) { cur = lastP = doc.createElement("p"); ed.insertBefore(cur, k); }
          cur.appendChild(k);
          return;
        }
        p = lastP = doc.createElement("p");
        build(p, runs(k));
        ed.replaceChild(p, k);
        cur = null;
      });
      lines().forEach(function (ln) {
        if (!ln.firstChild) ln.appendChild(doc.createElement("br"));
        else if (junk(ln)) build(ln, runs(ln));
      });
      if (!ed.firstChild || /^(TABLE|FIGURE)$/.test(ed.lastChild.tagName)) ed.appendChild(para());
      if (m) unmark(m);
      else if (lastP && lastP.isConnected && doc.activeElement === ed) put(lastP, size(lastP));
    }

    function words() { return ((ed.innerText || ed.textContent || "").match(/[^\s|]+/g) || []).length; }
    var save = K.debounce(function () {
      var c = ed.cloneNode(true), d = index();
      each(c.querySelectorAll("img"), function (im) { im.removeAttribute("src"); });
      K.idb.set("ndoc:" + id, c.innerHTML).catch(function () { return; });
      d.docs.forEach(function (x) {
        if (x.id !== id) return;
        x.title = title.value = ((ed.innerText || "").trim().split("\n")[0] || "").trim().slice(0, 80);
        x.t = Date.now();
        x.words = words();
      });
      K.set("notes", d);
    }, 500);
    function snapNow() {
      var st = {h: ed.innerHTML, m: mark()};
      if (at >= 0 && hist[at].h === st.h) { hist[at].m = st.m || hist[at].m; return; }
      hist.splice(at + 1);
      hist.push(st);
      if (hist.length > 60) hist.shift();
      at = hist.length - 1;
    }
    var snap = K.debounce(snapNow, 400);
    function ensure() {
      var all;
      if (inDoc()) return;
      ed.focus({preventScroll: true});
      if (lastSel) unmark(lastSel);
      if (!inDoc()) {
        all = lines();
        put(all[all.length - 1], size(all[all.length - 1]));
      }
    }
    function act(fn) {
      snap.now();
      snapNow();
      ensure();
      fn();
      tidy(true);
      snapNow();
      save();
    }
    function undo(d) {
      var st;
      snap.now();
      snapNow();
      st = hist[at + d];
      if (!st) return;
      at += d;
      ed.innerHTML = st.h;
      ed.focus({preventScroll: true});
      unmark(st.m);
      save();
    }

    function drop(ln) {
      var p = ln.parentNode;
      ln.remove();
      if (p !== ed && !p.firstElementChild) p.remove();
    }
    function retag(ln, tag) {
      var nu = doc.createElement(tag);
      while (ln.firstChild) nu.appendChild(ln.firstChild);
      ln.parentNode.replaceChild(nu, ln);
      return nu;
    }
    function lift(li) {
      var listEl = li.parentNode, rest = listEl.cloneNode(false), p = doc.createElement("p");
      while (li.nextSibling) rest.appendChild(li.nextSibling);
      while (li.firstChild) p.appendChild(li.firstChild);
      li.remove();
      listEl.parentNode.insertBefore(p, listEl.nextSibling);
      if (rest.firstChild) p.parentNode.insertBefore(rest, p.nextSibling);
      if (!listEl.firstChild) listEl.remove();
      if (!p.firstChild) p.appendChild(doc.createElement("br"));
      return p;
    }
    function topOf(ln) {
      while (ln.parentNode !== ed) ln = ln.parentNode;
      return ln;
    }
    function addRow(tr) {
      var nu = tr.cloneNode(false);
      each(tr.cells, function () { nu.appendChild(doc.createElement("td")).appendChild(doc.createElement("br")); });
      tr.parentNode.insertBefore(nu, tr.nextSibling);
      return nu;
    }
    function wipe() {
      var sp = span(), ls, a, z, left, right, figs, tabs, nx;
      if (!sp) return;
      ls = sp.ls;
      figs = arr(ed.querySelectorAll("figure")).filter(function (f) { return sp.r.intersectsNode(f); });
      tabs = arr(ed.querySelectorAll("table")).filter(function (t) {
        return arr(t.querySelectorAll("td")).every(function (td) { var i = ls.indexOf(td); return i > 0 && i < ls.length - 1; });
      });
      if (!ls.length) {
        nx = figs[0] && (figs[0].nextElementSibling || figs[0].previousElementSibling);
        figs.forEach(function (f) { f.remove(); });
        if (!ed.firstChild) ed.appendChild(para());
        nx = nx && nx.isConnected ? nx.matches(LN) ? nx : nx.querySelector(LN) : lines()[0];
        if (nx) put(nx, 0);
        return;
      }
      a = ls[0];
      z = ls[ls.length - 1];
      left = cut(runs(a), sp.n)[0];
      right = cut(runs(z), sp.m)[1];
      figs.forEach(function (f) { f.remove(); });
      if (a === z) build(a, left.concat(right));
      else {
        ls.slice(1, -1).forEach(function (x) { if (x.tagName === "TD") build(x, []); else drop(x); });
        if (a.tagName === "TD" || z.tagName === "TD") { build(a, left); build(z, right); }
        else { build(a, left.concat(right)); drop(z); }
      }
      tabs.forEach(function (t) { t.remove(); });
      put(a, sp.n);
    }
    function enter() {
      var s = inDoc(), sp, ln, tag, rs, nu, tr, i;
      if (!s) return;
      if (!s.isCollapsed) wipe();
      sp = span();
      ln = sp && sp.ls[0];
      if (!ln) return;
      tag = ln.tagName;
      if (tag === "TD") {
        tr = ln.parentNode;
        i = ln.cellIndex;
        put((tr.nextElementSibling || addRow(tr)).cells[i], 0);
        return;
      }
      if (tag === "LI" && !size(ln)) { put(lift(ln), 0); return; }
      rs = cut(runs(ln), sp.n);
      nu = doc.createElement(tag === "LI" || rs[1].length ? tag.toLowerCase() : "p");
      build(ln, rs[0]);
      build(nu, rs[1]);
      ln.parentNode.insertBefore(nu, ln.nextSibling);
      put(nu, 0);
      if (nu.scrollIntoView) nu.scrollIntoView({block: "nearest"});
    }
    function backspace() {
      var sp = span(), ln = sp && sp.ls[0], prev, n;
      if (!ln || ln.tagName === "TD") return;
      if (ln.tagName === "LI") { put(lift(ln), 0); return; }
      if (ln.tagName !== "P") { put(retag(ln, "p"), 0); return; }
      prev = ln.previousElementSibling;
      if (!prev || prev.tagName === "TABLE") return;
      if (prev.tagName === "FIGURE") { prev.remove(); return; }
      if (LIST.test(prev.tagName)) prev = prev.lastElementChild;
      n = size(prev);
      build(prev, runs(prev).concat(runs(ln)));
      ln.remove();
      put(prev, n);
    }
    function del() {
      var sp = span(), ln = sp && sp.ls[0], nx, n;
      if (!ln || ln.tagName === "TD") return;
      nx = ln.nextElementSibling || (ln.tagName === "LI" ? ln.parentNode.nextElementSibling : null);
      if (!nx || nx.tagName === "TABLE") return;
      if (nx.tagName === "FIGURE") { nx.remove(); return; }
      if (LIST.test(nx.tagName)) nx = nx.firstElementChild;
      n = size(ln);
      build(ln, runs(ln).concat(runs(nx)));
      drop(nx);
      put(ln, n);
    }
    function insert(run) {
      var s = inDoc(), sp, ln, c, f;
      if (s && !s.isCollapsed) wipe();
      sp = span();
      ln = sp && sp.ls[0];
      if (!ln) return;
      c = cut(runs(ln), sp.n);
      f = c[0][c[0].length - 1] || c[1][0] || {};
      run.b = !!f.b;
      run.i = !!f.i;
      build(ln, c[0].concat([run], c[1]));
      put(ln, sp.n + (run.n ? 1 : run.t.length));
    }
    function paste(text) {
      var parts = text.replace(/\r/g, "").split("\n"), s = inDoc(), sp, ln, c, tag, cur, n = 0;
      if (!s) return;
      if (!s.isCollapsed) wipe();
      sp = span();
      ln = sp && sp.ls[0];
      if (!ln) return;
      if (ln.tagName === "TD" || parts.length === 1) { insert({t: parts.join(" ")}); return; }
      c = cut(runs(ln), sp.n);
      tag = ln.tagName === "LI" ? "li" : "p";
      build(ln, c[0].concat([{t: parts[0]}]));
      cur = ln;
      parts.slice(1).forEach(function (t, j, a) {
        var nu = doc.createElement(tag);
        n = t.length;
        build(nu, (t ? [{t: t}] : []).concat(j === a.length - 1 ? c[1] : []));
        cur.parentNode.insertBefore(nu, cur.nextSibling);
        cur = nu;
      });
      put(cur, n);
    }
    function fmt(k) {
      var s = inDoc(), sp = span(), all = true, m, parts;
      if (!s || s.isCollapsed || !sp || !sp.ls.length) return;
      m = mark();
      parts = sp.ls.map(function (ln, j) {
        var x = cut(runs(ln), j === sp.ls.length - 1 ? sp.m : 1e9), y = cut(x[0], j ? 0 : sp.n);
        y[1].forEach(function (r) { if (!r[k]) all = false; });
        return [ln, y[0], y[1], x[1]];
      });
      parts.forEach(function (p) {
        p[2].forEach(function (r) { r[k] = !all; });
        build(p[0], p[1].concat(p[2], p[3]));
      });
      unmark(m);
    }
    function heading() {
      var sp = span(), ls = sp ? sp.ls.filter(function (x) { return /^(P|H2|H3)$/.test(x.tagName); }) : [], m, to;
      if (!ls.length) return;
      m = mark();
      to = ls[0].tagName === "P" ? "h2" : ls[0].tagName === "H2" ? "h3" : "p";
      ls.forEach(function (x) { retag(x, to); });
      unmark(m);
    }
    function listOp(kind) {
      var sp = span(), ls = sp ? sp.ls.filter(function (x) { return x.tagName !== "TD"; }) : [], m, same;
      if (!ls.length) return;
      m = mark();
      same = ls.every(function (x) { return x.tagName === "LI" && kindOf(x.parentNode) === kind; });
      ls = ls.map(function (x) { return x.tagName === "LI" ? lift(x) : x.tagName === "P" ? x : retag(x, "p"); });
      if (!same) ls.forEach(function (p) {
        var prev = p.previousElementSibling, to = prev && kindOf(prev) === kind ? prev : null, li = doc.createElement("li"), nx;
        if (!to) {
          to = doc.createElement(kind === "ol" ? "ol" : "ul");
          if (kind === "chk") to.className = "chk";
          ed.insertBefore(to, p);
        }
        while (p.firstChild) li.appendChild(p.firstChild);
        to.appendChild(li);
        p.remove();
        nx = to.nextElementSibling;
        if (nx && kindOf(nx) === kind) {
          while (nx.firstChild) to.appendChild(nx.firstChild);
          nx.remove();
        }
      });
      unmark(m);
    }
    function toggle(li) {
      if (li.hasAttribute("data-on")) li.removeAttribute("data-on"); else li.setAttribute("data-on", "");
    }
    function tableMenu(td) {
      var tr = td.parentNode, t = tr.closest("table"), i = td.cellIndex, s;
      var run = function (fn) { return function () { s.close(); act(fn); }; };
      var away = function () {
        var nx = t.nextElementSibling || t.previousElementSibling;
        t.remove();
        if (!ed.firstChild) ed.appendChild(para());
        nx = nx && nx.isConnected ? nx.matches(LN) ? nx : nx.querySelector(LN) : lines()[0];
        if (nx) put(nx, 0);
      };
      s = K.sheet({title: "Таблиця", body: K.rows([
        {t: "Додати рядок", go: run(function () { put(addRow(tr).cells[i], 0); })},
        {t: "Додати стовпець", go: run(function () {
          each(t.rows, function (r) { r.insertBefore(doc.createElement("td"), r.cells[i].nextSibling).appendChild(doc.createElement("br")); });
          put(tr.cells[i + 1], 0);
        })},
        {t: "Видалити рядок", go: run(function () {
          var o = tr.nextElementSibling || tr.previousElementSibling;
          if (!o) { away(); return; }
          tr.remove();
          put(o.cells[i], 0);
        })},
        {t: "Видалити стовпець", go: run(function () {
          if (tr.cells.length < 2) { away(); return; }
          each(t.rows, function (r) { r.cells[i].remove(); });
          put(tr.cells[Math.min(i, tr.cells.length - 1)], 0);
        })},
        {t: "Видалити таблицю", go: run(away)}
      ])});
    }
    function table() {
      var sp, ln, t, r, c, row = "";
      lastSel = mark() || lastSel;
      ensure();
      sp = span();
      ln = sp && sp.ls[0];
      if (!ln) return;
      if (ln.tagName === "TD") { tableMenu(ln); return; }
      act(function () {
        t = doc.createElement("table");
        for (c = 0; c < 3; c++) row += "<td><br></td>";
        for (r = 0, c = ""; r < 3; r++) c += "<tr>" + row + "</tr>";
        t.innerHTML = "<tbody>" + c + "</tbody>";
        ln = topOf(ln);
        ed.insertBefore(t, ln.nextSibling);
        if (!t.nextSibling) ed.appendChild(para());
        put(t.rows[0].cells[0], 0);
      });
    }
    function fx(v) {
      var t = doc.createElement("div"), el;
      t.innerHTML = K.tex(v);
      el = t.firstChild;
      el.setAttribute("data-tex", v);
      el.setAttribute("contenteditable", "false");
      return el;
    }
    function formula(node) {
      var m = mark() || lastSel, s;
      var inp = h("input", {class: "lx-in", value: node ? node.getAttribute("data-tex") || "" : "", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "x^2 + \\frac{1}{2}", autofocus: true});
      var prev = h("div", {class: "c-prev", style: "margin:0 0 16px;min-height:44px"});
      var paint = function () { prev.innerHTML = inp.value.trim() ? K.tex(inp.value.trim()) : ""; };
      var ok = function () {
        var v = inp.value.trim();
        s.close();
        ed.focus({preventScroll: true});
        if (node) {
          if (!node.isConnected) return;
          act(function () { if (v) node.parentNode.replaceChild(fx(v), node); else node.remove(); });
        } else if (v) {
          lastSel = m;
          unmark(m);
          act(function () { insert({n: fx(v)}); });
        }
      };
      inp.addEventListener("input", paint);
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); ok(); } });
      paint();
      s = K.sheet({title: "Формула", body: [K.field("Запис", inp), prev, h("div", {class: "lx-acts"}, [
        K.btn(node ? "Готово" : "Вставити", "pri", ok),
        node ? K.btn("Видалити", "quiet bad", function () { inp.value = ""; ok(); }) : null
      ])]});
    }
    function image() {
      var m = mark() || lastSel;
      K.pick("image/*").then(K.shrink).then(function (o) {
        var iid = K.uid(), u = URL.createObjectURL(o.blob);
        urls.push(u);
        imgs[iid] = 1;
        return K.idb.set("nimg:" + iid, o.blob).then(function () {
          lastSel = m;
          ed.focus({preventScroll: true});
          unmark(m);
          act(function () {
            var sp = span(), at0 = sp && sp.ls[0] ? topOf(sp.ls[0]) : ed.lastChild, nx;
            var fig = h("figure", {contenteditable: "false"}, h("img", {src: u, alt: "", width: o.w, height: o.h, "data-id": iid}));
            ed.insertBefore(fig, at0.nextSibling);
            nx = fig.nextElementSibling;
            if (!nx) nx = ed.appendChild(para());
            nx = nx.matches(LN) ? nx : nx.querySelector(LN);
            if (nx) put(nx, 0);
          });
        });
      }).catch(function () { return; });
    }

    function lineText(ln) { return runs(ln).map(function (r) { return r.n ? plain(r.n) : r.t; }).join(""); }
    function fileName() { return (title.value.trim() || "Конспект").replace(/[\\/:*?"<>|]/g, ""); }
    function toText() {
      var out = [];
      each(ed.children, function (b) {
        var k = kindOf(b);
        if (k) each(b.children, function (li, i) { out.push((k === "ol" ? i + 1 + ". " : k === "chk" ? li.hasAttribute("data-on") ? "[x] " : "[ ] " : "• ") + lineText(li)); });
        else if (b.tagName === "TABLE") each(b.rows, function (tr) { out.push(arr(tr.cells).map(lineText).join(" | ")); });
        else if (b.tagName !== "FIGURE") out.push(lineText(b));
      });
      return out.join("\r\n");
    }
    function toDocx() {
      var figs = arr(ed.querySelectorAll("figure img"));
      var wr = function (ln) {
        return runs(ln).map(function (r) {
          var it = r.i || r.n;
          return "<w:r>" + (r.b || it ? "<w:rPr>" + (r.b ? "<w:b/>" : "") + (it ? "<w:i/>" : "") + "</w:rPr>" : "") + '<w:t xml:space="preserve">' + xml(r.n ? plain(r.n) : r.t) + "</w:t></w:r>";
        }).join("");
      };
      var wp = function (inner, style, pre) {
        return "<w:p>" + (style || pre ? "<w:pPr>" + (style ? '<w:pStyle w:val="' + style + '"/>' : "") + (pre ? '<w:ind w:left="720" w:hanging="360"/>' : "") + "</w:pPr>" : "") + (pre ? "<w:r><w:t>" + pre + "</w:t><w:tab/></w:r>" : "") + inner + "</w:p>";
      };
      var hd = function (n, sz) {
        return '<w:style w:type="paragraph" w:styleId="Heading' + n + '"><w:name w:val="heading ' + n + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="' + (n - 1) + '"/></w:pPr><w:rPr><w:b/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr></w:style>';
      };
      return Promise.all(figs.map(function (im) {
        return K.idb.get("nimg:" + im.getAttribute("data-id")).then(function (b) { return b ? new Response(b).arrayBuffer() : null; }).catch(function () { return null; });
      })).then(function (bufs) {
        var body = "", rels = "", files, n = 0;
        each(ed.children, function (b) {
          var k = kindOf(b), t = b.tagName, im, i, cx, cy, cols;
          if (k) each(b.children, function (li, j) { body += wp(wr(li), "", k === "ol" ? j + 1 + "." : k === "chk" ? li.hasAttribute("data-on") ? "☑" : "☐" : "•"); });
          else if (t === "TABLE") {
            cols = b.rows[0] ? b.rows[0].cells.length : 1;
            body += '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' + ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (s) { return "<w:" + s + ' w:val="single" w:sz="4" w:space="0" w:color="000000"/>'; }).join("") + "</w:tblBorders></w:tblPr><w:tblGrid>" + new Array(cols + 1).join('<w:gridCol w:w="' + Math.round(9600 / cols) + '"/>') + "</w:tblGrid>";
            each(b.rows, function (tr) {
              body += "<w:tr>";
              each(tr.cells, function (td) { body += '<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr>' + wp(wr(td)) + "</w:tc>"; });
              body += "</w:tr>";
            });
            body += "</w:tbl><w:p/>";
          } else if (t === "FIGURE") {
            im = b.querySelector("img");
            i = figs.indexOf(im);
            if (i < 0 || !bufs[i]) return;
            n++;
            cx = Math.min((+im.getAttribute("width") || 600) * 9525, 5940000);
            cy = Math.round(cx * (+im.getAttribute("height") || 400) / (+im.getAttribute("width") || 600));
            rels += '<Relationship Id="rId' + (n + 1) + '" Type="' + RNS + '/image" Target="media/image' + n + '.jpeg"/>';
            bufs[i].name = "word/media/image" + n + ".jpeg";
            body += '<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + n + '" name="Image ' + n + '"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="' + n + '" name="image' + n + '.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId' + (n + 1) + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
          } else body += wp(wr(b), t === "H2" ? "Heading2" : t === "H3" ? "Heading3" : "");
        });
        files = [
          ["[Content_Types].xml", HEAD + '<Types xmlns="' + PKG + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
          ["_rels/.rels", HEAD + '<Relationships xmlns="' + PKG + 'relationships"><Relationship Id="rId1" Type="' + RNS + '/officeDocument" Target="word/document.xml"/></Relationships>'],
          ["word/document.xml", HEAD + '<w:document xmlns:w="' + WNS + '" xmlns:r="' + RNS + '" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>' + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'],
          ["word/styles.xml", HEAD + '<w:styles xmlns:w="' + WNS + '"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="uk-UA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' + hd(1, 36) + hd(2, 32) + hd(3, 28) + "</w:styles>"],
          ["word/_rels/document.xml.rels", HEAD + '<Relationships xmlns="' + PKG + 'relationships"><Relationship Id="rId1" Type="' + RNS + '/styles" Target="styles.xml"/>' + rels + "</Relationships>"]
        ];
        bufs.forEach(function (b) { if (b && b.name) files.push([b.name, new Uint8Array(b)]); });
        return zip(files);
      });
    }
    function download() { save.now(); toDocx().then(function (b) { K.save(fileName() + ".docx", b); }); }

    function before(e) {
      var t = e.inputType, s = inDoc(), sp;
      if (!s || e.isComposing || t === "insertCompositionText") return;
      if (t === "historyUndo" || t === "historyRedo") { e.preventDefault(); undo(t === "historyUndo" ? -1 : 1); return; }
      if (t === "formatBold" || t === "formatItalic") { e.preventDefault(); act(function () { fmt(t === "formatBold" ? "b" : "i"); }); return; }
      if (/^format|^insertFrom(Drop|Yank)|^insert(Ordered|Unordered|HorizontalRule|Link)/.test(t)) { e.preventDefault(); return; }
      if (t === "insertParagraph" || t === "insertLineBreak") { e.preventDefault(); act(enter); return; }
      if (!s.isCollapsed) {
        if ((/^delete/.test(t) || t === "insertText" || t === "insertReplacementText") && wide()) {
          e.preventDefault();
          act(function () { wipe(); if (e.data && t !== "deleteByCut" && /^insert/.test(t)) insert({t: e.data}); });
        }
        return;
      }
      if (!/^delete/.test(t)) return;
      sp = span();
      if (!sp || !sp.ls[0]) return;
      if (/Backward$/.test(t) && sp.n === 0) { e.preventDefault(); act(backspace); }
      else if (/Forward$/.test(t) && sp.n >= size(sp.ls[0])) { e.preventDefault(); act(del); }
    }
    function key(e) {
      var k = e.key, c = e.code, s = inDoc(), sp, ln, cells, i;
      if (!s || e.isComposing || e.keyCode === 229) return;
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (c === "KeyB" || c === "KeyI") { e.preventDefault(); act(function () { fmt(c === "KeyB" ? "b" : "i"); }); }
        else if (c === "KeyZ") { e.preventDefault(); undo(e.shiftKey ? 1 : -1); }
        else if (c === "KeyY") { e.preventDefault(); undo(1); }
        else if (k === "Enter") {
          ln = lineOf(s.anchorNode, s.anchorOffset);
          if (ln && ln.tagName === "LI" && kindOf(ln.parentNode) === "chk") { e.preventDefault(); act(function () { toggle(ln); }); }
        }
        return;
      }
      if (k === "Enter") { e.preventDefault(); act(enter); return; }
      if (k === "Tab") {
        ln = lineOf(s.anchorNode, s.anchorOffset);
        if (!ln || ln.tagName !== "TD") return;
        e.preventDefault();
        cells = arr(ln.closest("table").querySelectorAll("td"));
        i = cells.indexOf(ln) + (e.shiftKey ? -1 : 1);
        if (i < 0) return;
        if (cells[i]) put(cells[i], 0);
        else act(function () { put(addRow(ln.parentNode).cells[0], 0); });
        return;
      }
      if (k !== "Backspace" && k !== "Delete") return;
      if (!s.isCollapsed) {
        if (wide()) { e.preventDefault(); act(wipe); }
        return;
      }
      sp = span();
      if (!sp || !sp.ls[0]) return;
      if (k === "Backspace" && sp.n === 0) { e.preventDefault(); act(backspace); }
      else if (k === "Delete" && sp.n >= size(sp.ls[0])) { e.preventDefault(); act(del); }
    }
    function changed() {
      tidy(false);
      snap();
      save();
    }
    function box(e) {
      var t = e.target;
      return t.tagName === "LI" && kindOf(t.parentNode) === "chk" && e.clientX - t.getBoundingClientRect().left < 30 ? t : null;
    }
    function click(e) {
      var li = box(e), f = e.target.closest("figure"), x = e.target.closest(".fx"), r;
      if (li) { act(function () { toggle(li); }); return; }
      if (x && ed.contains(x)) { formula(x); return; }
      if (f && ed.contains(f)) {
        r = doc.createRange();
        r.selectNode(f);
        ed.focus({preventScroll: true});
        win.getSelection().removeAllRanges();
        win.getSelection().addRange(r);
      }
    }
    function dockUp() {
      var k = mq.matches && vv ? Math.max(0, win.innerHeight - vv.height - vv.offsetTop) : 0;
      tools.style.transform = k ? "translateY(" + -Math.round(k) + "px)" : "";
    }
    function tool(ic, label, fn) { return K.ib(ic, label, fn); }

    scr.title("Конспект");
    if (!meta) {
      scr.el.appendChild(K.empty("Цього конспекту вже немає.", "До конспектів", function () { K.go(["notes"]); }));
      return;
    }
    scr.actions(K.ib("download", "Завантажити як Word", download));
    title.value = meta.title || "";
    K.add(tools, [
      tool("n-h", "Заголовок", function () { act(heading); }),
      tool("n-b", "Жирний", function () { act(function () { fmt("b"); }); }),
      tool("n-i", "Курсив", function () { act(function () { fmt("i"); }); }),
      tool("n-ul", "Список", function () { act(function () { listOp("ul"); }); }),
      tool("n-ol", "Нумерований список", function () { act(function () { listOp("ol"); }); }),
      tool("n-chk", "Список справ", function () { act(function () { listOp("chk"); }); }),
      tool("n-tbl", "Таблиця", table),
      tool("image", "Зображення", image),
      tool("n-undo", "Скасувати", function () { undo(-1); }),
      tool("n-redo", "Повторити", function () { undo(1); })
    ]);
    ["pointerdown", "mousedown"].forEach(function (ev) {
      tools.addEventListener(ev, function (e) { lastSel = mark() || lastSel; e.preventDefault(); });
    });
    ed.addEventListener("beforeinput", before);
    ed.addEventListener("keydown", key);
    ed.addEventListener("input", function (e) { if (!e.isComposing) changed(); });
    ed.addEventListener("compositionend", changed);
    ed.addEventListener("paste", function (e) {
      var text = (e.clipboardData || win.clipboardData).getData("text/plain");
      e.preventDefault();
      if (text) act(function () { paste(text); });
    });
    ed.addEventListener("drop", function (e) { e.preventDefault(); });
    ed.addEventListener("mousedown", function (e) { if (box(e)) e.preventDefault(); });
    ed.addEventListener("click", click);
    ed.addEventListener("blur", function () { lastSel = mark() || lastSel; });
    K.add(scr.el, [tools, ed]);
    if (vv) {
      vv.addEventListener("resize", dockUp);
      vv.addEventListener("scroll", dockUp);
    }
    scr.on(function () {
      var live = {};
      if (vv) {
        vv.removeEventListener("resize", dockUp);
        vv.removeEventListener("scroll", dockUp);
      }
      if (meta) {
        save.now();
        each(ed.querySelectorAll("img[data-id]"), function (im) { live[im.getAttribute("data-id")] = 1; });
        Object.keys(imgs).forEach(function (k) { if (!live[k]) K.idb.del("nimg:" + k); });
      }
      urls.forEach(function (u) { URL.revokeObjectURL(u); });
    });
    K.idb.get("ndoc:" + id).catch(function () { return ""; }).then(function (html) {
      ed.innerHTML = html || "<h2><br></h2>";
      // notes from before titles moved into the text: put the old title on top once
      if (meta.title && (ed.innerText || "").trim().split("\n")[0].trim() !== meta.title) ed.insertAdjacentHTML("afterbegin", "<h2>" + K.esc(meta.title) + "</h2>");
      each(ed.querySelectorAll("img[data-id]"), function (im) {
        var k = im.getAttribute("data-id");
        imgs[k] = 1;
        K.idb.get("nimg:" + k).then(function (b) {
          var u;
          if (!b) return;
          u = URL.createObjectURL(b);
          urls.push(u);
          im.src = u;
        }, function () { return; });
      });
      tidy(true);
      snapNow();
      if (!meta.title && !html) ed.focus({preventScroll: true});
    });
  }

  L.def("notes", {
    list: list,
    open: function (scr, p) {
      if (p[0] === "doc") open(scr, p[1]);
      else scr.el.appendChild(K.empty("Такого екрана немає.", "До конспектів", function () { K.go(["notes"]); }));
    }
  });
})();
