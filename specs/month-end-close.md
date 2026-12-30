# Spec: Month-end close

Status: draft 1

## 1. Purpose

Finish a month for one client: see what stands in the way, clear it, close the month, and look back at earlier months.

## 2. Words we use

| Word | Meaning |
|---|---|
| Open month | The month that is not closed yet |
| Done | A payment a person confirmed |
| Blocker | A payment that cannot be confirmed as it is: possible duplicate, no invoice linked, or an invoice still to choose |

A payment with different amounts is not a blocker: the user can decide it in the confirm dialog.

## 3. Layout

1. Month picker: the open month first, then closed months. Each is marked "(open)" or "✓".
2. For the open month: the title "Close December" with progress at the right end of the same line, checklist cards, "Close December" button. Progress is a compact bar of small ticks in the brand color (one per payment, 30 at most) and the percentage, with no other words.
3. Numbers: expected, received, the gap between them, payments.

A closed month shows who closed it, when, and the numbers. It has no checklist.

## 4. Checklist cards

One card per kind of work: Possible duplicate, No invoice linked, Choose an invoice, Amounts differ, Ready to confirm. Each has a large outlined icon in the brand color, without a box around it, the name, the number of payments and "Open". Cards carry no "Blocker" label. A card with nothing left shows 0 and "✓ Done" in place of the button. The cards wrap onto more rows on narrower screens.

## 5. Slide-in panel

"Open" slides a panel in from the right, over Month-end close. The user never leaves the page. The [Dashboard](dashboard.md) uses the same panel.

- Header: the kind of work ("Possible duplicates"), client, month and number of payments. A cross at the top right.
- Content: the table of those payments and the details of the selected one, as in the Work queue. No To do and Done tabs, filters or column picker.
- Confirm, reject, add invoice, ask customer, undo, bulk confirm and the keyboard work as in the [Work queue](work-queue.md). "/" does nothing, because there is no search here.
- The list is fixed when the panel opens. A payment stays while the user works on it, for example after adding an invoice, and leaves once it is Done. The cards behind update.
- When no payments are left, the panel closes itself. The message with Undo stays on screen.
- Close with the cross, Esc or a click outside. Focus returns to the card. Work queue filters and sorting stay as they were.
- "View the payment that paid it" leaves for the Work queue, because that payment is under Done.
- On narrow screens the panel is full width, and a payment's details open over the table.

## 6. Closing

The button works only when **both** are true:

1. The month is over (from 1 January for December), because payments may still arrive.
2. Every payment dated in the month is Done.

Otherwise the button is off and the reason is written next to it. A confirm dialog comes before closing. History of the month records who and when.

## 7. Reopening

- "Reopen December" on the closed month, with a confirm dialog. Payments do not change.
- Reopening or undoing a payment of a closed month also reopens the month. The Reopen dialog says so.
- Months closed before this one cannot be reopened in version 1.

## 8. States and corner cases

| Case | What the user sees |
|---|---|
| All done before the month ends | Every line ✓, button off: "You can close December from 1 January" |
| Offline | Button off: "You are offline" |
| Client switched | That client's months. Closing one client does not close another |
| Loading, load error, no payments | Same as the dashboard |

## 9. Not in version 1

Closing with payments left over, notes on a closed month, export, permissions (who may close).

## 10. Done when

- [ ] A month with work left can never be closed
- [ ] Every "Open" shows exactly the counted payments
- [ ] The panel can be opened, used and closed with the keyboard only
- [ ] An empty panel is never shown
- [ ] A closed month can be looked at again
