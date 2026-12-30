# Spec: Navigation

Status: draft 1

## 1. Purpose

Let the user move between pages and see, from any page, what is waiting.

## 2. Side menu

| Order | Item | Shows next to it | Client selector on the page |
|---|---|---|---|
| 1 | Dashboard | | Yes |
| 2 | Work queue | Number of payments left to do for the chosen client | Yes |
| 3 | Month-end close | A dot when it is time to close the month | Yes |
| 4 | Invoices | | No |
| 5 | Clients | | No |
| Bottom | Signed-in person | Opens My profile | No |

- The app opens on **Work queue**, because matching is the daily job. Dashboard is first in the list.
- Done is a tab inside Work queue, not a menu item.
- Month-end close always has its place in the menu. It never appears or disappears.
- The number and the dot belong to the chosen client. They are hidden while payments load, when loading fails and when there is nothing to count.
- The dot shows in the same periods as the reminder on the dashboard: the last 7 days of the month, and afterwards until the month is closed. See [month-end-close.md](month-end-close.md).
- On narrow screens the menu opens from the menu button, with the same number and dot.

## 3. Client selector

The chosen client stays the same when moving between pages. See [work-queue.md](work-queue.md), section 11.

## 4. Search

- Work queue, Invoices and Clients search their own lists as the user types.
- On Dashboard and Month-end close, typing and pressing Enter opens the Work queue with those words.
- My profile has no search.

## 5. Page addresses

`#dashboard`, `#month`, `#invoices`, `#clients`, `#profile`. No ending means Work queue. Reloading keeps the page.
