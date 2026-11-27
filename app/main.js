// DealHunt entry point: wires the search box, filter controls and hash
// routing to the deal list, and renders the list or one deal detail page.

import { DEALS, CATEGORIES, STORES, CHECKED_AT } from './deals.js';
import { filterDeals, sortDeals, initialStateFromQuery } from './filters.js';
import { renderList, renderDetail, escapeHtml } from './render.js';

// Initial state may come from a shareable link (?category=Audio&minDiscount=50).
const state = initialStateFromQuery(window.location.search);

const view = document.getElementById('view');
const count = document.getElementById('result-count');
const search = document.getElementById('search');
const categoryWrap = document.getElementById('category-chips');
const storeSel = document.getElementById('store-filter');
const discountSel = document.getElementById('discount-filter');
const sortSel = document.getElementById('sort-select');

function currentDeals() {
  return sortDeals(filterDeals(DEALS, state), state.sort);
}

function render() {
  const match = window.location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    if (deal) {
      view.innerHTML = renderDetail(deal);
      count.textContent = deal.product;
      window.scrollTo(0, 0);
      return;
    }
  }
  const deals = currentDeals();
  view.innerHTML = renderList(deals);
  count.textContent = `${deals.length} of ${DEALS.length} deals`;
}

function chip(label, value, active) {
  return `<button type="button" class="chip${active ? ' active' : ''}" data-category="${escapeHtml(value)}">${escapeHtml(label)}</button>`;
}

function buildControls() {
  categoryWrap.innerHTML =
    chip('All categories', 'all', state.category === 'all')
    + CATEGORIES.map((c) => chip(c, c, state.category === c)).join('');
  for (const s of STORES) {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = s;
    storeSel.appendChild(opt);
  }
  document.getElementById('checked-at').textContent = CHECKED_AT;
  // Reflect any state that arrived via a shareable link in the controls.
  search.value = state.q;
  storeSel.value = state.store;
  discountSel.value = String(state.minDiscount);
  sortSel.value = state.sort;
}

categoryWrap.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-category]');
  if (!btn) return;
  state.category = btn.dataset.category;
  categoryWrap.querySelectorAll('.chip').forEach((c) => {
    c.classList.toggle('active', c.dataset.category === state.category);
  });
  render();
});
search.addEventListener('input', () => { state.q = search.value; render(); });
storeSel.addEventListener('change', () => { state.store = storeSel.value; render(); });
discountSel.addEventListener('change', () => { state.minDiscount = Number(discountSel.value); render(); });
sortSel.addEventListener('change', () => { state.sort = sortSel.value; render(); });
window.addEventListener('hashchange', render);

buildControls();
render();
