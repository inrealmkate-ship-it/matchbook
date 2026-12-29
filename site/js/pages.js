// Invoices, Clients and My profile pages, and the client pop-up.

// The browser remembers the profile and client notes. Nothing is sent anywhere.
const stored = (key, fallback) => {
  try { return { ...fallback, ...JSON.parse(localStorage.getItem(key)) }; } catch { return { ...fallback }; }
};
const keep = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { toast('This browser could not save it.'); }
};
const EMAIL = 'alex.kim@larkspur.example';
let profile = stored('matchbook-profile', { name: 'Alex Kim', language: 'en', photo: '' });
let notes = stored('matchbook-notes', {});

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
const avatarHtml = (cls) => (profile.photo ? `<img class="avatar ${cls}" src="${esc(profile.photo)}" alt="">` : `<span class="avatar ${cls}" aria-hidden="true">${esc(initials(profile.name))}</span>`);
const logoHtml = (c, cls = '') => `<span class="client-logo ${c.id} ${cls}" aria-hidden="true">${initials(c.name)}</span>`;
const clientName = (id) => DATA.clients.find((c) => c.id === id).name;
const customerOf = (i) => i.customer || paymentsFor(i.id)[0]?.payer || '—';
const pageQuery = () => $('#search').value.trim().toLowerCase();

const emptyTable = (columns) => `<tr><td colspan="${columns}" class="nothing">Nothing found</td></tr>`;
const tableHtml = (head, rows) => `<div class="table-card"><div class="list"><table class="payments plain">
  <thead><tr>${head.map(([label, cls, sort]) => `<th class="${cls || ''}" ${sort ? `aria-sort="${sort}"` : ''}>${label}</th>`).join('')}</tr></thead><tbody>${rows.join('') || emptyTable(head.length)}</tbody></table></div></div>`;

/* ---------- Invoices ---------- */
let issued = { from: '', to: '' };
let amountSort = 0; // 0 newest first, 1 smallest first, -1 largest first

function invoicesHtml() {
  const list = DATA.invoices.filter((i) => {
    const text = [i.id, clientName(i.client), customerOf(i), longDay(i.date), i.date, money(i.amount), (i.amount / 100).toFixed(2),
      i.type === 'credit' ? 'Credit note' : `${money(openAmount(i))} ${invoiceState(i)}`].join(' ').toLowerCase();
    return (!pageQuery() || text.includes(pageQuery())) && (!issued.from || i.date >= issued.from) && (!issued.to || i.date <= issued.to);
  }).sort((a, b) => (amountSort ? (a.amount - b.amount) * amountSort : b.date.localeCompare(a.date)));
  const rows = list.map((i) => {
    const credit = i.type === 'credit';
    return `<tr><td class="payer">${invoiceLink(i.id)}</td><td>${clientName(i.client)}</td><td>${esc(customerOf(i))}</td><td>${longDay(i.date)}</td><td class="num">${money(i.amount)}</td><td class="num">${credit ? '—' : money(openAmount(i))}</td><td>${credit ? '<span class="badge">Credit note</span>' : stateBadge(i)}</td></tr>`;
  });
  const calendar = '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3.5h10v10.5H3zM2.5 7h11M5 2v3M11 2v3"/></svg>';
  const chip = issued.from ? `<div class="chips"><button class="chip" data-action="clear-issued">Issued: ${day(issued.from)} to ${day(issued.to)} ✕</button></div>` : '';
  return chip + tableHtml([['Invoice'], ['Client'], ['Customer'],
    [`<button type="button" class="head-button" data-action="filter" data-filter="issued" aria-expanded="false" aria-label="Issued, choose dates">Issued ${calendar}</button>`],
    [`<button type="button" class="head-button" data-action="sort-amount">Amount <span aria-hidden="true">${['↓', '↕', '↑'][amountSort + 1]}</span></button>`, 'num', ['descending', 'none', 'ascending'][amountSort + 1]],
    ['Open', 'num'], ['State']], rows);
}
ACTIONS['sort-amount'] = () => { amountSort = amountSort === 1 ? -1 : 1; render(); };
ACTIONS['clear-issued'] = () => { issued = { from: '', to: '' }; render(); };

/* ---------- Clients ---------- */
function clientFacts(c) {
  const payments = DATA.payments.filter((p) => p.client === c.id && p.amount > 0);
  const invoices = DATA.invoices.filter((i) => i.client === c.id && i.type === 'invoice');
  const open = invoices.filter((i) => openAmount(i) > 0).sort((a, b) => a.date.localeCompare(b.date));
  const done = payments.filter((p) => p.status === 'done');
  // Days from the invoice date to the payment, over confirmed payments.
  const days = done.flatMap((p) => p.links.filter((l) => invoice(l.id).type === 'invoice').map((l) => (new Date(p.date) - new Date(invoice(l.id).date)) / 864e5));
  return {
    open, done: done.length, todo: payments.length - done.length,
    owed: open.reduce((s, i) => s + openAmount(i), 0),
    credit: payments.reduce((s, p) => s + extraOf(p), 0),
    days: days.length ? Math.round(days.reduce((a, b) => a + b, 0) / days.length) : null,
  };
}

