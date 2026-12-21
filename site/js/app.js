// State, calculations and drawing the screen. Later files add actions on top.
const app = { client: 'juniper', tab: 'todo', selected: 'p1', checked: new Set(), mode: null, action: 'confirm' };
const ACTIONS = {};

const $ = (selector) => document.querySelector(selector);
const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const money = (cents) => (cents < 0 ? '−' : '') + '€' + (Math.abs(cents) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
const day = (iso) => new Date(iso + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const longDay = (iso) => day(iso) + ' ' + iso.slice(0, 4);
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

const invoice = (id) => DATA.invoices.find((i) => i.id === id);
const payment = (id) => DATA.payments.find((p) => p.id === id);
const mine = () => DATA.payments.filter((p) => p.client === app.client && p.amount > 0);
const paymentsFor = (invoiceId) => DATA.payments.filter((p) => p.links.some((l) => l.id === invoiceId));
const paidOn = (invoiceId) => paymentsFor(invoiceId).filter((p) => p.status === 'done')
  .reduce((sum, p) => sum + p.links.find((l) => l.id === invoiceId).amount + (p.writeOff?.id === invoiceId ? p.writeOff.amount : 0), 0);
const openAmount = (i) => i.amount - paidOn(i.id);

function invoiceState(i) {
  const paid = paidOn(i.id);
  if (!paid) return 'Not paid';
  if (paid < i.amount) return 'Partly paid';
  return paid > i.amount ? 'Overpaid' : 'Paid';
}

// Difference = payment amount minus the linked amounts.
const difference = (p) => p.amount - p.links.reduce((sum, l) => sum + l.amount, 0);
// Count each payer + amount + date once per redraw, so long lists stay fast.
let repeats = new Map();
const sameKey = (p) => `${p.payer}|${p.amount}|${p.date}`;
function countRepeats() {
  repeats = new Map();
  mine().filter((p) => p.status !== 'done').forEach((p) => repeats.set(sameKey(p), (repeats.get(sameKey(p)) || 0) + 1));
}
const isDuplicate = (p) => p.status !== 'done' && repeats.get(sameKey(p)) > 1;
// Money paid above the linked invoices stays as credit for that payer.
const extraOf = (p) => (p.status === 'done' && p.links.length ? Math.max(0, difference(p)) : 0);
const creditFor = (payer, client) => DATA.payments.filter((p) => p.payer === payer && p.client === client).reduce((sum, p) => sum + extraOf(p), 0);
const creditNotice = (p) => {
  const credit = p.status === 'done' ? 0 : creditFor(p.payer, p.client);
  return credit ? notice(`${esc(p.payer)} has ${money(credit)} unused credit from an earlier payment.`) : '';
};
const blockedInvoice = (p) => (p.status !== 'done' && !p.links.length && p.mentions && openAmount(invoice(p.mentions)) <= 0 ? invoice(p.mentions) : null);

// Default order: Suggested match first, then To check by largest amount.
function defaultOrder(a, b) {
  if (a.status !== b.status) return a.status === 'suggested' ? -1 : 1;
  return a.status === 'check' ? b.amount - a.amount : 0;
}
let visibleRows = () => {
  const rows = mine().filter((p) => (p.status === 'done') === (app.tab === 'done'));
  return app.tab === 'todo' ? rows.sort(defaultOrder) : rows.sort((a, b) => b.date.localeCompare(a.date));
};

const STATUS = { suggested: 'Suggested match', check: 'To check', done: 'Done' };
const statusBadge = (s) => `<span class="badge badge-${s}">${STATUS[s]}</span>`;
const stateBadge = (i) => `<span class="badge ${{ 'Partly paid': 'badge-partly', Paid: 'badge-paid' }[invoiceState(i)] || ''}">${invoiceState(i)}</span>`;
const WARN = '<svg class="icon warn" viewBox="0 0 16 16" role="img" aria-label="Possible duplicate"><path d="M8 2 1.5 13.5h13zM8 6.5v3M8 11.6v.1"/></svg>';

function linkedLabel(p) {
  if (!p.links.length) return 'No invoice';
  const credits = p.links.filter((l) => invoice(l.id).type === 'credit').length;
  return plural(p.links.length - credits, 'invoice') + (credits ? `, ${plural(credits, 'credit note')}` : '');
}

function rowHtml(p) {
  return `<tr data-id="${p.id}" aria-selected="${p.id === app.selected}" tabindex="${p.id === app.selected ? 0 : -1}">
    <td><input type="checkbox" data-check="${p.id}" ${app.checked.has(p.id) ? 'checked' : ''} aria-label="Select ${esc(p.payer)}, ${money(p.amount)}"></td>
    <td class="c-date">${day(p.date)}<span class="sub">${p.date.slice(0, 4)}</span></td>
    <td class="payer" title="${isDuplicate(p) ? 'Possible duplicate' : esc(p.payer)}">${isDuplicate(p) ? WARN : ''}${esc(p.payer)}</td>
    <td class="c-note muted">${esc(p.note)}</td>
    <td class="num">${money(p.amount)}</td>
    <td class="c-status">${statusBadge(p.status)}</td>
    <td class="c-linked">${linkedLabel(p)}<span class="sub">${p.links.map((l) => l.id).join(', ')}</span></td>
  </tr>`;
}

function itemHtml(p, link) {
  const i = invoice(link.id);
  const remove = p.status === 'done' ? '' : `<button class="btn btn-ghost" data-action="remove-link" data-invoice="${i.id}">Remove</button>`;
  const details = i.type === 'credit' ? `Issued ${day(i.date)}` : `Issued ${day(i.date)} · Open ${money(openAmount(i))}`;
  return `<div class="item">
    <div class="item-row"><strong>${i.id}</strong><strong>${money(i.amount)}</strong></div>
    <p class="muted small">${details}</p>
    <div class="item-row">${i.type === 'credit' ? '<span class="badge">Credit note</span>' : p.status === 'done' ? stateBadge(i) : afterBadge(p, link)}${remove}</div>
  </div>`;
}

// What happens to the invoice if this payment is confirmed.
function afterBadge(p, link) {
  const i = invoice(link.id);
  const first = p.links.find((l) => invoice(l.id).type === 'invoice') === link;
  const short = first ? Math.min(0, difference(p)) : 0;
  if (short) return `<span class="badge badge-partly">${money(-short)} short</span>`;
  const left = i.amount - paidOn(i.id) - link.amount;
  return left > 0 ? `<span class="badge badge-partly">Partly paid after you confirm, ${money(left)} left</span>` : '<span class="badge badge-paid">Paid after you confirm</span>';
}

// Earlier payments for the same invoices.
function paidLines(p) {
  return p.links.filter((l) => invoice(l.id).type === 'invoice').map((link) => paymentsFor(link.id)
    .filter((o) => o.id !== p.id && o.status === 'done')
    .map((o) => `<p class="muted small">${link.id} was also paid by ${esc(o.payer)}, ${day(o.date)}: ${money(o.links.find((x) => x.id === link.id).amount)}</p>`).join('')).join('');
}

function differenceHtml(p) {
  if (!p.links.length) return '';
  const d = difference(p);
  const extra = p.status === 'done' ? `Saved as credit for ${esc(p.payer)}` : `${money(d)} extra. Saved as credit when you confirm`;
  const same = p.writeOff ? `${money(p.writeOff.amount)} not collected: ${p.writeOff.reason.toLowerCase()}` : 'Amounts match';
  const [kind, help] = d < 0 ? ['short', `${money(-d)} short`] : d > 0 ? ['extra', extra] : ['', same];
  return `<div class="difference ${kind}"><div class="item-row"><strong>Difference</strong><strong>${money(Math.abs(d))}</strong></div><span class="small">${help}</span></div>`;
}

const notice = (text) => `<p class="notice" role="note">${text}</p>`;
const historyHtml = (p) => p.history.map((h) => `<p>${h.action} by ${esc(h.who)}<br><span class="muted small">${h.when}</span></p>`).join('');

// Buttons under the panel. actions.js replaces this with working ones.
let panelActions = () => '';

function panelHtml(p) {
  const blocked = blockedInvoice(p);
  let body = creditNotice(p);
  if (isDuplicate(p)) body += notice('Possible duplicate: same payer, amount and date as another payment.');
  if (blocked) body += notice(`Invoice ${blocked.id} is already paid. This payment still needs a match.`);
  body += `<p class="amount">${money(p.amount)}</p>
    <h3>${esc(p.payer)}</h3><p class="muted">${longDay(p.date)} · ${esc(p.note)}</p>`;
  // The invoice can be made out to another name than the one that paid.
  const other = p.links.map((l) => invoice(l.id).customer).find((name) => name && name !== p.payer);
  if (other) body += notice(`The invoice is for ${esc(other)}, but ${esc(p.payer)} paid.`);
  if (p.links.length) {
    body += `<p class="label">Linked items</p>${p.links.map((l) => itemHtml(p, l)).join('')}${paidLines(p)}`;
  } else if (p.candidates) {
    body += `<p class="label">${p.candidates.length} possible invoices. None selected</p>` + p.candidates.map((id) => {
      const i = invoice(id);
      return `<div class="item"><div class="item-row"><strong>${id}</strong><strong>${money(i.amount)}</strong></div>
        <p class="muted small">Issued ${day(i.date)} · Open ${money(openAmount(i))}</p>
        <div class="item-row">${stateBadge(i)}<button class="btn btn-ghost" data-action="add-link" data-invoice="${id}">Add</button></div></div>`;
    }).join('');
  } else if (blocked) {
    const by = paymentsFor(blocked.id).find((o) => o.status === 'done');
    body += `<div class="item"><div class="item-row"><strong>${blocked.id}</strong><strong>${money(blocked.amount)}</strong></div>
      <p class="muted small">Issued ${day(blocked.date)} · Open ${money(0)}</p>${stateBadge(blocked)}</div>
      <button class="btn btn-ghost" data-action="open-payment" data-id="${by.id}">View the payment that paid it</button>`;
  } else {
    body += '<div class="empty"><h3>No invoice found</h3><p class="muted">No open invoice fits this payment.</p></div>';
  }
  // Only useful while part of the payment has no invoice.
  if (p.status !== 'done' && difference(p) > 0) body += '<button class="btn btn-ghost" data-action="search-invoices">＋ Add invoice</button>';
  body += differenceHtml(p);
  if (p.reason && p.links.length) body += `<p class="muted">ⓘ ${esc(p.reason)}</p>`;
  body += historyHtml(p);
  return `<div class="panel-scroll">${body}</div>${panelActions(p)}`;
}

let drawRows = (rows) => { $('#rows').innerHTML = rows.map(rowHtml).join(''); };

let render = () => {
  countRepeats();
  const rows = visibleRows();
  if (!rows.some((p) => p.id === app.selected)) app.selected = rows[0]?.id ?? null;
  drawRows(rows);
  const done = mine().filter((p) => p.status === 'done').length;
  $('#count-todo').textContent = mine().length - done;
  $('#count-done').textContent = done;
  document.querySelectorAll('[role="tab"]').forEach((t) => t.setAttribute('aria-selected', t.dataset.tab === app.tab));
  const current = payment(app.selected);
  $('#panel').innerHTML = current ? panelHtml(current) : '';
  $('#panel').hidden = !current;
};

function select(id, focus) {
  app.selected = id;
  app.mode = null;
  app.action = 'confirm';
  render();
  const row = document.querySelector(`tr[data-id="${id}"]`);
  row?.scrollIntoView({ block: 'nearest' });
  if (focus) row?.focus({ preventScroll: true });
}

ACTIONS.tab = (el) => { app.tab = el.dataset.tab; app.checked.clear(); app.mode = null; render(); };
ACTIONS['open-payment'] = (el) => { app.tab = 'done'; select(el.dataset.id); };

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (target) return ACTIONS[target.dataset.action]?.(target, event);
  const row = event.target.closest('tr[data-id]');
  if (row && !event.target.matches('input')) select(row.dataset.id, true);
});
