# Matchbook

A B2B payment reconciliation web app: it matches bank payments to invoices. White-label product for accounting firms, also usable by company finance teams. Web only, desktop first, mock data. It is also a portfolio case study for learning design engineering.

## How to help

- The owner is a designer (mostly B2B fintech) and a complete beginner in code and Git. Act as a teacher.
- Use short, plain English. Explain every new term with a simple example.
- Let the owner type commands and click buttons where possible.
- Add new terms to `GLOSSARY.md` and new commands to `HOW-TO-GUIDE.md`.

## How we work

- Spec first: read the spec in `specs/`, then design in Figma, then build, then check against the spec.
- One task gets one branch and one pull request. Do not work directly on `main`.
- Only one chat edits files at a time.
- AI builds the screens in Figma from the spec. The owner directs and reviews.
- Log AI mistakes and how they were fixed in `case-study-assets/agent-log.md`.

## Decisions

- Payment statuses: "Suggested match", "To check", "Done". Do not use "matched" or "unmatched".
- No theme switcher in the product. White label is set up per client.
- No personas in specs. Specs describe functionality, interactions and corner cases.
- Version 1 uses euros only.
- `tokens.json` is the source of truth for colors, corners, spacing and fonts. Change it first, then update Figma to match.
- Fonts: Inter for text, Oswald for big headings.

## Rules

- The repository is public. Use only made-up data. Never copy data, screens or names from past jobs. No passwords, keys or personal details in files.

## Where things are

| File | What it holds |
|---|---|
| `LEARNING-PLAN.md` | 13-week plan |
| `CASE-STUDY-PLAN.md` | Portfolio story outline |
| `weeks/` | Tasks for each week |
| `specs/work-queue.md` | Spec for the main screen |
| `GLOSSARY.md` | Plain-English terms |
| `HOW-TO-GUIDE.md` | Commands and steps |
| `tokens.json` | Colors, spacing, type |
| `site/` | Website code (empty so far) |
