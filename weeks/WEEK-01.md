# Week 1: Git, GitHub, HTML, CSS layout

Covers old weeks 1-2. Budget 16-20 hours.
Goal: a static Shelf home page (header + shelf grid) in a GitHub repo, with your designer invited and a first PR merged.

## What you learn

1. **Git and GitHub**: repo, commit, branch, push, pull request, issue
2. **Semantic HTML**: header, nav, main, section, article, figure, button vs link
3. **CSS box model**: margin, padding, border, `box-sizing: border-box`
4. **Flexbox**: one-dimensional layout (header, nav, rows)
5. **Grid**: two-dimensional layout (the shelf of posters)
6. **CSS variables**: use values from `tokens.json` as `--color-brand` and friends

## Day plan

| Day | Hours | Do |
|---|---|---|
| 1 | 3 | Git basics and first push (steps below) |
| 2 | 3 | Semantic HTML. Write the page structure with no CSS |
| 3 | 3 | Box model, then basic styling. Type and colors from tokens |
| 4 | 3 | Flexbox. Play Flexbox Froggy, then build the header |
| 5 | 3 | Grid. Play Grid Garden, then build the shelf grid |
| 6 | 2 | Design in Figma: header and shelf frame, then compare with your page |
| 7 | 2 | Collaboration setup and first PR (steps below) |

## Resources (free)

- MDN Web Docs: HTML and CSS guides, developer.mozilla.org
- web.dev Learn CSS and Learn HTML, web.dev/learn
- Flexbox Froggy, flexboxfroggy.com
- Grid Garden, cssgridgarden.com
- GitHub Skills "Introduction to GitHub", skills.github.com
- Pro Git book, free, git-scm.com/book

## Build: Shelf home page

Put code in `site/`. Files: `index.html`, `styles.css`.

Page needs:
- Header with logo text "Shelf", nav links (Films, Books, Stats) and a search input
- Page title and a short line of text
- A grid of 12 poster cards. Each card: image placeholder with 2:3 ratio, title, year
- Footer

Rules:
- Use semantic tags. No `div` where a real tag exists.
- All colors, spacing, radius from CSS variables copied from `tokens.json`.
- The grid fits as many columns as space allows: `grid-template-columns: repeat(auto-fill, minmax(160px, 1fr))`.
- No frameworks yet.

## Git steps (day 1)

Run in the project folder in a terminal. The repo is already initialized.

```bash
git status
```

```bash
git add .
```

```bash
git commit -m "Add project scaffold and plans"
```

Create an empty repo named `shelf` on GitHub (web UI, no README). Then connect and push:

```bash
git remote add origin https://github.com/YOUR-USERNAME/shelf.git
```

```bash
git push -u origin main
```

## Collaboration setup (day 7)

1. GitHub repo, Settings, Collaborators: invite your designer.
2. Settings, Branches (or Rules), add a rule for `main`: require a pull request and 1 approval. Turn on "Require approval". If your plan hides the option on private repos, make the repo public.
3. Create an issue from the **Feature** template: "Build home page header and shelf grid". Link a Figma frame.
4. Branch for the work:

```bash
git switch -c feature/home-page
```

5. Commit your page, push, open a PR using the template.
6. Ask your designer to open the preview or pull the code, then leave one comment and approve.
7. Merge. Delete the branch.
8. Ask your designer to file one issue with the **Design QA** template on the finished page.

## Done when

- [ ] Repo on GitHub, designer invited
- [ ] `main` is protected
- [ ] Home page matches your Figma frame at desktop width
- [ ] First PR reviewed and merged
- [ ] One design-QA issue filed by your designer
- [ ] 3 screenshots saved in `case-study-assets/week-01/`: Figma frame, finished page, the PR conversation

## Self-check questions

- What is the difference between `git add`, `git commit` and `git push`?
- Why use `<button>` and not a clickable `<div>`?
- When do you choose grid and when flexbox?
- What does `box-sizing: border-box` change?

## Case study notes

Feeds block 2 (problem and goals) and block 3 (design decisions). Write two sentences each in `case-study-assets/week-01/notes.md`.
