/* Gift box logic: pure functions so they can be unit tested. No payments, no checkout. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CCGift = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var SIZES = [3, 4, 6], NOTE_MAX = 200, NAME_MAX = 30;

  function newState(size) { size = SIZES.indexOf(size) >= 0 ? size : 3; return { size: size, slots: new Array(size).fill(null), to: '', from: '', note: '', theme: 'gold' }; }

  function setSize(state, size) {
    if (SIZES.indexOf(size) < 0) return state;
    var slots = state.slots.slice(0, size);
    while (slots.length < size) slots.push(null);
    return Object.assign({}, state, { size: size, slots: slots });
  }
  function firstEmpty(state) { for (var i = 0; i < state.slots.length; i++) if (!state.slots[i]) return i; return -1; }
  function put(state, index, jar) {
    var slots = state.slots.slice();
    if (index < 0 || index >= slots.length) return state;
    slots[index] = { id: jar.id, size: jar.sizes[0] };
    return Object.assign({}, state, { slots: slots });
  }
  function clearSlot(state, index) { var s = state.slots.slice(); s[index] = null; return Object.assign({}, state, { slots: s }); }
  function setSlotSize(state, index, size) {
    var s = state.slots.slice(); if (!s[index]) return state; s[index] = { id: s[index].id, size: size }; return Object.assign({}, state, { slots: s });
  }
  function filled(state) { return state.slots.filter(Boolean).length; }
  function clean(text, max) { return String(text || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
  function cleanNote(text) { return String(text || '').replace(/\r/g, '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').split('\n').slice(0, 6).join('\n').slice(0, NOTE_MAX); }

  function applyPreset(preset, products) {
    var by = {}; products.jars.forEach(function (j) { by[j.id] = j; });
    var st = newState(preset.size);
    preset.jars.forEach(function (id, i) { if (by[id]) st = put(st, i, by[id]); });
    return st;
  }

  function summary(state, products) {
    var by = {}; products.jars.forEach(function (j) { by[j.id] = j; });
    var items = state.slots.filter(Boolean).map(function (s) { var j = by[s.id]; return { jar: j, size: s.size }; });
    return items;
  }

  function orderNote(state, products) {
    var items = summary(state, products), L = [];
    L.push('Cosmic Cowboy gift box order note');
    L.push(state.size + '-jar gift box (' + items.length + ' of ' + state.size + ' slots filled)');
    L.push('');
    items.forEach(function (it, i) { L.push((i + 1) + '. ' + it.jar.name + ', ' + it.size + ' jar. Contains: ' + it.jar.contains.replace(/\.$/, '') + '.'); });
    var to = clean(state.to, NAME_MAX), from = clean(state.from, NAME_MAX), note = cleanNote(state.note);
    if (to || from || note) L.push('');
    if (to) L.push('To: ' + to);
    if (from) L.push('From: ' + from);
    if (note) L.push('Gift note: ' + note.replace(/\n/g, ' / '));
    L.push('');
    L.push('Pickup in Greendale, Indiana. This is a note only: no payment or checkout happens here.');
    L.push('Please check each jar label for final directions and ask about allergens before gifting.');
    return L.join('\n');
  }

  function validate(state) {
    var errs = [], n = filled(state);
    if (n === 0) errs.push('Add at least one jar.');
    else if (n < state.size) errs.push('Fill all ' + state.size + ' slots (' + n + ' filled), or choose a smaller box.');
    return errs;
  }
  return { SIZES: SIZES, NOTE_MAX: NOTE_MAX, NAME_MAX: NAME_MAX, newState: newState, setSize: setSize, firstEmpty: firstEmpty, put: put, clearSlot: clearSlot, setSlotSize: setSlotSize, filled: filled, applyPreset: applyPreset, summary: summary, orderNote: orderNote, validate: validate, clean: clean, cleanNote: cleanNote };
});
