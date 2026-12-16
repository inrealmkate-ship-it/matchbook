// Confirm, reject, add and remove invoices, reopen, undo, bulk confirm.
const undoStack = [];
const ME = 'You';
const urlState = new URLSearchParams(location.search).get('state');
let saveShouldFail = urlState === 'save-error';
let someoneElseFirst = urlState === 'conflict';
let offline = urlState === 'offline' || !navigator.onLine;

const now = () => new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const leftCount = () => mine().filter((p) => p.status !== 'done').length;
const announce = (text) => { $('#live').textContent = text; };

// A copy of the parts of a payment that actions can change, so Undo can put them back.
const snapshot = (p) => ({ id: p.id, status: p.status, links: p.links.map((l) => ({ ...l })), history: [...p.history], writeOff: p.writeOff });
const restore = (saved) => saved.forEach((s) => Object.assign(payment(s.id), s));

let toastTimer;
function toast(text, label, action) {
  const box = $('#toast');
  box.innerHTML = `<span>${esc(text)}</span>${label ? `<button class="btn">${label}</button>` : ''}`;
  box.hidden = false;
  if (label) box.querySelector('button').onclick = () => { box.hidden = true; action(); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, 8000);
  announce(text);
}

function dialog(title, bodyHtml, label, onOk) {
  const box = $('#dialog');
  box.innerHTML = `<h2>${title}</h2>${bodyHtml}<div class="dialog-actions"><button class="btn btn-ghost" value="cancel">Cancel</button>${label ? `<button class="btn btn-primary" value="ok">${label}</button>` : ''}</div>`;
  box.querySelectorAll('button[value]').forEach((b) => { b.onclick = () => { box.close(); if (b.value === 'ok') onOk(); }; });
  box.showModal();
}

// Makes a change that can be undone, then shows a message.
function change(payments, apply, message) {
  if (offline) return false;
  const saved = payments.map(snapshot);
  if (saveShouldFail) {
    saveShouldFail = false;
    toast('Could not save. The row is back to its old status.', 'Try again', () => change(payments, apply, message));
    return false;
  }
  payments.forEach(apply);
  undoStack.push(saved);
  app.mode = null;
  render();
  toast(message(), 'Undo', undo);
  return true;
}

function undo() {
  const saved = undoStack.pop();
  if (!saved) return;
  restore(saved);
  app.tab = payment(saved[0].id).status === 'done' ? 'done' : 'todo';
  app.checked.clear();
  select(saved[0].id);
  toast('Undone');
}

function selectAfter(id, before) {
  const rows = visibleRows();
  const next = before.slice(before.indexOf(id) + 1).find((x) => rows.some((p) => p.id === x)) ?? rows[0]?.id;
  if (next) select(next, true);
}

const confirmed = (p) => { p.status = 'done'; p.history = [{ action: 'Confirmed', who: ME, when: now() }, ...p.history]; };
const canConfirm = (p) => p && p.status !== 'done' && p.links.length > 0;

function finishConfirm(p, prepare = () => {}) {
  const before = visibleRows().map((x) => x.id);
  if (change([p], (x) => { prepare(x); confirmed(x); }, () => `Confirmed, ${leftCount()} left`)) selectAfter(p.id, before);
}

ACTIONS.confirm = () => {
  const p = payment(app.selected);
  if (!canConfirm(p) || offline) return;
  if (someoneElseFirst) {
    someoneElseFirst = false;
    p.status = 'done';
    p.history = [{ action: 'Confirmed', who: 'Sam Rivera', when: now() }];
    app.tab = 'done';
    render();
    return toast('Sam Rivera confirmed this a moment ago. Nothing was saved twice.');
  }
  // A difference is never accepted by accident: first choose what happens.
  if (difference(p) !== 0) { app.mode = 'choose'; render(); $('#panel [data-choice]')?.focus(); return; }
  finishConfirm(p);
};

