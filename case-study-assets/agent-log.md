# Agent log

| Date | Agent or tool | What I asked | What it got wrong | How I noticed | How I fixed it |
|---|---|---|---|---|---|
| 2026-12-16 | Claude Code | Build brand color tokens from a reference image | Crimson accent text on pink selected row had contrast 4.49, just under the 4.5 minimum | Ran a contrast check script | Darkened the crimson slightly (#CE2955 to #CB2752) |
| 2026-12-16 | Claude Code (Figma) | Build components from the work queue spec | Focus ring layers were in the wrong order, so the white gap was hidden | Looked at a screenshot of the Button set | Swapped the two shadow layers on all focus variants |
| 2026-12-16 | Claude Code (Figma) | Build the Linked item component | Empty slot made cards without a status too tall | Looked at a screenshot | Set the empty slot height to 1px |
| 2026-12-16 | Claude Code (Figma) | Build work queue screens from the spec | Showed a sort arrow on the default order, and listed filtered rows in the wrong order for "sort by amount" | Looked at screenshots | Removed the arrow and reordered the rows |
| 2026-12-16 | Claude Code (Figma) | Design cases C16 and Reject | A confirmed invoice still said "Not paid", and a rejected match said "No invoice found" | Checked screenshots against the spec | Set the invoice to Paid and rewrote the empty message |
| 2026-12-16 | Claude Code (Figma) | Build work queue screens from the spec | Search was not at the right edge, tabs and filters looked like plain buttons, Expand did not look clickable | Owner reviewed the screens | Fixed the alignment, made underline tabs and a filter button with icons, added an icon to Expand |
| 2026-12-16 | Claude Code (Figma) | Add filters and a calendar | Calendar rows did not fill the pop-up and the selected range had gaps; filter buttons were too strong | Owner reviewed the screens | Made the grid full width, joined the range into one band, removed filter borders |
| 2026-12-16 | Claude Code (code) | Build the list so it stays smooth with 5,000 payments | Every key press took over a second, because the duplicate check ran through the whole list for every row | Timed it in the browser | Counted duplicates once per redraw and drew only the rows on screen (13 ms per key press) |
