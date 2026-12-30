// Dashboard and Month-end close.

// "Today" is fixed so the demo always looks the same. ?today=2027-01-04 shows another day.
const askedDay = new URLSearchParams(location.search).get('today');
const TODAY = /^\d{4}-\d{2}-\d{2}$/.test(askedDay) && !Number.isNaN(Date.parse(askedDay)) ? askedDay : '2026-12-28';

const OPEN_MONTH = '2026-12';
const monthName = (month, style = 'long') => new Date(`${month}-15T12:00`).toLocaleDateString('en-GB', { month: style });

// Months closed before the sample data starts:
// month, expected (€), received (€), payments, closed on, closed by.
const HISTORY = {
  juniper: [
    ['2026-07', 28400, 27150, 36, '4 Aug 2026', 'Sam Rivera'], ['2026-08', 24900, 25600, 31, '3 Sept 2026', 'Alex Kim'],
    ['2026-09', 31200, 28900, 39, '5 Oct 2026', 'Sam Rivera'], ['2026-10', 33800, 33100, 42, '4 Nov 2026', 'Sam Rivera'],
    ['2026-11', 36500, 34200, 44, '3 Dec 2026', 'Alex Kim'],
  ],
  harbor: [
    ['2026-07', 9800, 9300, 14, '5 Aug 2026', 'Alex Kim'], ['2026-08', 8600, 8900, 12, '4 Sept 2026', 'Alex Kim'],
    ['2026-09', 11400, 10100, 17, '6 Oct 2026', 'Sam Rivera'], ['2026-10', 12100, 11800, 18, '5 Nov 2026', 'Alex Kim'],
    ['2026-11', 10700, 10950, 15, '4 Dec 2026', 'Sam Rivera'],
  ],
  northfield: [
    ['2026-07', 7200, 6400, 7, '6 Aug 2026', 'Sam Rivera'], ['2026-08', 8100, 7900, 8, '4 Sept 2026', 'Sam Rivera'],
    ['2026-09', 9400, 9800, 10, '5 Oct 2026', 'Alex Kim'], ['2026-10', 11800, 10600, 11, '5 Nov 2026', 'Sam Rivera'],
    ['2026-11', 10900, 11200, 12, '3 Dec 2026', 'Alex Kim'],
  ],
};

/* ---------- Numbers ---------- */
const closedByYou = {}; // client id -> { on, by }
const dismissed = new Set(); // "December closed" cards the user has hidden

const monthPayments = () => mine().filter((p) => p.date.startsWith(OPEN_MONTH));
// Money due this month: invoices fall due 15 days after they are issued.
const expectedIn = (month) => DATA.invoices.filter((i) => i.client === app.client && addDays(i.date, 15).startsWith(month))
  .reduce((sum, i) => sum + i.amount, 0);

function monthFacts(month) {
  if (month === OPEN_MONTH) {
    const list = monthPayments();
    return { month, expected: expectedIn(month), received: list.reduce((s, p) => s + p.amount, 0), payments: list.length, closed: closedByYou[app.client] };
  }
  const [, expected, received, payments, on, by] = HISTORY[app.client].find((row) => row[0] === month);
  return { month, expected: expected * 100, received: received * 100, payments, closed: { on, by } };
}
const allMonths = () => [...HISTORY[app.client].map((row) => row[0]), OPEN_MONTH];

// What a payment still needs. Each payment left to do is in exactly one group.
const NEEDS = {
  duplicate: 'Possible duplicate',
  none: 'No invoice linked',
  pick: 'Choose an invoice',
  differ: 'Amounts differ',
  ready: 'Ready to confirm',
};
const BLOCKERS = ['duplicate', 'none', 'pick'];
function needOf(p) {
  if (isDuplicate(p)) return 'duplicate';
  if (!p.links.length) return p.candidates ? 'pick' : 'none';
  return difference(p) ? 'differ' : 'ready';
}
const GROUPS = {
  all: () => true,
  blockers: (p) => BLOCKERS.includes(needOf(p)),
  ...Object.fromEntries(Object.keys(NEEDS).map((need) => [need, (p) => needOf(p) === need])),
};
const leftToDo = () => monthPayments().filter((p) => p.status !== 'done');
const blockerCount = () => leftToDo().filter((p) => BLOCKERS.includes(needOf(p))).length;

