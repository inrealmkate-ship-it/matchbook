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
