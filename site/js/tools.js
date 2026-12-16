// Search, filters, sorting, client selector, keyboard and very long lists.
const noFilters = () => ({ statuses: [], from: '', to: '', min: '', max: '' });
let filters = noFilters();
let sort = null; // { key, dir } once the user picks one; it stays until changed.
let calendarMonth = 11; // December 2026

const search = () => $('#search').value.trim().toLowerCase();
const searchText = (p) => `${p.payer} ${p.note} ${(p.amount / 100).toFixed(2)} ${money(p.amount)} ${p.links.map((l) => l.id).join(' ')}`.toLowerCase();
const isFiltering = () => search() || filters.statuses.length || filters.from || filters.to || filters.min || filters.max;

const normalRows = visibleRows;
visibleRows = () => {
  let rows = normalRows().filter((p) => (!search() || searchText(p).includes(search()))
    && (app.tab === 'done' || !filters.statuses.length || filters.statuses.includes(p.status))
    && (!filters.from || p.date >= filters.from) && (!filters.to || p.date <= filters.to)
    && (!filters.min || p.amount >= filters.min * 100) && (!filters.max || p.amount <= filters.max * 100));
  if (sort) {
    const by = { date: (a, b) => a.date.localeCompare(b.date), payer: (a, b) => a.payer.localeCompare(b.payer), amount: (a, b) => a.amount - b.amount }[sort.key];
    rows.sort((a, b) => by(a, b) * sort.dir);
  }
  return rows;
};

ACTIONS.sort = (el) => {
  const key = el.dataset.key;
  sort = { key, dir: sort?.key === key ? -sort.dir : 1 };
  render();
};

/* ---------- Filter pop-ups ---------- */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let draft = noFilters();

function calendarHtml() {
  const first = new Date(2026, calendarMonth, 1);
  const blanks = (first.getDay() + 6) % 7; // weeks start on Monday
  const days = new Date(2026, calendarMonth + 1, 0).getDate();
  const cells = [...Array(blanks).fill('<span></span>')];
  for (let d = 1; d <= days; d++) {
    const date = iso(new Date(2026, calendarMonth, d));
    const end = date === draft.from || date === draft.to;
    const inside = draft.from && draft.to && date > draft.from && date < draft.to;
    const cls = [end && 'end', date === draft.from && draft.to && 'start', date === draft.to && draft.from !== draft.to && 'stop', inside && 'inside'].filter(Boolean).join(' ');
    cells.push(`<button type="button" class="${cls}" data-action="pick-day" data-date="${date}" aria-pressed="${end}" aria-label="${longDay(date)}">${d}</button>`);
  }
  return `<div class="quick">${[['month', 'This month'], ['last', 'Last month'], ['30', 'Last 30 days']].map(([k, l]) => `<button type="button" class="btn" data-action="quick" data-range="${k}">${l}</button>`).join('')}</div>
    <div class="month"><button type="button" class="btn btn-ghost" data-action="month" data-step="-1" aria-label="Previous month">‹</button>
    <strong>${first.toLocaleString('en-GB', { month: 'long', year: 'numeric' })}</strong>
    <button type="button" class="btn btn-ghost" data-action="month" data-step="1" aria-label="Next month">›</button></div>
    <div class="days">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => `<b>${d}</b>`).join('')}${cells.join('')}</div>
    <p class="muted small">${draft.from ? longDay(draft.from) : 'Pick a start day'}${draft.to ? ' to ' + longDay(draft.to) : ''}</p>`;
}

const POPOVERS = {
  status: () => '<p class="label">Show payments with status</p>' + ['suggested', 'check'].map((s) =>
    `<label class="option"><input type="checkbox" value="${s}" ${draft.statuses.includes(s) ? 'checked' : ''}> ${STATUS[s]}</label>`).join(''),
  date: calendarHtml,
  amount: () => `<p class="label">Amount</p><div class="range"><label class="field">From (€)<input type="number" min="0" id="min" value="${draft.min}"></label><label class="field">To (€)<input type="number" min="0" id="max" value="${draft.max}"></label></div>`,
};