const writeOff = (p, reason) => {
  const link = p.links.find((l) => invoice(l.id).type === 'invoice');
  p.writeOff = { id: link.id, amount: -difference(p), reason };
  link.amount += difference(p);
};
ACTIONS['accept-shortfall'] = () => { const p = payment(app.selected); finishConfirm(p, (x) => writeOff(x, 'Shortfall accepted')); };
ACTIONS['keep-open'] = () => {
  finishConfirm(payment(app.selected), (p) => { p.links.find((l) => invoice(l.id).type === 'invoice').amount += difference(p); });
};
ACTIONS['give-reason'] = () => dialog('Why is the amount different?',
  '<label class="field">Reason<select id="reason"><option>Bank fee</option><option>Agreed discount</option><option>Rounding</option></select></label>',
  'Confirm', () => { const reason = $('#reason').value; finishConfirm(payment(app.selected), (p) => writeOff(p, reason)); });
ACTIONS['keep-credit'] = () => finishConfirm(payment(app.selected));
ACTIONS.cancel = () => { app.mode = null; render(); };

ACTIONS.reject = () => {
  const p = payment(app.selected);
  if (!p || p.status === 'done' || !p.links.length) return;
  change([p], (x) => {
    x.links = [];
    x.status = 'check';
    x.history = [{ action: 'Rejected', who: ME, when: now() }, ...x.history];
  }, () => 'Match rejected');
  select(p.id, true);
};

ACTIONS['remove-link'] = (el) => {
  const p = payment(app.selected);
  change([p], (x) => {
    x.links = x.links.filter((l) => l.id !== el.dataset.invoice);
    if (!x.links.length) x.status = 'check';
  }, () => `Removed ${el.dataset.invoice}`);
};

function addLink(p, id) {
  const i = invoice(id);
  if (p.links.some((l) => l.id === id) || openAmount(i) === 0) return;
  change([p], (x) => { x.links = [...x.links, { id, amount: openAmount(i) }]; }, () => `Added ${id}`);
}
ACTIONS['add-link'] = (el) => addLink(payment(app.selected), el.dataset.invoice);

// Search the customer's open invoices first; all of them on request.
function searchResults(query, everyone) {
  const p = payment(app.selected);
  const q = query.trim().toLowerCase();
  const found = DATA.invoices.filter((i) => i.client === app.client && !p.links.some((l) => l.id === i.id)
    && (everyone || i.customer === p.payer || i.id === p.mentions)
    && (!q || `${i.id} ${i.customer || ''} ${(i.amount / 100).toFixed(2)}`.toLowerCase().includes(q)));
  return found.map((i) => {
    const paid = openAmount(i) === 0;
    return `<div class="item"><div class="item-row"><strong>${i.id}</strong><strong>${money(i.amount)}</strong></div>
      <p class="muted small">${esc(i.customer || 'Customer invoice')} · Open ${money(openAmount(i))}</p>
      <div class="item-row">${stateBadge(i)}${paid ? '<span class="small">Already paid. Reopen it to link again.</span>' : `<button class="btn btn-ghost" data-action="add-link" data-invoice="${i.id}">Add</button>`}</div></div>`;
  }).join('') || '<p class="muted">No invoices found.</p>';
}
ACTIONS['search-invoices'] = () => { app.mode = 'search'; app.everyone = false; render(); $('#invoice-search').focus(); };
ACTIONS['search-all'] = () => { app.everyone = true; $('#results').innerHTML = searchResults($('#invoice-search').value, true); };
document.addEventListener('input', (e) => {
  if (e.target.id === 'invoice-search') $('#results').innerHTML = searchResults(e.target.value, app.everyone);
});

ACTIONS.reopen = () => dialog('Reopen this payment?', '<p>It moves back to To do. History records who reopened it.</p>', 'Reopen', () => {
  const p = payment(app.selected);
  change([p], (x) => {
    x.status = x.links.length ? 'suggested' : 'check';
    if (x.writeOff) { x.links.find((l) => l.id === x.writeOff.id).amount += x.writeOff.amount; x.writeOff = undefined; }
    x.history = [{ action: 'Reopened', who: ME, when: now() }, ...x.history];
  }, () => 'Payment reopened');
});

