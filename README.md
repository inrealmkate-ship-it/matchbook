# Matchbook

[![Open the app](https://img.shields.io/badge/Open-the_app-CB2752?style=for-the-badge)](https://inrealmkate-ship-it.github.io/matchbook/)

A payment matching (reconciliation) workspace for businesses, with white-label theming and AI assistance. Concept project for learning design engineering. All data is made up.

## Demo

Press `?` in the app for keyboard shortcuts. Data is made up and resets when you reload.

Some situations are hard to reach by clicking. These links open them:

| Situation | Link |
|---|---|
| Loading | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=loading) |
| Load error | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=load-error) |
| No payments yet | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=empty) |
| All done | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=all-done) |
| Offline | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=offline) |
| Save error (confirm once) | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=save-error) |
| Someone else confirmed (confirm once) | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=conflict) |
| One client only | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=one-client) |
| Loading invoice (press Expand) | [open](https://inrealmkate-ship-it.github.io/matchbook/?state=pdf-loading) |
| 5,000 payments | [open](https://inrealmkate-ship-it.github.io/matchbook/?size=5000) |

## Project files

- Learning plan: [LEARNING-PLAN.md](LEARNING-PLAN.md)
- Case study plan: [CASE-STUDY-PLAN.md](CASE-STUDY-PLAN.md)
- Step-by-step guide: [HOW-TO-GUIDE.md](HOW-TO-GUIDE.md)
- Word meanings: [GLOSSARY.md](GLOSSARY.md)
- Week guides: [weeks/](weeks/)

## Folders

| Folder | Purpose |
|---|---|
| `site/` | The app code (HTML, CSS, JavaScript) |
| `scripts/` | Turns `tokens.json` into CSS variables |
| `tokens.json` | Design tokens shared between Figma and code |
| `case-study-assets/` | Screenshots, recordings, numbers for the case study |
| `.github/` | Issue and PR templates |

## How we work

1. Every change starts as an issue.
2. Work happens on a branch. Nobody pushes to `main`.
3. Open a pull request using the template and ask for review.
4. Merge after approval.
