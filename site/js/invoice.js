// The invoice pop-up (document and the data read from it) and "Ask customer".
// Every document is a made-up sample: invented names, numbers and tax details.
const SELLERS = {
  juniper: { rate: 6, goods: 'Pão e produtos de padaria', unit: 250, extra: 'Entrega ao domicílio', city: 'Lisboa' },
  harbor: { rate: 23, goods: 'Impressão de menus e cartazes', unit: 1200, extra: 'Acabamento e embalagem', city: 'Porto' },
  northfield: { rate: 23, goods: 'Serviços de design (horas)', unit: 4500, extra: 'Gestão de projeto', city: 'Braga' },
};

const euro = (cents) => `${cents < 0 ? '-' : ''}${(Math.abs(cents) / 100).toLocaleString('pt-PT', { minimumFractionDigits: 2, useGrouping: 'always' })} €`;
const addDays = (date, days) => new Date(Date.parse(`${date}T12:00Z`) + days * 864e5).toISOString().slice(0, 10);
const ptDate = (date) => date.split('-').reverse().join('-');

// Totals include VAT, so the lines are worked out backwards from the total.
function docLines(i) {
  const s = SELLERS[i.client];
  const net = Math.round(i.amount / (1 + s.rate / 100));
  if (i.type === 'credit') return { net, vat: i.amount - net, lines: [['Devolução de artigos', 1, net]] };
  const quantity = Math.max(1, Math.floor((net * 0.96) / s.unit));
  const unit = Math.min(s.unit, net);
  const period = `${ptDate(addDays(i.date, -11))} a ${ptDate(addDays(i.date, -1))}`;
  return { net, vat: i.amount - net, lines: [[`${s.goods}, ${period}`, quantity, unit], [s.extra, 1, net - quantity * unit]].filter((l) => l[1] * l[2] !== 0) };
}

// A drawing that looks like a QR code. It holds no data.
function fakeQr(seed) {
  let n = [...seed].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7) % 2147483647;
  let squares = '';
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      n = (n * 48271) % 2147483647;
      const corner = [[0, 0], [14, 0], [0, 14]].find(([cx, cy]) => x >= cx - 1 && x <= cx + 7 && y >= cy - 1 && y <= cy + 7);
      const ring = corner && Math.max(Math.abs(x - corner[0] - 3), Math.abs(y - corner[1] - 3));
      if (corner ? ring === 3 || ring < 2 : n % 2) squares += `M${x} ${y}h1v1h-1z`;
    }
  }
  return `<svg class="qr" viewBox="0 0 21 21" aria-hidden="true"><path d="${squares}"/></svg>`;
}

const orderNumber = (i) => `${customerOf(i).replace(/[^A-Z]/g, '').slice(0, 2) || 'CL'}-${2200 + Number(i.id.replace(/\D/g, '')) % 700}`;

function paperHtml(i) {
  const s = SELLERS[i.client];
  const credit = i.type === 'credit';
  const d = docLines(i);
  return `<article class="paper" lang="pt" aria-label="Document">
    <header><div><strong class="seller">${clientName(i.client)}</strong><span>Rua do Exemplo, 1<br>1000-000 ${s.city}<br>NIF 000 000 000</span></div>
      <div class="right"><strong class="kind">${credit ? 'Nota de crédito' : 'Fatura'}</strong><span>${credit ? 'NC' : 'FT'} ${i.id}<br>ATCUD: AMOSTRA-${i.id.replace(/\D/g, '')}<br>Original</span></div></header>
    <div class="parties"><div><b>Cliente</b><span>${esc(customerOf(i))}<br>NIF 000 000 000</span></div>
      <div class="right"><b>Data de emissão</b><span>${ptDate(i.date)}</span>${credit ? '' : `<b>Data de vencimento</b><span>${ptDate(addDays(i.date, 15))}</span>`}</div></div>
    <table><thead><tr><th>Descrição</th><th>Qtd.</th><th>Preço unit.</th><th>IVA</th><th>Valor</th></tr></thead>
      <tbody>${d.lines.map(([name, q, unit]) => `<tr><td>${name}</td><td>${q}</td><td>${euro(unit)}</td><td>${s.rate}%</td><td>${euro(q * unit)}</td></tr>`).join('')}</tbody></table>
    <dl class="sums"><dt>Total sem IVA</dt><dd>${euro(d.net)}</dd><dt>IVA ${s.rate}%</dt><dd>${euro(d.vat)}</dd><dt class="grand">Total</dt><dd class="grand">${euro(i.amount)}</dd></dl>
    <p><b>Observações</b><br>${credit ? 'Crédito por artigos devolvidos.' : `Encomenda n.º ${orderNumber(i)}. Pagamento por transferência bancária.`}<br>IBAN PT50 0000 0000 0000 0000 0000 0</p>
    <footer>${fakeQr(i.id)}<span>Documento de demonstração com dados inventados.<br>Sem valor fiscal.</span></footer>
  </article>`;
}

