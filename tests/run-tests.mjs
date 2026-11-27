// Tests for DealHunt — Black Friday Deal Finder (black-friday-deal-finder-01).
// Run: node --test tests/run-tests.mjs
// Covers: deal-data integrity (every deal real, priced, linked, signalled),
// discount math, search/filter/sort behaviour, and the "no placeholder" rules.
import test from 'node:test';
import assert from 'node:assert/strict';

import { DEALS, CHECKED_AT, CATEGORIES, STORES } from '../app/deals.js';
import { discountPct, savingCents, formatUSD, signalInfo, isValidDeal } from '../app/dealmath.js';
import { filterDeals, sortDeals, SORT_KEYS, initialStateFromQuery } from '../app/filters.js';

const REQUIRED_FIELDS = ['id', 'product', 'store', 'category', 'sale', 'usual',
  'url', 'signal', 'evidence', 'source', 'checkedAt'];
const SIGNALS = new Set(['new-low', 'strong', 'routine']);
const STORE_HOSTS = {
  Amazon: 'www.amazon.com',
  'Best Buy': 'www.bestbuy.com',
  Walmart: 'www.walmart.com',
  Target: 'www.target.com',
  "Kohl's": 'www.kohls.com',
  Newegg: 'www.newegg.com',
};

test('dataset: at least 25 deals across at least 5 stores and 5 categories', () => {
  assert.ok(DEALS.length >= 25, `only ${DEALS.length} deals`);
  assert.ok(new Set(DEALS.map((d) => d.store)).size >= 5, 'too few stores');
  assert.ok(new Set(DEALS.map((d) => d.category)).size >= 5, 'too few categories');
  assert.equal(new Set(DEALS.map((d) => d.id)).size, DEALS.length, 'duplicate deal id');
});

test('dataset: every deal has all required fields, no placeholder text', () => {
  const banned = ['lorem', 'placeholder', 'todo', 'xxx', 'tbd', 'example.com'];
  for (const d of DEALS) {
    for (const f of REQUIRED_FIELDS) {
      assert.ok(d[f] !== undefined && d[f] !== null && d[f] !== '',
        `${d.id}: missing ${f}`);
    }
    const hay = JSON.stringify(d).toLowerCase();
    for (const b of banned) assert.ok(!hay.includes(b), `${d.id}: contains ${b}`);
    assert.ok(isValidDeal(d), `${d.id}: failed isValidDeal`);
  }
});

test('dataset: prices are positive, sale below usual, discount matches the two prices', () => {
  for (const d of DEALS) {
    assert.ok(Number.isInteger(d.sale) && d.sale > 0, `${d.id}: bad sale`);
    assert.ok(Number.isInteger(d.usual) && d.usual > d.sale, `${d.id}: usual must exceed sale`);
    const pct = discountPct(d);
    assert.ok(pct >= 5 && pct <= 90, `${d.id}: implausible discount ${pct}%`);
    // The stored pct (when present) must equal the computed one.
    if (d.pct !== undefined) assert.equal(d.pct, pct, `${d.id}: pct mismatch`);
  }
});

test('dataset: every link is an https link to the named store', () => {
  for (const d of DEALS) {
    const u = new URL(d.url);
    assert.equal(u.protocol, 'https:', `${d.id}: link must be https`);
    assert.equal(u.hostname, STORE_HOSTS[d.store], `${d.id}: host must match store`);
    assert.ok(!u.href.includes(' '), `${d.id}: link has a space`);
  }
});

test('dataset: every deal names its signal, evidence and check time', () => {
  for (const d of DEALS) {
    assert.ok(SIGNALS.has(d.signal), `${d.id}: unknown signal ${d.signal}`);
    assert.ok(d.evidence.length >= 20, `${d.id}: evidence too short`);
    assert.ok(d.source.length >= 5, `${d.id}: source missing`);
    assert.equal(d.checkedAt, CHECKED_AT, `${d.id}: checkedAt must equal dataset check time`);
    const info = signalInfo(d.signal);
    assert.ok(info.label.length > 0 && info.blurb.length > 0, `${d.id}: signal info empty`);
  }
  assert.ok(CHECKED_AT.startsWith('27 Nov 2026'), 'check time must be today, 27 Nov 2026');
});