let openName = null;
function drawPopover() {
  const box = $('#popover');
  box.innerHTML = `${POPOVERS[openName]()}<div class="dialog-actions"><button type="button" class="btn btn-ghost" data-action="clear-filter">Clear</button><button type="button" class="btn btn-primary" data-action="apply-filter">Apply</button></div>`;
}
function closePopover() {
  openName = null;
  $('#popover').hidden = true;
  document.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
}
ACTIONS.filter = (el) => {
  const name = el.dataset.filter;
  if (openName === name) return closePopover();
  closePopover();
  openName = name;
  draft = { ...filters, statuses: [...filters.statuses] };
  el.setAttribute('aria-expanded', 'true');
  const box = $('#popover');
  box.hidden = false;
  drawPopover();
  const at = el.getBoundingClientRect();
  box.style.top = `${at.bottom + 8}px`;
  box.style.left = `${Math.max(8, Math.min(at.left, at.right - box.offsetWidth, innerWidth - box.offsetWidth - 8))}px`;
  box.querySelector('input, button')?.focus();
};
ACTIONS['pick-day'] = (el) => {
  const date = el.dataset.date;
  if (!draft.from || draft.to || date < draft.from) { draft.from = date; draft.to = ''; } else draft.to = date;
  drawPopover();
};
ACTIONS.month = (el) => { calendarMonth = Math.min(11, Math.max(0, calendarMonth + Number(el.dataset.step))); drawPopover(); };
ACTIONS.quick = (el) => {
  // The sample data is from December 2026, so "today" is fixed at 16 December.
  const range = { month: ['2026-12-01', '2026-12-31'], last: ['2026-11-01', '2026-11-30'], 30: ['2026-11-17', '2026-12-16'] }[el.dataset.range];
  [draft.from, draft.to] = range;
  calendarMonth = Number(range[0].slice(5, 7)) - 1;
  drawPopover();
};
ACTIONS['apply-filter'] = () => {
  if (openName === 'status') draft.statuses = [...$('#popover').querySelectorAll('input:checked')].map((i) => i.value);
  if (openName === 'amount') { draft.min = $('#min').value; draft.max = $('#max').value; }
  if (openName === 'date' && draft.from && !draft.to) draft.to = draft.from;
  filters = draft;
  closePopover();
  render();
};
ACTIONS['clear-filter'] = () => {
  if (openName === 'status') filters.statuses = [];
  if (openName === 'date') filters.from = filters.to = '';
  if (openName === 'amount') filters.min = filters.max = '';
  closePopover();
  render();
};
ACTIONS['remove-chip'] = (el) => {
  if (el.dataset.chip === 'status') filters.statuses = [];
  if (el.dataset.chip === 'date') filters.from = filters.to = '';
  if (el.dataset.chip === 'amount') filters.min = filters.max = '';
  render();
};
ACTIONS['clear-all'] = () => { filters = noFilters(); $('#search').value = ''; render(); };
document.addEventListener('mousedown', (e) => { if (openName && !e.target.closest('#popover, [data-filter]')) closePopover(); });
$('#search').addEventListener('input', () => render());

/* ---------- Client selector ---------- */
const clientLeft = (id) => DATA.payments.filter((p) => p.client === id && p.amount > 0 && p.status !== 'done').length;
ACTIONS.clients = () => { const menu = $('#client-menu'); menu.hidden = !menu.hidden; $('#client').setAttribute('aria-expanded', !menu.hidden); };
ACTIONS['pick-client'] = (el) => {
  app.client = el.dataset.id;
  app.tab = 'todo';
  app.checked.clear();
  app.mode = null;
  app.selected = null;
  filters = noFilters();
  $('#search').value = '';
  $('#client-menu').hidden = true;
  render();
};

/* ---------- Draw: chips, sort arrows, client menu, long lists ---------- */
const ROW = 50; // row height in pixels
const LONG = 200; // above this, only the rows on screen are drawn
function drawWindow(rows) {
  const list = $('.list');
  const start = Math.max(0, Math.floor(list.scrollTop / ROW) - 5);
  const end = Math.min(rows.length, start + Math.ceil(list.clientHeight / ROW) + 10);
  const gap = (n) => `<tr class="gap" aria-hidden="true"><td colspan="7" style="height:${n * ROW}px"></td></tr>`;
  $('#rows').innerHTML = gap(start) + rows.slice(start, end).map(rowHtml).join('') + gap(rows.length - end);
}
let longRows = null;
drawRows = (rows) => {
  longRows = rows.length > LONG ? rows : null;
  if (longRows) return drawWindow(longRows);
  $('#rows').innerHTML = rows.map(rowHtml).join('');
};
$('.list').addEventListener('scroll', () => { if (longRows) drawWindow(longRows); });