function readHtml(i) {
  const s = SELLERS[i.client];
  const credit = i.type === 'credit';
  const rows = [['Number', i.id], ['Seller', clientName(i.client)], ['Customer', esc(customerOf(i))], ['Issued', longDay(i.date)],
    ...(credit ? [] : [['Due', longDay(addDays(i.date, 15))], ['Order number', orderNumber(i)]]),
    [`VAT ${s.rate}%`, money(docLines(i).vat)], ['Total', money(i.amount)],
    ...(credit ? [] : [['Open amount', money(openAmount(i))], ['State', stateBadge(i)]])];
  return `<dl class="read">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
}

ACTIONS['view-invoice'] = (el) => {
  const i = invoice(el.dataset.invoice);
  const p = app.page === 'queue' ? payment(app.selected) : null;
  const canAdd = p && !offline && p.status !== 'done' && i.type === 'invoice' && openAmount(i) > 0 && !p.links.some((l) => l.id === i.id) && difference(p) > 0;
  const box = $('#invoice-view');
  box.innerHTML = `<h2>${i.id}</h2><div class="invoice-columns">
    ${i.pdf === 'missing' ? '<p class="paper missing">No document attached to this invoice.</p>' : paperHtml(i)}
    <div><h3>Read from the invoice</h3>${readHtml(i)}</div></div>
    <div class="dialog-actions"><button type="button" class="btn btn-ghost" data-action="close-invoice" autofocus>Close</button>${canAdd ? `<button type="button" class="btn btn-primary" data-action="add-from-view" data-invoice="${i.id}">Add to payment</button>` : ''}</div>`;
  box.showModal();
  box.scrollTop = 0;
};
ACTIONS['close-invoice'] = () => $('#invoice-view').close();
ACTIONS['add-from-view'] = (el) => { $('#invoice-view').close(); addLink(payment(app.selected), el.dataset.invoice); };

/* ---------- Ask customer ---------- */
ACTIONS['ask-customer'] = () => {
  const p = payment(app.selected);
  if (!p?.candidates || offline) return;
  const choices = p.candidates.map((id) => `${id} (${longDay(invoice(id).date)})`).join(' or ');
  const message = `Hello,\n\nWe received ${money(p.amount)} on ${longDay(p.date)}. Is it for ${choices}?\n\nThank you`;
  dialog(`Ask ${esc(p.payer)}`, `<label class="field">Message<textarea id="ask-message" rows="7">${esc(message)}</textarea></label>`,
    'Copy message', () => copyMessage(p, $('#ask-message').value));
};

// The user pastes the message into email, WhatsApp or whatever this payer uses.
async function copyMessage(p, text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    ACTIONS['ask-customer']();
    $('#ask-message').value = text;
    $('#ask-message').select();
    return toast('Could not copy. Copy the selected text yourself.');
  }
  change([p], (x) => {
    x.asked = day(new Date().toLocaleDateString('en-CA'));
    x.history = [{ action: `Copied a message to ${x.payer}`, who: ME, when: now() }, ...x.history];
  }, () => 'Message copied');
}
