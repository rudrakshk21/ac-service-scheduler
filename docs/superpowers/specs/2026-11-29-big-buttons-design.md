# Design C, "Big buttons"

The owner did not like the 1.5.0 look and chose design C from three pictures (2026-11-29: "merged, go with C"). The
message that offered the pictures promised, for any choice: the Plan screen in tabs, Set-up one section at a time, a
light and dark switch, and the menu always in view. Version 1.6.0. Nothing about the planning engine or the data files
changes.

## 1. Look

- **Light by default**, dark by choice. The switch is in the side bar on a computer and in the header on a phone; the
  choice is kept in this browser (`localStorage`, key `theme`). The device's own setting is no longer followed: the
  owner chose a light design while the laptop was dark.
- Near-white page, white cards with a thin line, near-black for the chosen place and the main action, blue for links and
  the keyboard focus ring. Four soft tile colours (blue, teal, amber, violet), each with text that passes 4.5:1.
- Bricolage Grotesque for headings and numbers; the device's own font for everything else.
- Large radii: buttons 12 px, cards 18 px, tiles 22 px. The work-type colours stay (already checked for colour vision).

## 2. Moving around

- Computer: a white side bar that stays in view: the five places, then language, light/dark and Set-up at its foot. No
  top bar.
- Phone: header with the mark (and the name where it fits), language, light/dark and Set-up; the five places in a bar at
  the bottom.

## 3. Home

- A greeting by the time of day, the centre's name and the date.
- Four big tiles: **See the plan** (visits on the next working day), **Send routes** (how many are still to send),
  **Read reports** (how many technicians have reported), **Add cases**.
- **Needs attention**: the same items as before, three shown, the rest behind one button.
- **Your technicians** for that day: up to eight, each with a dot per visit and one line of state, from the route files
  shared or saved and the report files opened. The app knows nothing live, and says where this comes from.
- New centre: the first steps as big tiles. A phone with a route file: that route first, as a big tile.
- Gone from Home: the small timetable, the coming days and the case counts (Plan and Cases show them).

## 4. Plan in tabs

Day picker, then **Timetable · Map · Send routes · Reports** (a tab list: arrow keys move between them), kept in reach
while scrolling. Cases not planned are under Timetable. Links from elsewhere open the right tab.

## 5. Set-up, one section at a time

The section buttons choose what is shown. A link from elsewhere opens its section (technicians switched off, the base,
your data).

## 6. Remembering sent routes

When a route file is shared or saved, the workspace keeps `{ date, technician, caseIds, at, how }`. A route that is
different now is "changed since you sent it". Once a technician has reported for the day, no new sending is asked for.
Records for past days are dropped the next time a route is sent. A backup holds them; *Delete all my data* removes them.
The app cannot know whether a file arrived, and the words say "sent" only for what the person did.

## 7. Pieces, in order

1. Theme (`src/theme.ts`, `public/theme.js` so that a dark page never flashes light), tokens, shell.
2. `workspace/sent.ts`, `home/homeData.ts` (tests first), the Home screen.
3. Plan tabs.
4. Set-up sections.
5. Checks (tests, accessibility audit in both themes, phone and wide widths, Hindi and test languages, offline, print,
   300 technicians, size), documents, version.

## 8. Finish line

A first-time coordinator can tell from Home what to do and reaches it in one press; no screen is longer than its one
subject; the app looks like the picture the owner chose.

## 9. As built (2026-11-29)

- The picture's "Dark mode" button is under Set-up at the foot of the side bar, with the language below it.
- *Share route pack* is **Send route** (primary while still to send, then **Send again**).
- A report counts for the technician who made it, wherever the plan puts the case afterwards. (1.6.0 counted a planned
  visit as reported whoever reported it, which showed the wrong technician after a new plan; fixed in 1.6.1.)
- **Checks.** Accessibility audit with no findings, no sideways scroll and no control under 44 px in 117 screen states
  (light and dark; 1280, 800, 360 and 320 px; English, Hindi, the long-text and right-to-left test languages; with data
  and empty); the flows above in the built app, the route sheet on one printed page, offline after one visit, Home with
  300 technicians (eight shown, under 150 elements, back in about 0.3 s), no security-policy violations.
- **Not checked:** a real phone, a screen reader.

## 10. The first day (1.7.0)

Walking through an empty app with the practice files showed what a real centre meets first: the starting base is far
from every case. Home now moves it with one button and does not count the cases that this alone leaves out; Plan shows
only that. An import ends with the next step. Home lists the technicians still to be sent first (each keeps its colour)
and names their circles by number or initials.
