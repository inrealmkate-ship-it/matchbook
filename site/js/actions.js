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
const snapshot = (p) => ({ id: p.id, status: p.status, links: p.links.map((l) => ({ ...l })), history: [...p.history], writeOff: p.writeOff, asked: p.asked });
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
  (box.querySelector('input:checked') || box.querySelector('[value="ok"]'))?.focus();
}
// Enter confirms a dialog from anywhere in it, except on a button.
$('#dialog').addEventListener('keydown', (e) => {
  // In a message box, keys write text.
  if (e.target.matches('textarea')) return;
  // Left and right move between the buttons, up and down go back to the choices.
  const buttons = [...$('#dialog').querySelectorAll('button[value]')];
  if (buttons.length && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    e.preventDefault();
    return buttons.at(e.key === 'ArrowLeft' ? 0 : -1).focus();
  }
  const picked = $('#dialog input:checked');
  if (picked && e.target.closest('button') && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault();
    return picked.focus();
  }
  if (e.key !== 'Enter' || e.target.closest('button')) return;
  e.preventDefault();
  if (!e.repeat) $('#dialog [value="ok"]')?.click();
});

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

// A short, soft two-note chime. Made in the browser, so there is no sound file.
let audio;
function chime() {
  if (!window.AudioContext) return;
  audio = audio || new AudioContext();
  audio.resume();
  [[1318.5, 0], [1975.5, 0.08]].forEach(([pitch, delay]) => {
    const start = audio.currentTime + delay;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(0.12, start + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.5);
  });
}

// The finished payment slides up and out, the next one comes in from below.
const panelCopy = () => $('#panel .panel-scroll')?.cloneNode(true);
function slidePanel(old) {
  const next = $('#panel .panel-scroll');
  if (!old || !next || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $('#panel .leaving')?.remove();
  old.classList.add('leaving');
  old.inert = true;
  old.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  Object.assign(old.style, { top: `${next.offsetTop}px`, left: `${next.offsetLeft}px`, width: `${next.offsetWidth}px`, height: `${next.offsetHeight}px` });
  $('#panel').append(old);
  const timing = { duration: 320, easing: 'cubic-bezier(.2, .7, .2, 1)' };
  old.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 0 }], { ...timing, fill: 'forwards' }).onfinish = () => old.remove();
  next.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], timing);
}

function finishConfirm(p, prepare = () => {}) {
  const before = visibleRows().map((x) => x.id);
  const old = panelCopy();
  if (!change([p], (x) => { prepare(x); confirmed(x); }, () => `Confirmed, ${leftCount()} left`)) return;
  selectAfter(p.id, before);
  slidePanel(old);
  chime();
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
  if (difference(p) !== 0) return askAboutDifference(p);
  finishConfirm(p);
};

const writeOff = (p, reason) => {
  const link = p.links.find((l) => invoice(l.id).type === 'invoice');
  p.writeOff = { id: link.id, amount: -difference(p), reason };
  link.amount += difference(p);
};
function askAboutDifference(p) {
  const d = difference(p);
  const amount = money(Math.abs(d));
  if (d > 0) {
    return dialog(`${amount} extra`, `<p>${esc(p.payer)} paid ${money(p.amount)}, which is ${amount} more than the invoices. The extra is saved as credit for ${esc(p.payer)}.</p>`,
      'Confirm', () => finishConfirm(p));
  }
  // One group of choices, so the arrow keys reach all of them.
  const choice = (value, label, help = '', checked = false) => `<label class="choice"><input type="radio" name="missing" value="${value}" ${checked ? 'checked' : ''}><span><strong>${label}</strong>${help ? `<span class="muted small">${help}</span>` : ''}</span></label>`;
  dialog(`${amount} is missing`, `<p>${esc(p.payer)} paid ${money(p.amount)}, but the invoices add up to ${money(p.amount - d)}.</p>
    ${choice('owed', `Customer still owes ${amount}`, 'The invoice stays partly paid.', true)}
    <p class="label">Or do not collect it, and close the invoice. Why?</p>
    ${['Bank fee', 'Agreed discount', 'Rounding'].map((reason) => choice(reason, reason)).join('')}
    <p class="muted small"><kbd>↑</kbd> <kbd>↓</kbd> choose · <kbd>←</kbd> <kbd>→</kbd> buttons · <kbd>Enter</kbd> confirm · <kbd>Esc</kbd> cancel</p>`,
    'Confirm', () => {
      const value = document.querySelector('[name="missing"]:checked').value;
      finishConfirm(p, (x) => (value === 'owed' ? (x.links.find((l) => invoice(l.id).type === 'invoice').amount += d) : writeOff(x, value)));
    });
}
ACTIONS.cancel = () => { app.mode = null; render(); };

