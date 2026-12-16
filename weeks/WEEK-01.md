# Week 1: Git, GitHub, HTML, CSS layout

Covers old weeks 1-2. Budget 16-20 hours.
Goal: a static Matchbook work queue with a detail panel at laptop width, in a GitHub repo, with your designer invited and a first PR merged.

Git commands with explanations are in [HOW-TO-GUIDE.md](../HOW-TO-GUIDE.md). Unknown words are in [GLOSSARY.md](../GLOSSARY.md).

## What you learn

1. **Git and GitHub**: repo, commit, branch, push, pull request, issue
2. **Semantic HTML**: header, nav, main, aside, table, button vs link
3. **CSS box model**: margin, padding, border, `box-sizing: border-box`
4. **Flexbox**: one-direction layout (top bar, rows of buttons)
5. **Grid**: two-direction layout (sidebar, queue, detail panel)
6. **CSS variables**: use values from `tokens.json`

## Day plan

| Day | Hours | Do |
|---|---|---|
| 1 | 3 | Git basics and first push (see HOW-TO-GUIDE) |
| 2 | 3 | Semantic HTML: page structure and table, no CSS |
| 3 | 3 | Box model and basic styling with tokens |
| 4 | 3 | Flexbox. Play Flexbox Froggy, then build the top bar |
| 5 | 3 | Grid. Play Grid Garden, then build the three-column layout |
| 6 | 2 | Figma: the same screen at 1440px wide, then compare |
| 7 | 2 | Collaboration setup and first PR |

## Resources (free)

- MDN Web Docs, developer.mozilla.org
- web.dev Learn HTML and Learn CSS, web.dev/learn
- Flexbox Froggy, flexboxfroggy.com
- Grid Garden, cssgridgarden.com
- GitHub Skills "Introduction to GitHub", skills.github.com
- Pro Git book, git-scm.com/book

## Build: work queue screen

Put code in `site/`. Files: `index.html`, `styles.css`.

- Top bar with "Matchbook" and a client selector showing a fictional client name (spec: [work queue](../specs/work-queue.md))
- Left sidebar: Queue, Done, Dashboard
- Middle: a `<table>` with 10 made-up payments: date, payer, note, amount, status (Suggested match, To check, Done)
- Right panel: one selected payment, the suggested invoices, the difference, and buttons "Confirm" and "Reject" (they don't work yet, that is week 3)

Rules:
- Start at laptop width (1280px). Phone layout is week 2.
- Semantic tags. Real `<button>` and `<a>`, no clickable `<div>`.
- Name CSS variables by meaning (`--color-brand`, `--color-surface`, `--radius-md`), never by look (`--purple`). This makes client themes possible later.
- Status must use words, not only color.
- No frameworks yet.

## Collaboration setup (day 7)

1. Invite your designer in the repo's Settings, Collaborators.
2. Add a rule for `main`: require a pull request and 1 approval. If the option is missing on a private repo, make the repo public.
3. Create an issue from the **Feature** template: "Build work queue screen". Link a Figma frame.
4. Work on a branch named `feature/work-queue`.
5. Commit, push, open a PR with the template.
6. Ask your designer to leave one comment and approve.
7. Merge. Delete the branch.
8. Ask your designer to file one issue with the **Design QA** template.

## Done when

- [ ] Repo on GitHub, designer invited
- [ ] `main` is protected
- [ ] Screen matches your Figma frame at laptop width
- [ ] First PR reviewed and merged
- [ ] One design-QA issue filed
- [ ] 3 screenshots in `case-study-assets/week-01/`: Figma frame, finished page, PR conversation

## Self-check questions

- What is the difference between `git add`, `git commit` and `git push`?
- Why use `<button>` and not a clickable `<div>`?
- Why is a payment list a `<table>`?
- When do you choose grid and when flexbox?
- Why name a variable `brand` and not `purple`?

## Case study notes

Feeds blocks 2 and 3. Write two sentences each in `case-study-assets/week-01/notes.md`.
