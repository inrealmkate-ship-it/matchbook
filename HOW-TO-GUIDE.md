# How-to guide

Step-by-step instructions with simple explanations. New steps get added as we learn them.
Words you don't know are in [GLOSSARY.md](GLOSSARY.md).

---

## Git: saving your work

Think of Git as taking photos of your project. You can go back to any photo later.

### Quick table

| Command | What it does | Photo comparison |
|---|---|---|
| `git status` | Shows what changed. It only looks | Checking what has moved in the room |
| `git add .` | Picks what goes into the next snapshot. Nothing is saved to history yet | Arranging things on the table |
| `git commit -m "..."` | **Saves the snapshot**, with your label | Taking the photo and writing a caption |
| `git log --oneline` | Shows the list of saved snapshots | Flipping through the album |

If you edit a file **after** `git add` but before `git commit`, the newest edit is not in the snapshot. Run `git add` again.

### Step 1: See what changed

```bash
git status
```

Shows which files changed.
- Red = Git sees the file but is not saving it yet.
- Green = the file is on the table, ready for the photo.

### Step 2: Put files on the table (stage)

Like arranging things before taking a photo.

```bash
git add .
```

The dot means "everything that changed".

To pick only some files:

| Command | What it stages |
|---|---|
| `git add README.md` | Only that file |
| `git add README.md tokens.json` | Those two files |
| `git add weeks/` | Everything inside the folder |

Rule: one snapshot = one idea. A typo fix and a new header are two snapshots.

### Step 3: Take the photo (commit)

```bash
git commit -m "Add project scaffold and plans"
```

- `commit` = save the snapshot.
- `-m` = "message". The words in quotes are the label.
- Good message: short, says what changed. "Fix typo in README".
- Bad message: "stuff", "update".

### Step 4: Look at your photo album (history)

```bash
git log --oneline
```

Each line is one snapshot. Example:

```
63a7bba (HEAD -> main) Add project scaffold and plans
```

How to read it:
- `63a7bba` = the snapshot's unique ID.
- `HEAD` = "you are here", the snapshot you are standing on now.
- `main` = the branch name. A branch is one line of history. `main` is the main one.
- The text after is your message.

### The loop you will repeat

1. Change files
2. `git status` to check
3. `git add` the files for one idea
4. `git commit -m "message"`

Everything so far is saved **only on your computer**. GitHub comes next.

### If you stage a file by mistake

```bash
git restore --staged FILENAME
```

Takes the file off the table. Your changes stay safe.

---

## More commands

### Walk into a folder

```bash
cd ~/Desktop/Matchbook
```

`cd` = "change directory". `~` means your home folder. Put quotes around names with spaces.

### See the exact lines that changed

```bash
git diff README.md
```

Lines starting with `-` were removed, `+` were added. Press `q` to quit the view. Run it before `git add`.

### Hide your email on commits

1. GitHub: Settings, Emails, tick "Keep my email addresses private". Copy the `noreply` address.
2. Tell Git to use it in this project:

```bash
git config user.email "YOUR-NOREPLY-ADDRESS"
```

`config` = settings. Like changing the signature you put on the back of each photo.

### Re-sign old snapshots (only before the first upload)

```bash
git rebase -r --root --exec "git commit --amend --no-edit --reset-author"
```

Goes through history from the first snapshot and re-signs each one. Files stay the same, snapshot IDs change. Avoid this after uploading, because others may have the old copies.

### Check who signed each snapshot

```bash
git log --format="%h %ae %s"
```

Shows ID, email and message.

---

## GitHub: put your project online

A **repo** (repository) is your project folder plus its history. A **remote** is a copy that lives somewhere else.

1. On github.com/new: name it, choose Public or Private, add no README, .gitignore or license.
2. Save the online address in your project (`origin` is the usual nickname):

```bash
git remote add origin https://github.com/YOUR-NAME/matchbook.git
```

3. Upload your commits:

```bash
git push -u origin main
```

`push` = upload. `-u` remembers the pairing, so later `git push` is enough.

Success looks like: `branch 'main' set up to track 'origin/main'`.

Committing saves on your computer. Only pushing sends it online.

## Branch and pull request

Why: `main` stays clean, and changes can be checked before they join it.

Run these one at a time, in the project folder.

| Step | Command | What it does |
|---|---|---|
| 1 | `git switch -c work-queue-spec` | Makes a new branch and moves you to it. Uncommitted changes come with you |
| 2 | `git add .` | Picks all changes for the next commit |
| 3 | `git status` | Shows what was picked. Check it |
| 4 | `git commit -m "Add work queue spec"` | Takes the snapshot, on this branch only |
| 5 | `git push -u origin work-queue-spec` | Sends the branch to GitHub |
| 6 | On GitHub: "Compare & pull request", then "Create pull request" | Asks to add your branch into `main` |
| 7 | On GitHub: check "Files changed", then "Merge pull request" | Adds the changes to `main` |
| 8 | `git switch main` | Moves you back to `main` |
| 9 | `git pull` | Brings the merged changes to your computer |

## Design tokens

### Add a new brand

1. Open `tokens.json`.
2. Inside `"brand"`, copy the whole `"raspberry"` block and rename it.
3. If the brand has a new color, add its shades (50, 600, 700) under `"primitive"`, `"color"`.
4. Point the three accent values at those shades. Change corner values if wanted.
5. Check text contrast (at least 4.5) before using the brand.

Do not edit `"semantic"` for a new brand. That is the point of the layers.

### Change a color, corner or font

`tokens.json` wins over Figma. Figma does not update by itself.

1. Change the value in `tokens.json`.
2. Ask AI to update the matching Figma variable.
3. Commit `tokens.json`.

Tried a new value in Figma first and like it? Ask AI to copy it into `tokens.json`.