// Bulk confirm: only Suggested matches with zero difference.
ACTIONS.bulk = () => {
  const chosen = [...app.checked].map(payment);
  const ok = chosen.filter((p) => canConfirm(p) && difference(p) === 0);
  const skipped = chosen.filter((p) => !ok.includes(p));
  const why = (p) => (!p.links.length ? 'no invoice linked' : 'the difference is not zero');
  const list = skipped.map((p) => `<li>${esc(p.payer)} ${money(p.amount)}: ${why(p)}</li>`).join('');
  const total = money(ok.reduce((s, p) => s + p.amount, 0));
  dialog(ok.length ? `Confirm ${plural(ok.length, 'payment')}?` : 'Nothing can be confirmed together',
    `${ok.length ? `<p>Total ${total}.</p>` : ''}${list ? `<p>Skipped:</p><ul>${list}</ul>` : ''}`,
    ok.length ? `Confirm ${ok.length}` : null,
    () => { app.checked.clear(); change(ok, confirmed, () => `${ok.length} confirmed, ${leftCount()} left`); });
};

document.addEventListener('change', (e) => {
  const id = e.target.dataset?.check;
  if (e.target.id === 'check-all') visibleRows().forEach((p) => app.checked[e.target.checked ? 'add' : 'delete'](p.id));
  else if (id) app.checked[e.target.checked ? 'add' : 'delete'](id);
  else return;
  render();
});

panelActions = (p) => {
  const off = offline ? 'disabled' : '';
  if (p.status === 'done') return `<div class="actions"><button class="btn" data-action="reopen" ${off}>Reopen</button></div>`;
  if (app.mode === 'choose') {
    const d = difference(p);
    const choices = d < 0
      ? `<button class="btn" data-choice data-action="keep-open">Keep ${money(-d)} open on the invoice</button><button class="btn" data-action="give-reason">Give a reason</button>`
      : `<button class="btn" data-choice data-action="keep-credit">Keep ${money(d)} as unused credit and confirm</button>`;
    return `<p class="muted small">Not confirmed yet. Choose what happens to the ${money(Math.abs(d))}.</p><div class="choices">${choices}<button class="btn btn-ghost" data-action="cancel">Cancel</button></div>`;
  }
  const accept = difference(p) < 0 && p.links.length ? `<button class="btn" data-action="accept-shortfall" ${off}>Accept ${money(-difference(p))} shortfall</button>` : '';
  const none = offline || !p.links.length ? 'disabled' : '';
  return `${accept}<div class="actions"><button class="btn btn-primary" data-action="confirm" ${none}>Confirm</button><button class="btn" data-action="reject" ${none}>Reject</button></div>`;
};

// Adds the parts that only exist once actions work: search, bulk bar, offline lock.
const drawPanelAndList = render;
render = () => {
  drawPanelAndList();
  const p = payment(app.selected);
  if (p && app.mode === 'search') {
    $('#panel').innerHTML = `<div class="panel-scroll"><p class="amount">${money(p.amount)}</p><h3>${esc(p.payer)}</h3><p class="muted">${longDay(p.date)} · ${esc(p.note)}</p>
      <label class="field">Add invoice<input id="invoice-search" type="search" placeholder="Number, customer or amount"></label>
      <div id="results">${searchResults('', app.everyone)}</div>
      <button class="btn btn-ghost" data-action="search-all">Search all open invoices</button></div>
      <div class="actions"><button class="btn" data-action="cancel">Close</button></div>`;
  }
  $('#bulk').hidden = !app.checked.size;
  $('#filters').hidden = app.checked.size > 0;
  $('#bulk-count').textContent = `${app.checked.size} selected`;
  const ids = visibleRows().map((x) => x.id);
  const picked = ids.filter((id) => app.checked.has(id)).length;
  $('#check-all').checked = picked > 0 && picked === ids.length;
  $('#check-all').indeterminate = picked > 0 && picked < ids.length;
  $('#check-all').disabled = app.tab === 'done';
  $('#offline').hidden = !offline;
  if (offline) document.querySelectorAll('[data-action="remove-link"], [data-action="add-link"], [data-action="search-invoices"], [data-action="bulk"]').forEach((b) => { b.disabled = true; });
};

window.addEventListener('offline', () => { offline = true; render(); });
window.addEventListener('online', () => { offline = false; render(); });
