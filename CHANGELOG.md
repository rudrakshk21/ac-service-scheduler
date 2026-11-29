# Changelog

All notable changes. The format follows [Keep a Changelog](https://keepachangelog.com), and versions follow
[Semantic Versioning](https://semver.org). Each pull request that changes what a user sees adds a line here.

## [1.7.1] - 2026-11-29

### Fixed

- **An installed app gets the new logo** (broken since 1.5.3). The icon files kept their names when the logo changed,
  and Chrome 144 and later do not fetch an installed app's icon again while its address is unchanged, so the phone's home
  screen and start screen showed the old logo. Each icon file is now named after its picture, and a test fails if a
  redrawn icon keeps its name.

## [1.7.0] - 2026-11-29

### Changed

The first day with the app, from walking through it with the practice files.

- **A base far from every case** is now moved from *Home* with one button, and *Plan* shows only that until it is done:
  it showed thirty empty days, and Home said "0 visits" and counted every case as not planned.
- **After an import** the first button is the next step: *Now add your cases* (or technicians), and then *See the plan*.
- On *Home*, the technicians **still to be sent come first**, then those whose report is awaited; their circles show
  their number or initials (they all showed "T" for "Technician 01", "Technician 02" and so on).
- On a phone the finished steps of an import shrink to their ticks, and the plan's first day is written as a date
  (*Mon 30 Nov*).

## [1.6.1] - 2026-11-29

### Fixed

Found by a review of 1.6.0 on the live site.

- **A report counts for the technician who made it.** When the plan had since given that case to someone else, the other
  technician was shown as having reported, and their route was no longer counted as to send.
- **See the plan** on Home opens the Plan screen at its top; it opened halfway down on a phone.
- The **Set-up** button of the notice about removed old work now opens *Files and data* also when Set-up is open already.
- *Back to my plan* above the demo sits at the start of the page, and a word still to be matched on Import is marked with
  a whole border.

## [1.6.0] - 2026-11-29

A new look, chosen by the owner from three designs ("Big buttons").

### Added

- **Light and dark, by choice.** The app is light unless dark is chosen, with the button at the foot of the side bar (at
  the top on a phone). The choice is kept in the browser. The device's own setting is no longer followed.
- **The app notes which route files you shared or saved**, so *Home* and *Send routes* say how many are still to send,
  and when a route has changed since you sent it. (It cannot know whether a file arrived.)

### Changed

- **Home** is a greeting and four big buttons (*See the plan*, *Send routes*, *Read reports*, *Add cases*), each saying
  where things stand; then what needs attention, and the day's technicians with a mark for each reported visit. The small
  timetable, the coming days and the case counts are gone from it (see *Plan* and *Cases*).
- **Plan** is in four tabs: *Timetable*, *Map*, *Send routes*, *Reports*.
- **Set-up** shows one section at a time.
- **Look:** white side bar, near-black for where you are, soft colours, larger corners, the device's own font for text.
  On a computer there is no top bar; the language chooser is at the foot of the side bar.
- *Share route pack* is now **Send route**, and a route pack is called a route file.

## [1.5.3] - 2026-11-29

### Changed

- **A new logo:** a route from the centre to a snowflake, on the app's icon, the browser tab and the header.

### Fixed

- On a computer, **the side bar stays in view** while a long screen scrolls; it scrolled away with the page (also before
  1.5.0). In a very short window it scrolls by itself.

## [1.5.2] - 2026-11-28

### Fixed

- **An app left open notices a new day** (since 1.0.0). A phone picked up the next morning, or a computer left open
  overnight, still showed and planned from yesterday, and a technician's route from yesterday had no warning, until the
  screen was left and opened again. The date is now looked at when the app comes back into view, and every minute.

## [1.5.1] - 2026-11-28

### Fixed

- **"Today" is the date where you are.** It was the date in Greenwich: until 05:30 in India the app still showed, and
  planned from, yesterday, and in the Americas it moved to tomorrow in the evening and called that day's route old.
- **Reports of an earlier day can be read.** The plan starts today, so yesterday's reports could not be shown. *Plan*
  now lists them under *Other days*, with what was not wholly done.
- **Home leads to the right place.** *Cases could not be planned* and the entries about reports open *Plan* at that part
  instead of at its top.
- A visit reported not wholly done leaves *Needs attention* once its case is done, closed or ignored.
- On *Plan*, the lists of problems keep their look when it is the first screen opened, and the four jump buttons fit a
  narrow phone.
- Buttons that led to "the data" now say *cases* or *what was imported*.

## [1.5.0] - 2026-11-28

### Added

- **A home screen.** The app now opens on *Home*: the next working day with its number of visits and one thin line for
  each technician (up to twelve, with a link to the rest), the coming days, what needs attention (cases not planned,
  cases to check, cases without a place, visits reported not done, cases reported done and not yet marked, a backup due,
  cases on hold, technicians switched off), how the latest reports went, and the number of cases in each state. Each
  entry leads to the place where it is dealt with. A phone that holds a route file shows that route first, and a new
  centre is shown its three first steps.
- **Jump buttons on Plan** (Board, Map, Share, Reports) that stay in reach while scrolling.

### Changed

- **New navigation.** Icons with words: *Home, Plan, Cases, Import, Route* in a bar along the bottom of a phone, with
  *Set-up* as the button at the top; a side bar on wide screens. **Data is now called Cases.** Old links keep working.
- **One look on every screen:** new colours (the work-type colours checked for colour-vision differences, light and
  dark), clearer buttons and selected states, and the same mark in the header as on the app's icon.

### Fixed

- Printing a route sheet no longer adds empty pages after it.

## [1.4.1] - 2026-11-28

### Fixed

Found by a review of everything since 1.0.0.

- **A technician could not type a space or a new line in Remarks** (since 1.1.0): each keystroke was trimmed. The phone
  now keeps the text as typed; it is trimmed when the report file is made.
- **Mark reported done as done** goes by the latest report of a case: an earlier "Done" no longer outweighs a later "Not
  done" or "Partly done".
- Opening report files merges them into the data as it is when they have been read, so two batches opened one after the
  other, or a change made meanwhile, are not overwritten.
- The Route tab accepts a file only once the saved routes have been read, so an early one cannot be saved over them.
- On a **zoomed map**, tapping a marker works again (a drag starts only when the pointer moves). The map frame can now be
  selected with the keyboard, so plus, minus, the arrow keys and 0 work.
- Delete all my data also clears the notice about what the retention period removed.

## [1.4.0] - 2026-11-28

### Added

- **Find a technician** (Plan screen, with more than eight technicians). Typing part of a name shows only the matching
  lanes on the board and the matching routes under *Share and export*, and says how many are shown. When one name is left
  that has visits on the day, the map shows that route. Every word typed must be in the name, in any order and whatever
  the capitals; it works for names in any script.
- **Show on the map**, in a technician's opened stops: selects that route on the map, brings the map into view and puts
  the keyboard on its list of routes.
- The box answers at once even on a large day: it was measured at 300 technicians, where a first version blocked typing
  for up to 0.3 s a key and now blocks for at most 15 ms; the lists follow within about 0.4 s (in a background browser
  pane on a laptop).

With eight technicians or fewer the screen is as before, apart from the new button in an opened lane. The planning
engine and the files that are shared are unchanged.

## [1.3.0] - 2026-11-28

### Changed

- **The map was redrawn so that a route can be followed.** Reported on a real set of cases: with 20 technicians every route
  was drawn at once, a place with dozens of stops burst into a fan of markers (which 1.2.3 made worse), and it could not be
  seen which stop came after which: stops at one place had no line between them and going and coming back lay on top of each
  other.
  - **One route at a time.** A list above the map (and **Previous** / **Next**) chooses the technician; the map is fitted to
    that route. **All technicians (places only)** shows each place once with its number of stops and no lines; tapping a
    place lists who goes there and when.
  - **One marker for each place**, labelled with the stops made there (*3*, *1,4*, *2–5*; a long list becomes *1+4*).
  - **Arrows** from each place to the next in the order travelled, curved so that going and coming back stay apart; the way
    from and back to the base is dashed. The order is also **written under the map** ("Base → 1 North → 2,3 South → Base").
  - Markers that would overlap are still set apart (with a dot at the true place); the base label stays on the map.
  - The technician letters (A, B, C) on markers are gone: only one route is drawn, in the technician's colour.
- Checked in the built app with an invented set shaped like the report (20 technicians, one place with 28 stops): the
  overview shows 17 places with no overlapping markers; a route of 8 stops at 6 places reads in order; at 360 px every
  marker is on the map and tappable; the accessibility audit finds nothing, light and dark, English and Hindi.

## [1.2.3] - 2026-11-23

### Fixed

- **Stops at the same place were drawn on top of each other on the map**, so only one could be seen or tapped. Cases take
  their coordinates from places, so this was the usual case with real data, and was a known limit of 1.0. The markers of
  stops at one place are now set side by side on a ring (the first on the left, the rest clockwise, so they read in
  order), and markers that are merely close are pushed apart until they no longer overlap. A small dot marks the true
  place, joined to the marker by a thin line, and a line under the map says so. Markers that were already apart do not
  move, no marker moves further than three marker widths, and markers stay inside the frame (the spreading takes the
  edge into account, so a cluster at the edge is not squeezed). It is worked out in screen pixels, so zooming in separates
  places that are different. A very crowded map (over 1,000 markers) gets fewer passes and stays as it was where there is
  no room: zoom in. The route lines still go to the true places.
- Measured: a day of 13 stops at 6 places on a phone-sized map went from markers 27 px apart (overlapping) to 40 px
  (the least) with every marker inside the frame and tappable; the work takes about 20 ms for 300 markers and 60 to 80 ms
  for 2,400 on a laptop.

## [1.2.2] - 2026-11-23

### Fixed

- **Open in maps did nothing on a computer.** The link was a `geo:` link, which only an Android phone opens; Windows (checked
  on Windows 11: no `geo:` handler is registered) and macOS have none, so a click was dropped silently. On a computer and on
  an iPhone it is now Google's Maps URL, opened in a new tab, with a pin at the stop's coordinates. On Android it is the
  same `geo:` link as before (it was confirmed on a phone). The web link carries the coordinates only, not the case number.
  It needs a connection. The privacy statement and the phone guide say so.

## [1.2.1] - 2026-11-22

A check of a centre with 300 technicians (the owner's target size), and the numbers it gave.

### Changed

- The Plan screen's note about a large set now appears above **300** technicians (it was 100), because 300 was measured:
  on a laptop, planning 2,000 cases takes about 2.1 s and 3,000 cases about 3.7 s even when every technician can do every
  case (about 0.5 s and 1.1 s when each has one skill); 300 report files open in about 0.14 s in the browser; a month of
  their reports (72,000 records, 14.7 MB) is written to the browser's storage in about 55 ms and read back in 65 ms. The
  screens (board, share list, map, report panel) were tried at 300 technicians and 2,400 cases in the browser. 1,000
  technicians are still not covered (planning 2,000 cases took 18 s), and nothing was timed on a phone.
- The measurement is kept in the repository: `VITE_MEASURE_SPEED=1 npx vitest run src/workspace/scale.measure.test.ts`.

## [1.2.0] - 2026-11-22

Retention of finished work (requirement PRV-4): an option to remove finished cases and old reports after a time you choose.
It is **off by default**, so nothing changes unless you choose a time.

### Added

- **Keep finished work for** (Set-up, Your data and files): until I delete it (the default), 30 days, 90 days, 180 days
  or 1 year. Choosing a time shows how many finished cases there are and how many reports would be removed right away,
  and asks you to confirm; switching it off needs no confirmation and removes nothing.
- When on, a finished case (done, or no longer in the export) is removed more than the chosen time after the first day the
  app saw it finished (for cases already finished, from the day you chose); a report is removed by the day of its
  route; the change-log lines of a removed case go with it. If the app is opened after the time has passed, a notice
  says what was removed and stays until dismissed.
- The privacy statement, the in-app privacy text and the phone guide describe what it removes, what it does not (backups
  and files already saved or sent, other devices, technicians' phones) and the catch: a case that your system still lists
  as open comes back as a new case at the next import after it has been removed here.

### Known limits

- Not applied to a technician's phone; there removing a route removes the entries for it, and at most 20 routes are kept.
- The date a case was finished is the day the app first saw it so, not the date in your system.

## [1.1.0] - 2026-11-22

Visit reports: the technician says how each visit went, and the coordinator reads it against the plan. No server and
no account: the report is a small file that travels the way the route pack does.

### Added

- **Report a visit (Route tab).** Under each stop: *Done*, *Partly done* or *Not done*; a reason when it was not wholly
  done (customer not there, no access, part missing, no time, other); the time it was finished (filled in with the
  time now); and remarks of up to 500 characters, with a warning not to write customer names or phone numbers. What is
  entered is saved on the phone at once and survives closing the app, and it works with no connection.
- **Send report.** Makes a `report-<technician>-<day>.json` file and offers it to the phone's share sheet (as plain
  text first, like the route pack), or saves it. It can be sent again after a change.
- **Reports from technicians (Plan tab).** Opens many report files at once and reads them against the plan of the
  chosen day: visits reported, done, partly done and not done; the visits not wholly done with their reason and remark;
  the technicians who have not reported. A file that cannot be used is listed with the reason and the rest are read.
  Opening a file twice changes nothing, and the newest report of a case wins whatever order the files are opened in.
- **Mark reported done as done.** Marks the cases reported *Done* as done in the workspace, so the next plan does not
  visit them again. Nothing is marked until the coordinator presses it.
- **A sixth table, Reports from technicians,** in the Excel and CSV exports, with the same guard against spreadsheet
  formulas. Reports are in backups.
- Hindi text for all of it (a draft, like the rest).

### Changed

- **Remove** of a saved route on the phone also removes what was entered for it, and the confirmation says so.
- **Delete all my data** also removes the visit reports, and what technicians entered on the phone.
- The privacy statement, the notice in the app and the phone guide describe the reports, and say plainly that remarks
  are free text that the app cannot check.

### Known limits

- Tried in Chrome on a computer (320 px, light and dark, English and Hindi, an accessibility audit with no findings),
  not yet on a real phone. The share sheet may refuse `.json` and `.txt` for the report as it did for the route pack;
  the file is then saved to Downloads.
- A report is not tied to the version of the plan it was made for. If the plan is made again after a technician has
  reported, reports of cases that are no longer in the plan of that day are counted separately.
- No photos, signatures or customer confirmation. A live feed of reports (no files) needs a server and is a later
  release.

## [1.0.0] - 2026-11-22

The first complete release: a planner that runs in the browser for any service centre, works offline, and can send a
technician their day.

### Added

- **Planning engine** (TypeScript, in a Web Worker), a port of a validated Python reference and proven identical to it
  by 28 golden files. Skills, working hours per technician, start and end places, leave and holidays, priority levels,
  due dates, time by product type, manual and kept assignments. A reason for each choice, and for each case not planned.
- **Data intake.** CSV, Excel (`.xlsx`) and JSON files from any system, with encoding, delimiter and header row
  detected. Columns are matched once and the matching is remembered; the words a file uses (work types, statuses) are
  matched too; every file problem is a plain message. Personal columns are left unmapped unless chosen. Templates in the
  app's own field names.
- **Screens.** Plan (board, day picker, reasons, cases not planned), Data (cases, problems, imports), Import (four
  steps), Set-up (nine sections: centre, rules, work types, skills, priorities, places, technicians, holidays, files and
  data), and Route.
- **Phones.** Installable, works with no connection after one visit, an update banner that never reloads by itself, a
  reminder to save a backup, 48 px touch targets.
- **Sharing.** A route sheet to print or save as PDF, a route pack file per technician per day (no customer details),
  Excel and CSV exports of five tables, with a guard against spreadsheet formulas. The Route tab opens a pack offline,
  warns when it is out of date, and links each stop to the maps app.
- **Map.** A schematic map of the day's routes, true to scale, with a labelled marker for each stop, zoom and pan, no
  network needed.
- **Languages.** English and a Hindi draft (to be read by a native speaker); a new language is a JSON file. Right-to-left
  layouts, `Intl` dates and numbers.
- **Safeguards.** A content security policy and other security headers; an error screen that offers a backup instead of
  a blank page; "Skip to content"; a size budget (first download 300 KB), a check for known vulnerabilities, weekly
  dependency updates and a check that no personal data, key or token is committed, all in CI.
- **Limits on files.** A file is refused above 20 MB or 50,000 rows, with a message that says what to do. Files are read
  and the mapping applied in a worker, so a large file shows "Checking the file…" instead of freezing the screen.
- **Limits stated.** For a centre larger than 2,000 cases, 100 technicians or 30 days (the size the app was measured at),
  the Plan screen says so and warns that planning can take much longer, most of all on a phone.
- **A privacy notice in the app** (Set-up, Your data and files): what is kept, where, for how long and who can see it.
- **Guides.** `docs/phone-guide.md`, `docs/privacy.md`, `CONTRIBUTING.md`, and a guide to adding a language.
- **MIT licence.**
- **For testing.** `npm run sample-data` writes invented sample files of any size, and `docs/phone-test-report.md` is
  the form for the real-phone test (scenarios W, X, Y and S).

### Changed

- Planning is about 40 times faster for centres whose technicians can each do several work types: 2,000 cases and 100
  technicians took 42 s in the first version and take about one second. The plans are identical (golden files and 17
  further fingerprints agree). Plans nobody is waiting for are stopped, and the Plan screen keeps its last plan, so
  coming back to it is instant when nothing changed.
- **Delete all my data** also removes the route files opened on the device.
- Reading a file and applying its mapping moved off the interface thread: on a 50,000-row file the longest block of the
  screen went from 5.2 s to 0.3 s (measured on a laptop).

### Fixed

- A technician's marker on the map no longer carries the whole name when names differ only by a number ("Technician 01",
  "Technician 02"): labels are at most three letters, and a spare letter (A, B, C) tells the rest apart.
- Accessibility findings from an audit of every screen in English, Hindi and a right-to-left test language, light and
  dark, down to 320 px: the day bars are a picture with a real "Show stops" button, markers' names start with their
  visible label, two contrast shortfalls in light mode, the route stop number, and the keyboard bypass.

- **Found on the first real-phone test (iQOO Z6 5G, Android 14, Chrome 157):** *Open in maps* dropped no pin (a bare `geo:` link only centres the map; it now carries `q=lat,lon(label)`); and *Share route pack* went straight to a download because Chrome on Android does not let `.json` through the share sheet (the pack is now offered to the share sheet as plain text first, and the Route tab opens `.txt` files too).

### Known limits

- Tried on one real phone (iQOO Z6 5G, Android 14, Chrome 157): install, offline, import, route pack, storage and layout passed (`docs/phone-test-result-2026-11-22.md`). Not tried: Samsung Internet, Firefox, TalkBack, an iPhone, a second phone for the route-pack hand-over, and the 4G first-load time (measured on Wi-Fi and 5G, without a stopwatch figure).
- *Share route pack* saves the file on the phone tested (Chrome on Android refused both `.json` and plain text through the share sheet, though CSV exports do open it); the file is then attached from Downloads.
- The engine's reasons ("Skill match …") are English; translating them needs the reference engine to give codes.
- The "Longest trip" setting is accepted and saved but the planner does not use it yet.
- Planning has been timed only on a laptop: 5,000 cases and 200 technicians take about 18 s there and 10,000 cases and
  300 technicians about 100 s, so a phone will be slower for the largest centres.
- No street-map background and no clicking the map to correct a place.
- Stops at exactly the same place (several visits to one building) are drawn on top of each other on the map, so only the last one's label shows; the stop list shows them all.
- Excel files cannot go through the share sheet of Chrome on Android; they are saved to Downloads.
- A retention period for closed cases (proposed in the requirements) is not built: closed cases stay until deleted.
- The limit on a file is its size on disk; an .xlsx is a zip, and what it holds when unpacked is not limited.