// Where the month is: early, soon (last 7 days), late (next month, still open) or closed.
function monthStage() {
  if (closedByYou[app.client]) return 'closed';
  if (TODAY >= '2027-01-01') return 'late';
  return TODAY >= '2026-12-25' ? 'soon' : 'early';
}

/* ---------- Shared pieces ---------- */
// A compact bar of small ticks, one per payment up to 30.
function progressHtml() {
  const all = monthPayments().length;
  const done = all - leftToDo().length;
  const share = all ? done / all : 0;
  const ticks = Math.min(all, 30);
  const bar = Array.from({ length: ticks }, (_, i) => `<i class="${i < Math.floor(share * ticks) ? 'on' : ''}"></i>`).join('');
  return `<span class="progress"><span class="ticks" role="img" aria-label="${done} of ${all} done">${bar}</span><strong>${Math.floor(share * 100)}%</strong></span>`;
}
function progressText() {
  const all = monthPayments().length;
  const blockers = blockerCount();
  return `${all - leftToDo().length} of ${all} done${blockers ? ` · ${plural(blockers, 'blocker')}` : ''}`;
}

// Loading, load error and "no payments yet" look the same on both pages.
function pageState() {
  if (loadState === 'loading') return '<div class="card"><p class="muted">Loading…</p></div>';
  if (loadState === 'load-error') return `<div class="card">${emptyHtml('Payments could not load', 'The bank data did not arrive. Check your connection and try again.', '<button class="btn" data-action="retry">Try again</button>')}</div>`;
  if (!mine().length) return `<div class="card">${emptyHtml('No payments yet', 'Payments appear here after a bank statement is added.')}</div>`;
  return '';
}

/* ---------- Dashboard ---------- */
function reminderHtml() {
  const stage = monthStage();
  const name = monthName(OPEN_MONTH);
  // With work left, show it here. With none, go to the page that closes the month.
  const open = leftToDo().length
    ? '<button type="button" class="btn" data-action="open-drawer" data-need="all" data-from="reminder" aria-haspopup="dialog">Open</button>'
    : `<button type="button" class="btn" data-action="open-month" data-month="${OPEN_MONTH}">Open</button>`;
  // Until the month is over, one quiet line is enough.
  if (stage === 'early' || stage === 'soon') return `<p class="month-line muted">${name} closes after 31 Dec. ${progressText()}. <button type="button" class="link" data-action="open-month" data-month="${OPEN_MONTH}">Month-end close</button></p>`;
  if (stage === 'closed') {
    if (dismissed.has(app.client)) return '';
    return `<section class="card reminder closed"><div><h2>✓ ${name} closed</h2><p>Closed ${closedByYou[app.client].on} by ${esc(closedByYou[app.client].by)}.</p></div><button type="button" class="btn btn-ghost" data-action="dismiss-closed">Dismiss</button></section>`;
  }
  return `<section class="card reminder late"><div><h2>⚠ ${name} is not closed yet</h2><p>${progressText()}</p>${progressHtml()}</div>${open}</section>`;
}

const compact = (cents) => `€${Math.round(cents / 100000)}k`;

function cashHtml() {
  const months = allMonths().map(monthFacts);
  const top = Math.ceil(Math.max(...months.flatMap((m) => [m.expected, m.received])) / 500000) * 500000 || 500000;
  const bar = (value, cls) => `<i class="${cls}" style="height:${Math.max(0, (value / top) * 100)}%"></i>`;
  const groups = months.map((m) => `<button type="button" class="cash-group" data-action="month-info" data-month="${m.month}" aria-haspopup="dialog" aria-label="${monthName(m.month)}: expected ${money(m.expected)}, received ${money(m.received)}${m.closed ? '' : ', not closed'}">
      <span class="bars">${bar(m.expected, 'expected')}${bar(m.received, 'received')}</span>
      <span class="small">${monthName(m.month, 'short')}${m.closed ? '' : ' (open)'}</span>
      <span class="tip" aria-hidden="true"><strong>${monthName(m.month)}</strong><span>Expected ${money(m.expected)}</span><span>Received ${money(m.received)}</span></span></button>`).join('');
  return `<section class="card"><div class="card-title"><h2>Cash in: expected and received</h2>
      <p class="legend small"><span><i class="expected"></i>Expected</span><span><i class="received"></i>Received</span></p></div>
    <div class="cash"><div class="axis small muted" aria-hidden="true"><span>${compact(top)}</span><span>${compact(top / 2)}</span><span>€0</span></div><div class="plot">${groups}</div></div>
    <p class="muted small">Expected: invoices that fall due in the month. Received: money that arrived in the bank, matched or not.</p>
    <details><summary>Show as a table</summary><table class="mini"><thead><tr><th>Month</th><th>Expected</th><th>Received</th><th>Difference</th></tr></thead><tbody>${months.map((m) => `<tr><th>${monthName(m.month)}</th><td>${money(m.expected)}</td><td>${money(m.received)}</td><td>${money(m.received - m.expected)}</td></tr>`).join('')}</tbody></table></details></section>`;
}