function clientsHtml() {
  const rows = DATA.clients.filter((c) => !pageQuery() || `${c.name} ${c.about} ${c.contact} ${c.email}`.toLowerCase().includes(pageQuery())).map((c) => {
    const f = clientFacts(c);
    return `<tr class="clickable" data-action="client-card" data-client="${c.id}"><td class="payer"><button type="button" class="client-name" data-action="client-card" data-client="${c.id}" aria-haspopup="dialog">${logoHtml(c)}${c.name}</button></td><td class="num">${f.todo}</td><td class="num">${f.done}</td><td class="num">${f.open.length}</td><td class="num">${money(f.owed)}</td><td class="num">${money(f.credit)}</td></tr>`;
  });
  return tableHtml([['Client'], ['To do', 'num'], ['Done', 'num'], ['Open invoices', 'num'], ['Open amount', 'num'], ['Customer credit', 'num']], rows);
}

const fact = (label, value) => `<div class="fact"><span class="muted small">${label}</span><strong>${value}</strong></div>`;

ACTIONS['client-card'] = (el) => {
  const c = DATA.clients.find((x) => x.id === el.dataset.client);
  const f = clientFacts(c);
  const owes = f.open.slice(0, 4).map((i) => `<li><span><strong>${esc(customerOf(i) === '—' ? 'Customer not known yet' : customerOf(i))}</strong><span class="muted small">${i.id} · Issued ${day(i.date)}</span></span><strong>${money(openAmount(i))}</strong></li>`).join('');
  const box = $('#client-card');
  box.innerHTML = `<div class="card-head">${logoHtml(c, 'big')}<div><h2>${c.name}</h2><p class="muted small">Client since ${longDay(c.since)}</p></div></div>
    <p>${c.about}</p>
    <p class="small muted">Contact: ${c.contact} · ${c.email}</p>
    <div class="facts">${fact('Open invoices', f.open.length)}${fact('Open amount', money(f.owed))}${fact('Payments to check', f.todo)}${fact('Payments done', f.done)}${fact('Customer credit', money(f.credit))}${fact('Average days to pay', f.days ?? '—')}</div>
    <h3>Oldest unpaid invoices</h3>
    ${owes ? `<ul class="owes">${owes}</ul>` : '<p class="muted">Nothing is owed.</p>'}
    <label class="field">Private note<textarea id="client-note" data-client="${c.id}" rows="2" placeholder="For example: send statement on Fridays">${esc(notes[c.id] || '')}</textarea></label>
    <div class="dialog-actions"><button type="button" class="btn btn-ghost" data-action="close-card">Close</button><button type="button" class="btn btn-primary" data-action="open-client" data-id="${c.id}" autofocus>Open work queue</button></div>`;
  box.showModal();
};
ACTIONS['close-card'] = () => $('#client-card').close();
ACTIONS['open-client'] = (el) => { $('#client-card').close(); ACTIONS.go({ dataset: { page: 'queue' } }); ACTIONS['pick-client'](el); };

/* ---------- My profile ---------- */
function profileHtml() {
  const languages = [['en', 'English'], ['es', 'Español'], ['fr', 'Français']];
  return `<form class="profile" id="profile-form">
    <div class="photo-row">${avatarHtml('big')}
      <div><label class="btn" for="photo">Upload photo</label><input class="sr-only" type="file" id="photo" accept="image/*">
      ${profile.photo ? '<button type="button" class="btn btn-ghost" data-action="remove-photo">Remove</button>' : ''}</div></div>
    <label class="field">Name<input id="name" required value="${esc(profile.name)}" autocomplete="off"></label>
    <label class="field">Work email<input type="email" value="${EMAIL}" readonly aria-describedby="email-help"></label>
    <p class="muted small" id="email-help">Your company manages this address. It cannot be changed here.</p>
    <label class="field">Language<select id="language">${languages.map(([id, label]) => `<option value="${id}" ${id === profile.language ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <div><button class="btn btn-primary" type="submit">Save changes</button></div>
  </form>`;
}

const saveProfile = () => { keep('matchbook-profile', profile); render(); };
ACTIONS['remove-photo'] = () => { profile.photo = ''; saveProfile(); };

document.addEventListener('submit', (e) => {
  if (e.target.id !== 'profile-form') return;
  e.preventDefault();
  profile.name = $('#name').value.trim() || profile.name;
  profile.language = $('#language').value;
  saveProfile();
  toast('Profile saved');
});

// The photo is made small before the browser keeps it.
document.addEventListener('change', (e) => {
  if (e.target.id !== 'photo' || !e.target.files[0]) return;
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 160;
    const side = Math.min(image.width, image.height);
    canvas.getContext('2d').drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 160, 160);
    URL.revokeObjectURL(image.src);
    profile.name = $('#name')?.value.trim() || profile.name;
    profile.photo = canvas.toDataURL('image/jpeg', 0.85);
    saveProfile();
  };
  image.onerror = () => toast('This file is not a picture.');
  image.src = URL.createObjectURL(e.target.files[0]);
});

document.addEventListener('input', (e) => {
  if (e.target.id !== 'client-note') return;
  notes[e.target.dataset.client] = e.target.value;
  keep('matchbook-notes', notes);
});
