# Glossary

Plain-English meanings of every term we use. New terms get added as we learn them.

## Project files

**README.md**
The front page of your project. When someone opens your project on GitHub, this is the first thing they see. It says what the project is and how to use it.
The ".md" means Markdown, a simple way to write text with headings and lists, using symbols like `#` for a heading.

**tokens.json**
A list of your design choices, saved in a file: your colors, spacing sizes and corner roundness. Think of it as a style guide that code can read.
Example: instead of typing `#534AB7` in twenty places, you name it "brand" once. Change it in one place and the whole site updates.
The ".json" means the file uses a simple format for storing information as names and values.

**.gitignore**
A list of files that Git should pretend do not exist. Git is the tool that tracks changes to your project.
Example: the line `.DS_Store` tells Git to skip the junk files your Mac creates in every folder.
The dot at the start of the name makes it a hidden file.

**LEARNING-PLAN.md and CASE-STUDY-PLAN.md**
Your own notes. One is your 13-week study plan. The other is the outline for your portfolio story.

**.gitkeep**
A tiny empty file with no content. Git refuses to save empty folders, so we put this file inside `case-study-assets/` to make the folder count. The dot makes it hidden, so you don't see it in Finder.

## Git words

**Hidden file**
Any file whose name starts with a dot, like `.gitignore`. Finder hides them to keep things tidy. On a Mac, press Cmd + Shift + . (period) in Finder to show or hide them.

**Untracked**
Git sees the file, but is not remembering its history yet. Red in `git status`.

**Commit**
Saves a snapshot of your work on your computer. Nobody else can see it yet.

**Branch**
A separate draft of your project. You change things there without touching `main`.

**main**
The official version of your project.

**Push**
Sends your commits to GitHub, so they are online. It shares, but does not ask for anything.
Example: you upload a draft to a shared Drive folder.

**Pull request (PR)**
A page on GitHub that asks: "Please review this branch and add it to `main`."
Example: you message a colleague, "Can you review this before it becomes final?"

**Merge**
Saying yes: the branch is added to `main`.

**Pull**
Brings changes from GitHub to your computer.

**Push shares, pull request asks.**

## Spec words

**Spec**
A written description of how a feature must work, before it is designed or built.

**SDD (spec-driven development)**
Writing the spec first, then designing and building to match it.

**Corner case**
A rare or awkward situation that the design must still handle. Example: the invoice PDF is missing.

## Design and layout words

**Mobile first**
Design and build for a phone screen first, then add changes for bigger screens. Like packing for a small suitcase first: you keep only what matters, then add extras when there is room.

**Viewport**
The visible area of the page in the browser window. On a phone it is narrow. The line `<meta name="viewport" ...>` tells the phone to show the page at its real width, not shrunk down.

**Tap target**
Anything you can tap, like a button or link. It should be at least about 44px tall so a thumb can hit it without missing.

**Semantic HTML**
Using tags that say what something is. `<button>` means "a button", `<nav>` means "navigation". A plain `<div>` says nothing. Screen readers and search engines use these meanings.

## App words

**Web app**
A website that behaves like an app. You open it in the browser, no store needed.

**Matchbook**
Our working app name. A book of matches, because the app matches payments to invoices.

**B2B**
Business to business. A company pays for the product. Its employees use it.

**SaaS**
Software as a service. You use it online and pay a regular fee.

**Reconciliation**
Checking that two records of the same money agree, for example matching bank payments to invoices.

**Invoice**
A bill sent to a customer.

**Mock data**
Made-up data used for building and testing.

**White label**
One product that each client company can dress in its own brand. Like the same plain mug printed with different logos.

**Theme**
One set of brand choices: color, corner roundness, font, logo. Switching theme changes the look, not how things work.

## Folders

**site/**
Where the actual Matchbook website code will live.

**case-study-assets/**
A box for screenshots and recordings you collect on the way, for your portfolio later.

**.github/**
A special folder that GitHub reads. It holds the templates for pull requests and issues. A template is a form with questions already filled in.

## Design system words

**Design system**
The shared kit of colors, sizes and components used to build every screen. Like a box of Lego with fixed pieces.

**Token**
A named design value. Example: `text/muted` instead of `#65605F`.

**Primitive token**
A raw value with a plain name. Example: `crimson/600`. It says what the color is, not where to use it.

**Semantic token**
A name that says what the value is for. Example: `action/primary` points to the brand accent. Screens use only these.

**Alias**
A token that points to another token instead of holding its own value. Like a shortcut on your desktop.

**Variable (Figma)**
Figma's version of a token.

**Collection (Figma)**
A folder of variables.

**Mode (Figma)**
One version of the values in a collection. Example: a "Raspberry" mode and an "Indigo" mode. Switch the mode and the whole screen changes brand. Figma's free Starter plan allows only one mode.

**Scope (Figma)**
A limit on where a variable appears. Example: a radius variable is offered only for corner roundness.

**Contrast ratio**
How easy text is to read on its background. Normal-size text needs at least 4.5.

