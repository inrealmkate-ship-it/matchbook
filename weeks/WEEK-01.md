# Week 1: Git, GitHub, HTML, CSS layout

Covers old weeks 1-2. Budget 16-20 hours.
Goal: a static Matchbook work queue with a side panel at laptop width, in a GitHub repo, with your designer invited and a first PR merged.

**Workflow:** AI builds the screens in Figma from the spec. You direct and review them, then build the page in code.

Git commands with explanations are in [HOW-TO-GUIDE.md](../HOW-TO-GUIDE.md). Unknown words are in [GLOSSARY.md](../GLOSSARY.md).

## What you learn

1. **Git and GitHub**: repo, commit, branch, push, pull request, issue
2. **Semantic HTML**: header, nav, main, aside, table, button vs link
3. **CSS box model**: margin, padding, border, `box-sizing: border-box`
4. **Flexbox**: one-direction layout (top bar, rows of buttons)
5. **Grid**: two-direction layout (sidebar, queue, detail panel)
6. **CSS variables**: use values from `tokens.json`, which wins over Figma

## Day plan

| Day | Hours | Do |
|---|---|---|
| 1 | 3 | Git basics and first push (see HOW-TO-GUIDE) |
| 2 | 2 | Figma: review the components, then the AI-built work queue screen, against the spec |
| 3 | 3 | Semantic HTML: page structure and table, no CSS |
| 4 | 3 | Box model and basic styling with tokens |
| 5 | 3 | Flexbox. Play Flexbox Froggy, then build the top bar |
| 6 | 3 | Grid. Play Grid Garden, then build the list and side panel layout. Compare with Figma |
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

Follow the approved Figma screen and the [work queue spec](../specs/work-queue.md):

- Top bar: logo, client selector with a fictional client name, search
- Summary: number and total of payments left
- Tabs: To do, Done
- List: a `<table>` with 10 made-up payments: checkbox, date, payer, note, amount, status (Suggested match, To check, Done), linked invoices
- Side panel: one selected payment, the suggested invoices, the difference, and buttons "Confirm" and "Reject" (they don't work yet, that is week 3)

Rules:
- Match the Figma screen at 1440px. It must still fit at 1280px. Phone layout is week 2.
- Semantic tags. Real `<button>` and `<a>`, no clickable `<div>`.
- Name CSS variables by meaning (`--color-action-primary`, `--color-bg-surface`, `--radius-card`), never by look (`--purple`). This makes client themes possible later.
- Status must use words, not only color.
- Fonts: Inter for text, Oswald for big headings.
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
- [ ] Figma screen reviewed and approved by you
- [ ] Coded page matches the approved Figma screen at laptop width
- [ ] First PR reviewed and merged
- [ ] One design-QA issue filed
- [ ] 3 screenshots in `case-study-assets/week-01/`: Figma frame, finished page, PR conversation

## Self-check questions

- What is the difference between `git add`, `git commit` and `git push`?
- Why use `<button>` and not a clickable `<div>`?
- Why is a payment list a `<table>`?
- When do you choose grid and when flexbox?
- Why name a variable `action-primary` and not `purple`?

## Case study notes

Feeds blocks 2 and 3. Write two sentences each in `case-study-assets/week-01/notes.md`.
