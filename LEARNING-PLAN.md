# Learning plan: design engineer in 13 weeks

Project: **Shelf**, a film and book diary. Built solo, reviewed by a fellow designer.
Pace: each plan week holds two of the original weeks, so expect about 16-20 hours a week. Stretch ideas are optional.

## Roles

| | You | Fellow designer |
|---|---|---|
| Job | Author: code, PRs, merges | Reviewer, design QA, token owner |
| Also | Review their PRs | Open small PRs of their own |
| GitHub skill | Terminal and web | Web UI only |
| Time | 16-20 h/week | About 1 h/week |

Their PRs are small and made in GitHub's browser editor: token values in `tokens.json`, copy for empty and error states, README wording. Their other job is design QA: comment on the preview URL and file issues using the template.

Why a real second account and not a fake one: GitHub's terms allow one free personal account per person. Review swaps with the designer give you both sides legitimately.

## Review flow (repeat every PR)

1. Issue, from a Figma frame or a bug
2. Branch
3. Commits
4. PR opened, template filled
5. Automatic checks run (from week 11)
6. Preview URL created
7. Reviewer comments, requests changes, or approves
8. Author fixes and re-requests review
9. Merge, delete branch, close issue

Repo rule from week 1: `main` needs 1 approval. Nobody pushes to it.

## The 13 weeks

| Wk | Covers | Learn | Build in Shelf | With designer | Case block |
|---|---|---|---|---|---|
| 1 | Old 1-2 | Git, GitHub, semantic HTML, CSS box model, flexbox, grid | Repo, README, static home page with header and shelf grid | Invite them. Turn on branch protection, issue and PR templates. They file the first design-QA issue | 2 Problem, 3 Design |
| 2 | Old 3-4 | Responsive CSS, custom properties, type scale, Vercel deploy, review flow, merge conflicts | Responsive home, detail page layout, live site | First preview review. Review swap: their PR, then yours. Create a deliberate conflict | 4 Design to code, 9 Workflow |
| 3 | Old 5-6 | JS basics, DOM, events, forms | Shelf filter and sort, rating widget, search form | They test states. They own error and empty copy via PR | 6 Interaction |
| 4 | Old 7-8 | Async, fetch, JSON, TypeScript basics | Film search from TMDB, loading and error states, code converted to TS | Their token PR, your review | 7 Engineering |
| 5 | Old 9-10 | React components, props, state, hooks | Home page in React, shelves and ratings state | Parity review against Figma, QA issues | 4 Design to code, 7 Engineering |
| 6 | Old 11-12 | Composition, lists, forms in React, Next.js routing and layouts | Add-to-shelf dialog, Discover, Search, Detail, My shelves pages | Navigation review | 6 Interaction, 7 Engineering |
| 7 | Old 13-14 | Env vars, persistence, Figma variables and design tokens | Save to browser storage, API key handling, token file from Figma | They own `tokens.json` and open PRs against it. Full-app QA pass | 5 System, 7 Engineering |
| 8 | Old 15-16 | Tailwind, token mapping, building primitives | Tokens wired in, Button, Input, Card, Dialog replace duplicates. Count before and after | Parity review against Figma components | 5 System |
| 9 | Old 17-18 | Storybook, accessibility, dark mode | Documented components with states, keyboard, focus, contrast, dark theme | They review stories and check contrast and tone | 5 System, 8 Quality |
| 10 | Old 19-20 | CSS transitions, easing, Motion library | Micro-interactions, page transitions, shelf drag | They judge feel on preview. Deliberate request-changes cycle | 6 Interaction |
| 11 | Old 21-22 | Core Web Vitals, image and font loading, Playwright, GitHub Actions | Poster grid optimization, Lighthouse before and after, CI on every PR, checks required | Review the numbers. Merges need approval and green checks | 8 Quality, 9 Workflow |
| 12 | Old 23-24 | Figma Dev Mode, Code Connect, Figma MCP, GitHub Releases | Handoff doc, polish, real content, v1.0 | They review the handoff doc. Final QA pass | 4 Design to code, 10 Results |
| 13 | Old 25-26 | Case study writing, portfolio site | Draft all 10 blocks, publish, start applying | They read the draft as a reader | All, 1 Hero |

## Stretch ideas (pick any, no limits)

- Accounts and a real database (Supabase), so shelves sync across devices
- Import from a Goodreads or Letterboxd CSV
- Year-in-review stats page with charts
- Shareable shelf cards that export as images
- Installable app (PWA) with offline mode
- Keyboard-first command menu (Cmd+K)
- Recommendation feature using an AI model
- Open-source the component library as a package

## Habits that make the case study easy

- Screenshot every PR conversation worth showing.
- Save assets in `case-study-assets/` every week.
- Record 10-second screen captures of each finished interaction.
- Write a short decision note in each PR description. They become case study text.
