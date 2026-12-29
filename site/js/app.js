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

// What an invoice still needed when this payment came in.
function dueFor(p, i) {
  if (p.status !== 'done') return openAmount(i);
  const earlier = paymentsFor(i.id).filter((o) => o.status === 'done' && o.id !== p.id && o.date < p.date);
  return i.amount - earlier.reduce((sum, o) => sum + o.links.find((l) => l.id === i.id).amount, 0);
}

// An invoice number that opens its document.
const invoiceLink = (id) => `<button type="button" class="invoice-link" data-action="view-invoice" data-invoice="${id}" aria-haspopup="dialog">${id}</button>`;

// One line of the sum. Every amount sits in the same right-hand column.
function sumRow(i, amount, action, extra = '') {
  const before = i.type !== 'credit' && amount !== i.amount ? ` · ${money(i.amount - amount)} of ${money(i.amount)} paid before` : '';
  return `<div class="sum-row">
    <span>${invoiceLink(i.id)}<span class="muted small">${i.type === 'credit' ? 'Credit note' : 'Issued'} ${day(i.date)}${before}</span>${extra}</span>
    <span class="value"><strong>${money(amount)}</strong>${action}</span></div>`;
}

const receivedRow = (p) => `<div class="sum-row received"><span>Money received</span><span class="amount">${money(p.amount)}</span></div>`;

// Received, then each invoice, then what is left. Readable at one glance.
function sumHtml(p) {
  const rows = p.links.map((link) => {
    const i = invoice(link.id);
    const due = dueFor(p, i);
    const remove = p.status === 'done' ? '' : `<button class="remove" data-action="remove-link" data-invoice="${i.id}" aria-label="Remove ${i.id}">Remove</button>`;
    return sumRow(i, due, remove, p.status === 'done' ? stateBadge(i) : '');
  }).join('');
  const due = p.links.reduce((sum, l) => sum + dueFor(p, invoice(l.id)), 0);
  const total = p.links.length > 1 ? `<div class="sum-row total"><span>Invoices total</span><span class="value"><strong>${money(due)}</strong></span></div>` : '';
  return `<div class="sum">${receivedRow(p)}${rows}${total}${resultHtml(p, p.amount + (p.writeOff?.amount || 0) - due)}</div>`;
}

function resultHtml(p, balance) {
  const done = p.status === 'done';
  let kind = '', title = '✓ Match', value = '', help = '';
  if (balance < 0) {
    const first = p.links.find((l) => invoice(l.id).type === 'invoice');
    kind = 'short';
    title = done ? 'Left after this payment' : 'Still owed';
    value = money(-balance);
    if (!done) help = difference(p) < 0 ? 'Confirm to choose what happens' : `${first.id} stays partly paid`;
  } else if (balance > 0) {
    kind = 'extra';
    title = 'Extra';
    value = money(balance);
    help = done ? `Saved as credit for ${esc(p.payer)}` : 'Saved as credit when you confirm';
  } else if (p.writeOff) {
    title = '✓ Closed';
    help = `${money(p.writeOff.amount)} not collected: ${p.writeOff.reason.toLowerCase()}`;
  }
  return `<div class="difference ${kind}" role="status"><div class="item-row"><strong>${title}</strong><strong>${value}</strong></div>${help ? `<span class="small">${help}</span>` : ''}</div>`;
}

// Marks the invoice issued first, when the dates differ.
function olderLabel(ids, id) {
  const dates = ids.map((x) => invoice(x).date);
  const first = [...dates].sort()[0];
  if (invoice(id).date !== first || dates.every((d) => d === first)) return '';
  return `<span class="badge">${ids.length > 2 ? 'Oldest' : 'Older'}</span>`;
}

// Earlier payments for the same invoices.
function paidLines(p) {
  return p.links.filter((l) => invoice(l.id).type === 'invoice').map((link) => paymentsFor(link.id)
    .filter((o) => o.id !== p.id && o.status === 'done')
    .map((o) => `<p class="muted small">${link.id} was also paid by ${esc(o.payer)}, ${day(o.date)}: ${money(o.links.find((x) => x.id === link.id).amount)}</p>`).join('')).join('');
}

const notice = (text) => `<p class="notice" role="note">${text}</p>`;
const historyHtml = (p) => p.history.map((h) => `<p>${esc(h.action)} by ${esc(h.who)}<br><span class="muted small">${h.when}</span></p>`).join('');

// Buttons under the panel. actions.js replaces this with working ones.
let panelActions = () => '';

function panelHtml(p) {
  const blocked = blockedInvoice(p);
  let body = creditNotice(p);
  if (isDuplicate(p)) body += notice('Possible duplicate: same payer, amount and date as another payment.');
  if (blocked) body += notice(`Invoice ${blocked.id} is already paid. This payment still needs a match.`);
  body += `<div><h3>${esc(p.payer)}</h3><p class="muted">${longDay(p.date)} · ${esc(p.note)}</p></div>`;
  // The invoice can be made out to another name than the one that paid.
  const other = p.links.map((l) => invoice(l.id).customer).find((name) => name && name !== p.payer);
  if (other) body += notice(`The invoice is for ${esc(other)}, but ${esc(p.payer)} paid.`);
  const addButton = (id) => `<button class="btn" data-action="add-link" data-invoice="${id}" aria-label="Add ${id}">Add</button>`;
  if (p.links.length) {
    body += sumHtml(p) + paidLines(p);
  } else if (p.candidates) {
    body += `<div class="sum">${receivedRow(p)}<p class="label">${p.candidates.length} possible invoices. None selected</p>${p.candidates.map((id) => sumRow(invoice(id), openAmount(invoice(id)), addButton(id), olderLabel(p.candidates, id))).join('')}</div>`;
    if (p.status !== 'done') {
      if (p.asked) body += notice(`Message to ${esc(p.payer)} copied ${p.asked}. Waiting for answer.`);
      body += `<button class="btn" data-action="ask-customer">${p.asked ? 'Copy again' : 'Ask customer'}</button>`;
    }
  } else if (blocked) {
    const by = paymentsFor(blocked.id).find((o) => o.status === 'done');
    body += `<div class="sum">${receivedRow(p)}${sumRow(blocked, blocked.amount, '', stateBadge(blocked))}</div>
      <button class="btn btn-ghost" data-action="open-payment" data-id="${by.id}">View the payment that paid it</button>`;
  } else {
    body += `<div class="sum">${receivedRow(p)}</div><div class="empty"><h3>No invoice found</h3><p class="muted">No open invoice fits this payment.</p></div>`;
  }
  // Only useful while part of the payment has no invoice.
  if (p.status !== 'done' && difference(p) > 0) body += '<button class="btn btn-ghost" data-action="search-invoices">＋ Add invoice</button>';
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
