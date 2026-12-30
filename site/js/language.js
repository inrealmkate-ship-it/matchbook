// Spanish and French for the interface. Names, notes and dates stay as they are.
const WORDS = [
  // English, Spanish, French
  ['Dashboard', 'Panel', 'Tableau de bord'], ['Month-end close', 'Cierre de mes', 'Clôture mensuelle'],
  ['Cash in: expected and received', 'Cobros: previstos y recibidos', 'Encaissements : attendus et reçus'],
  ['Expected', 'Previsto', 'Attendu'], ['Received', 'Recibido', 'Reçu'], ['Show as a table', 'Ver como tabla', 'Voir en tableau'],
  ['Payments left to do', 'Pagos pendientes', 'Paiements à traiter'], ['Payments', 'Pagos', 'Paiements'], ['Money', 'Importe', 'Montant'],
  ['Ready to confirm', 'Listos para confirmar', 'Prêts à confirmer'], ['Blockers', 'Bloqueos', 'Points bloquants'], ['Blocker', 'Bloqueo', 'Bloquant'],
  ['What it needs', 'Qué falta', 'Ce qu’il manque'], ['Possible duplicate', 'Posible duplicado', 'Doublon possible'],
  ['No invoice linked', 'Sin factura vinculada', 'Aucune facture liée'], ['Choose an invoice', 'Elegir factura', 'Choisir une facture'],
  ['Amounts differ', 'Importes distintos', 'Montants différents'], ['Month', 'Mes', 'Mois'], ['Difference', 'Diferencia', 'Écart'],
  ['Dismiss', 'Descartar', 'Masquer'],
  ['Work queue', 'Cola de trabajo', 'File de travail'], ['Invoices', 'Facturas', 'Factures'], ['Clients', 'Clientes', 'Clients'], ['My profile', 'Mi perfil', 'Mon profil'],
  ['To do', 'Pendiente', 'À faire'], ['Done', 'Hecho', 'Terminé'], ['Status', 'Estado', 'Statut'], ['State', 'Estado', 'État'],
  ['Date range', 'Fechas', 'Période'], ['Amount range', 'Importes', 'Montants'], ['Columns', 'Columnas', 'Colonnes'],
  ['Date', 'Fecha', 'Date'], ['Paid by', 'Pagado por', 'Payé par'], ['Note', 'Nota', 'Note'], ['Amount', 'Importe', 'Montant'], ['Total', 'Total', 'Total'],
  ['Suggested match', 'Sugerencia', 'Suggestion'], ['To check', 'Por revisar', 'À vérifier'], ['Rows per page', 'Filas por página', 'Lignes par page'],
  ['Confirm', 'Confirmar', 'Confirmer'], ['Reject', 'Rechazar', 'Refuser'], ['Reopen', 'Reabrir', 'Rouvrir'], ['Cancel', 'Cancelar', 'Annuler'],
  ['Clear', 'Borrar', 'Effacer'], ['Apply', 'Aplicar', 'Appliquer'], ['Undo', 'Deshacer', 'Annuler'], ['Close', 'Cerrar', 'Fermer'],
  ['Add', 'Añadir', 'Ajouter'], ['Remove', 'Quitar', 'Retirer'], ['＋ Add invoice', '＋ Añadir factura', '＋ Ajouter une facture'],
  ['Client:', 'Cliente:', 'Client :'], ['Client', 'Cliente', 'Client'], ['Customer', 'Comprador', 'Acheteur'], ['Invoice', 'Factura', 'Facture'],
  ['Issued', 'Emitida', 'Émise'], ['Open', 'Pendiente', 'Restant'], ['Paid', 'Pagada', 'Payée'], ['Not paid', 'Sin pagar', 'Impayée'],
  ['Partly paid', 'Pago parcial', 'Payée en partie'], ['Overpaid', 'Pagada de más', 'Trop-perçu'], ['Credit note', 'Nota de crédito', 'Avoir'],
  ['Money received', 'Dinero recibido', 'Montant reçu'], ['Invoices total', 'Total facturas', 'Total des factures'], ['✓ Match', '✓ Coincide', '✓ Concordance'],
  ['✓ Closed', '✓ Cerrada', '✓ Clôturée'], ['Still owed', 'Falta por pagar', 'Reste dû'], ['Extra', 'Sobrante', 'Excédent'],
  ['Confirm to choose what happens', 'Confirme para elegir qué hacer', 'Confirmez pour choisir la suite'],
  ['Saved as credit when you confirm', 'Se guarda como saldo al confirmar', 'Gardé comme crédit après confirmation'],
  ['No invoice', 'Sin factura', 'Aucune facture'], ['No invoice found', 'No se encontró factura', 'Aucune facture trouvée'],
  ['No open invoice fits this payment.', 'Ninguna factura abierta coincide con este pago.', 'Aucune facture ouverte ne correspond à ce paiement.'],
  ['Match rejected', 'Sugerencia rechazada', 'Suggestion refusée'], ['Profile saved', 'Perfil guardado', 'Profil enregistré'],
  ['Bank fee', 'Comisión bancaria', 'Frais bancaires'], ['Agreed discount', 'Descuento acordado', 'Remise convenue'], ['Rounding', 'Redondeo', 'Arrondi'],
  ['Or do not collect it, and close the invoice. Why?', 'O no cobrarlo y cerrar la factura. ¿Por qué?', 'Ou ne pas l’encaisser et clôturer la facture. Pourquoi ?'],
  ['The invoice stays partly paid.', 'La factura queda pagada en parte.', 'La facture reste payée en partie.'],
  ['Keyboard shortcuts', 'Atajos de teclado', 'Raccourcis clavier'], ['Open amount', 'Importe pendiente', 'Montant restant'],
  ['Open invoices', 'Facturas abiertas', 'Factures ouvertes'], ['Customer credit', 'Saldo a favor', 'Crédit client'], ['Nothing found', 'Sin resultados', 'Aucun résultat'],
  ['Upload photo', 'Subir foto', 'Importer une photo'], ['Name', 'Nombre', 'Nom'], ['Work email', 'Correo de trabajo', 'E-mail professionnel'],
  ['Language', 'Idioma', 'Langue'], ['Save changes', 'Guardar cambios', 'Enregistrer'],
  ['Your company manages this address. It cannot be changed here.', 'Su empresa gestiona esta dirección. No se puede cambiar aquí.', 'Votre entreprise gère cette adresse. Elle ne peut pas être modifiée ici.'],
  ['Payments to check', 'Pagos por revisar', 'Paiements à vérifier'], ['Payments done', 'Pagos hechos', 'Paiements traités'],
  ['Average days to pay', 'Días medios de pago', 'Délai moyen de paiement (jours)'], ['Oldest unpaid invoices', 'Facturas impagadas más antiguas', 'Plus anciennes factures impayées'],
  ['Private note', 'Nota privada', 'Note privée'], ['Open work queue', 'Abrir la cola', 'Ouvrir la file'], ['Nothing is owed.', 'No se debe nada.', 'Rien n’est dû.'],
  ['Search payer, note, amount, invoice', 'Buscar pagador, nota, importe, factura', 'Chercher payeur, note, montant, facture'],
  ['Search invoice, client, customer, date', 'Buscar factura, cliente, comprador, fecha', 'Chercher facture, client, acheteur, date'],
  ['Search clients', 'Buscar clientes', 'Chercher des clients'],
  ['Ask customer', 'Preguntar al comprador', 'Demander à l’acheteur'], ['Copy again', 'Copiar otra vez', 'Recopier'],
  ['Copy message', 'Copiar mensaje', 'Copier le message'], ['Message copied', 'Mensaje copiado', 'Message copié'], ['Message', 'Mensaje', 'Message'], ['Older', 'Más antigua', 'Plus ancienne'], ['Oldest', 'La más antigua', 'La plus ancienne'],
  ['Read from the invoice', 'Datos de la factura', 'Données de la facture'], ['Number', 'Número', 'Numéro'], ['Seller', 'Vendedor', 'Vendeur'],
  ['Due', 'Vence', 'Échéance'], ['Order number', 'Número de pedido', 'Numéro de commande'], ['Add to payment', 'Añadir al pago', 'Ajouter au paiement'],
  ['No document attached to this invoice.', 'Esta factura no tiene documento.', 'Aucun document joint à cette facture.'],
];

