# Learning plan: design engineer in 13 weeks

Project: **Matchbook**, a payment matching (reconciliation) workspace for businesses. Working name, concept project.
Web only, desktop first (finance teams mostly work on laptops), then adapted for phones.
Built solo, reviewed by a fellow designer. All data is made up (mock data). No real money.
Pace: each plan week holds two of the original weeks, so expect about 16-20 hours a week.

## The product

Who it is for: accounting firms that match payments for many client businesses. Also usable by a company's own finance team. Sold as a white-label product, so each firm uses its own branding. Accounting software handles the easy payments. Matchbook handles the messy leftovers: what matches, why money is missing, who to ask, what happened next. All firms and data are fictional.

Core features:
1. Work queue of payments waiting to be matched, with a selector for which client business you are working on
2. Suggested matches, each with a reason
3. Side panel to combine, split or explain a difference
4. Keyboard shortcuts and undo
5. Small dashboard: matched and left
6. AI helper: explain a match or a missing amount, draft a follow-up message, answer "who is late"
7. White-label theming: each client company gets its own colors, corner roundness, font and logo. It is set up per client by configuration. There is no theme switcher in the product

AI rule: AI suggests, a person decides. It never confirms a match or sends a message. The app works with AI switched off.

Theming rules: a client can change brand color, corner roundness, font and logo. Status colors (success, warning, error) and contrast levels are protected, so no theme can make the app unreadable.

## Roles

| | You | Fellow designer |
|---|---|---|
| Job | Author: code, PRs, merges | Reviewer, design QA, token owner |
| Also | Review their PRs | Open small PRs of their own, design a second client brand |
| GitHub skill | Terminal and web | Web UI only |
| Time | 16-20 h/week | About 1 h/week |

Their PRs are small and made in GitHub's browser editor: token values, copy for empty and error states, README wording. Their other job is design QA: comment on the preview and file issues using the template.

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

| Wk | Covers | Learn | Build in Matchbook | With designer | Case block |
|---|---|---|---|---|---|
| 1 | Old 1-2 | Git, GitHub, semantic HTML (including tables), box model, flexbox, grid | Repo, README, static work queue and detail panel at laptop width | Invite them. Branch protection, issue and PR templates. They file the first design-QA issue | 2 Problem, 3 Design |
| 2 | Old 3-4 | Responsive CSS, custom properties, type scale, Vercel deploy, review flow, merge conflicts | Tablet and phone layouts, live site | First preview review. Review swap: their PR, then yours. Deliberate conflict | 4 Design to code, 9 Workflow |
| 3 | Old 5-6 | JS basics, DOM, events, forms | Select a payment, confirm or reject a match, filter and sort the queue | They test the flow. They own error and empty copy via PR | 6 Interaction |
| 4 | Old 7-8 | Async, fetch, JSON, TypeScript basics | Mock data loaded from files, matching rules (amount, invoice number), loading and error states | Their token PR, your review | 7 Engineering |
| 5 | Old 9-10 | React components, props, state, hooks | Queue, match card and side panel components, undo | Parity review against Figma, QA issues | 4 Design to code, 7 Engineering |
| 6 | Old 11-12 | Composition, lists, forms in React, Next.js routing and layouts | Split and combine forms, dashboard, navigation, keyboard shortcuts | Flow review | 6 Interaction, 7 Engineering |
| 7 | Old 13-14 | Env vars, persistence (local storage), Figma variables and design tokens | Decisions survive a refresh. Tokens in two layers: base values, then meaning names (brand, surface, danger) that a theme can override | They own token files and open PRs against them | 5 System |
| 8 | Old 15-16 | Tailwind, token mapping, building primitives | Table, Button, Badge, Side panel, Toast replace duplicates. **White-label theming**: 3 client brands set by configuration, no switcher in the product | They design the second and third brand as Figma variable modes | 5 System |
| 9 | Old 17-18 | Storybook, accessibility, dark mode | Components shown in every theme, keyboard and screen reader support, automatic contrast checks, dark theme | They review each theme's contrast and tone | 5 System, 8 Quality |
| 10 | Old 19-20 | CSS transitions, Motion library, backend basics, calling an AI service | Motion for match and undo. AI "Explain" and "Draft message", key kept on the server | They judge feel. Deliberate request-changes cycle | 6 Interaction, 7 Engineering |
| 11 | Old 21-22 | Performance with long tables, Playwright, GitHub Actions | Smooth 5,000-row queue, Lighthouse before and after, CI on every PR | Review the numbers. Merges need approval and green checks | 8 Quality, 9 Workflow |
| 12 | Old 23-24 | Figma Dev Mode, Code Connect, Figma MCP, GitHub Releases | AI chat for questions, handoff doc, theming guide for a new client, v1.0 | They try adding a new brand by following your guide | 4 Design to code, 10 Results |
| 13 | Old 25-26 | Case study writing, portfolio site | Draft all blocks, test with 3-5 finance users, publish, start applying | They read the draft as a reader | All, 1 Hero |

## Stretch ideas

- Accounts, roles (clerk, manager) and a database
- Upload a bank statement file and fix row errors
- Theme builder screen where a client picks a color and sees the result
- Command menu (Cmd+K)
- Publish the component library as a package

## Habits that make the case study easy

- Screenshot every PR conversation worth showing.
- Save assets in `case-study-assets/` every week.
- Record 10-second captures of each finished interaction.
- Write a short decision note in each PR description.
- Never use real data, screens or names from past jobs.

## Spec-driven development (SDD)

Every feature gets a one-page spec in `specs/` before design or code: who needs it and why, steps, all states (loading, empty, error, success), and a "Done when" checklist.

Flow: spec, Figma, issue, code, pull request, check against the spec.

## Helper agents (built later, weeks 9-11)

| Agent | What it does | When |
|---|---|---|
| Design QA agent | Compares a built screen with its spec and design, checks tokens and contrast, comments on the pull request | Weeks 10-11 |
| Theme agent | Takes a client's brand color and proposes a theme that passes contrast checks | Week 9 |

These agents help the builder. They are separate from the AI helper inside Matchbook, which helps the finance user.
Build things by hand first, so you can tell when an agent is wrong. Log every mistake in `case-study-assets/agent-log.md`.
