// Side menu, pages, table footer with pages, columns and export.
app.page = ['invoices', 'clients'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'queue';
app.sheet = 1; // page of the payment table
app.perPage = 25;
const hiddenColumns = new Set();
const COLUMNS = { date: 'Date', note: 'Note', status: 'Status', linked: 'Linked' };

// Remember the menu choice. Storage can be blocked, so failing is fine.
const remember = (value) => { try { localStorage.setItem('matchbook.menu', value); } catch { /* not saved */ } };
try { document.body.classList.toggle('menu-closed', localStorage.getItem('matchbook.menu') === 'closed'); } catch { /* use the default */ }
const narrow = () => matchMedia('(max-width: 900px)').matches;

ACTIONS.menu = () => {
  if (narrow()) document.body.classList.toggle('menu-open');
  else remember(document.body.classList.toggle('menu-closed') ? 'closed' : 'open');
};
ACTIONS['close-menu'] = () => document.body.classList.remove('menu-open');
ACTIONS.go = (el) => {
  app.page = el.dataset.page;
  app.expanded = false;
  app.mode = null;
  history.replaceState(null, '', app.page === 'queue' ? location.pathname + location.search : '#' + app.page);
  document.body.classList.remove('menu-open');
  render();
};
ACTIONS['open-client'] = (el) => { ACTIONS['pick-client'](el); ACTIONS.go({ dataset: { page: 'queue' } }); };

/* ---------- Table pages ---------- */
let allRows = [];
let lastSelected = null;
let lastList = '';
drawRows = (rows) => {
  allRows = rows;
  // A new tab, client, filter or sort starts again on the first page.
  const list = JSON.stringify([app.client, app.tab, filters, sort, search()]);
  if (list !== lastList) { app.sheet = 1; lastSelected = null; lastList = list; }
  // When the selection moves, show the page it is on.
  if (app.selected !== lastSelected) {
    const at = rows.findIndex((p) => p.id === app.selected);
    if (at >= 0) app.sheet = Math.floor(at / app.perPage) + 1;
    lastSelected = app.selected;
  }
  app.sheet = Math.min(app.sheet, Math.max(1, Math.ceil(rows.length / app.perPage)));
  const start = (app.sheet - 1) * app.perPage;
  $('#rows').innerHTML = rows.slice(start, start + app.perPage).map(rowHtml).join('');
};

// First, last and the pages next to the current one; "…" for the rest.
function pageNumbers(current, last) {
  const wanted = [1, current - 1, current, current + 1, last].filter((n) => n >= 1 && n <= last);
  const list = [...new Set(wanted)];
  return list.flatMap((n, i) => (i && n - list[i - 1] > 1 ? ['…', n] : [n]));
}

function footHtml() {
  const last = Math.max(1, Math.ceil(allRows.length / app.perPage));
  const start = (app.sheet - 1) * app.perPage;
  const button = (label, sheet, name, off) => `<button type="button" class="sheet-button" data-action="sheet" data-sheet="${sheet}" aria-label="${name}" ${sheet === app.sheet && !off ? 'aria-current="page"' : ''} ${off ? 'disabled' : ''}>${label}</button>`;
  return `<div class="total"><span>Total</span><span>${money(allRows.reduce((s, p) => s + p.amount, 0))}</span></div>
    <div class="pager"><span class="muted small">${start + 1}-${Math.min(start + app.perPage, allRows.length)} of ${allRows.length}</span>
    <nav aria-label="Table pages">${button('‹', app.sheet - 1, 'Previous page', app.sheet === 1)}${pageNumbers(app.sheet, last).map((n) => (n === '…' ? '<span>…</span>' : button(n, n, `Page ${n}`))).join('')}${button('›', app.sheet + 1, 'Next page', app.sheet === last)}</nav>
    <label class="muted small">Rows per page <select id="per-page">${[10, 25, 50].map((n) => `<option ${n === app.perPage ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
}

ACTIONS.sheet = (el) => {
  app.sheet = Number(el.dataset.sheet);
  // Select the first row of the new page, so the panel matches what is on screen.
  const first = allRows[(app.sheet - 1) * app.perPage];
  if (first) select(first.id);
  $('.list').scrollTop = 0;
};

/* ---------- Columns and export ---------- */
ACTIONS.columns = () => {
  const menu = $('#columns-menu');
  menu.hidden = !menu.hidden;
  $('[data-action="columns"]').setAttribute('aria-expanded', !menu.hidden);
};
document.addEventListener('mousedown', (e) => { if (!e.target.closest('.columns-box')) $('#columns-menu').hidden = true; });

// A cell that starts with = + - or @ could run as a formula in a spreadsheet.
const csvCell = (value) => `"${String(value).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
ACTIONS.export = () => {
  const rows = [['Date', 'Payer', 'Note', 'Amount (EUR)', 'Status', 'Linked'],
    ...visibleRows().map((p) => [p.date, p.payer, p.note, (p.amount / 100).toFixed(2), STATUS[p.status], p.links.map((l) => l.id).join(' ')])];
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv' }));
  link.download = `matchbook-${app.client}-${app.tab}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
  toast(`Exported ${plural(rows.length - 1, 'payment')}`);
};

/* ---------- Invoices and Clients pages ---------- */
const clientName = (id) => DATA.clients.find((c) => c.id === id).name;
const tableHtml = (head, rows, total) => `<p class="small">Total: ${total}</p><div class="table-card"><div class="list"><table class="payments plain">
  <thead><tr>${head.map(([label, cls]) => `<th class="${cls || ''}">${label}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div></div>`;

function invoicesHtml() {
  const rows = [...DATA.invoices].sort((a, b) => b.date.localeCompare(a.date)).map((i) => {
    const credit = i.type === 'credit';
    const customer = i.customer || paymentsFor(i.id)[0]?.payer || '—';
    return `<tr><td class="payer">${i.id}</td><td>${clientName(i.client)}</td><td>${esc(customer)}</td><td>${longDay(i.date)}</td><td class="num">${money(i.amount)}</td><td class="num">${credit ? '—' : money(openAmount(i))}</td><td>${credit ? '<span class="badge">Credit note</span>' : stateBadge(i)}</td></tr>`;
  });
  return tableHtml([['Invoice'], ['Client'], ['Customer'], ['Issued'], ['Amount', 'num'], ['Open', 'num'], ['State']], rows, `${rows.length} items`);
}

function clientsHtml() {
  const rows = DATA.clients.map((c) => {
    const payments = DATA.payments.filter((p) => p.client === c.id && p.amount > 0);
    const open = DATA.invoices.filter((i) => i.client === c.id && i.type === 'invoice' && openAmount(i) > 0);
    const done = payments.filter((p) => p.status === 'done').length;
    return `<tr><td class="payer"><button type="button" class="link" data-action="open-client" data-id="${c.id}">${c.name}</button></td><td class="num">${payments.length - done}</td><td class="num">${done}</td><td class="num">${open.length}</td><td class="num">${money(open.reduce((s, i) => s + openAmount(i), 0))}</td></tr>`;
  });
  return tableHtml([['Client'], ['To do', 'num'], ['Done', 'num'], ['Open invoices', 'num'], ['Open amount', 'num']], rows, `${rows.length} items`);
}

/* ---------- Draw ---------- */
const drawScreen = render;
render = () => {
  drawScreen();
  const queue = app.page === 'queue';
  if (!queue) { $('.body').hidden = true; $('#expanded').hidden = true; }
  $('#page-view').hidden = queue;
  $('#page-view').innerHTML = queue ? '' : app.page === 'invoices' ? invoicesHtml() : clientsHtml();
  $('.page-head').hidden = !!app.expanded;
  $('[data-action="export"]').hidden = !queue;
  $('.search').hidden = !queue;
  const title = { queue: 'Work queue', invoices: 'Invoices', clients: 'Clients' }[app.page];
  $('#page-title').textContent = title;
  document.title = `Matchbook: ${title.toLowerCase()}`;
  document.body.classList.toggle('viewing', !!app.expanded);
  document.querySelectorAll('[data-action="go"]').forEach((b) => b.setAttribute('aria-current', b.dataset.page === app.page ? 'page' : 'false'));

  const empty = !!$('#list-message').innerHTML || !!loadState;
  $('#foot').hidden = empty;
  $('#foot').innerHTML = empty ? '' : footHtml();
  $('#item-count').textContent = loadState ? 'Total: …' : `Total: ${plural(allRows.length, 'item')}`;
  Object.keys(COLUMNS).forEach((key) => $('.table-card').classList.toggle(`hide-${key}`, hiddenColumns.has(key)));
  $('#columns-menu').innerHTML = Object.entries(COLUMNS).map(([key, label]) => `<label class="option"><input type="checkbox" data-column="${key}" ${hiddenColumns.has(key) ? '' : 'checked'}> ${label}</label>`).join('');
};

document.addEventListener('change', (e) => {
  if (e.target.id === 'per-page') { app.perPage = Number(e.target.value); lastSelected = null; render(); }
  const column = e.target.dataset?.column;
  if (column) { hiddenColumns[e.target.checked ? 'delete' : 'add'](column); render(); }
});
window.addEventListener('hashchange', () => ACTIONS.go({ dataset: { page: location.hash.slice(1) || 'queue' } }));