// Amount groups for the heatmap: label, from and to in euros.
const BANDS = [['Under €500', '', '499.99'], ['€500–999', '500', '999.99'], ['€1,000–1,999', '1000', '1999.99'], ['€2,000 and more', '2000', '']];
const bandOf = (p) => (p.amount < 50000 ? 0 : p.amount < 100000 ? 1 : p.amount < 200000 ? 2 : 3);

// With a group, the box is a button that opens those payments.
const stat = (label, value, group) => {
  const tag = group ? 'button' : 'div';
  const action = group ? `type="button" data-action="open-drawer" data-need="${group}" data-from="${label}" aria-haspopup="dialog"` : '';
  return `<${tag} class="fact" ${action}><span class="muted small">${label}</span><strong class="amount">${value}</strong></${tag}>`;
};

function leftHtml() {
  // All payments left to do, the same ones the Work queue lists under To do.
  const list = mine().filter((p) => p.status !== 'done');
  if (!list.length) return `<section class="card"><h2>Payments left to do</h2>${emptyHtml('Nothing left to match', 'Every payment is confirmed.')}</section>`;
  const cells = Object.keys(NEEDS).map((need) => BANDS.map((_, band) => list.filter((p) => needOf(p) === need && bandOf(p) === band).length));
  const most = Math.max(...cells.flat());
  const shade = (n) => (n ? Math.max(1, Math.ceil((n / most) * 4)) : 0);
  const rows = Object.entries(NEEDS).map(([need, label], r) => `<tr><th scope="row">${label}</th>${cells[r].map((n, band) => (n
    ? `<td><button type="button" class="heat heat-${shade(n)}" data-action="open-drawer" data-need="${need}" data-band="${band}" aria-haspopup="dialog" aria-label="${label}, ${BANDS[band][0]}: ${plural(n, 'payment')}">${n}</button></td>`
    : '<td><span class="heat heat-0">0</span></td>')).join('')}</tr>`).join('');
  return `<section class="card"><h2>Payments left to do</h2>
    <div class="facts four">${stat('Payments', list.length, 'all')}${stat('Money', money(list.reduce((s, p) => s + p.amount, 0)), 'all')}${stat('Ready to confirm', list.filter(GROUPS.ready).length, list.some(GROUPS.ready) && 'ready')}${stat('Blockers', list.filter(GROUPS.blockers).length, list.some(GROUPS.blockers) && 'blockers')}</div>
    <div class="scroll-x"><table class="heatmap"><thead><tr><th scope="col">What it needs</th>${BANDS.map(([label]) => `<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
    <p class="muted small">Darker means more payments. Click a number to see those payments.</p></section>`;
}

function dashboardHtml() {
  return pageState() || `${reminderHtml()}${cashHtml()}${leftHtml()}`;
}

/* ---------- Month-end close ---------- */
let monthShown = OPEN_MONTH;

// Expected, received, the gap between them and the number of payments.
function numbersHtml(m) {
  const gap = m.received - m.expected;
  return `<div class="facts four">${stat('Expected', money(m.expected))}${stat('Received', money(m.received))}${stat(gap < 0 ? 'Not yet received' : 'Above expected', money(Math.abs(gap)))}${stat('Payments', m.payments)}</div>`;
}

// Outlined icon and panel heading for each kind of work.
const NEED_ICONS = {
  duplicate: 'M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3',
  none: 'M4 2h8v12l-2-1.3L8 14l-2-1.3L4 14zM6 6l4 4M10 6l-4 4',
  pick: 'M2.5 4.5 4 6l2.5-3M2.5 11.5 4 13l2.5-3M9 4.5h4.5M9 11.5h4.5',
  differ: 'M3 6h10M3 10h10M10.5 2.5l-5 11',
  ready: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12zM5.3 8.2l1.9 1.9 3.5-3.8',
};
const NEED_TITLES = { ...NEEDS, duplicate: 'Possible duplicates', all: 'Payments left to do', blockers: 'Blockers' };

function checklistHtml() {
  const left = leftToDo();
  return `<ul class="checklist">${Object.entries(NEEDS).map(([need, label]) => {
    const n = left.filter((p) => needOf(p) === need).length;
    return `<li><span class="check-icon"><svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="${NEED_ICONS[need]}"/></svg></span>
      <span>${label}</span>
      <strong class="amount">${n}</strong>
      ${n ? `<button type="button" class="btn" data-action="open-drawer" data-need="${need}" aria-haspopup="dialog" aria-label="Open ${label}">Open</button>` : '<span class="check-done">✓ Done</span>'}</li>`;
  }).join('')}</ul>`;
}

function closeButtonHtml() {
  const left = leftToDo().length;
  const why = TODAY < '2027-01-01' ? 'You can close December from 1 January. Payments may still arrive.'
    : left ? `${plural(left, 'payment')} still to do.` : offline ? 'You are offline.' : '';
  return `<div class="close-row"><button type="button" class="btn btn-primary" data-action="close-month" ${why ? 'disabled' : ''}>Close December</button><span class="muted">${why || 'Every payment is done.'}</span></div>`;
}

function monthHtml() {
  const state = pageState();
  if (state) return state;
  const m = monthFacts(monthShown);
  const name = monthName(m.month);
  const picker = `<div class="months" role="group" aria-label="Month">${allMonths().reverse().map((month) => `<button type="button" class="chip" data-action="show-month" data-month="${month}" aria-pressed="${month === monthShown}">${monthName(month)} ${month.slice(0, 4)} ${monthFacts(month).closed ? '✓' : '(open)'}</button>`).join('')}</div>`;
  const numbers = numbersHtml(m);
  let body;
  if (m.closed) {
    body = `<section class="card"><h2>✓ ${name} closed</h2><p>Closed ${m.closed.on} by ${esc(m.closed.by)}. All ${m.payments} payments were done.</p>${numbers}
      ${m.month === OPEN_MONTH ? '<div class="close-row"><button type="button" class="btn" data-action="reopen-month">Reopen December</button></div>' : ''}</section>`;
  } else {
    body = `<section class="card"><div class="close-title"><h2>Close ${name}</h2>${progressHtml()}</div>${checklistHtml()}${closeButtonHtml()}</section>
      <section class="card"><h2>${name} in numbers</h2>${numbers}</section>`;
  }
  return picker + body;
}

/* ---------- Slide-in panel: one group of payments, on top of Month-end close ---------- */
app.drawer = null; // while the panel is open: { group, about, opener }
let before = null; // what the Work queue looked like, to put it back

ACTIONS['open-drawer'] = (el) => {
  const { need: group, band } = el.dataset;
  const onDashboard = app.page === 'dashboard';
  // The list is fixed on opening, so a payment stays while the user works on it.
  const ids = new Set((onDashboard ? mine().filter((p) => p.status !== 'done') : leftToDo())
    .filter((p) => GROUPS[group](p) && (!band || bandOf(p) === Number(band))).map((p) => p.id));
  before = { tab: app.tab, selected: app.selected, filters, sort, words: $('#search').value };
  app.drawer = {
    group,
    about: band ? BANDS[band][0] : onDashboard ? '' : `${monthName(OPEN_MONTH)} ${OPEN_MONTH.slice(0, 4)}`,
    opener: Object.entries(el.dataset).map(([k, v]) => `[data-${k}="${v}"]`).join('') + (band ? '' : ':not([data-band])'),
  };
  app.tab = 'todo';
  app.selected = null;
  app.mode = null;
  app.checked.clear();
  app.narrowOpen = false;
  $('#search').value = '';
  filters = { ...noFilters(), ids };
  sort = null;
  render();
  $('#rows tr[tabindex="0"]')?.focus();
};

function closeDrawer() {
  if (!app.drawer) return;
  const { opener } = app.drawer;
  app.drawer = null;
  app.mode = null;
  app.checked.clear();
  app.narrowOpen = false;
  ({ tab: app.tab, selected: app.selected, filters, sort } = before);
  $('#search').value = before.words;
  render();
  $(opener)?.focus();
}
ACTIONS['close-drawer'] = closeDrawer;

// The payment that paid an invoice is under Done, so this one link leaves for the Work queue.
const openInQueue = ACTIONS['open-payment'];
ACTIONS['open-payment'] = (el) => {
  if (app.drawer) {
    closeDrawer();
    ACTIONS.go({ dataset: { page: 'queue' } });
  }
  openInQueue(el);
};

// Changing the page closes the panel.
const goToPage = ACTIONS.go;
ACTIONS.go = (el) => { closeDrawer(); $('#month-card').close(); goToPage(el); };

function drawDrawer() {
  const open = !!app.drawer;
  const box = $('.body');
  box.classList.toggle('drawer', open);
  $('.drawer-head').hidden = $('.drawer-scrim').hidden = !open;
  // The page behind cannot be clicked or reached with the keyboard.
  ['#sidebar', '.page-head', '#page-view'].forEach((part) => { $(part).inert = open; });
  if (!open) {
    box.removeAttribute('role');
    return;
  }
  box.hidden = false;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-labelledby', 'drawer-title');
  const left = visibleRows().length;
  $('#drawer-title').textContent = NEED_TITLES[app.drawer.group];
  $('#drawer-sub').textContent = [clientName(app.client), app.drawer.about, plural(left, 'payment')].filter(Boolean).join(' · ');
  // Nothing left: the panel closes itself, once the current action has finished.
  if (!left) queueMicrotask(() => { if (app.drawer && !visibleRows().length) closeDrawer(); });
}

/* ---------- Actions ---------- */
// A small side panel about one month, opened from the chart.
ACTIONS['month-info'] = (el) => {
  const m = monthFacts(el.dataset.month);
  const name = monthName(m.month);
  const year = m.month.slice(0, 4);
  const about = m.closed
    ? `<p>Closed ${m.closed.on} by ${esc(m.closed.by)}. All ${m.payments} payments were done.</p>`
    : `<p>Not closed yet.</p>${progressHtml()}`;
  const box = $('#month-card');
  box.innerHTML = `<div class="month-card">
    <header><div><h2>${m.closed ? `✓ ${name} closed` : `${name} ${year}`}</h2><p class="muted small">${clientName(app.client)}${m.closed ? ` · ${year}` : ''}</p></div>
      <button type="button" class="btn btn-ghost drawer-close" data-action="close-month-info" aria-label="Close" autofocus><svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></header>
    ${about}${numbersHtml(m)}
    ${m.closed ? '' : `<button type="button" class="btn" data-action="open-month" data-month="${m.month}">Go to Month-end close</button>`}</div>`;
  box.showModal();
};
ACTIONS['close-month-info'] = () => $('#month-card').close();
// A click on the dark area beside the panel closes it.
$('#month-card').addEventListener('click', (e) => { if (e.target.id === 'month-card') e.target.close(); });

ACTIONS['open-month'] = (el) => { monthShown = el.dataset.month; ACTIONS.go({ dataset: { page: 'month' } }); };
ACTIONS['show-month'] = (el) => {
  monthShown = el.dataset.month;
  render();
  $(`[data-action="show-month"][data-month="${monthShown}"]`)?.focus();
};
ACTIONS['dismiss-closed'] = () => { dismissed.add(app.client); render(); };

ACTIONS['close-month'] = () => dialog('Close December?', `<p>${plural(monthPayments().length, 'payment')}, all done. Reopening a payment later also reopens the month.</p>`, 'Close December', () => {
  closedByYou[app.client] = { on: longDay(TODAY), by: ME };
  dismissed.delete(app.client);
  render();
  toast('December closed');
});
ACTIONS['reopen-month'] = () => dialog('Reopen December?', '<p>The month shows as not closed again. Payments do not change.</p>', 'Reopen', () => {
  delete closedByYou[app.client];
  render();
  toast('December reopened');
});

// Search on these two pages opens the Work queue with the same words.
$('#search').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !['dashboard', 'month'].includes(app.page)) return;
  const words = e.target.value;
  ACTIONS.go({ dataset: { page: 'queue' } });
  e.target.value = words;
  render();
});

// A month with a payment still to do cannot stay closed (after Reopen or Undo).
// Then the side menu shows how much is left, and a dot when it is time to close.
const drawPages = render;
render = () => {
  if (app.drawer) app.tab = 'todo';
  countRepeats();
  if (closedByYou[app.client] && leftToDo().length) delete closedByYou[app.client];
  drawPages();
  drawDrawer();
  const ready = !loadState && mine().length;
  const left = mine().filter((p) => p.status !== 'done').length;
  $('#nav-left').textContent = ready && left ? left : '';
  $('#nav-dot').hidden = !(ready && ['soon', 'late'].includes(monthStage()));
};
