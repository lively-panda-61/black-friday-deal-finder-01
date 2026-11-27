// Rendering for DealHunt: deal cards, the list view and the detail view.
// Produces plain HTML strings; main.js drops them into the page. No network
// calls here — everything shown comes from the local deal data.

import { discountPct, savingCents, formatUSD, signalInfo } from './dealmath.js';

export function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// One deal card: product, store, both prices, discount, saving, the honest
// signal with its evidence, check time + source, and the store link.
export function dealCard(d) {
  const pct = discountPct(d);
  const info = signalInfo(d.signal);
  return `<article class="card signal-${d.signal}" data-id="${escapeHtml(d.id)}">
    <div class="card-top">
      <span class="badge">${info.label}</span>
      <span class="store">${escapeHtml(d.store)}</span>
    </div>
    <h3 class="product"><a href="#/deal/${escapeHtml(d.id)}">${escapeHtml(d.product)}</a></h3>
    <p class="category">${escapeHtml(d.category)}</p>
    <div class="prices">
      <span class="sale">${formatUSD(d.sale)}</span>
      <span class="usual"><s>${formatUSD(d.usual)}</s></span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="saving">You save ${formatUSD(savingCents(d))}</p>
    <p class="evidence">${escapeHtml(d.evidence)}</p>
    ${d.note ? `<p class="note">${escapeHtml(d.note)}</p>` : ''}
    <p class="checked">Checked ${escapeHtml(d.checkedAt)} · ${escapeHtml(d.source)}</p>
    <div class="card-actions">
      <a class="btn-store" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} ↗</a>
      <a class="btn-detail" href="#/deal/${escapeHtml(d.id)}">Details</a>
    </div>
  </article>`;
}

export function renderList(deals) {
  if (deals.length === 0) {
    return `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return `<div class="grid">${deals.map(dealCard).join('')}</div>`;
}

// Full detail page for one deal: price breakdown, signal reasoning, source.
export function renderDetail(d) {
  const pct = discountPct(d);
  const info = signalInfo(d.signal);
  return `<div class="detail">
    <p class="back"><a href="#/">← All deals</a></p>
    <div class="detail-head">
      <span class="badge">${info.label}</span>
      <span class="store">${escapeHtml(d.store)}</span>
      <span class="category">${escapeHtml(d.category)}</span>
    </div>
    <h2>${escapeHtml(d.product)}</h2>
    <div class="detail-prices">
      <div><span class="k">Sale price</span><strong class="sale big">${formatUSD(d.sale)}</strong></div>
      <div><span class="k">Usual price</span><strong><s>${formatUSD(d.usual)}</s></strong></div>
      <div><span class="k">Discount</span><strong>−${pct}%</strong></div>
      <div><span class="k">You save</span><strong>${formatUSD(savingCents(d))}</strong></div>
    </div>
    <h3>Is it really a deal?</h3>
    <p class="verdict"><strong>${info.label}:</strong> ${info.blurb}</p>
    <p class="evidence">${escapeHtml(d.evidence)}</p>
    ${d.note ? `<p class="note">${escapeHtml(d.note)}</p>` : ''}
    <h3>Where this price was checked</h3>
    <p class="checked">Price read ${escapeHtml(d.checkedAt)} from ${escapeHtml(d.source)}. The link below opens the store’s own page for this exact product — prices can change after the check time, so the store page is the final word.</p>
    <div class="card-actions">
      <a class="btn-store" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} ↗</a>
      <a class="btn-detail" href="#/">Back to all deals</a>
    </div>
  </div>`;
}