ACTIONS.reject = () => {
  const p = payment(app.selected);
  if (!p || p.status === 'done' || !p.links.length) return;
  const before = visibleRows().map((x) => x.id);
  const old = panelCopy();
  const rejected = change([p], (x) => {
    x.links = [];
    x.status = 'check';
    x.history = [{ action: 'Rejected', who: ME, when: now() }, ...x.history];
  }, () => 'Match rejected');
  if (!rejected) return select(p.id, true);
  selectAfter(p.id, before);
  slidePanel(old);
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
    return `<div class="item"><div class="item-row">${invoiceLink(i.id)}<strong>${money(i.amount)}</strong></div>
      <p class="muted small">${esc(i.customer || 'Customer invoice')} · Open ${money(openAmount(i))}</p>
      <div class="item-row">${stateBadge(i)}${paid ? '<span class="small">Already paid. Reopen it to link again.</span>' : `<button class="btn btn-ghost" data-action="add-link" data-invoice="${i.id}">Add</button>`}</div></div>`;
  }).join('') || '<p class="muted">No invoices found.</p>';
}
ACTIONS['search-invoices'] = () => { app.mode = 'search'; app.everyone = false; render(); $('#invoice-search').focus(); };
ACTIONS['search-all'] = () => { app.everyone = true; $('#results').innerHTML = searchResults($('#invoice-search').value, true); };
document.addEventListener('input', (e) => {
  if (e.target.id === 'invoice-search') $('#results').innerHTML = searchResults(e.target.value, app.everyone);
});

ACTIONS.reopen = () => dialog('Reopen this payment?', `<p>It moves back to To do. History records who reopened it.</p>${closedByYou[app.client] ? '<p>December is closed. This also reopens December.</p>' : ''}`, 'Reopen', () => {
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
    () => {
      const old = panelCopy();
      app.checked.clear();
      if (!change(ok, confirmed, () => `${ok.length} confirmed, ${leftCount()} left`)) return;
      slidePanel(old);
      chime();
    });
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
  const none = offline || !p.links.length ? 'disabled' : '';
  return `<div class="actions"><button class="btn btn-primary" data-action="confirm" ${none}>Confirm <kbd>Enter</kbd></button><button class="btn" data-action="reject" ${none}>Reject <kbd>⌫</kbd></button></div>`;
};

// The button that Enter will press is outlined.
const markAction = () => document.querySelectorAll('#panel .actions [data-action]').forEach((b) => b.classList.toggle('is-next', b.dataset.action === app.action && !b.disabled));
document.addEventListener('focusin', (e) => {
  const action = e.target.closest('#panel .actions') && e.target.dataset.action;
  if (action === 'confirm' || action === 'reject') { app.action = action; markAction(); }
});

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
  markAction();
  if (offline) document.querySelectorAll('[data-action="remove-link"], [data-action="add-link"], [data-action="search-invoices"], [data-action="bulk"]').forEach((b) => { b.disabled = true; });
};

window.addEventListener('offline', () => { offline = true; render(); });
window.addEventListener('online', () => { offline = false; render(); });
