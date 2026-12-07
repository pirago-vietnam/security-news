/**
 * PiraGo Security News - Mobile Vertical Diagram Adapter
 * Converts horizontal <figure class="fig"> SVG diagrams into vertical layouts on mobile (<= 640px)
 * so text remains readable without horizontal shrinking. Desktop SVGs remain untouched.
 */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function numAttr(el, name, fallback) {
    var v = el.getAttribute(name);
    if (v === null || v === '') return fallback || 0;
    var n = parseFloat(v);
    return isNaN(n) ? (fallback || 0) : n;
  }

  function parseStyleProp(el, prop) {
    var st = el.getAttribute('style') || '';
    var re = new RegExp('(?:^|;)\\s*' + prop + '\\s*:\\s*([^;]+)', 'i');
    var m = st.match(re);
    if (m) return m[1].trim();
    var attr = el.getAttribute(prop);
    return attr ? attr.trim() : '';
  }

  function isSemanticColor(c) {
    if (!c) return false;
    var lc = c.toLowerCase();
    return lc !== 'none' && lc !== 'currentcolor' && lc !== 'transparent' &&
      lc.indexOf('--text') === -1 && lc.indexOf('--line') === -1 &&
      lc.indexOf('--card') === -1 && lc.indexOf('--bg') === -1;
  }

  function makeEl(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function getTextContent(el) {
    return (el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function getTextItems(svg) {
    var items = [];
    var nodes = svg.querySelectorAll('text');
    for (var i = 0; i < nodes.length; i++) {
      var t = nodes[i];
      var txt = getTextContent(t);
      if (!txt) continue;
      var x = numAttr(t, 'x', 0);
      var y = numAttr(t, 'y', 0);
      var fw = parseStyleProp(t, 'font-weight') || t.getAttribute('font-weight') || '';
      var fill = parseStyleProp(t, 'fill') || '';
      var cls = t.getAttribute('class') || '';
      var isMuted = cls.indexOf('mut') !== -1;
      var isBold = fw === '700' || fw === 'bold' || parseInt(fw, 10) >= 600;
      items.push({
        el: t,
        text: txt,
        x: x,
        y: y,
        isMuted: isMuted,
        isBold: isBold,
        fill: fill
      });
    }
    return items;
  }

  // --- Family 1: Horizontal Timeline ---
  function tryBuildTimeline(svg, texts) {
    var lines = svg.querySelectorAll('line');
    var trackLine = null;
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      var x1 = numAttr(ln, 'x1'), x2 = numAttr(ln, 'x2');
      var y1 = numAttr(ln, 'y1'), y2 = numAttr(ln, 'y2');
      if (Math.abs(y1 - y2) <= 2 && Math.abs(x2 - x1) >= 400) {
        trackLine = { y: (y1 + y2) / 2, x1: Math.min(x1, x2), x2: Math.max(x1, x2) };
        break;
      }
    }
    if (!trackLine) return null;

    var circles = svg.querySelectorAll('circle');
    var nodes = [];
    for (var j = 0; j < circles.length; j++) {
      var c = circles[j];
      var cx = numAttr(c, 'cx'), cy = numAttr(c, 'cy'), r = numAttr(c, 'r', 5);
      if (Math.abs(cy - trackLine.y) <= 10 && cx >= trackLine.x1 - 20 && cx <= trackLine.x2 + 20) {
        var color = parseStyleProp(c, 'fill') || parseStyleProp(c, 'stroke') || 'var(--pirago-blue)';
        if (!isSemanticColor(color)) color = 'var(--pirago-blue)';
        nodes.push({ cx: cx, cy: cy, r: r, color: color, texts: [] });
      }
    }
    if (nodes.length < 3) return null;
    nodes.sort(function (a, b) { return a.cx - b.cx; });

    for (var k = 0; k < texts.length; k++) {
      var t = texts[k];
      var bestIdx = 0;
      var bestDist = Infinity;
      for (var n = 0; n < nodes.length; n++) {
        var d = Math.abs(t.x - nodes[n].cx);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = n;
        }
      }
      nodes[bestIdx].texts.push(t);
    }

    var wrap = makeEl('div', 'fig-m-timeline');
    nodes.forEach(function (node) {
      node.texts.sort(function (a, b) { return a.y - b.y; });
      var item = makeEl('div', 'fig-m-tl-item');
      var dot = makeEl('span', 'fig-m-tl-dot');
      dot.style.backgroundColor = node.color;
      item.appendChild(dot);

      var body = makeEl('div', 'fig-m-tl-body');
      node.texts.forEach(function (t, idx) {
        var p = makeEl('div', idx === 0 ? 'fig-m-tl-title' : 'fig-m-tl-desc', t.text);
        if (t.isMuted) p.classList.add('is-muted');
        if (isSemanticColor(t.fill)) p.style.color = t.fill;
        body.appendChild(p);
      });
      item.appendChild(body);
      wrap.appendChild(item);
    });
    return wrap;
  }

  // --- Family 2: Box-based Diagrams ---
  function tryBuildBoxDiagram(svg, texts) {
    var rects = svg.querySelectorAll('rect');
    var allBoxes = [];
    var thinBars = [];

    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      var x = numAttr(r, 'x'), y = numAttr(r, 'y');
      var w = numAttr(r, 'width'), h = numAttr(r, 'height');
      if (w <= 16 && h >= 20) {
        thinBars.push({ x: x, y: y, w: w, h: h, fill: parseStyleProp(r, 'fill') });
        continue;
      }
      // Skip giant outer frame containers
      if (w >= 680 && h >= 130) continue;
      if (w >= 80 && h >= 24) {
        var stroke = parseStyleProp(r, 'stroke');
        var fill = parseStyleProp(r, 'fill');
        var opacity = parseFloat(r.getAttribute('opacity') || parseStyleProp(r, 'opacity') || '1');
        allBoxes.push({
          x: x, y: y, w: w, h: h,
          cx: x + w / 2, cy: y + h / 2,
          stroke: stroke, fill: fill, opacity: opacity,
          texts: [], badge: null, accent: ''
        });
      }
    }

    if (allBoxes.length < 2) return null;

    // Attach thin left accent bars
    thinBars.forEach(function (bar) {
      allBoxes.forEach(function (b) {
        if (Math.abs(bar.x - b.x) <= 8 && bar.y >= b.y - 4 && bar.y + bar.h <= b.y + b.h + 4) {
          if (isSemanticColor(bar.fill)) b.accent = bar.fill;
        }
      });
    });

    // Attach step badges (<circle> near corner with number <text>)
    var usedTexts = new Set();
    var circles = svg.querySelectorAll('circle');
    for (var cIdx = 0; cIdx < circles.length; cIdx++) {
      var c = circles[cIdx];
      var cx = numAttr(c, 'cx'), cy = numAttr(c, 'cy'), cr = numAttr(c, 'r', 0);
      if (cr > 18 || cr < 6) continue;
      var badgeText = null;
      for (var tIdx = 0; tIdx < texts.length; tIdx++) {
        var tt = texts[tIdx];
        if (Math.abs(tt.x - cx) <= cr + 4 && Math.abs(tt.y - cy) <= cr + 6) {
          badgeText = tt.text;
          usedTexts.add(tIdx);
          break;
        }
      }
      if (!badgeText) continue;
      var badgeColor = parseStyleProp(c, 'fill') || 'var(--pirago-navy)';
      // Find closest box whose bounds are near (cx, cy)
      var targetBox = null;
      var minDist = Infinity;
      allBoxes.forEach(function (b) {
        if (cx >= b.x - 16 && cx <= b.x + b.w + 16 && cy >= b.y - 16 && cy <= b.y + b.h + 16) {
          var d = Math.hypot(cx - b.x, cy - b.y);
          if (d < minDist) {
            minDist = d;
            targetBox = b;
          }
        }
      });
      if (targetBox) {
        targetBox.badge = { text: badgeText, color: badgeColor };
      }
    }

    // Assign texts inside boxes
    texts.forEach(function (t, idx) {
      if (usedTexts.has(idx)) return;
      var bestBox = null;
      var bestArea = Infinity;
      allBoxes.forEach(function (b) {
        if (t.x >= b.x - 4 && t.x <= b.x + b.w + 4 && t.y >= b.y - 4 && t.y <= b.y + b.h + 6) {
          var area = b.w * b.h;
          if (area < bestArea) {
            bestArea = area;
            bestBox = b;
          }
        }
      });
      if (bestBox) {
        bestBox.texts.push(t);
        usedTexts.add(idx);
      }
    });

    // Check if this is a wide status-row list (e.g. patch status table)
    var wideRows = allBoxes.filter(function (b) { return b.w >= 500 && b.h <= 56; });
    if (wideRows.length >= 2 && wideRows.length >= allBoxes.length - 1) {
      wideRows.sort(function (a, b) { return a.y - b.y; });
      var listWrap = makeEl('div', 'fig-m-rows');
      wideRows.forEach(function (b) {
        var card = makeEl('div', 'fig-m-row-card');
        var accent = b.accent || (isSemanticColor(b.stroke) ? b.stroke : '');
        if (accent) card.style.borderLeftColor = accent;

        b.texts.sort(function (a, c) { return a.x - c.x || a.y - c.y; });
        if (b.texts.length >= 2 && Math.abs(b.texts[0].x - b.texts[1].x) > 120) {
          var left = makeEl('div', 'fig-m-row-title', b.texts[0].text);
          card.appendChild(left);
          for (var m = 1; m < b.texts.length; m++) {
            var st = makeEl('div', 'fig-m-row-status', b.texts[m].text);
            if (isSemanticColor(b.texts[m].fill)) st.style.color = b.texts[m].fill;
            card.appendChild(st);
          }
        } else {
          b.texts.forEach(function (t, idx) {
            var line = makeEl('div', idx === 0 ? 'fig-m-row-title' : 'fig-m-row-status', t.text);
            if (isSemanticColor(t.fill)) line.style.color = t.fill;
            card.appendChild(line);
          });
        }
        listWrap.appendChild(card);
      });
      return listWrap;
    }

    // Separate banners (full-width bottom callout) from flow boxes
    var banners = allBoxes.filter(function (b) { return b.w >= 500 && b.h <= 64; });
    var flowBoxes = allBoxes.filter(function (b) { return !(b.w >= 500 && b.h <= 64); });
    if (flowBoxes.length < 2) return null;

    // Collect remaining unboxed texts (section headers & arrow labels)
    var freeTexts = [];
    texts.forEach(function (t, idx) {
      if (!usedTexts.has(idx)) freeTexts.push(t);
    });

    // Group flowBoxes into visual rows by vertical overlap
    flowBoxes.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    var rows = [];
    flowBoxes.forEach(function (b) {
      var placed = false;
      for (var r = 0; r < rows.length; r++) {
        var ref = rows[r][0];
        var overlap = Math.min(ref.y + ref.h, b.y + b.h) - Math.max(ref.y, b.y);
        if (overlap >= Math.min(ref.h, b.h) * 0.4) {
          rows[r].push(b);
          placed = true;
          break;
        }
      }
      if (!placed) rows.push([b]);
    });
    rows.forEach(function (row) { row.sort(function (a, b) { return a.x - b.x; }); });

    // Detect Decision Tree (Row 0 has >=2 boxes, Row 1 has >=2 boxes connected by vertical <line>s)
    var isDecisionTree = false;
    if (rows.length === 2 && rows[0].length >= 2 && rows[1].length >= 2) {
      var vLines = [];
      var allLines = svg.querySelectorAll('line');
      for (var lIdx = 0; lIdx < allLines.length; lIdx++) {
        var ln = allLines[lIdx];
        var lx1 = numAttr(ln, 'x1'), lx2 = numAttr(ln, 'x2');
        var ly1 = numAttr(ln, 'y1'), ly2 = numAttr(ln, 'y2');
        if (Math.abs(lx1 - lx2) <= 4 && Math.abs(ly2 - ly1) >= 16) {
          vLines.push({ x: (lx1 + lx2) / 2, yMin: Math.min(ly1, ly2), yMax: Math.max(ly1, ly2) });
        }
      }
      var alignedCount = 0;
      rows[0].forEach(function (topBox) {
        var hasBelow = rows[1].some(function (botBox) {
          if (Math.abs(botBox.cx - topBox.cx) > 40) return false;
          return vLines.some(function (vl) {
            return vl.x >= topBox.x && vl.x <= topBox.x + topBox.w &&
              vl.yMin <= topBox.y + topBox.h + 10 && vl.yMax >= botBox.y - 10;
          });
        });
        if (hasBelow) alignedCount++;
      });
      if (alignedCount >= 2) isDecisionTree = true;
    }

    function renderBoxCard(b) {
      var card = makeEl('div', 'fig-m-card');
      var borderColor = b.accent || (isSemanticColor(b.stroke) ? b.stroke : '');
      if (borderColor) card.style.borderColor = borderColor;
      if (b.badge) {
        var badge = makeEl('span', 'fig-m-badge', b.badge.text);
        badge.style.backgroundColor = b.badge.color;
        card.appendChild(badge);
      }
      b.texts.sort(function (a, c) { return a.y - c.y || a.x - c.x; });
      b.texts.forEach(function (t, idx) {
        var cls = (idx === 0 && !t.isMuted) ? 'fig-m-card-title' : 'fig-m-card-sub';
        if (t.isMuted) cls = 'fig-m-card-sub is-muted';
        var el = makeEl('div', cls, t.text);
        if (isSemanticColor(t.fill)) el.style.color = t.fill;
        card.appendChild(el);
      });
      return card;
    }

    function makeArrow(label) {
      var wrap = makeEl('div', 'fig-m-arrow');
      var icon = makeEl('span', 'fig-m-arrow-icon', '↓');
      wrap.appendChild(icon);
      if (label) wrap.appendChild(makeEl('span', 'fig-m-arrow-label', label));
      return wrap;
    }

    var container = makeEl('div', 'fig-m-flow');

    if (isDecisionTree) {
      var topRow = rows[0];
      var botRow = rows[1];
      topRow.forEach(function (qBox, qIdx) {
        container.appendChild(renderBoxCard(qBox));
        // Find child outcome box directly below qBox
        var child = botRow.find(function (b) { return Math.abs(b.cx - qBox.cx) <= 40; });
        if (child) {
          // Find vertical arrow label between qBox and child
          var vLabel = freeTexts.find(function (t) {
            return Math.abs(t.x - qBox.cx) <= 50 && t.y >= qBox.y + qBox.h - 4 && t.y <= child.y + 4;
          });
          var branch = makeEl('div', 'fig-m-branch');
          var bLabel = vLabel ? vLabel.text + ': ' : '';
          var bText = child.texts.map(function (t) { return t.text; }).join(' - ');
          var branchCard = makeEl('div', 'fig-m-branch-pill', '↳ ' + bLabel + bText);
          if (isSemanticColor(child.stroke)) branchCard.style.borderColor = child.stroke;
          branch.appendChild(branchCard);
          container.appendChild(branch);
        }
        // Horizontal arrow to next question/outcome in topRow
        if (qIdx < topRow.length - 1) {
          var nextBox = topRow[qIdx + 1];
          var hLabel = freeTexts.find(function (t) {
            return t.x >= qBox.x + qBox.w - 10 && t.x <= nextBox.x + 10 && t.y >= qBox.y - 10 && t.y <= qBox.y + qBox.h;
          });
          container.appendChild(makeArrow(hLabel ? hLabel.text : ''));
        }
      });
    } else {
      rows.forEach(function (row, rIdx) {
        // Section header above this row?
        var minY = Math.min.apply(null, row.map(function (b) { return b.y; }));
        var prevMaxY = rIdx > 0 ? Math.max.apply(null, rows[rIdx - 1].map(function (b) { return b.y + b.h; })) : -100;
        var headers = freeTexts.filter(function (t) {
          return t.y < minY && t.y > prevMaxY && t.x < 350;
        });
        headers.sort(function (a, b) { return a.y - b.y; });
        headers.forEach(function (h) {
          container.appendChild(makeEl('div', 'fig-m-sec-title', h.text));
        });

        row.forEach(function (b, bIdx) {
          container.appendChild(renderBoxCard(b));
          if (bIdx < row.length - 1) {
            var nextB = row[bIdx + 1];
            var hLabel = freeTexts.find(function (t) {
              return t.x >= b.x + b.w - 12 && t.x <= nextB.x + 12 && t.y >= b.y - 8 && t.y <= b.y + b.h + 8;
            });
            container.appendChild(makeArrow(hLabel ? hLabel.text : ''));
          }
        });
      });
    }

    banners.sort(function (a, b) { return a.y - b.y; });
    banners.forEach(function (bn) {
      var bannerEl = makeEl('div', 'fig-m-banner');
      var bnColor = isSemanticColor(bn.fill) ? bn.fill : (isSemanticColor(bn.stroke) ? bn.stroke : 'var(--low)');
      bannerEl.style.borderColor = bnColor;
      bn.texts.sort(function (a, c) { return a.y - c.y; });
      bn.texts.forEach(function (t) {
        bannerEl.appendChild(makeEl('div', 'fig-m-banner-text', t.text));
      });
      container.appendChild(bannerEl);
    });

    return container;
  }

  function processFigures() {
    var figures = document.querySelectorAll('figure.fig');
    for (var i = 0; i < figures.length; i++) {
      var fig = figures[i];
      if (fig.dataset.figProcessed) continue;
      fig.dataset.figProcessed = '1';

      var svg = fig.querySelector('svg');
      if (!svg) continue;

      var texts = getTextItems(svg);
      if (texts.length === 0) continue;

      var mobileView = tryBuildTimeline(svg, texts) || tryBuildBoxDiagram(svg, texts);
      if (mobileView) {
        mobileView.classList.add('fig-mobile-view');
        var cap = fig.querySelector('figcaption');
        if (cap) {
          fig.insertBefore(mobileView, cap);
        } else {
          fig.appendChild(mobileView);
        }
        fig.classList.add('fig--has-mobile');
      } else {
        fig.classList.add('fig--scroll-mobile');
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', processFigures);
  } else {
    processFigures();
  }
})();
