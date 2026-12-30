// Side menu, pages, table footer with pages and columns.
app.page = ['dashboard', 'month', 'invoices', 'clients', 'profile'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'queue';
app.sheet = 1; // page of the payment table
app.perPage = 25;
const hiddenColumns = new Set();
const COLUMNS = { date: 'Date', note: 'Note', status: 'Status', linked: 'Invoices' };

// The menu button only shows on narrow screens, where the menu opens over the page.
ACTIONS.menu = () => document.body.classList.toggle('menu-open');
ACTIONS['close-menu'] = () => document.body.classList.remove('menu-open');
ACTIONS.go = (el) => {
  // Each page has its own search.
  if (app.page !== el.dataset.page) $('#search').value = '';
  app.page = el.dataset.page;
  app.mode = null;
  history.replaceState(null, '', app.page === 'queue' ? location.pathname + location.search : '#' + app.page);
  document.body.classList.remove('menu-open');
  render();
};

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

/* ---------- Columns ---------- */
ACTIONS.columns = () => {
  const menu = $('#columns-menu');
  menu.hidden = !menu.hidden;
  $('[data-action="columns"]').setAttribute('aria-expanded', !menu.hidden);
};
document.addEventListener('mousedown', (e) => { if (!e.target.closest('.columns-box')) $('#columns-menu').hidden = true; });

/* ---------- Draw ---------- */
const drawScreen = render;
render = () => {
  drawScreen();
  const queue = app.page === 'queue';
  $('.body').hidden = !queue;
  $('#page-view').hidden = queue;
  const pages = { dashboard: dashboardHtml, month: monthHtml, invoices: invoicesHtml, clients: clientsHtml, profile: profileHtml };
  $('#page-view').innerHTML = queue ? '' : pages[app.page]();
  $('.client-box').hidden = !['queue', 'dashboard', 'month'].includes(app.page);
  $('.search').hidden = app.page === 'profile';
  $('#search').placeholder = { invoices: 'Search invoice, client, customer, date', clients: 'Search clients', dashboard: 'Search payments, then press Enter', month: 'Search payments, then press Enter' }[app.page] || 'Search payer, note, amount, invoice';
  $('.me').innerHTML = `${avatarHtml('')}<span>${esc(profile.name)}</span>`;
  const title = { queue: 'Work queue', dashboard: 'Dashboard', month: 'Month-end close', invoices: 'Invoices', clients: 'Clients', profile: 'My profile' }[app.page];
  $('#page-title').textContent = title;
  document.title = `Matchbook: ${title.toLowerCase()}`;
  document.querySelectorAll('[data-action="go"]').forEach((b) => b.setAttribute('aria-current', b.dataset.page === app.page ? 'page' : 'false'));

  const empty = !!$('#list-message').innerHTML || !!loadState;
  $('#foot').hidden = empty;
  $('#foot').innerHTML = empty ? '' : footHtml();
  Object.keys(COLUMNS).forEach((key) => $('.table-card').classList.toggle(`hide-${key}`, hiddenColumns.has(key)));
  $('#columns-menu').innerHTML = Object.entries(COLUMNS).map(([key, label]) => `<label class="option"><input type="checkbox" data-column="${key}" ${hiddenColumns.has(key) ? '' : 'checked'}> ${label}</label>`).join('');
};

document.addEventListener('change', (e) => {
  if (e.target.id === 'per-page') { app.perPage = Number(e.target.value); lastSelected = null; render(); }
  const column = e.target.dataset?.column;
  if (column) { hiddenColumns[e.target.checked ? 'delete' : 'add'](column); render(); }
});
window.addEventListener('hashchange', () => ACTIONS.go({ dataset: { page: location.hash.slice(1) || 'queue' } }));
