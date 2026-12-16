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

## Folders

**site/**
Where the actual Shelf website code will live.

**case-study-assets/**
A box for screenshots and recordings you collect on the way, for your portfolio later.

**.github/**
A special folder that GitHub reads. It holds the templates for pull requests and issues. A template is a form with questions already filled in.