// Sentences with a number or name inside.
const PATTERNS = [
  [/^Confirmed, (\d+) left$/, 'Confirmado, quedan $1', 'Confirmé, il en reste $1'],
  [/^1 invoice$/, '1 factura', '1 facture'],
  [/^(\d+) invoices$/, '$1 facturas', '$1 factures'],
  [/^(\d+) invoices?, (\d+) credit notes?$/, 'Facturas: $1, notas de crédito: $2', 'Factures : $1, avoirs : $2'],
  [/^Customer still owes (.+)$/, 'El comprador aún debe $1', 'L’acheteur doit encore $1'],
  [/^(\S+) stays partly paid$/, '$1 queda pagada en parte', '$1 reste payée en partie'],
  [/^(.+) is missing$/, 'Faltan $1', 'Il manque $1'],
  [/^VAT (\d+)%$/, 'IVA $1 %', 'TVA $1 %'],
  [/^Issued (\d.+)$/, 'Emitida el $1', 'Émise le $1'],
  [/^Client since (.+)$/, 'Cliente desde $1', 'Client depuis $1'],
];

function translate(text, isButton) {
  const column = { es: 1, fr: 2 }[profile.language];
  const core = text.trim();
  if (!column || !core) return text;
  const word = WORDS.find((w) => w[0] === core);
  if (core === 'Open' && isButton) return text.replace(core, ['Abrir', 'Ouvrir'][column - 1]);
  if (word) return text.replace(core, word[column]);
  const pattern = PATTERNS.find((p) => p[0].test(core));
  return pattern ? text.replace(core, core.replace(pattern[0], pattern[column])) : text;
}

// Remember the English text, so switching back works.
function swap(holder, key, current, write, isButton) {
  const memory = holder.words || (holder.words = {});
  if (!memory[key] || memory[key].shown !== current) memory[key] = { en: current };
  memory[key].shown = translate(memory[key].en, isButton);
  if (memory[key].shown !== current) write(memory[key].shown);
}

function translatePage() {
  document.documentElement.lang = profile.language;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement.closest('script, textarea, option')) swap(node, 'text', node.nodeValue, (v) => { node.nodeValue = v; }, node.parentElement.tagName === 'BUTTON');
  }
  document.querySelectorAll('[placeholder]').forEach((el) => swap(el, 'placeholder', el.placeholder, (v) => { el.placeholder = v; }));
}

new MutationObserver(translatePage).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] });
