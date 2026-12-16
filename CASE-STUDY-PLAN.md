# Case study plan: Matchbook

Goal: show design and engineering together, with working links as proof.
Working title: "Designed and built a white-label payment matching tool, with AI assistance and a themeable design system."

## Rules for the whole page

- Keep 2-4 case studies in the portfolio. Matchbook is the main one.
- Short paragraphs, big visuals, clear headings. Reviewers skim.
- Say clearly that the company and data are fictional.
- Link live things: live site, GitHub, Storybook.
- Show numbers where you can.

## Blocks

| # | Block | What to put in for Matchbook |
|---|---|---|
| 1 | Hero and summary | Short video: match a payment, then show the same screen in 3 client brands. Role, timeline, stack, links |
| 2 | Problem and goals | Messy payments that accounting software leaves behind. Why B2B. Goals: fewer clicks per match, accessible, rebrandable without code changes to components |
| 3 | Design: key decisions | Annotated frames: work queue, suggestion with reason, side panel, undo |
| 4 | Design to code | Figma variable modes next to code themes. Frame next to live page |
| 5 | System and white label | Same screen in 3 brands side by side. How the two token layers work. What clients can change and what is protected, and why. Time to add a new brand |
| 6 | Craft: interaction and motion | Keyboard-only matching, confirm and undo motion |
| 7 | Engineering depth | Pick one or two: matching rules, long-table speed, keeping the AI key safe on the server |
| 8 | Quality | Contrast checks per theme, keyboard and screen reader notes, Lighthouse before and after |
| 9 | Workflow | PR history with a reviewer, issues, CI checks, preview URLs |
| 10 | AI with care, results, reflection | AI suggests, person decides. How wrong or unsure answers are shown. Test with 3-5 finance users: what they did, what changed |

## Collect as you go

Folder `case-study-assets/`. Screenshots (every theme), recordings, before and after numbers, Figma frames, decision notes.

## Note on the structure

General case-study advice came from Dribbble, NYU Tandon, MIT CommLab, HEB careers and UX Planet. The design engineering blocks are my own structure. Check them against 3-4 design engineer portfolios you like.

## Extra block: working with agents

- Spec-driven development: show one spec next to the finished screen.
- Design QA agent and Theme agent: what each does, with a real example.
- **What the agent got wrong and how you fixed it.** 2-3 concrete examples from `case-study-assets/agent-log.md`.
