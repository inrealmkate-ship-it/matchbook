// Expanded view: invoice on the left, payment and comparison on the right.
let zoom = 1;
let shownInvoice = null;
let listScroll = 0;
let pdfReady = false;

function paperHtml(i) {
  if (urlState === 'pdf-loading' || !pdfReady) return `<div class="paper loading" aria-label="Loading preview">${'<i></i>'.repeat(6)}</div>`;
  if (!i || i.pdf === 'missing') return '<div class="paper unavailable"><strong>Preview not available</strong><span class="muted">The details on the right are still correct.</span></div>';
  const client = DATA.clients.find((c) => c.id === i.client).name;
  const p = paymentsFor(i.id)[0] || payment(app.selected);
  return `<div class="paper"><p class="muted small">${client}</p><h2>${i.type === 'credit' ? 'Credit note' : 'Invoice'} ${i.id}</h2>
    <p>Date: ${longDay(i.date)}<br>Customer: ${esc(i.customer || p.payer)}</p>
    <table><tr><th>Description</th><th>Amount</th></tr><tr><td>Goods and services</td><td>${money(i.amount)}</td></tr></table>
    <p class="total">Total ${money(i.amount)}</p></div>`;
}

function compareHtml(p, ids) {
  const items = ids.map(invoice);
  const total = items.reduce((s, i) => s + (p.links.find((l) => l.id === i.id)?.amount ?? i.amount), 0);
  const customer = items[0]?.customer || p.payer;
  const inNote = items.filter((i) => p.note.toUpperCase().replace('INVOICE ', 'INV-').includes(i.id)).map((i) => i.id);
  const rows = [
    ['Amount', money(p.amount), items.length ? money(total) : '—', items.length && total === p.amount],
    ['Date', longDay(p.date), [...new Set(items.map((i) => longDay(i.date)))].join(', ') || '—', items.length && items.every((i) => i.date <= p.date), ['After invoice', 'Before invoice']],
    ['Payer name', p.payer, items.length ? customer : '—', items.length && customer === p.payer],
    ['Invoice number', inNote.join(', ') || 'Not in the note', ids.join(', ') || '—', ids.length && inNote.length === ids.length],
  ];
  return `<table class="compare"><thead><tr><th>Field</th><th>Payment</th><th>Invoice</th><th>Result</th></tr></thead><tbody>${rows.map(([field, a, b, same, words = ['Same', 'Different']]) =>
    `<tr><th scope="row">${field}</th><td>${esc(a)}</td><td>${esc(b)}</td><td class="${same ? 'same' : 'different'}">${same ? `✓ ${words[0]}` : `⚠ ${words[1]}`}</td></tr>`).join('')}</tbody></table>`;
}

function drawExpanded() {
  const p = payment(app.selected);
  if (!p) return ACTIONS.collapse();
  const ids = p.links.length ? p.links.map((l) => l.id) : p.candidates || (p.mentions ? [p.mentions] : []);
  if (!ids.includes(shownInvoice)) shownInvoice = ids[0] ?? null;
  const rows = visibleRows();
  const at = rows.findIndex((x) => x.id === p.id);
  const tabs = ids.length > 1 ? `<div class="tabs" role="tablist">${ids.map((id) => `<button class="tab" role="tab" aria-selected="${id === shownInvoice}" data-action="show-invoice" data-invoice="${id}">${id}</button>`).join('')}</div>` : '';
  $('#expanded').innerHTML = `
    <section class="viewer" aria-label="Invoice">${tabs}
      <div class="zoom"><button class="btn" data-action="zoom" data-step="-0.2" aria-label="Zoom out">−</button><span>${Math.round(zoom * 100)}%</span><button class="btn" data-action="zoom" data-step="0.2" aria-label="Zoom in">+</button></div>
      <div class="sheet"><div style="zoom:${zoom}">${paperHtml(shownInvoice && invoice(shownInvoice))}</div></div>
    </section>
    <aside class="panel" aria-label="Payment details">
      <div class="nav"><button class="btn" data-action="step" data-step="-1" aria-label="Previous payment" ${at <= 0 ? 'disabled' : ''}>‹</button><button class="btn" data-action="step" data-step="1" aria-label="Next payment" ${at >= rows.length - 1 ? 'disabled' : ''}>›</button>
        <span class="muted small">Payment ${at + 1} of ${rows.length} in ${app.tab === 'done' ? 'Done' : 'To do'}</span><button class="btn" data-action="collapse">✕ Close (Esc)</button></div>
      <div class="panel-scroll">
        <div class="panel-head"><p class="amount">${money(p.amount)}</p><h3>${esc(p.payer)}</h3></div>
        <p class="muted">${longDay(p.date)} · ${esc(p.note)}</p>
        ${compareHtml(p, p.links.length ? ids : p.mentions ? [p.mentions] : [])}
        ${p.links.length ? `<p class="label">Linked items</p>${p.links.map((l) => itemHtml(p, l)).join('')}${paidLines(p)}` : '<p class="muted">No invoice linked. Close this view to add one.</p>'}
        ${differenceHtml(p)}
        ${p.reason && p.links.length ? `<p class="muted">ⓘ ${esc(p.reason)}</p>` : ''}
        ${historyHtml(p)}
      </div>
      ${panelActions(p)}
    </aside>`;
}

function loadPdf() {
  pdfReady = false;
  setTimeout(() => { pdfReady = true; if (app.expanded) drawExpanded(); }, 500);
}

ACTIONS.expand = () => {
  if (app.expanded) return ACTIONS.collapse();
  if (!app.selected) return;
  listScroll = $('.list').scrollTop;
  app.expanded = true;
  zoom = 1;
  loadPdf();
  render();
  $('#expanded [data-action="collapse"]').focus();
};
ACTIONS.collapse = () => {
  app.expanded = false;
  render();
  $('.list').scrollTop = listScroll;
  document.querySelector(`tr[data-id="${app.selected}"]`)?.focus({ preventScroll: true });
};
ACTIONS.step = (el) => { move(Number(el.dataset.step)); loadPdf(); drawExpanded(); };
ACTIONS['show-invoice'] = (el) => { shownInvoice = el.dataset.invoice; loadPdf(); drawExpanded(); };
ACTIONS.zoom = (el) => { zoom = Math.min(2, Math.max(0.6, zoom + Number(el.dataset.step))); drawExpanded(); };

const drawList = render;
render = () => {
  drawList();
  $('.body').hidden = !!app.expanded;
  $('#expanded').hidden = !app.expanded;
  if (app.expanded) drawExpanded();
};
