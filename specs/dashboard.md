# Spec: Dashboard

Status: draft 1

## 1. Purpose

Show, for one client, whether money is coming in as expected, what is left to match, and when the month needs closing.

## 2. Layout, top to bottom

1. Month reminder
2. Cash in: expected and received
3. Payments left to do

## 3. Month reminder

| When | Dashboard shows | Dot in menu |
|---|---|---|
| Before the last 7 days of the month | One line: "December closes after 31 Dec", progress in words, a link to Month-end close | No |
| Last 7 days of the month | The same line | Yes |
| New month, not closed | Warning "December is not closed yet", progress in words and as a bar, and "Open" | Yes |
| Closed | Card "December closed", with who and when, and "Dismiss" | No |
| Closed and dismissed | Nothing | No |

"Open" shows the payments left in the slide-in panel. When none are left, it goes to Month-end close, where the month is closed.

Progress reads like "9 of 30 done · 7 blockers". What counts is defined in [month-end-close.md](month-end-close.md).

## 4. Cash in chart

- Two bars per month: **Expected** and **Received**. Six months, the open month last and marked "(open)".
- **Expected:** invoices that fall due in the month (15 days after the issue date), minus credit notes.
- **Received:** money that arrived in the bank in the month, matched or not.
- Pointing at a month, or moving to it with the keyboard, shows both amounts.
- Clicking a month opens a small panel on the right, without leaving the Dashboard: month and client, who closed it and when, expected, received, the gap and the number of payments. The open month says "Not closed yet", shows the progress bar and has "Go to Month-end close". Close it with the cross, Esc or a click outside.
- "Show as a table" lists expected, received and the difference.
- Expected is gray and Received is the brand color. A legend names both.

## 5. Payments left to do

Uses every payment in the Work queue's To do tab, so the numbers agree.

**Summary:** payments, money, ready to confirm, blockers. Clicking a box opens its payments.

**Heatmap:** a table where darker cells hold more payments.

- Rows, what the payment needs: Possible duplicate, No invoice linked, Choose an invoice, Amounts differ, Ready to confirm. Each payment is in one row only, the first that applies.
- Columns, amount: under €500, €500–999, €1,000–1,999, €2,000 and more.
- Each cell shows its number, so color is not the only signal.
- Clicking a number opens those payments.
- Empty cells and boxes show 0 and cannot be clicked.

**Opening payments:** they appear in the slide-in panel over the Dashboard, the same panel as in [Month-end close](month-end-close.md), section 5. The user never goes to the Work queue.

## 6. States and corner cases

| Case | What the user sees |
|---|---|
| Loading | "Loading…" |
| Load error | What went wrong, "Try again" |
| No payments yet | Explains that payments appear after a bank statement is added |
| Nothing left to match | "Payments left to do" says every payment is confirmed. The chart stays |
| Client switched | Reminder, chart and heatmap change to that client |
| Offline | Banner. The dashboard can still be read |
| Narrow screen | Summary in two columns. The heatmap scrolls sideways |

## 7. Not in version 1

Choosing the period of the chart, comparing clients, export.

## 8. Done when

- [ ] Numbers match the Work queue after a confirm, reject, undo or reopen
- [ ] Every chart value can be read without a mouse
- [ ] A heatmap number or summary box opens exactly those payments
