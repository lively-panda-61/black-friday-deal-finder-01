// Pure deal math for DealHunt: discounts, savings, prices and deal signals.
// No DOM here, so the test suite can import this file directly in Node.

export const SIGNALS = {
  'new-low': {
    label: 'NEW LOW',
    blurb: 'Lowest price seen this season — a genuine record low.',
  },
  strong: {
    label: 'STRONG PRICE',
    blurb: 'A deep cut well below the usual price — a real bargain.',
  },
  routine: {
    label: 'ROUTINE DEAL',
    blurb: 'A modest cut. Worth it only if you wanted this item anyway.',
  },
};

// Whole-percent discount implied by the two prices: 40 for $149.99 off $249.99.
export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

// Saving in the same cents unit as the prices.
export function savingCents(deal) {
  return deal.usual - deal.sale;
}

// $149.99 for 14999 cents; whole dollars print without cents.
export function formatUSD(cents) {
  const dollars = cents / 100;
  return Number.isInteger(dollars)
    ? `$${dollars.toLocaleString('en-US')}`
    : `$${dollars.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function signalInfo(signal) {
  return SIGNALS[signal] ?? { label: signal.toUpperCase(), blurb: '' };
}

// A deal is shippable only when every field the site shows is present and
// the numbers add up: sale below usual, a sane discount, an https store link.
export function isValidDeal(d) {
  if (!d || typeof d !== 'object') return false;
  const text = ['id', 'product', 'store', 'category', 'url', 'signal', 'evidence', 'source', 'checkedAt'];
  for (const f of text) {
    if (typeof d[f] !== 'string' || d[f].trim() === '') return false;
  }
  if (!Number.isInteger(d.sale) || !Number.isInteger(d.usual)) return false;
  if (d.sale <= 0 || d.usual <= d.sale) return false;
  const pct = discountPct(d);
  if (pct < 5 || pct > 90) return false;
  if (!Object.hasOwn(SIGNALS, d.signal)) return false;
  try {
    const u = new URL(d.url);
    if (u.protocol !== 'https:') return false;
  } catch {
    return false;
  }
  return true;
}
