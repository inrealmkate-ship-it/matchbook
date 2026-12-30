# Matchbook

[![Open the app](https://img.shields.io/badge/Open-the_app-CB2752?style=for-the-badge)](https://inrealmkate-ship-it.github.io/matchbook/)

Matchbook matches bank payments to invoices. It is built for accounting firms that look after many client businesses, and for company finance teams.

![Matchbook work queue: a list of payments to check, with the selected payment's linked invoice and difference on the right](docs/screenshot.png)

## What you can do

- See what still needs attention, per client, in **To do** and **Done**
- Check a suggested match: linked invoices, difference and the reason for the suggestion
- Confirm, reject, add or remove invoices, undo and reopen
- Confirm several exact matches at once
- Decide what happens with a shortfall or an overpayment, so a difference is never accepted by accident
- Browse with a side menu, table pages and a column picker
- Look up all invoices and clients on their own pages
- See expected and received money and what is left to match on the **Dashboard**
- Close a month, and look back at closed months, in **Month-end close**
- Search, filter and sort
- Use the mouse, or keyboard shortcuts (press `?` to see them)

The app acts as if today is 28 December 2026. It opens with sample data. Changes reset when you reload the page.

## Situations to try

| Situation | Link |
|---|---|
| Loading | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=loading) |
| Load error | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=load-error) |
| No payments yet | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=empty) |
| All done | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=all-done) |
| Offline | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=offline) |
| Save error (confirm once) | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=save-error) |
| Someone else confirmed first (confirm once) | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=conflict) |
| One client only | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=one-client) |
| Early in the month | [open](https://inrealmkate-ship-it.github.io/matchbook/?today=2026-12-10#dashboard) |
| New month, not closed | [open](https://inrealmkate-ship-it.github.io/matchbook/?today=2027-01-04#dashboard) |
| Month ready to close | [open](https://inrealmkate-ship-it.github.io/matchbook/?today=2027-01-04&state=all-done#month) |
| 5,000 payments | [open](https://inrealmkate-ship-it.github.io/matchbook/?size=5000) |

## How it is built

- Plain HTML, CSS and JavaScript, with no frameworks
- Spec first: [work queue](specs/work-queue.md), [navigation](specs/navigation.md), [dashboard](specs/dashboard.md), [month-end close](specs/month-end-close.md)
- [Design tokens](tokens.json) for color, type, spacing and corners, turned into CSS variables by a script
- Published to GitHub Pages on every change to `main`

| Folder or file | What it holds |
|---|---|
| `site/` | The app |
| `specs/` | Product specs |
| `tokens.json` | Design tokens shared by design and code |
| `scripts/` | Builds `site/css/tokens.css` from the tokens |
| `.github/` | Publishing workflow, issue and pull request templates |

## Run it on your computer

```bash
python3 -m http.server 4173 --directory site
```

Then open http://localhost:4173.
