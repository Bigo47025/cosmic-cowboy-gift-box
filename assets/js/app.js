(function () {
  'use strict';
  // Jar art inside a button is decoration; the button's own label names it.
  function decor(svg) { return svg.replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"'); }
  var $ = CC.$, esc = CC.esc, P = null, PRESETS = [], by = {}, state = CCGift.newState(3), sel = 0, cardTimer;

  Promise.all([CC.loadProducts(), fetch('data/presets.json').then(function (r) { return r.json(); })]).then(function (r) {
    P = r[0]; PRESETS = r[1]; P.jars.forEach(function (j) { by[j.id] = j; });
    $('#presets').innerHTML = PRESETS.map(function (p) { return '<button type="button" class="chip btnlike" data-p="' + p.id + '">' + esc(p.name) + ' (' + p.size + ')</button>'; }).join('');
    $('#jars').innerHTML = P.jars.map(function (j) { return '<button type="button" class="jarbtn" data-j="' + j.id + '" aria-label="Add ' + esc(j.name) + '">' + decor(CC.jarSVG(j)) + '<span>' + esc(j.name) + '</span></button>'; }).join('');
    render();
  }).catch(function (e) { $('#status').textContent = 'Could not load jar data: ' + e.message; });

  $('#sizeSeg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-size]'); if (!b) return;
    state = CCGift.setSize(state, +b.getAttribute('data-size')); if (sel >= state.size) sel = 0; render();
  });
  $('#themeSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-theme]'); if (!b) return; state.theme = b.getAttribute('data-theme'); render(); });
  $('#presets').addEventListener('click', function (e) {
    var b = e.target.closest('[data-p]'); if (!b) return;
    var p = PRESETS.filter(function (x) { return x.id === b.getAttribute('data-p'); })[0];
    var keep = { to: state.to, from: state.from, note: state.note, theme: state.theme };
    state = Object.assign(CCGift.applyPreset(p, P), keep); sel = 0; render();
  });
  $('#slots').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; sel = +b.getAttribute('data-i'); render(); });
  $('#jars').addEventListener('click', function (e) {
    var b = e.target.closest('[data-j]'); if (!b) return;
    var idx = state.slots[sel] ? sel : (CCGift.firstEmpty(state) >= 0 ? CCGift.firstEmpty(state) : sel);
    state = CCGift.put(state, idx, by[b.getAttribute('data-j')]);
    var nxt = CCGift.firstEmpty(state); sel = nxt >= 0 ? nxt : idx; render();
  });
  $('#slotSize').addEventListener('change', function (e) { state = CCGift.setSlotSize(state, sel, e.target.value); render(); });
  $('#slotRemove').addEventListener('click', function () { state = CCGift.clearSlot(state, sel); render(); });
  $('#to').addEventListener('input', function (e) { state.to = e.target.value; renderOutputs(); });
  $('#from').addEventListener('input', function (e) { state.from = e.target.value; renderOutputs(); });
  $('#note').addEventListener('input', function (e) { state.note = e.target.value; $('#noteCount').textContent = e.target.value.length; renderOutputs(); });

  function render() {
    if (!P) return;
    $$('#sizeSeg button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-size') === state.size)); });
    $$('#themeSeg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme') === state.theme)); });
    var box = $('#box'); box.className = 'giftbox ' + state.theme + ' s' + state.size;
    $('#slots').innerHTML = state.slots.map(function (s, i) {
      var j = s && by[s.id];
      return '<button type="button" class="slot" data-i="' + i + '" aria-pressed="' + (i === sel) + '" aria-label="' + (j ? 'Slot ' + (i + 1) + ': ' + esc(j.short) + ' ' + esc(s.size) + (j.short !== j.name ? ' (' + esc(j.name) + ')' : '') : 'Slot ' + (i + 1) + ': Add jar') + '">' +
        (j ? decor(CC.jarSVG(Object.assign({}, j, { sizes: [s.size] }))) + '<span class="nm">' + esc(j.short) + '</span><span class="sz">' + esc(s.size) + '</span>' : '<span style="font-size:1.6rem">＋</span><span class="nm">Add jar</span>') + '</button>';
    }).join('');
    var cur = state.slots[sel], ctl = $('#slotCtl');
    if (cur) {
      ctl.classList.remove('hidden');
      $('#slotSize').innerHTML = by[cur.id].sizes.map(function (z) { return '<option' + (z === cur.size ? ' selected' : '') + '>' + esc(z) + '</option>'; }).join('');
    } else ctl.classList.add('hidden');
    $('#status').textContent = CCGift.filled(state) + ' of ' + state.size + ' slots filled.';
    renderOutputs();
  }
  function $$(s) { return CC.$$(s); }

  function renderOutputs() {
    var errs = CCGift.validate(state);
    $('#errs').textContent = errs.join(' ');
    $('#errs').style.color = errs.length ? '#ffc59a' : '#7fd6a0';
    if (!errs.length) $('#errs').textContent = 'Your box is ready.';
    ['shareBtn', 'dlBtn', 'printBtn', 'copyBtn'].forEach(function (id) { $('#' + id).disabled = errs.length > 0; });
    $('#orderNote').textContent = CCGift.filled(state) ? CCGift.orderNote(state, P) : 'Add at least one jar to see your order note.';
    clearTimeout(cardTimer); cardTimer = setTimeout(drawCard, 60);
  }

  async function drawCard() {
    var W = 1080, H = 1350, items = CCGift.summary(state, P);
    var b = await CC.brandCanvas(W, H, 'Gift Box'), ctx = b.ctx;
    var to = CCGift.clean(state.to, 30), from = CCGift.clean(state.from, 30), note = CCGift.cleanNote(state.note);
    ctx.textAlign = 'center'; ctx.fillStyle = CC.CREAM; ctx.font = '700 46px Georgia, serif';
    ctx.fillText(to ? 'A gift for ' + to : 'A Cosmic Cowboy gift', W / 2, 270);
    ctx.fillStyle = '#d9def2'; ctx.font = '28px Georgia, serif'; ctx.fillText(state.size + ' jars from the pantry', W / 2, 312);
    // box
    var cols = state.size === 4 ? 2 : 3, rows = Math.ceil(state.size / cols), cellW = state.size === 4 ? 250 : 230, cellH = 270, gap = 22;
    var bw = cols * cellW + (cols + 1) * gap, bh = rows * cellH + (rows + 1) * gap, bx = (W - bw) / 2, by0 = 345;
    var g = ctx.createLinearGradient(bx, by0, bx + bw, by0 + bh); g.addColorStop(0, '#6b4423'); g.addColorStop(1, '#4a2e16');
    ctx.fillStyle = g; CC.rr(ctx, bx, by0, bw, bh, 26); ctx.fill(); ctx.strokeStyle = '#2d1a0b'; ctx.lineWidth = 6; ctx.stroke();
    var ribbon = { gold: '#f0c24e', orange: '#e0803a', cream: '#f6efe3' }[state.theme] || '#f0c24e';
    ctx.fillStyle = ribbon; ctx.globalAlpha = .92; ctx.fillRect(W / 2 - 14, by0, 28, bh); ctx.globalAlpha = 1;
    for (var i = 0; i < state.size; i++) {
      var c = i % cols, r = Math.floor(i / cols), x = bx + gap + c * (cellW + gap), y = by0 + gap + r * (cellH + gap);
      ctx.fillStyle = 'rgba(20,12,4,.55)'; CC.rr(ctx, x, y, cellW, cellH, 16); ctx.fill();
      var s = state.slots[i];
      if (s) {
        var jar = P.jars.filter(function (j) { return j.id === s.id; })[0];
        try { var img = await CC.svgToImage(CC.jarSVG(Object.assign({}, jar, { sizes: [s.size] })), 150, 195); ctx.drawImage(img, x + (cellW - 150) / 2, y + 8, 150, 195); } catch (e) { /* art optional */ }
        ctx.fillStyle = CC.CREAM; ctx.font = '700 24px Georgia, serif'; CC.wrap(ctx, jar.short, x + cellW / 2, y + 222, cellW - 16, 26, 2);
        ctx.fillStyle = '#e8c98b'; ctx.font = '20px Georgia, serif'; ctx.fillText(s.size, x + cellW / 2, y + cellH - 8);
      } else { ctx.fillStyle = '#e8c98b'; ctx.font = '700 60px Georgia, serif'; ctx.fillText('+', x + cellW / 2, y + cellH / 2 + 20); }
    }
    var y2 = by0 + bh + 24, nh = 120;
    if (note) {
      ctx.fillStyle = 'rgba(246,239,227,.96)'; CC.rr(ctx, 90, y2, W - 180, nh, 22); ctx.fill();
      ctx.fillStyle = '#0b1230'; ctx.font = 'italic 32px Georgia, serif'; ctx.textAlign = 'center';
      CC.wrap(ctx, note.replace(/\n/g, ' '), W / 2, y2 + 50, W - 260, 38, 2);
      y2 += nh;
    }
    if (from) { ctx.fillStyle = CC.GOLD; ctx.font = '700 36px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('With love, ' + from, W / 2, y2 + 56); }
    ctx.fillStyle = CC.CREAM; ctx.font = '22px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Pickup in Greendale, Indiana. Check each jar label for directions and allergens.', W / 2, H - 100);
    ctx.fillStyle = CC.GOLD; ctx.fillText('bigo47025.github.io/cosmic-cowboy-gift-box', W / 2, H - 62);
    var cv = $('#cardCanvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(b.canvas, 0, 0);
    cv.setAttribute('data-ready', String(Date.now()));
  }

  function blob() { return CC.toBlob($('#cardCanvas')); }
  $('#shareBtn').addEventListener('click', async function () {
    var r = await CC.shareImage(await blob(), 'cosmic-cowboy-gift-card.png', 'A Cosmic Cowboy gift box', CCGift.orderNote(state, P));
    if (r === 'downloaded') CC.toast('Your device cannot share directly, so the image was saved instead.');
  });
  $('#dlBtn').addEventListener('click', async function () { CC.download(await blob(), 'cosmic-cowboy-gift-card.png'); });
  $('#copyBtn').addEventListener('click', function () { CC.copyText(CCGift.orderNote(state, P)); });
  $('#printBtn').addEventListener('click', function () {
    var items = CCGift.summary(state, P), to = CCGift.clean(state.to, 30), from = CCGift.clean(state.from, 30), note = CCGift.cleanNote(state.note);
    $('#printArea').innerHTML = '<div class="pcard"><h1 style="text-align:center;margin:0">Cosmic Cowboy</h1><p style="text-align:center;margin:0 0 8px">Homestead Goods</p>' +
      '<h2>' + (to ? 'A gift for ' + esc(to) : 'A gift box') + '</h2><ul>' + items.map(function (it) { return '<li>' + esc(it.jar.name) + ' (' + esc(it.size) + ' jar)</li>'; }).join('') + '</ul>' +
      (note ? '<div class="note-quote">' + esc(note) + '</div>' : '') + (from ? '<p style="text-align:right"><b>With love, ' + esc(from) + '</b></p>' : '') + '</div>' +
      '<div class="pcard"><h2>Order note</h2><pre>' + esc(CCGift.orderNote(state, P)) + '</pre></div>';
    document.body.classList.add('printing');
    var done = function () { document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
    setTimeout(done, 1500);
  });
  window.__gift = { state: function () { return state; } };
})();
