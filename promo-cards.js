// Promo cards for socials: lineup images in each venue's own brand look.
// Built as SVG with the fonts embedded (so they survive rasterising), then
// saved as PNG. Same file in the LKF + Discovery repos; each roster page
// passes its venue key to PromoCards.card(type, venueKey, data, format).
(function () {
  "use strict";

  var CDN = "https://cdn.jsdelivr.net/npm/@fontsource/";
  var FONTS = {
    PromoAnton: CDN + "anton@5.1.0/files/anton-latin-400-normal.woff2",
    PromoBarlow: CDN + "barlow-condensed@5.1.0/files/barlow-condensed-latin-600-normal.woff2",
    PromoSerif: CDN + "playfair-display@5.1.0/files/playfair-display-latin-700-normal.woff2",
    PromoSerifLight: CDN + "playfair-display@5.1.0/files/playfair-display-latin-400-normal.woff2",
    PromoSerifItalic: CDN + "playfair-display@5.1.0/files/playfair-display-latin-700-italic.woff2",
    PromoSerifBlack: CDN + "playfair-display@5.1.0/files/playfair-display-latin-900-normal.woff2"
  };
  var LABEL = "PromoBarlow, 'Arial Narrow', 'Segoe UI', sans-serif";
  var CJK = "'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei',sans-serif";
  var SIZES = { story: [1080, 1920], post: [1080, 1350] };
  var M = 72; // outer margin

  // Brand looks, taken from the venues' own logos.
  // LKF Bar & Karaoke: red square, white high-contrast serif "LKF" -- here as
  // a Hong Kong poster: neon border + 香港 sign, black ticket tags, giant wordmark.
  // Discovery: outlined 炭所 box, glowing like the neon signs on their shopfront.
  var VENUES = {
    lkf: {
      brand: "lkf", handle: "@LKFBAR",
      fonts: ["PromoSerifBlack", "PromoSerifItalic", "PromoSerifLight", "PromoBarlow"],
      display: "PromoSerifBlack, 'Bodoni 72', Didot, Georgia, serif",
      displayCase: up,
      neonFrame: true, frameColor: "#ffffff", sign: "#ffd36b", signChars: ["香", "港"], tags: true, tagBg: "#140302", tagInk: "#ffffff",
      bigMark: true, markText: "LKF", markSerif: true, markColor: "#140302", markOpacity: 0.26, italicTimes: true,
      bg: "#c2231a", shade: "#4a0703", ink: "#ffffff", accent: "#ffffff", muted: "#ffc9c2",
      rule: "#ffffff", grain: 0.13, distress: false,
      closeLast: true // last DJ plays until the room empties
    },
    disc: {
      brand: "disc", handle: "@DISCOVERY_BBQ",
      fonts: ["PromoAnton", "PromoBarlow"],
      display: "PromoAnton, Impact, 'Arial Narrow', sans-serif",
      displayCase: up, neon: true,
      neonFrame: true, frameColor: "#ff7a3d", sign: "#8fb0ff", signChars: ["烧", "烤"],
      tags: true, tagBg: "#ff7a3d", tagInk: "#120806",
      bigMark: true, markText: "BBQ", markColor: "#3a1d5c", markOpacity: 0.32,
      bg: "#07060a", shade: "#000000", glow: "#3a1a5a", ink: "#ffd27a", accent: "#ff7a3d", muted: "#9fb7ff",
      rule: "#ff7a3d", grain: 0.1, distress: false
    }
  };

  var loaded = {}, fontCss = {}, ctx = null;

  // Date label on a black ticket tag (poster look) or plain.
  function tag(xp, y, size, fill, text, V, extra) {
    if (!V.tags) return label(xp, y, size, fill, text, extra);
    var w = measure(text.replace(/&amp;/g, "&"), LABEL, size) + Math.round(size * 0.16) * text.length;
    return '<rect x="' + Math.round(xp - 12) + '" y="' + Math.round(y - size * 0.92) + '" width="' + Math.round(w + 24) + '" height="' + Math.round(size * 1.3) + '" fill="' + V.tagBg + '" transform="rotate(-1.5 ' + xp + " " + y + ')"/>' +
      label(xp, y, size, V.tagInk, text, extra);
  }

  // Fetched only when someone makes a card (~20KB a font). If the CDN is
  // unreachable the card still renders with system fallbacks.
  function loadFonts(names) {
    return Promise.all(names.map(function (name) {
      if (!loaded[name]) {
        loaded[name] = fetch(FONTS[name])
          .then(function (r) { if (!r.ok) throw new Error("font"); return r.arrayBuffer(); })
          .then(function (buf) {
            var ff = new FontFace(name, buf);
            return ff.load().then(function () {
              document.fonts.add(ff);
              fontCss[name] = "@font-face{font-family:" + name + ";src:url(data:font/woff2;base64," + b64(buf) + ") format('woff2');}";
            });
          })
          .catch(function () { fontCss[name] = ""; });
      }
      return loaded[name];
    })).then(function () { return names.map(function (n) { return fontCss[n] || ""; }).join(""); });
  }
  function b64(buf) {
    var s = "", b = new Uint8Array(buf);
    for (var i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function measure(text, family, size) {
    ctx = ctx || document.createElement("canvas").getContext("2d");
    ctx.font = size + "px " + family;
    return ctx.measureText(text).width;
  }
  // Largest size (between min and max) at which text fits maxW.
  function fit(text, family, maxW, max, min) {
    var w = measure(text, family, 100) || 1;
    return Math.max(min || 10, Math.min(max, Math.floor((100 * maxW) / w)));
  }
  function x(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c];
    });
  }
  function up(s) { return String(s).toUpperCase(); }
  function t(xp, y, size, fam, fill, body, extra) {
    return '<text x="' + Math.round(xp) + '" y="' + Math.round(y) + '" font-family="' + fam + '" font-size="' + Math.round(size) + '" fill="' + fill + '"' + (extra || "") + ">" + body + "</text>";
  }
  function label(xp, y, size, fill, body, extra) { return t(xp, y, size, LABEL, fill, body, ' letter-spacing="' + Math.round(size * 0.16) + '"' + (extra || "")); }
  function shortDay(d) { return up(String(d).slice(0, 3)); }
  function dateBits(lbl) { var p = String(lbl).split(" "); return { d: p[0], m: up(p[1] || "") }; }
  function shortTime(set) { return String(set).replace(/\s*[–-]\s*/, "–").replace(/:00/g, "").toUpperCase(); }

  // "Nova 9-11pm" + "Nova 11pm-1am" on the same night -> one "Nova 9pm-1am".
  function mergeRuns(slots) {
    var out = [];
    slots.forEach(function (s) {
      var prev = out[out.length - 1];
      if (prev && s.assignedDJ && prev.assignedDJ === s.assignedDJ && prev.dateLabel === s.dateLabel) {
        var a = String(prev.setTime).split(/\s*[–-]\s*/), b = String(s.setTime).split(/\s*[–-]\s*/);
        prev.setTime = a[0] + " – " + (b[1] || b[0]);
      } else out.push({ assignedDJ: s.assignedDJ, setTime: s.setTime, dateLabel: s.dateLabel, day: s.day });
    });
    return out;
  }

  // Last set of the night reads "12AM–CLOSE" (the DJ plays until people leave).
  function withClose(slots, V) {
    if (!V.closeLast || !slots.length) return slots;
    var last = slots[slots.length - 1];
    last.setTime = String(last.setTime).split(/\s*[–-]\s*/)[0] + " – close";
    return slots;
  }

  // ---- venue marks ----
  // LKF: the wordmark set in type -- "LKF" serif over spaced "BAR & KARAOKE".
  function lkfMark(V) {
    return t(M - 3, M + 70, 92, "PromoSerifLight, Didot, Georgia, serif", V.ink, "LKF") +
      label(M + 1, M + 108, 22, V.ink, "BAR &amp; KARAOKE");
  }
  // Discovery: outlined 炭所 box + venue name.
  function discMark(V) {
    return '<g transform="translate(' + M + "," + M + ')">' +
      '<rect x="2" y="2" width="70" height="104" fill="none" stroke="' + V.accent + '" stroke-width="4"/>' +
      '<rect x="9" y="9" width="56" height="90" fill="none" stroke="' + V.accent + '" stroke-width="1.5"/>' +
      t(37, 50, 36, CJK, V.accent, "炭", ' text-anchor="middle" font-weight="700"') +
      t(37, 91, 36, CJK, V.accent, "所", ' text-anchor="middle" font-weight="700"') +
      t(92, 40, 40, V.display, V.ink, "DISCOVERY", ' letter-spacing="1"') +
      t(92, 76, 34, V.display, V.muted, "FUSION BBQ BUFFET", ' letter-spacing="1"') +
      "</g>";
  }
  // Worn-print look on the big lettering only (small labels stay crisp).
  function roughen(svg, V) {
    return svg.split('font-family="' + V.display + '"').join('font-family="' + V.display + '" filter="url(#rough)"');
  }

  function frame(V, W, H, kicker, inner, bottom) {
    // Centre headline + lineup between header and footer so short lineups
    // don't leave a hole in the middle.
    if (V.distress) inner = roughen(inner, V);
    if (V.neon) inner = inner.split('font-family="' + V.display + '"').join('font-family="' + V.display + '" filter="url(#neonText)"');
    var dy = bottom ? Math.max(0, Math.round((H - M - 90 - bottom) / 2)) : 0;
    var bgArt = '<rect width="' + W + '" height="' + H + '" fill="url(#' + (V.brand === "lkf" ? "vign" : "glowA") + ')"/>' + posterArt(V, W, H);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">' +
      "<defs><style>" + V.css + "</style>" +
      '<radialGradient id="vign" cx="0.5" cy="0.45" r="0.85"><stop offset="0.55" stop-color="' + V.shade + '" stop-opacity="0"/><stop offset="1" stop-color="' + V.shade + '" stop-opacity="0.55"/></radialGradient>' +
      '<radialGradient id="glowA" cx="0.9" cy="0.95" r="0.8"><stop offset="0" stop-color="' + (V.glow || V.bg) + '" stop-opacity="0.38"/><stop offset="1" stop-color="' + (V.glow || V.bg) + '" stop-opacity="0"/></radialGradient>' +
      '<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -0.55"/></filter>' +
      // Worn-print erosion: knocks small speckles out of the lettering.
      '<filter id="rough" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.045 0.6" numOctaves="3" seed="7" result="n"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -30 0 0 0 21.6" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>' +
      '<filter id="neonText" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/><feFlood flood-color="' + V.accent + '" flood-opacity="0.85"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="glowW" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="glowY" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      "</defs>" +
      '<rect width="' + W + '" height="' + H + '" fill="' + V.bg + '"/>' +
      bgArt +
      "<g>" +
      (V.brand === "lkf" ? lkfMark(V) : discMark(V)) +
      label(W - M, M + 40, 26, V.muted, x(kicker), ' text-anchor="end"') +
      '<g transform="translate(0,' + dy + ')">' + inner + "</g>" +
      label(M, H - M + 6, 30, V.accent, x(V.handle)) +
      "</g>" +
      '<rect width="' + W + '" height="' + H + '" filter="url(#grain)" opacity="' + V.grain + '"/>' +
      "</svg>";
  }

  function posterArt(V, W, H) {
    var serif = "PromoSerifLight, Didot, Georgia, serif";
    var art = "";
    // Giant wordmark bleeding off the bottom edge.
    if (V.bigMark) art += t(W + 30, H + H * 0.1, H * 0.5, V.markSerif ? serif : V.display, V.markColor, x(V.markText), ' text-anchor="end" opacity="' + V.markOpacity + '"');
    // Neon tube border, like the signs in the bar.
    if (V.neonFrame) art += '<rect x="26" y="26" width="' + (W - 52) + '" height="' + (H - 52) + '" rx="30" fill="none" stroke="' + V.frameColor + '" stroke-width="3" filter="url(#glowW)"/>';
    return art;
  }

  // Vertical two-character neon sign (香港 for LKF, 烧烤 "BBQ" for Discovery), sized to sit beside a headline.
  function hkSign(V, right, top, h) {
    var w = Math.round(h * 0.45), xL = right - w, c = Math.round(w * 0.66);
    return '<g filter="url(#glowY)"><rect x="' + xL + '" y="' + Math.round(top) + '" width="' + w + '" height="' + Math.round(h) + '" rx="' + Math.round(w * 0.17) + '" fill="none" stroke="' + V.sign + '" stroke-width="4"/>' +
      t(xL + w / 2, top + h * 0.43, c, CJK, "none", V.signChars[0], ' text-anchor="middle" stroke="' + V.sign + '" stroke-width="2.4"') +
      t(xL + w / 2, top + h * 0.86, c, CJK, "none", V.signChars[1], ' text-anchor="middle" stroke="' + V.sign + '" stroke-width="2.4"') + "</g>";
  }

  // Big headline under the header. Returns { svg, bottom }.
  function headline(V, W, top, kicker, title, maxSize) {
    var signW = V.sign ? 130 : 0;
    var size = fit(title, V.display, W - 2 * M - 40 - signW, maxSize, 60);
    var y = top + 40;
    var svg = tag(M, y, 34, V.accent, x(kicker), V);
    // Sign spans from the kicker down to the headline's baseline.
    if (signW) svg += hkSign(V, W - M, y - 30, Math.min(230, size * 1.05 + 30));
    y += size * (V.brand === "lkf" ? 1.05 : 0.98);
    svg += t(M - 4, y, size, V.display, V.ink, x(title));
    return { svg: svg, bottom: y + 30 };
  }

  function nameText(xp, y, size, name, V, anchor) {
    var a = anchor ? ' text-anchor="' + anchor + '"' : "";
    return name
      ? t(xp, y, size, V.display, V.ink, x(V.displayCase(name)), a)
      : t(xp, y, size, V.display, "none", "TBA", a + ' stroke="' + V.muted + '" stroke-width="2"');
  }

  // ---- card types ----
  function weekCard(V, W, H, d) {
    var nights = d.nights.map(function (n) { return { day: n.day, dateLabel: n.dateLabel, slots: withClose(mergeRuns(n.slots), V) }; });
    var first = dateBits(nights[0].dateLabel), last = dateBits(nights[nights.length - 1].dateLabel);
    var range = nights.length === 1 ? first.d + " " + first.m
      : first.m === last.m ? first.d + "–" + last.d + " " + last.m : first.d + " " + first.m + "–" + last.d + " " + last.m;
    var h = headline(V, W, M + 150, up(d.label), range, H > 1500 ? 220 : 160);
    var top = h.bottom + 40, bottom = H - M - 90;
    var slots = nights.reduce(function (n, g) { return n + g.slots.length; }, 0);
    var timeW = 40 + Math.max.apply(null, nights.map(function (n) { return Math.max.apply(null, n.slots.map(function (s) { return measure(shortTime(s.setTime), LABEL, 32) + 5 * shortTime(s.setTime).length; })); }));
    var headH = 56, gap = 40, lead = V.brand === "lkf" ? 1.2 : 1.1;
    var size = Math.max(40, Math.min(180, (bottom - top - nights.length * headH - (nights.length - 1) * gap) / (slots * lead)));
    var y = top, out = "";
    nights.forEach(function (n, i) {
      if (i) y += gap;
      var db = dateBits(n.dateLabel);
      y += 34;
      out += tag(M, y, 32, V.accent, up(n.day) + " · " + db.d + " " + db.m, V);
      y += headH - 34;
      n.slots.forEach(function (s) {
        var nm = s.assignedDJ ? V.displayCase(s.assignedDJ) : "TBA";
        var sz = Math.min(size, fit(nm, V.display, W - 2 * M - timeW, size, 28));
        y += size * lead;
        out += nameText(M, y - (size - sz) * 0.1, sz, s.assignedDJ, V);
        out += V.italicTimes
          ? t(W - M, y - 6, 40, "PromoSerifItalic, Georgia, serif", V.muted, x(shortTime(s.setTime).toLowerCase()), ' text-anchor="end"')
          : label(W - M, y - 4, 32, V.muted, x(shortTime(s.setTime)), ' text-anchor="end"');
      });
    });
    return frame(V, W, H, d.monthLabel ? up(d.monthLabel) : "", h.svg + out, y);
  }

  function monthCard(V, W, H, d) {
    var parts = String(d.monthLabel).split(" ");
    var h = headline(V, W, M + 150, "THE FULL LINEUP", up(parts[0]), H > 1500 ? 240 : 180);
    var rows = d.nights.map(function (n) {
      var names = mergeRuns(n.slots).filter(function (s) { return s.assignedDJ; }).map(function (s) { return V.displayCase(s.assignedDJ); });
      var db = dateBits(n.dateLabel);
      return { date: shortDay(n.day) + " " + (db.d.length === 1 ? "0" + db.d : db.d), names: names };
    });
    var top = h.bottom + 30, bottom = H - M - 80;
    var rowH = Math.max(40, Math.min(140, (bottom - top) / Math.max(rows.length, 1)));
    var size = rowH * (V.brand === "lkf" ? 0.62 : 0.74), dateW = rowH * 2.2 + 20;
    var y = top, out = "";
    rows.forEach(function (r) {
      y += rowH;
      var str = r.names.length ? r.names.join(" / ") : "TBA";
      var sz = Math.min(size, fit(str, V.display, W - 2 * M - dateW, size, 18));
      var by = y - (rowH - size) * 0.2;
      out += label(M, by, Math.max(22, rowH * 0.34), V.accent, x(r.date));
      out += r.names.length
        ? t(M + dateW, by, sz, V.display, V.ink, r.names.map(x).join('<tspan fill="' + V.muted + '"> / </tspan>'))
        : t(M + dateW, by, sz, V.display, "none", "TBA", ' stroke="' + V.muted + '" stroke-width="2"');
    });
    return frame(V, W, H, parts[1] || "", h.svg + out, y);
  }

  function tonightCard(V, W, H, d) {
    var n = d.night, db = dateBits(n.dateLabel);
    var title = d.isTonight ? "TONIGHT" : up(n.day);
    var h = headline(V, W, M + 150, up(n.day) + " " + db.d + " " + db.m, title, H > 1500 ? 280 : 210);
    var slots = withClose(mergeRuns(n.slots), V);
    var top = h.bottom + 50, bottom = H - M - 90, timeH = 52;
    var size = Math.max(60, Math.min(250, (bottom - top - slots.length * timeH) / (slots.length * 1.05)));
    var y = top - 20, out = "";
    slots.forEach(function (s) {
      y += timeH;
      out += label(M, y, 36, V.accent, x(shortTime(s.setTime)));
      var nm = s.assignedDJ ? V.displayCase(s.assignedDJ) : "TBA";
      var sz = fit(nm, V.display, W - 2 * M - 40, size, 40);
      y += size * 1.05;
      out += nameText(M - 4, y - (size - sz) * 0.15, sz, s.assignedDJ, V);
    });
    return frame(V, W, H, "LIVE DJS", h.svg + out, y);
  }

  function djCard(V, W, H, d) {
    var name = V.displayCase(d.dj);
    var signW = V.sign ? 130 : 0;
    var size = fit(name, V.display, W - 2 * M - 40 - signW, H > 1500 ? 320 : 240, 90);
    var y = M + 150 + 40;
    var svg = tag(M, y, 34, V.accent, "CATCH ME LIVE", V);
    if (signW) svg += hkSign(V, W - M, y - 30, Math.min(230, size * 1.02 + 30));
    y += size * (V.brand === "lkf" ? 1.05 : 1.0);
    svg += t(M - 6, y, size, V.display, V.ink, x(name));
    var sets = mergeRuns(d.sets).map(function (s) {
      // Ends the night? Then it runs to close.
      var night = (d.allSlots || []).filter(function (o) { return !o.closed && o.dateLabel === s.dateLabel; });
      var lastNight = night[night.length - 1];
      if (V.closeLast && lastNight && lastNight.assignedDJ === s.assignedDJ) s.setTime = String(s.setTime).split(/\s*[–-]\s*/)[0] + " – close";
      return s;
    }).slice(0, 8);
    var top = y + 50, bottom = H - M - 90;
    var rowH = Math.max(70, Math.min(130, (bottom - top) / Math.max(sets.length, 1)));
    var ry = top;
    sets.forEach(function (s) {
      ry += rowH;
      var db = dateBits(s.dateLabel), sz = rowH * 0.56;
      svg += '<line x1="' + M + '" y1="' + Math.round(ry - rowH + 6) + '" x2="' + (W - M) + '" y2="' + Math.round(ry - rowH + 6) + '" stroke="' + V.rule + '" stroke-opacity="0.4" stroke-width="2"/>';
      svg += t(M, ry - rowH * 0.24, sz, V.display, V.ink, x(shortDay(s.day) + " " + db.d + " " + db.m));
      svg += label(W - M, ry - rowH * 0.24, Math.min(44, sz * 0.62), V.accent, x(shortTime(s.setTime)), ' text-anchor="end"');
    });
    return frame(V, W, H, d.monthLabel ? up(d.monthLabel) : "", svg, ry);
  }

  var BUILDERS = { week: weekCard, month: monthCard, tonight: tonightCard, dj: djCard };

  // Returns a Promise of the SVG string.
  function card(type, venueKey, data, format) {
    var wh = SIZES[format] || SIZES.story;
    var base = VENUES[venueKey];
    return loadFonts(base.fonts).then(function (css) {
      var V = Object.assign({ key: venueKey, css: css }, base);
      return BUILDERS[type](V, wh[0], wh[1], data);
    });
  }

  // Rasterises the SVG and shares (phones) or downloads it.
  function save(svg, filename, format, statusEl) {
    var wh = SIZES[format] || SIZES.story;
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
      var img = new Image();
      var finish = function (msg) { if (statusEl) statusEl.textContent = msg; resolve(); };
      img.onload = function () {
        var canvas = document.createElement("canvas");
        canvas.width = wh[0]; canvas.height = wh[1];
        canvas.getContext("2d").drawImage(img, 0, 0, wh[0], wh[1]);
        URL.revokeObjectURL(url);
        canvas.toBlob(function (blob) {
          if (!blob) { finish("Couldn't make that card. Try again?"); return; }
          var file = new File([blob], filename, { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia("(pointer: coarse)").matches) {
            navigator.share({ files: [file] }).then(function () { finish("Card ready ✅"); }, function (e) {
              if (e && e.name === "AbortError") { finish(""); return; }
              download(blob, filename); finish("Card saved ✅");
            });
            return;
          }
          download(blob, filename);
          finish("Card saved ✅");
        }, "image/png");
      };
      img.onerror = function () { URL.revokeObjectURL(url); finish("Couldn't make that card. Try again?"); };
      img.src = url;
    });
  }
  function download(blob, filename) {
    var u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }

  window.PromoCards = { card: card, save: save };
})();
