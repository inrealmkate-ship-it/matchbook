// Loading, empty and error states, plus the narrow screen.
let loadState = ['loading', 'load-error'].includes(urlState) ? urlState : null;
if (urlState === 'empty') DATA.payments.length = 0;
if (urlState === 'all-done') DATA.payments.forEach((p) => { p.status = 'done'; });
if (urlState === 'empty' || urlState === 'all-done') app.selected = null;
app.narrowOpen = false;

const emptyHtml = (title, text, button = '') => `<div class="empty"><h3>${title}</h3><p class="muted">${text}</p>${button}</div>`;

function listMessage(rows) {
  if (loadState === 'load-error') return emptyHtml('Payments could not load', 'The bank data did not arrive. Check your connection and try again.', '<button class="btn" data-action="retry">Try again</button>');
  if (loadState === 'loading' || rows.length) return '';
  if (!mine().length) return emptyHtml('No payments yet', 'Payments appear here after a bank statement is added.');
  if (isFiltering()) return emptyHtml('No payments found', 'Try another search or remove a filter.', '<button class="btn" data-action="clear-all">Clear</button>');
  if (app.tab === 'todo') return emptyHtml('Nothing left to match', 'Every payment is confirmed.', '<button class="btn" data-action="tab" data-tab="done">View Done</button>');
  return emptyHtml('Nothing confirmed yet', 'Confirmed payments appear here.');
}

ACTIONS.retry = () => {
  loadState = 'loading';
  render();
  setTimeout(() => { loadState = null; render(); }, 1000);
};
ACTIONS.back = () => { app.narrowOpen = false; render(); };

const drawEverything = render;
render = () => {
  drawEverything();
  const message = listMessage(visibleRows());
  $('#list-message').innerHTML = message;
  $('table.payments').hidden = !!message;
  if (loadState) {
    $('#count-todo').textContent = $('#count-done').textContent = loadState === 'loading' ? '…' : '—';
    $('#panel').hidden = true;
    if (loadState === 'loading') $('#rows').innerHTML = `<tr class="skeleton">${'<td><i></i></td>'.repeat(7)}</tr>`.repeat(10);
  }
  $('.list').setAttribute('aria-busy', loadState === 'loading');
  // Without a payment to show, the list takes the whole width.
  $('.body').classList.toggle('no-panel', $('#panel').hidden && !loadState);
  document.body.classList.toggle('panel-open', app.narrowOpen && !$('#panel').hidden);
  if (!$('#panel').hidden && !$('#panel .back')) $('#panel').insertAdjacentHTML('afterbegin', '<button class="btn btn-ghost back" data-action="back">‹ Back to list</button>');
};

// On a narrow screen, choosing a payment opens the panel full screen.
document.addEventListener('click', (e) => {
  if (e.target.closest('tr[data-id]') && !e.target.matches('input')) { app.narrowOpen = true; render(); }
});
