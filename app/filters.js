// Search, filter and sort for DealHunt. Pure functions over the deal list,
// shared by the site and the test suite. All filters combine with AND.

import { discountPct, savingCents } from './dealmath.js';
import { CATEGORIES, STORES } from './deals.js';

export const SORT_KEYS = ['signal', 'discount', 'saving', 'price'];

// Shareable filtered links: ?q=airpods&category=Audio&store=Target&minDiscount=50&sort=discount
// Unknown values fall back to the defaults, so a bad link never breaks the page.
export function initialStateFromQuery(query = '') {
  const p = new URLSearchParams(query);
  const state = { q: '', category: 'all', store: 'all', minDiscount: 0, sort: 'signal' };
  if (p.get('q')) state.q = p.get('q');
  if (CATEGORIES.includes(p.get('category'))) state.category = p.get('category');
  if (STORES.includes(p.get('store'))) state.store = p.get('store');
  const md = Number(p.get('minDiscount'));
  if (Number.isFinite(md) && md > 0 && md <= 90) state.minDiscount = md;
  if (SORT_KEYS.includes(p.get('sort'))) state.sort = p.get('sort');
  return state;
}

// q: free text over product + store. category/store: exact match or 'all'.
// minDiscount: whole percent, 0 means no floor.
export function filterDeals(deals, { q = '', category = 'all', store = 'all', minDiscount = 0 } = {}) {
  const needle = q.trim().toLowerCase();
  return deals.filter((d) => {
    if (needle) {
      const hay = `${d.product} ${d.store} ${d.category}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (category !== 'all' && d.category !== category) return false;
    if (store !== 'all' && d.store !== store) return false;
    if (minDiscount > 0 && discountPct(d) < minDiscount) return false;
    return true;
  });
}

const SIGNAL_RANK = { 'new-low': 0, strong: 1, routine: 2 };

// signal: new lows first, then by discount. discount: biggest % first.
// saving: biggest dollar saving first. price: cheapest first.
export function sortDeals(deals, key = 'signal') {
  const sorted = [...deals];
  switch (key) {
    case 'discount':
      sorted.sort((a, b) => discountPct(b) - discountPct(a) || savingCents(b) - savingCents(a));
      break;
    case 'saving':
      sorted.sort((a, b) => savingCents(b) - savingCents(a) || discountPct(b) - discountPct(a));
      break;
    case 'price':
      sorted.sort((a, b) => a.sale - b.sale || discountPct(b) - discountPct(a));
      break;
    case 'signal':
    default:
      sorted.sort((a, b) => SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal]
        || discountPct(b) - discountPct(a));
      break;
  }
  return sorted;
}
