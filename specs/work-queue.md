# Spec: Work queue

Status: draft 11

## 1. Purpose

Show which payments still need attention, so the user can check and clear them quickly, verify every detail themselves, and always know how much is left.

## 2. Who uses it

Someone who matches payments: an accountant at a firm with many client businesses, or a finance team member at one company.

## 3. Words we use

| Word | Meaning |
|---|---|
| Payment | Money received, one line from the bank statement |
| Invoice | A request for money that we sent |
| Credit note | A document that lowers what the customer owes |
| Link | A connection between a payment and an invoice, with an amount |
| Difference | Payment amount minus the linked amounts |
| Open amount | What is still owed on an invoice |

## 4. Layout

**Side menu:** dark, on the left. Logo (client firm's brand) on top, then Work queue, Invoices, Clients, each with an icon. It is always open on wide screens. On narrow screens a menu button opens it over the page.

**Top bar:** dark. Menu button, search, and the signed-in person's initials.

**Frame:** no top bar. Menu on the left: Work queue, Invoices, Clients, and at the bottom the signed-in person (opens My profile).

**Page header:** large page title (heading font) on the left. On the right: search, then the client selector.

**Client selector and tabs:** the selector is in the page header, tabs are under it. The selector reads "Client: name": it is the business whose bank account we are looking at. To do, Done, each with a count. They look like tabs (underline on the selected one), not like buttons.

**Table toolbar:** on the right: Status, Date range, Amount range, Columns. Small soft-gray buttons with an icon.

**Table:** bordered, with a shaded header row and a line between rows. Columns: checkbox, date (with year below), paid by (who sent the money to the client), note, amount, status, invoices (count, with invoice numbers below). Widths are shares of the table, so wide screens have no large gap. "Columns" shows or hides date, note, status and invoices.

**Table footer:** total amount of the listed rows, then pages (previous, numbers, next), "1-10 of 21" and rows per page (10, 25, 50).

**Side panel** (normal width): payer, date and note, then the sum, reason and action buttons.

The sum is one block with all amounts in one right-hand column:
1. **Money received:** the payment amount, large. The label is gray.
2. One line per invoice with the amount it still needs. A credit note amount has a minus: −€50.00. Labels are aligned on the left, amounts on the right.
3. **Invoices total**, when there is more than one line.
4. The result: "✓ Match" (green), "Still owed €X" (amber) or "Extra €X" (blue).

 If the invoice is made out to another name than the payer, a notice says so.

**Invoices page:** search in the header (invoice, client, customer, date, amount, state). The "Issued" header has a calendar to pick dates. The "Amount" header has an arrow to sort smallest or largest first.

**Clients page:** search in the header. Clicking a client opens a pop-up and stays on the page: logo, description, client since, contact, open invoices and amount, payments to check and done, customer credit, average days to pay, oldest unpaid invoices, a private note, "Open work queue".

**My profile:** upload or remove a photo, change name, work email (shown, not editable), language (English, Spanish, French). Saved in the browser. Names, notes, dates and some longer messages stay in English.

**Invoice document:** clicking an invoice number (side panel, "Add invoice" results, Invoices page) opens a pop-up without leaving the page. Left: the document as issued, in Portuguese, with the usual parts of a Portuguese invoice (seller, buyer, tax numbers, dates, lines, VAT, total, ATCUD and QR code). It is a made-up sample with no tax value. Right: the data read from it (number, seller, buyer, dates, VAT, total, open amount, comment). "Add" links the invoice to the selected payment when that is possible. If there is no document, the pop-up says so and still shows the data.

**Ask customer:** shown when there are several possible invoices and none is linked. It opens a ready message to the payer, which the user can edit. "Copy message" copies it, so the user can paste it into email, WhatsApp or whatever that payer uses. The product sends nothing itself. The payment stays "To check", the panel shows "Message to [payer] copied [date]. Waiting for answer.", History records it, and Undo takes that note back. If copying fails, the text is selected for copying by hand.

**Older:** among possible invoices, the one issued first is labelled "Older" (or "Oldest" when there are more than two). Nothing is selected automatically.

**Radio buttons:** one circle with a dot. Mouse and keyboard look the same.

## 5. Statuses

| Status | When | Tab |
|---|---|---|
| Suggested match | The system proposes links, also when the amounts differ. Nobody has confirmed | To do |
| To check | No proposal, or the user rejected it | To do |
| Done | A person confirmed | Done |

Invoices have their own state: Not paid, Partly paid, Paid, Overpaid.

## 6. Interactions

### List
- Click a row: it is selected and the side panel opens.
- Up and down arrows move the selection. The list scrolls, and changes page, to keep it visible.
- Click a column header: sort by date, payer or amount. Click again to reverse.
- Filter by status, date range and amount range. Active filters are shown and can be removed one by one.
  - Status: a list with checkboxes.
  - Date range: a calendar. Pick a start and an end day, or a quick range (This month, Last month, Last 30 days).
  - Amount range: "From" and "To" fields.
  - Each has "Apply" and "Clear".
- Search by payer, note, amount or invoice number. "800" finds 800.00.
- Long notes are cut with "…" and shown in full in the panel.

### Default order
Suggested match first, then To check by largest amount. A sort chosen by the user stays until they change it.

### Confirm
- Button "Confirm", or Enter.
- If the difference is zero: confirms at once, shows a message with Undo, selects the next payment.
- If the difference is not zero: does not confirm at once. A dialog explains it.
  - Shortfall: one group of choices. "Customer still owes it" (selected first; the invoice stays Partly paid), or do not collect it because of a bank fee, agreed discount or rounding (the invoice is closed).
  - Extra money: confirm and it is saved as credit for that payer.
- A shortfall is never written off automatically, even under 1.00.

- What is saved: a written-off amount shows with its reason on the Done payment. Credit shows on the Done payment, on later payments from the same payer, and per client on the Clients page. Using credit to pay an invoice is not in version 1.
- Each linked invoice says what will happen to it, for example "Paid after you confirm".

### Feedback after Confirm and Reject
- The next payment is selected.
- The side panel slides up and the next one comes in from below. The buttons stay still. A dialog closes first.
- Confirm plays a short chime. Reject is silent.
- With "reduce motion" switched on in the system, nothing slides.

### Reject
- Button "Reject", or Backspace (not while typing in a field).
- The links are removed, status becomes To check, message with Undo.

### Add or remove an invoice by hand
- "Add invoice" shows only while some of the payment is not covered by an invoice: no match found, a match was rejected or removed, or the customer paid for more than the system found.
- "Add invoice" searches the customer's open invoices. All open invoices can also be searched.
- Each linked invoice has "Remove".
- The difference updates immediately.

### Undo and reopen
- Undo is offered in the message and with Cmd+Z, for the latest action.
- Anyone can reopen any Done payment later from the Done tab (there are no logins yet). This asks for confirmation.
- History shows who confirmed, rejected or reopened, and when.

### Bulk confirm
- Select several rows with checkboxes. Only Suggested matches with zero difference can be confirmed together.
- Before confirming, show count and total, and list any skipped rows with the reason.
- One Undo reverses the whole group.

### Keyboard
| Key | Action |
|---|---|
| Up, Down | Move selection |
| Enter | Confirm |
| Backspace | Reject |
| Left, Right | Move between Confirm and Reject, or between dialog buttons |
| Esc | Clear search, close dialog |
| / | Go to search |
| Cmd+Z | Undo |
| ? | Show shortcuts |

Confirm and Reject buttons show their keys. The button that Enter will press is outlined; it is Confirm when a payment is selected. In a dialog, Up and Down choose, Left and Right move between buttons, Enter presses, Esc cancels.

## 7. Expanded view

Removed. The invoice pop-up (section 4) shows the document instead.

## 8. Checking a match

The user can verify everything without trusting the suggestion. All linked items are listed with dates, amounts, total paid and open amount. The reason for a suggestion is written in plain words, for example "Same amount and invoice number in the note".

## 9. Cases the design must cover

| # | Case | What the user sees |
|---|---|---|
| C1 | One payment, one invoice, exact amount | Suggested match, difference 0 |
| C2 | One payment covers 2 or more invoices (800 pays 500 + 300) | All invoices listed with a total |
| C3 | Several payments for 1 invoice (500 + 300 pay 800) | All payments listed, "800 of 800 paid" |
| C4 | Partial payment (only 500 of 800) | "500 of 800 paid, 300 left". Invoice stays Partly paid |
| C5 | Small shortfall, such as a bank fee (985 for 1,000) | Difference 15. Confirm asks: still owed, or do not collect |
| C6 | Overpayment (850 for 800) | "50 extra". Can stay as unused credit |
| C7 | Credit note applies (invoice 800, credit 50, payment 750) | Credit note listed, difference 0 |
| C8 | Two invoices with the same amount | To check, both offered as candidates, none preselected. The user can open each document, see which is older, and ask the customer |
| C9 | Possible duplicate payment (same payer, amount, date) | Warning on both rows |
| C10 | New payment points to an invoice that is already paid | Payment stays in To do, because it still has no match. Warning; the invoice cannot be linked again without reopening |
| C11 | No matching invoice | To check, "No invoice found", with Add invoice |
| C12 | Payer name differs from the name on the invoice | A notice in the side panel |
| C13 | Different currency (**later, not in version 1**) | Both currencies shown. No automatic difference, user enters the converted amount |
| C15 | Money going out or a refund | Not shown in this queue |
| C16 | Someone else confirmed it a moment ago | Message with who and when, row refreshes, no double confirm |

## 10. States

| State | What the user sees |
|---|---|
| Loading list | Placeholder rows |
| All done | "Nothing left to match", link to Done |
| No payments yet | Explains that payments appear after a bank statement is added |
| No search or filter results | "No payments found", button to clear |
| Load error | What went wrong, "Try again" |
| Save error | The row returns to its old status, message with "Try again" |
| Offline | Banner, actions are paused |

## 11. Client selector

- Lists client businesses with the number of payments left.
- Switching loads that client's list and clears selection, search and filters.
- Hidden if there is only one client.

## 12. Large lists, accessibility, screen sizes

- Stays smooth with 5,000 payments.
- Everything works by keyboard. Focus is always visible.
- Screen readers announce status changes, such as "Confirmed, 41 left".
- Status is never shown by color alone.
- Money is aligned to the right, with two decimals and currency. Version 1 uses euros only.
- Desktop first. On narrow screens the panel opens full screen.

## 13. Done when

- [ ] A zero-difference match can be confirmed with one key press
- [ ] A non-zero difference can never be confirmed by accident
- [ ] Amounts and counts update immediately
- [ ] Cases C1 to C16 are designed, except C13
- [ ] All states in section 10 are designed

## 14. Separate specs

Drag to match, reasons for differences, dashboard, AI helper. Not planned: file upload, logins.

## 15. Decisions

1. No automatic acceptance of a shortfall under 1.00. It is shown, and the user decides in the confirm dialog.
2. Anyone can reopen a Done payment for now. History records who did it.
3. Version 1 uses euros only. Case C13 is for later.
