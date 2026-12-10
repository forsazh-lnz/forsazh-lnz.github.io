(function() {
  "use strict";
  var L = window.Learn, K = L.kit, h = K.h, doc = document, win = window;
  function pill(e, n) {
    var r = h("button", n);
    return r.classList.remove("lx-b"), r.classList.add("pill"), K.add(r, e);
  }
  function onTheme(e) {
    if (!win.MutationObserver) return function() {};
    var n = new MutationObserver(e);
    return n.observe(doc.documentElement, {
      attributes: !0,
      attributeFilter: [ "data-theme", "class" ]
    }), function() {
      n.disconnect();
    };
  }
  var SYMS = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" "), MASS = [ 1.008, 4.003, 6.94, 9.012, 10.81, 12.011, 14.007, 15.999, 18.998, 20.18, 22.99, 24.305, 26.982, 28.085, 30.974, 32.06, 35.45, 39.948, 39.098, 40.078, 44.956, 47.867, 50.942, 51.996, 54.938, 55.845, 58.933, 58.693, 63.546, 65.38, 69.723, 72.63, 74.922, 78.971, 79.904, 83.798, 85.468, 87.62, 88.906, 91.224, 92.906, 95.95, 98, 101.07, 102.906, 106.42, 107.868, 112.414, 114.818, 118.71, 121.76, 127.6, 126.904, 131.293, 132.905, 137.327, 138.905, 140.116, 140.908, 144.242, 145, 150.36, 151.964, 157.25, 158.925, 162.5, 164.93, 167.259, 168.934, 173.045, 174.967, 178.49, 180.948, 183.84, 186.207, 190.23, 192.217, 195.084, 196.967, 200.592, 204.38, 207.2, 208.98, 209, 210, 222, 223, 226, 227, 232.038, 231.036, 238.029, 237, 244, 243, 247, 247, 251, 252, 257, 258, 259, 266, 267, 268, 269, 270, 277, 278, 281, 282, 285, 286, 289, 290, 293, 294, 294 ], KIND = {
    g: [ 2, 10, 18, 36, 54, 86, 118 ],
    h: [ 9, 17, 35, 53, 85, 117 ],
    n: [ 1, 6, 7, 8, 15, 16, 34 ],
    m: [ 5, 14, 32, 33, 51, 52 ]
  }, KNAME = {
    g: "Інертний газ",
    h: "Галоген",
    n: "Неметал",
    m: "Напівметал",
    l: "Лантаноїд",
    c: "Актиноїд"
  }, FILTERS = [ [ "x", "Метали" ], [ "n", "Неметали" ], [ "m", "Напівметали" ], [ "h", "Галогени" ], [ "g", "Інертні гази" ] ];
  var ORDER = "1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p".split(" "), CAP = {
    s: 2,
    p: 6,
    d: 10,
    f: 14
  }, NOBLE = [ [ 2, "He" ], [ 10, "Ne" ], [ 18, "Ar" ], [ 36, "Kr" ], [ 54, "Xe" ], [ 86, "Rn" ] ], ODD = {
    24: "3d5 4s1",
    29: "3d10 4s1",
    41: "4d4 5s1",
    42: "4d5 5s1",
    44: "4d7 5s1",
    45: "4d8 5s1",
    46: "4d10",
    47: "4d10 5s1",
    57: "5d1 6s2",
    58: "4f1 5d1 6s2",
    64: "4f7 5d1 6s2",
    78: "4f14 5d9 6s1",
    79: "4f14 5d10 6s1",
    89: "6d1 7s2",
    90: "6d2 7s2",
    91: "5f2 6d1 7s2",
    92: "5f3 6d1 7s2",
    93: "5f4 6d1 7s2",
    96: "5f7 6d1 7s2",
    103: "5f14 7s2 7p1"
  };
  function config(e) {
    var n = NOBLE.filter(function(x) {
      return x[0] < e;
    }).pop(), r = n ? n[0] : 0, t = e - r, a = [], p, x;
    if (ODD[e]) a = ODD[e].split(" "); else for (p = 0; p < ORDER.length && t > 0; p++) {
      x = CAP[ORDER[p].charAt(1)];
      if (r >= x) {
        r -= x;
        continue;
      }
      x = Math.min(x, t), a.push(ORDER[p] + x), t -= x;
    }
    return (n ? [ h("span", {
      text: "[" + n[1] + "]"
    }) ] : []).concat(a.sort(function(i, R) {
      return i.charAt(0) - R.charAt(0) || "spdf".indexOf(i.charAt(1)) - "spdf".indexOf(R.charAt(1));
    }).map(function(i) {
      return h("span", null, [ i.slice(0, 2), h("sup", {
        text: i.slice(2)
      }) ]);
    }));
  }
  function massOf(e) {
    var n = MASS[e - 1];
    return n % 1 ? String(n).replace(".", ",") : "[" + n + "]";
  }
  function place(e) {
    if (e === 1) return {
      p: 1,
      g: 1,
      r: 1,
      c: 1
    };
    if (e === 2) return {
      p: 1,
      g: 18,
      r: 1,
      c: 18
    };
    var n = e <= 10 ? 2 : e <= 18 ? 3 : e <= 36 ? 4 : e <= 54 ? 5 : e <= 86 ? 6 : 7, r = e - [ 0, 0, 2, 10, 18, 36, 54, 86 ][n], t;
    if (n < 4) t = r <= 2 ? r : r + 10; else if (n < 6) t = r; else if (r <= 2) t = r; else {
      if (r <= 17) return {
        p: n,
        g: 3,
        r: n + 3,
        c: r
      };
      t = r - 14;
    }
    return {
      p: n,
      g: t,
      r: n,
      c: t
    };
  }
  function kind(e, n) {
    var r = Object.keys(KIND).filter(function(t) {
      return KIND[t].indexOf(e) >= 0;
    })[0];
    return r ? [ r, KNAME[r] ] : e >= 57 && e <= 71 ? [ "l", KNAME.l ] : e >= 89 && e <= 103 ? [ "c", KNAME.c ] : n === 1 ? [ "", "Лужний метал" ] : n === 2 && e > 12 ? [ "", "Лужноземельний метал" ] : [ "", n >= 3 && n <= 12 ? "Перехідний метал" : "Метал" ];
  }
  function table(e) {
    var n = [], r = {}, t = null, a = null, sel = [], open = !1, p = h("div", {
      class: "p-grid",
      role: "group",
      "aria-label": "Періодична система"
    }), x = h("div", {
      class: "p-card",
      "aria-live": "polite"
    }), i = h("aside", {
      class: "fpanel p-filter",
      "aria-label": "Фільтр"
    });
    function R(y) {
      t && (t.tabIndex = -1), t = y, y.tabIndex = 0;
    }
    function hint() {
      x.textContent = "", x.appendChild(h("p", {
        class: "p-hint",
        text: "Натисни на елемент, щоб побачити масу й електронну конфігурацію."
      }));
    }
    function b(y) {
      var S = y.z, same = a === y;
      a && (a.classList.remove("on"), a.setAttribute("aria-pressed", "false"), a = null);
      if (same) {
        hint();
        return;
      }
      a = y, y.classList.add("on"), y.setAttribute("aria-pressed", "true"), x.textContent = "", 
      K.add(x, [ h("div", {
        class: "p-big k-" + y.code
      }, [ h("i", {
        text: S
      }), h("b", {
        text: SYMS[S - 1]
      }) ]), h("div", {
        class: "p-facts"
      }, [ h("b", {
        class: "p-kind",
        text: y.kind[1]
      }), h("dl", null, [ h("div", null, [ h("dt", {
        text: "Атомна маса"
      }), h("dd", {
        text: massOf(S)
      }) ]), h("div", null, [ h("dt", {
        text: "Електронна конфігурація"
      }), h("dd", {
        class: "p-conf"
      }, config(S)) ]), h("div", null, [ h("dt", {
        text: "Період"
      }), h("dd", {
        text: y.pos.p
      }) ]), h("div", null, [ h("dt", {
        text: "Група"
      }), h("dd", {
        text: y.pos.g
      }) ]) ]) ]) ]);
    }
    function hit(y, S) {
      return S === "x" ? !y || y === "l" || y === "c" : S === "n" ? y === "n" || y === "h" || y === "g" : y === S;
    }
    function dim() {
      n.forEach(function(y) {
        y.classList.toggle("dim", sel.length > 0 && !sel.some(function(S) {
          return hit(y.kind[0], S);
        }));
      });
    }
    function filter() {
      var y = h("button", {
        class: "fhead",
        "aria-expanded": String(open),
        onclick: function() {
          open = !open, filter();
        }
      }), S = h("div", {
        class: "pills"
      });
      y.classList.remove("lx-b"), y.innerHTML = '<span class="flabel">' + (sel.length === 1 ? "Категорія" : "Категорії") + '</span><span class="fval">' + K.esc(sel.length ? sel.length === 1 ? FILTERS.filter(function(A) {
        return A[0] === sel[0];
      })[0][1] : K.pl(sel.length, [ "категорія", "категорії", "категорій" ]) : "Усі") + '</span><svg class="icon" aria-hidden="true"><use href="#i-chevron"/></svg>', 
      [ [ "", "Усі" ] ].concat(FILTERS).forEach(function(A) {
        var c = h("button", {
          class: "pill",
          "aria-pressed": String(A[0] ? sel.indexOf(A[0]) >= 0 : !sel.length),
          onclick: function() {
            var f = sel.indexOf(A[0]);
            A[0] ? f < 0 ? sel.push(A[0]) : sel.splice(f, 1) : sel.length = 0, dim(), filter();
          }
        });
        c.classList.remove("lx-b"), c.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span>' + K.esc(A[1]) + "</span>", 
        S.appendChild(c);
      }), i.textContent = "", i.appendChild(h("div", {
        class: "fgroup" + (open ? " open" : "") + (sel.length ? " set" : "")
      }, [ y, h("div", {
        class: "fbody",
        role: "group",
        "aria-label": "Категорії"
      }, h("div", {
        class: "fbody-in"
      }, h("div", {
        class: "pills-wrap"
      }, S))) ]));
    }
    p.appendChild(x), SYMS.forEach(function(y, S) {
      var A = S + 1, c = place(A), f = kind(A, c.g), s = f[0] || (c.g === 1 ? "a" : c.g === 2 ? "e" : c.g >= 3 && c.g <= 12 ? "t" : "p"), u = h("button", {
        class: "p-el k-" + s,
        tabindex: "-1",
        "aria-pressed": "false",
        "aria-label": y + ", атомний номер " + A + ", " + f[1].toLowerCase(),
        style: "--r:" + c.r + ";--c:" + c.c,
        onclick: function() {
          b(u);
        },
        onfocus: function() {
          R(u);
        }
      }, [ h("i", {
        text: A
      }), h("b", {
        text: y
      }) ]);
      u.z = A, u.pos = c, u.kind = f, u.code = s, u.rc = [ c.r, c.c ], r[c.r + "," + c.c] = u, 
      n.push(u), p.appendChild(u);
    }), R(n[0]), hint(), p.addEventListener("keydown", function(y) {
      var S = {
        ArrowLeft: [ 0, -1 ],
        ArrowRight: [ 0, 1 ],
        ArrowUp: [ -1, 0 ],
        ArrowDown: [ 1, 0 ]
      }[y.key], A = doc.activeElement, c, f, s, u;
      if (!(!S || !A.rc)) {
        for (y.preventDefault(), c = A.rc[0], f = A.rc[1], s = 0; s < 18 && !u; s++) c += S[0], 
        f += S[1], u = r[c + "," + f];
        u && u.focus();
      }
    }), filter(), e.title("Таблиця Менделєєва"), e.view.classList.add("wide"), K.add(e.el, [ i, h("div", {
      class: "p-scroll"
    }, p) ]);
  }
  var PARTS3 = [ [ "Лобова частка", "Мислення, планування, рухи, мовлення (центр Брока).", [ .92, .76, .38 ] ], [ "Тім’яна частка", "Дотик, біль, температура, відчуття положення тіла.", [ .53, .71, .82 ] ], [ "Скронева частка", "Слух, пам’ять, розуміння мовлення (центр Верніке).", [ .88, .6, .53 ] ], [ "Потилична частка", "Зір: обробка того, що бачать очі.", [ .58, .75, .56 ] ], [ "Мозочок", "Координація рухів і рівновага.", [ .71, .63, .82 ] ], [ "Стовбур мозку", "Дихання, серцебиття, ковтання, рефлекси.", [ .8, .69, .55 ] ] ], NV_REV = "f353c3d2a23aa1e32d768820314da858493b2d08", NV_PATH = "/packages/niivue/demos/images/BrainMesh_ICBM152.lh.mz3", NV_URLS = [ "https://cdn.jsdelivr.net/gh/niivue/niivue@" + NV_REV + NV_PATH, "https://raw.githubusercontent.com/niivue/niivue/" + NV_REV + NV_PATH ], MESH_KEY = "lab:brain:" + NV_REV.slice(0, 7), VERTS = 40962, PARTS_GZ = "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";
  function unb64(e) {
    var n = atob(e), r = new Uint8Array(n.length), t;
    for (t = 0; t < n.length; t++) r[t] = n.charCodeAt(t);
    return r;
  }
  function gunzip(e) {
    return e[0] !== 31 || e[1] !== 139 ? Promise.resolve(e) : win.DecompressionStream ? new Response(new Blob([ e ]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer().then(function(n) {
      return new Uint8Array(n);
    }) : Promise.reject(new Error("gzip"));
  }
  function fetchMesh() {
    return NV_URLS.reduce(function(e, n) {
      return e.catch(function() {
        return fetch(n).then(function(r) {
          if (!r.ok) throw new Error(r.status);
          return r.arrayBuffer();
        });
      });
    }, Promise.reject());
  }
  function cachedMesh() {
    return K.idb.get(MESH_KEY).catch(function() {
      return null;
    }).then(function(e) {
      return e || fetchMesh().then(function(n) {
        return K.idb.set(MESH_KEY, n).catch(function() {}), n;
      });
    });
  }
  function readMz3(e) {
    var n = new DataView(e.buffer, e.byteOffset, e.byteLength), r = n.getUint16(2, !0), t = n.getUint32(4, !0), a = n.getUint32(8, !0), p = e.byteOffset + 16 + n.getUint32(12, !0);
    if (n.getUint16(0, !0) !== 23117 || (r & 3) !== 3 || a !== VERTS) throw new Error("mz3");
    return {
      idx: Uint16Array.from(new Uint32Array(e.buffer.slice(p, p + t * 12))),
      pos: new Float32Array(e.buffer.slice(p + t * 12, p + t * 12 + a * 12))
    };
  }
  function prepare(e, n, r) {
    var t = e.length / 3, a = new Float32Array(t * 3), p = new Float32Array(t * 3), x = new Float32Array(t), i = new Float32Array(t), R = new Float32Array(t), b = 0, y = 0, S = 0, A = 0, c, f, s, u, d, w, I, H, T, z, at, J, ot, _, $, l;
    for (c = 0; c < t; c++) b += e[c * 3], y += e[c * 3 + 1], S += e[c * 3 + 2];
    for (b /= t, y /= t, S /= t, f = 0; f < n.length; f += 3) {
      for (s = n[f] * 3, u = n[f + 1] * 3, d = n[f + 2] * 3, w = e[u] - e[s], I = e[u + 1] - e[s + 1], 
      H = e[u + 2] - e[s + 2], T = e[d] - e[s], z = e[d + 1] - e[s + 1], at = e[d + 2] - e[s + 2], 
      J = I * at - H * z, ot = H * T - w * at, _ = w * z - I * T, [ s, u, d ].forEach(function(hq) {
        a[hq] += J, a[hq + 1] += ot, a[hq + 2] += _;
      }), A += J * (e[s] - b) + ot * (e[s + 1] - y) + _ * (e[s + 2] - S), c = 0; c < 3; c++) p[s + c] += e[u + c] + e[d + c], 
      p[u + c] += e[s + c] + e[d + c], p[d + c] += e[s + c] + e[u + c];
      x[n[f]] += 2, x[n[f + 1]] += 2, x[n[f + 2]] += 2;
    }
    if (A < 0) {
      for (c = 0; c < a.length; c++) a[c] = -a[c];
      for (f = 0; f < n.length; f += 3) s = n[f + 1], n[f + 1] = n[f + 2], n[f + 2] = s;
    }
    for (c = 0; c < t; c++) s = c * 3, $ = Math.hypot(a[s], a[s + 1], a[s + 2]) || 1, 
    a[s] /= $, a[s + 1] /= $, a[s + 2] /= $, d = x[c] || 1, i[c] = (p[s] / d - e[s]) * a[s] + (p[s + 1] / d - e[s + 1]) * a[s + 1] + (p[s + 2] / d - e[s + 2]) * a[s + 2];
    for (l = 0; l < 2; l++) {
      for (R.fill(0), f = 0; f < n.length; f += 3) s = n[f], u = n[f + 1], d = n[f + 2], 
      R[s] += i[u] + i[d], R[u] += i[s] + i[d], R[d] += i[s] + i[u];
      for (c = 0; c < t; c++) i[c] = (i[c] + R[c] / (x[c] || 1)) / 2;
    }
    for (c = 0; c < t; c++) i[c] = Math.max(.52, Math.min(1.06, .94 - i[c] * .9));
    return {
      pos: e,
      nor: a,
      part: r,
      shade: i,
      idx: n
    };
  }
  function mirror(e) {
    var n = new Float32Array(e.pos), r = new Float32Array(e.nor), t = new Uint16Array(e.idx), a, p;
    for (a = 0; a < n.length; a += 3) n[a] = -n[a], r[a] = -r[a];
    for (a = 0; a < t.length; a += 3) p = t[a + 1], t[a + 1] = t[a + 2], t[a + 2] = p;
    return {
      pos: n,
      nor: r,
      part: e.part,
      shade: e.shade,
      idx: t
    };
  }
  function realBrain(e, n) {
    var r = new Float32Array(VERTS), t, a;
    for (t = 0; t < VERTS; t++) r[t] = n[t >> 2] >> (t & 3) * 2 & 3;
    return a = prepare(e.pos, e.idx, r), [ a, mirror(a) ];
  }
  function grid(e, n, r) {
    var t = [], a = [], p = [], x, i, R, b;
    for (i = 0; i <= n; i++) for (x = 0; x <= e; x++) R = r(x / e, i / n), t.push(R[0], R[1], R[2]), 
    p.push(R[3]);
    for (i = 0; i < n; i++) for (x = 0; x < e; x++) b = i * (e + 1) + x, a.push(b, b + e + 1, b + 1, b + 1, b + e + 1, b + e + 2);
    return prepare(new Float32Array(t), new Uint16Array(a), new Float32Array(p));
  }
  function sphere(e, n) {
    var r = e * Math.PI * 2, t = n * Math.PI;
    return [ Math.sin(t) * Math.cos(r), Math.cos(t), Math.sin(t) * Math.sin(r) ];
  }
  function cerebellum() {
    return grid(120, 96, function(e, n) {
      var r = sphere(e, n), t = Math.exp(-Math.pow(r[0] / .22, 2)), a = 1 - .07 * t * (.55 + .45 * Math.max(0, -r[2])) - .009 * Math.sin(r[1] * 22 + Math.sin(r[0] * 3) * .6) * (1 - r[1] * r[1]), p = r[1] > 0 ? 1 - .12 * r[1] * r[1] : 1;
      return [ r[0] * 50 * a, r[2] * 30 * a - 60, r[1] * 26 * a * p - 36, 4 ];
    });
  }
  function brainstem() {
    return grid(28, 22, function(e, n) {
      var r = e * Math.PI * 2, t = (13 - 5 * n) * Math.min(1, Math.sqrt((1 - n) * 10)), a = 5 * Math.exp(-Math.pow((n - .42) / .16, 2)) * Math.max(0, Math.sin(r));
      return [ Math.cos(r) * t, -22 - n * 14 + Math.sin(r) * t * .9 + a, -6 - n * 62, 5 ];
    });
  }
  function hash3(e, n, r) {
    var t = Math.sin(e * 127.1 + n * 311.7 + r * 74.7) * 43758.5453;
    return t - Math.floor(t);
  }
  function noise3(e, n, r) {
    var t = Math.floor(e), a = Math.floor(n), p = Math.floor(r), x = e - t, i = n - a, R = r - p, b = x * x * (3 - 2 * x), y = i * i * (3 - 2 * i), S = R * R * (3 - 2 * R), A = function(c, f, s) {
      return c + (f - c) * s;
    };
    return A(A(A(hash3(t, a, p), hash3(t + 1, a, p), b), A(hash3(t, a + 1, p), hash3(t + 1, a + 1, p), b), y), A(A(hash3(t, a, p + 1), hash3(t + 1, a, p + 1), b), A(hash3(t, a + 1, p + 1), hash3(t + 1, a + 1, p + 1), b), y), S);
  }
  function brainMesh() {
    var e = grid(190, 126, function(n, r) {
      var t = sphere(n, r), a = -t[0], p = a > 0, x = -.1 + t[0] * (p ? .44 : .085), i = t[1] * .66, R = t[2] * .98, b, y, S, A, c, f, s;
      return i < -.16 && (i = -.16 + (i + .16) * .5), b = p && t[1] < .1 ? Math.max(0, Math.sin(Math.PI * (t[2] + .55) / .95)) * Math.min(1, (.1 - t[1]) * 2.2) * Math.min(1, a * 1.6) : 0, 
      i -= .17 * b, x -= .05 * b, t[2] < 0 && (i *= 1 - .16 * -t[2], x = -.1 + (x + .1) * (1 - .14 * -t[2])), 
      y = .2 - .25 * t[1], S = .14 - .14 * t[2], A = p && i < S && t[2] > -.58 && t[2] < .42 && a > .2, 
      f = noise3((x * 1.3 - 2.7) * 5.5 + 3.1, i * 1.3 * 5.5, R * 1.15 * 5.5) * .7 + noise3((x * 1.3 - 2.7) * 12, i * 1.3 * 12 + 7, R * 1.15 * 12) * .3, 
      c = Math.pow(1 - Math.abs(2 * f - 1), 2.6), s = (.03 - .085 * c) * (p ? 1 : .35), 
      s -= .045 * Math.exp(-Math.pow((t[2] - y) / .022, 2)) * (t[1] > -.1 ? 1 : 0) * (p ? 1 : .35), 
      s -= .06 * Math.exp(-Math.pow((i - S) / .022, 2)) * (t[2] > -.58 && t[2] < .42 && a > .2 ? 1 : 0), 
      [ (-.1 + (x + .1) * (1 + s) - .012) * 126, R * (1 + s) * 89 - 17, i * (1 + s) * 97 + 16, A ? 2 : t[2] < -.62 ? 3 : t[2] > y ? 0 : 1 ];
    });
    return [ e, mirror(e) ];
  }
  function mat(e, n) {
    var r = new Float32Array(16), t, a, p, x;
    for (t = 0; t < 4; t++) for (a = 0; a < 4; a++) {
      for (x = 0, p = 0; p < 4; p++) x += e[p * 4 + a] * n[t * 4 + p];
      r[t * 4 + a] = x;
    }
    return r;
  }
  var VS = "attribute vec3 p;attribute vec3 n;attribute float k;attribute float o;uniform mat4 M;uniform mat4 R;uniform vec3 C[6];varying vec3 vn;varying float vk;varying float vo;varying vec3 vc;void main(){vn=(R*vec4(n,0.)).xyz;vk=k;vo=o;vc=C[int(k+.5)];gl_Position=M*vec4(p,1.);}", FS = "precision mediump float;varying vec3 vn;varying float vk;varying float vo;varying vec3 vc;uniform float S;uniform float G;void main(){vec3 c=vc;if(S>-.5&&abs(vk-S)>.5)c=mix(c,vec3(G),.86);vec3 N=normalize(vn);float l=max(dot(N,normalize(vec3(.45,.8,.55))),0.)*.5+max(dot(N,normalize(vec3(-.6,.15,.5))),0.)*.2+.46;vec3 col=c*l*vo+pow(1.-abs(N.z),3.)*.08;vec3 H=normalize(normalize(vec3(.4,.7,.6))+vec3(0.,0.,1.));col+=pow(max(dot(N,H),0.),36.)*.08;gl_FragColor=vec4(col,1.);}", SCALE = 92, SHIFT_Y = -17, SHIFT_Z = 8, MODEL = new Float32Array([ 0, 0, -1 / SCALE, 0, -1 / SCALE, 0, 0, 0, 0, 1 / SCALE, 0, 0, SHIFT_Y / SCALE, -SHIFT_Z / SCALE, 0, 1 ]), NORMAL = new Float32Array([ 0, 0, -1, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1 ]), FOCAL = 1 / Math.tan(.42);
  function brain(e) {
    var n = h("div", {
      class: "b3-wrap"
    }), r = h("canvas", {
      class: "b3",
      "aria-label": "Модель мозку. Тягни, щоб повернути."
    }), t = h("p", {
      class: "b3-state",
      role: "status",
      text: "Завантажую модель…"
    }), a = h("div", {
      class: "b3-info",
      "aria-live": "polite"
    }), p = h("p", {
      class: "lx-note",
      hidden: !0,
      text: "Показано спрощену модель. Детальна завантажиться, щойно з’явиться інтернет."
    }), x = h("div", {
      class: "lab-pills b3-parts",
      role: "group",
      "aria-label": "Частини мозку"
    }), i = r.getContext("webgl", {
      antialias: !0,
      alpha: !0,
      premultipliedAlpha: !0
    }), R = [], b = {}, y = -1, S = .5, A = .1, c = .0035, f = 0, s = 0, u = 2.9, d = 0, w = null, I = {}, H = 0, T = !0, z, at;
    if (e.title("Мозок людини"), e.view.classList.add("wide"), K.add(n, [ r, t ]), 
    K.add(e.el, [ n, x, a, p ]), !i) {
      e.el.textContent = "", e.el.appendChild(K.empty("Цей пристрій не показує 3D."));
      return;
    }
    function J(o, m) {
      var v = i.createShader(o);
      return i.shaderSource(v, m), i.compileShader(v), v;
    }
    z = i.createProgram(), i.attachShader(z, J(i.VERTEX_SHADER, VS)), i.attachShader(z, J(i.FRAGMENT_SHADER, FS)), 
    i.linkProgram(z), i.useProgram(z), [ "p", "n", "k", "o" ].forEach(function(o) {
      b[o] = i.getAttribLocation(z, o), i.enableVertexAttribArray(b[o]);
    }), [ "M", "R", "S", "G", "C" ].forEach(function(o) {
      b[o] = i.getUniformLocation(z, o);
    }), i.uniform3fv(b.C, new Float32Array(PARTS3.reduce(function(o, m) {
      return o.concat(m[2]);
    }, []))), i.enable(i.DEPTH_TEST);
    function ot(o) {
      var m = function(v, k) {
        var Y = i.createBuffer();
        return i.bindBuffer(v, Y), i.bufferData(v, k, i.STATIC_DRAW), Y;
      };
      return {
        mesh: o,
        p: m(i.ARRAY_BUFFER, o.pos),
        n: m(i.ARRAY_BUFFER, o.nor),
        k: m(i.ARRAY_BUFFER, o.part),
        o: m(i.ARRAY_BUFFER, o.shade),
        i: m(i.ELEMENT_ARRAY_BUFFER, o.idx),
        count: o.idx.length
      };
    }
    function _() {
      var o = Math.cos(S), m = Math.sin(S), v = Math.cos(A), k = Math.sin(A);
      return mat([ 1, 0, 0, 0, 0, v, k, 0, 0, -k, v, 0, 0, 0, 0, 1 ], [ o, 0, -m, 0, 0, 1, 0, 0, m, 0, o, 0, 0, 0, 0, 1 ]);
    }
    function $(o, m) {
      var v = .1, k = 20;
      return mat([ FOCAL / (o / m), 0, 0, 0, 0, FOCAL, 0, 0, 0, 0, (k + v) / (v - k), -1, 0, 0, 2 * k * v / (v - k), 0 ], [ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -u, 1 ]);
    }
    function l() {
      var o = Math.min(win.devicePixelRatio || 1, 2), m = Math.round(n.clientWidth * o), v = Math.round(n.clientHeight * o);
      m && v && (r.width !== m || r.height !== v) && (r.width = m, r.height = v, 
      T = !0);
    }
    function hq() {
      var o;
      d = requestAnimationFrame(hq), w || (S += c + f, A = Math.max(-1.2, Math.min(1.2, A + s)), 
      f *= .92, s *= .92, (c || Math.abs(f) > 5e-4 || Math.abs(s) > 5e-4) && (T = !0)), 
      l(), !(!T || !R.length) && (T = !1, o = _(), i.viewport(0, 0, r.width, r.height), 
      i.clearColor(0, 0, 0, 0), i.clear(i.COLOR_BUFFER_BIT | i.DEPTH_BUFFER_BIT), 
      i.uniformMatrix4fv(b.M, !1, mat($(r.width, r.height), mat(o, MODEL))), i.uniformMatrix4fv(b.R, !1, mat(o, NORMAL)), 
      i.uniform1f(b.S, y), i.uniform1f(b.G, doc.documentElement.dataset.theme === "dark" ? .4 : .82), 
      R.forEach(function(m) {
        i.bindBuffer(i.ARRAY_BUFFER, m.p), i.vertexAttribPointer(b.p, 3, i.FLOAT, !1, 0, 0), 
        i.bindBuffer(i.ARRAY_BUFFER, m.n), i.vertexAttribPointer(b.n, 3, i.FLOAT, !1, 0, 0), 
        i.bindBuffer(i.ARRAY_BUFFER, m.k), i.vertexAttribPointer(b.k, 1, i.FLOAT, !1, 0, 0), 
        i.bindBuffer(i.ARRAY_BUFFER, m.o), i.vertexAttribPointer(b.o, 1, i.FLOAT, !1, 0, 0), 
        i.bindBuffer(i.ELEMENT_ARRAY_BUFFER, m.i), i.drawElements(i.TRIANGLES, m.count, i.UNSIGNED_SHORT, 0);
      }));
    }
    function M(o, m) {
      var v = r.getBoundingClientRect(), k = (o - v.left) / v.width * 2 - 1, Y = 1 - (m - v.top) / v.height * 2, D = _(), V = function(F) {
        var U = D[0] * F[0] + D[1] * F[1] + D[2] * F[2], X = D[4] * F[0] + D[5] * F[1] + D[6] * F[2], q = D[8] * F[0] + D[9] * F[1] + D[10] * F[2];
        return [ -q, -U, X ];
      }, g = V([ 0, 0, u ]), O = V([ k * v.width / v.height / FOCAL, Y / FOCAL, -1 ]), ut = 1e9, Lq = -1;
      return g = [ g[0] * SCALE, g[1] * SCALE + SHIFT_Y, g[2] * SCALE + SHIFT_Z ], 
      R.forEach(function(F) {
        var U = F.mesh.pos, X = F.mesh.idx, q, N, Z, j, W, Q, Kq, tt, et, lt, st, ht, ct, nt, Mt, yt, bt, xt, Lt, Bt, Pt, Ct, At;
        for (q = 0; q < X.length; q += 3) N = X[q] * 3, Z = X[q + 1] * 3, j = X[q + 2] * 3, 
        W = U[Z] - U[N], Q = U[Z + 1] - U[N + 1], Kq = U[Z + 2] - U[N + 2], tt = U[j] - U[N], 
        et = U[j + 1] - U[N + 1], lt = U[j + 2] - U[N + 2], st = O[1] * lt - O[2] * et, 
        ht = O[2] * tt - O[0] * lt, ct = O[0] * et - O[1] * tt, nt = W * st + Q * ht + Kq * ct, 
        !(Math.abs(nt) < 1e-9) && (Mt = g[0] - U[N], yt = g[1] - U[N + 1], bt = g[2] - U[N + 2], 
        xt = (Mt * st + yt * ht + bt * ct) / nt, !(xt < 0 || xt > 1) && (Lt = yt * Kq - bt * Q, 
        Bt = bt * W - Mt * Kq, Pt = Mt * Q - yt * W, Ct = (O[0] * Lt + O[1] * Bt + O[2] * Pt) / nt, 
        !(Ct < 0 || xt + Ct > 1) && (At = (tt * Lt + et * Bt + lt * Pt) / nt, At > 0 && At < ut && (ut = At, 
        Lq = F.mesh.part[X[q]]))));
      }), Lq;
    }
    function B(o) {
      y = y === o ? -1 : o, T = !0, K.each(x.children, function(m) {
        m.setAttribute("aria-pressed", String(m.part === y));
      }), a.textContent = "", K.add(a, y < 0 ? h("span", {
        text: "Торкнися моделі, щоб дізнатися про частину мозку."
      }) : [ h("b", {
        text: PARTS3[y][0]
      }), h("span", {
        text: PARTS3[y][1]
      }) ]), y >= 0 && K.Motion.enter(a, {
        y: 6,
        dur: 200
      });
    }
    function P() {
      var o = Object.keys(I), m = I[o[0]], v = I[o[1]];
      return Math.hypot(m.x - v.x, m.y - v.y);
    }
    function G(o) {
      var m;
      delete I[o.pointerId], H = 0, !(!w || w.id !== o.pointerId) && (m = Math.abs(o.clientX - w.x0) + Math.abs(o.clientY - w.y0), 
      m < 6 && o.type === "pointerup" && !w.multi && (m = M(o.clientX, o.clientY), 
      m >= 0 ? B(m) : y >= 0 && B(y)), w = null);
    }
    PARTS3.forEach(function(o, m) {
      m > 3 && (x.appendChild(pill([ h("i"), o[0] ], {
        "aria-pressed": "false",
        style: "--c:rgb(" + o[2].map(function(v) {
          return Math.round(v * 255);
        }).join(",") + ")",
        onclick: function() {
          B(m);
        }
      })).part = m);
    }), B(-2), r.addEventListener("pointerdown", function(o) {
      if (I[o.pointerId] = {
        x: o.clientX,
        y: o.clientY
      }, r.setPointerCapture(o.pointerId), c = f = s = 0, Object.keys(I).length === 2) {
        H = P(), w && (w.multi = !0);
        return;
      }
      w = {
        id: o.pointerId,
        x: o.clientX,
        y: o.clientY,
        x0: o.clientX,
        y0: o.clientY,
        t: o.timeStamp
      };
    }), r.addEventListener("pointermove", function(o) {
      var m = I[o.pointerId], v, k, Y, D;
      if (m) {
        if (m.x = o.clientX, m.y = o.clientY, H) {
          D = P(), D > 8 && (u = Math.max(2.1, Math.min(5, u * H / D)), H = D, T = !0);
          return;
        }
        !w || w.id !== o.pointerId || (v = o.clientX - w.x, k = o.clientY - w.y, 
        Y = Math.max(8, o.timeStamp - w.t), S += v * .01, A = Math.max(-1.2, Math.min(1.2, A + k * .01)), 
        f = v * .01 * 16 / Y, s = k * .01 * 16 / Y, w.x = o.clientX, w.y = o.clientY, 
        w.t = o.timeStamp, T = !0);
      }
    }), r.addEventListener("pointerup", G), r.addEventListener("pointercancel", G), 
    r.addEventListener("wheel", function(o) {
      o.preventDefault(), u = Math.max(2.1, Math.min(5, u + o.deltaY * .002)), T = !0;
    }, {
      passive: !1
    }), at = onTheme(function() {
      T = !0;
    }), e.on(function() {
      var o = i.getExtension("WEBGL_lose_context");
      cancelAnimationFrame(d), at(), o && o.loseContext();
    }), Promise.all([ cachedMesh().then(function(o) {
      return gunzip(new Uint8Array(o));
    }), gunzip(unb64(PARTS_GZ)) ]).then(function(o) {
      return realBrain(readMz3(o[0]), o[1]);
    }).catch(function() {
      return p.hidden = !1, brainMesh();
    }).then(function(o) {
      e.dead || (R = o.concat(cerebellum(), brainstem()).map(ot), t.remove(), T = !0, 
      hq());
    });
  }
  L.def("lab", {
    open: function(e, n) {
      n[0] === "table" ? table(e) : n[0] === "brain" ? brain(e) : e.el.appendChild(K.empty("Такого інструмента немає."));
    }
  });
})();