test('dataset: categories and stores match the declared lists', () => {
  for (const d of DEALS) {
    assert.ok(CATEGORIES.includes(d.category), `${d.id}: unknown category`);
    assert.ok(STORES.includes(d.store), `${d.id}: unknown store`);
  }
});

test('math: discountPct and savingCents agree with the prices', () => {
  assert.equal(discountPct({ sale: 14999, usual: 24999 }), 40);
  assert.equal(discountPct({ sale: 9900, usual: 29900 }), 67);
  assert.equal(savingCents({ sale: 14999, usual: 24999 }), 10000);
  assert.equal(formatUSD(14999), '$149.99');
  assert.equal(formatUSD(99), '$0.99');
  assert.equal(formatUSD(22800), '$228');
});

test('filters: search matches product and store text, case-insensitive', () => {
  const hits = filterDeals(DEALS, { q: 'airpods', category: 'all', store: 'all', minDiscount: 0 });
  assert.ok(hits.length >= 2, 'expected at least 2 AirPods deals');
  assert.ok(hits.every((d) => /airpods/i.test(d.product)), 'search leaked a non-match');
  const none = filterDeals(DEALS, { q: 'zzzz-no-such-product', category: 'all', store: 'all', minDiscount: 0 });
  assert.equal(none.length, 0);
});

test('filters: category, store and minimum-discount filters combine', () => {
  const tvs = filterDeals(DEALS, { q: '', category: 'TVs', store: 'all', minDiscount: 0 });
  assert.ok(tvs.length >= 3 && tvs.every((d) => d.category === 'TVs'));
  const walmart = filterDeals(DEALS, { q: '', category: 'all', store: 'Walmart', minDiscount: 0 });
  assert.ok(walmart.length >= 5 && walmart.every((d) => d.store === 'Walmart'));
  const deep = filterDeals(DEALS, { q: '', category: 'all', store: 'all', minDiscount: 50 });
  assert.ok(deep.length >= 3 && deep.every((d) => discountPct(d) >= 50));
  const combo = filterDeals(DEALS, { q: '', category: 'Audio', store: 'Target', minDiscount: 40 });
  assert.ok(combo.every((d) => d.category === 'Audio' && d.store === 'Target' && discountPct(d) >= 40));
});

test('links: initial state from a shareable query string', () => {
  const s = initialStateFromQuery('?category=Audio&minDiscount=50&sort=discount&q=beats');
  assert.deepEqual(s, { q: 'beats', category: 'Audio', store: 'all', minDiscount: 50, sort: 'discount' });
  const bad = initialStateFromQuery('?category=Nope&store=Nope&minDiscount=999&sort=nope');
  assert.deepEqual(bad, { q: '', category: 'all', store: 'all', minDiscount: 0, sort: 'signal' });
  assert.deepEqual(initialStateFromQuery(''), { q: '', category: 'all', store: 'all', minDiscount: 0, sort: 'signal' });
});

test('sort: every sort key orders deals correctly', () => {
  for (const key of SORT_KEYS) {
    const sorted = sortDeals(DEALS, key);
    assert.equal(sorted.length, DEALS.length, `${key}: lost deals`);
    assert.notEqual(sorted, DEALS, `${key}: must return a new array`);
  }
  const byDiscount = sortDeals(DEALS, 'discount');
  for (let i = 1; i < byDiscount.length; i++) {
    assert.ok(discountPct(byDiscount[i - 1]) >= discountPct(byDiscount[i]), 'discount sort broken');
  }
  const bySaving = sortDeals(DEALS, 'saving');
  for (let i = 1; i < bySaving.length; i++) {
    assert.ok(savingCents(bySaving[i - 1]) >= savingCents(bySaving[i]), 'saving sort broken');
  }
  const byPrice = sortDeals(DEALS, 'price');
  for (let i = 1; i < byPrice.length; i++) {
    assert.ok(byPrice[i - 1].sale <= byPrice[i].sale, 'price sort broken');
  }
  const bySignal = sortDeals(DEALS, 'signal');
  const rank = { 'new-low': 0, strong: 1, routine: 2 };
  for (let i = 1; i < bySignal.length; i++) {
    assert.ok(rank[bySignal[i - 1].signal] <= rank[bySignal[i].signal], 'signal sort broken');
  }
});