const drawWithActions = render;
render = () => {
  drawWithActions();
  const rows = visibleRows();
  document.querySelectorAll('th[data-sort]').forEach((th) => {
    const on = sort?.key === th.dataset.sort;
    th.setAttribute('aria-sort', on ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none');
    th.querySelector('span').textContent = on ? (sort.dir > 0 ? '↑' : '↓') : '';
  });
  const chips = [];
  if (filters.statuses.length && app.tab === 'todo') chips.push(['status', `Status: ${filters.statuses.map((s) => STATUS[s]).join(', ')}`]);
  if (filters.from) chips.push(['date', `Date: ${day(filters.from)} to ${day(filters.to)}`]);
  if (filters.min || filters.max) chips.push(['amount', `Amount: ${filters.min ? '€' + filters.min : 'any'} to ${filters.max ? '€' + filters.max : 'any'}`]);
  $('#chips').innerHTML = chips.map(([k, l]) => `<button class="chip" data-action="remove-chip" data-chip="${k}" aria-label="Remove filter ${l}">${l} ✕</button>`).join('');
  $('#chips').hidden = !chips.length;
  $('[data-filter="status"]').hidden = app.tab === 'done';
  const client = DATA.clients.find((c) => c.id === app.client);
  $('#client').innerHTML = `${client.name} <span aria-hidden="true">▾</span>`;
  $('#client').hidden = urlState === 'one-client';
  $('#client-menu').innerHTML = DATA.clients.map((c) => `<button role="option" aria-selected="${c.id === app.client}" data-action="pick-client" data-id="${c.id}"><span>${c.name}</span><span class="muted small">${clientLeft(c.id)} left ${c.id === app.client ? '✓' : ''}</span></button>`).join('');
};

/* ---------- Keyboard ---------- */
const SHORTCUTS = [['↑ ↓', 'Move selection'], ['Enter', 'Confirm'], ['Backspace', 'Reject'], ['E', 'Expand or collapse'], ['Esc', 'Close expanded view, then clear search'], ['/', 'Go to search'], ['⌘ Z or Ctrl Z', 'Undo'], ['?', 'Show shortcuts']];
ACTIONS.shortcuts = () => dialog('Keyboard shortcuts', `<dl class="keys">${SHORTCUTS.map(([k, l]) => `<dt><kbd>${k}</kbd></dt><dd>${l}</dd>`).join('')}</dl>`, null);

function move(step) {
  const rows = visibleRows();
  const at = rows.findIndex((p) => p.id === app.selected);
  const next = rows[Math.min(rows.length - 1, Math.max(0, at + step))];
  if (!next) return;
  // In a very long list the next row may not be drawn yet, so scroll there first.
  if (longRows) $('.list').scrollTop = Math.max(0, (rows.indexOf(next) - 4) * ROW);
  select(next.id, true);
}

document.addEventListener('keydown', (e) => {
  if ($('#dialog').open) return;
  const typing = e.target.matches('input, select, textarea') && e.target.type !== 'checkbox';
  if (e.key === 'Escape') {
    if (openName) return closePopover();
    if (!$('#client-menu').hidden) { $('#client-menu').hidden = true; return; }
    if (app.expanded) return ACTIONS.collapse();
    if (app.mode) return ACTIONS.cancel();
    $('#search').value = '';
    $('#search').blur();
    return render();
  }
  if (typing) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return undo(); }
  if (e.metaKey || e.ctrlKey || e.altKey || openName) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
  else if (e.key === 'Enter' && !e.target.closest('button, a')) { e.preventDefault(); ACTIONS.confirm(); }
  else if (e.key === 'Backspace') { e.preventDefault(); ACTIONS.reject(); }
  else if (e.key.toLowerCase() === 'e') ACTIONS.expand?.();
  else if (e.key === '/') { e.preventDefault(); $('#search').focus(); }
  else if (e.key === '?') ACTIONS.shortcuts();
});

// ?size=5000 fills the list with copies of payments, to check that it stays smooth.
const size = Math.min(5000, Number(new URLSearchParams(location.search).get('size')) || 0);
if (size) {
  const base = DATA.payments.filter((p) => p.client === 'juniper' && p.status !== 'done' && p.amount > 0);
  for (let i = base.length; i < size; i++) {
    const p = base[i % base.length];
    DATA.payments.push({ ...p, id: `x${i}`, payer: `${p.payer} ${i}`, links: [], candidates: undefined, mentions: undefined, status: 'check', history: [] });
  }
}
