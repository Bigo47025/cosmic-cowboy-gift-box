const test = require('node:test'), assert = require('node:assert/strict');
const G = require('../assets/js/gift-core.js'), P = require('../data/products.json'), presets = require('../data/presets.json');
const jar = id => P.jars.find(j => j.id === id);

test('presets only use real jars and fit their box', () => {
  presets.forEach(p => { assert.ok(G.SIZES.includes(p.size)); assert.equal(p.jars.length, p.size); p.jars.forEach(id => assert.ok(jar(id), id)); });
});
test('box sizes 3, 4 and 6 create the right number of slots', () => {
  G.SIZES.forEach(n => assert.equal(G.newState(n).slots.length, n));
  assert.equal(G.newState(99).size, 3);
});
test('putting jars fills slots and validates', () => {
  let s = G.newState(3);
  assert.deepEqual(G.validate(s), ['Add at least one jar.']);
  s = G.put(s, 0, jar('cornbread')); s = G.put(s, 1, jar('country-gravy'));
  assert.equal(G.filled(s), 2); assert.match(G.validate(s)[0], /Fill all 3 slots/);
  s = G.put(s, G.firstEmpty(s), jar('sloppy-joe'));
  assert.deepEqual(G.validate(s), []); assert.equal(G.firstEmpty(s), -1);
});
test('resizing keeps jars that still fit and pads with empty slots', () => {
  let s = G.applyPreset(presets[2], P); assert.equal(G.filled(s), 6);
  s = G.setSize(s, 3); assert.equal(s.slots.length, 3); assert.equal(G.filled(s), 3);
  s = G.setSize(s, 4); assert.equal(s.slots.length, 4); assert.equal(G.filled(s), 3);
  assert.equal(G.setSize(s, 5).size, 4);
});
test('slot size and clear work', () => {
  let s = G.put(G.newState(3), 0, jar('cornbread')); assert.equal(s.slots[0].size, '8 oz');
  s = G.setSlotSize(s, 0, '32 oz'); assert.equal(s.slots[0].size, '32 oz');
  s = G.clearSlot(s, 0); assert.equal(G.filled(s), 0);
});
test('order note lists jars, allergens, notes, and says no payment', () => {
  let s = G.applyPreset(presets[0], P); s.to = 'Sam'; s.from = 'Alex'; s.note = 'Enjoy!\nLove you';
  const t = G.orderNote(s, P);
  assert.match(t, /3-jar gift box/); assert.match(t, /1\. Buttermilk Biscuits, 8 oz jar\. Contains: Wheat/);
  assert.match(t, /To: Sam/); assert.match(t, /From: Alex/); assert.match(t, /Gift note: Enjoy! \/ Love you/);
  assert.match(t, /no payment or checkout/); assert.doesNotMatch(t, /\$\d/);
});
test('user text is cleaned and length-limited', () => {
  assert.equal(G.clean('  a\u0000b\n\nc  ', 30), 'a b c');
  assert.equal(G.clean('x'.repeat(100), 30).length, 30);
  assert.equal(G.cleanNote('y'.repeat(500)).length, 200);
  assert.equal(G.cleanNote('1\n2\n3\n4\n5\n6\n7\n8').split('\n').length, 6);
});
