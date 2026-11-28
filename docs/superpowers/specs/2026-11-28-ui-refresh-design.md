# UI refresh: a home dashboard, clearer navigation, one visual system

Asked by the owner: "browse the internet and find the best UI that's compatible for our app and integrate that", with a good
dashboard and easy navigation. Decided on autopilot; **the owner approves by merging the pull request, or not**.

## 1. What the research said

| Source | What we take from it |
|---|---|
| [Android: layout and navigation patterns](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns) | A bottom bar holds three to five destinations; on large screens it becomes a side rail. |
| [NN/G: dashboards and preattentive processing](https://www.nngroup.com/articles/dashboards-preattentive/) | Length and position carry quantity; keep strong colour for exceptions. |
| [NN/G: visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/) | Few sizes, a limited palette, one thing that leads. |
| Field-service dashboard write-ups ([Fieldproxy](https://www.fieldproxy.ai/blog/dispatch-dashboards-optimizing-logistics-with-data-driven), [ServiceTitan](https://www.servicetitan.com/blog/field-service-dashboard); vendor opinion) | Few headline figures; exceptions first; the technician's phone matters as much as the planner's screen. |
| [Empty states and onboarding](https://blog.logrocket.com/ux-design/empty-states-ux-examples/) | An empty screen says what it is for and offers the next action; no dead ends. |

## 2. Approaches

1. **A component library (MUI, Mantine, similar).** Rejected: they write styles into the page at run time and need a per-request
   nonce under our content security policy (`style-src 'self'`), which a static host cannot give
   ([MUI](https://mui.com/guides/content-security-policy/), [Mantine](https://mantine.dev/theming/mantine-provider/)); they add weight against
   a 300 KB first download; every screen would be rewritten.
2. **Tailwind with copied components (shadcn).** Static CSS, so the policy is satisfied, but every screen's markup and the build
   change, for a look we can reach with the CSS we have.
3. **Our own visual system on the existing CSS, with the researched patterns (chosen).** No new dependency, no download, the same
   security policy, offline and size budget; every screen improves through shared tokens and controls.

## 3. Design

Audience: a coordinator (mostly a computer) and technicians (phones). The home screen answers *what is the next working day, what
is wrong, what do I do next*.

**Colour.** Frost `#eef4f5` page, white surfaces, petrol `#0e2a33` for the side rail, coolant teal `#0a6c7d` for actions and the
current place. The six work-type colours (after refrigerant cylinders) are re-tuned and checked with a colour-vision validator in
both themes: light `#187a52 #2468b5 #b0285a #9c6900 #6f46bd #00809c`, dark `#2fa673 #4a8ad8 #d85a82 #bd861c #9173d9 #14a0a8`
(all checks pass; text on each is at least 4.5:1).

**Type.** Bricolage Grotesque (already self-hosted): headings 700 and tight, one large figure per screen at most.

**The one memorable element** is the day itself: on Home, the next working day drawn as thin technician lanes (the dispatch
board in miniature), real minutes, work-type colours. Everything else stays quiet.

**Navigation.**

```
phone                                     wide screen
┌ AC Service Scheduler      [lang][⚙] ┐   ┌──────────┬ AC Service Scheduler            [lang] ┐
│ screen                              │   │ ⌂ Home   │ screen                                 │
│                                     │   │ ▤ Plan   │                                        │
├ Home  Plan  Cases  Import  Route ───┤   │ ≡ Cases  │                                        │
└─────────────────────────────────────┘   │ ⤓ Import │                                        │
                                          │ ──       │                                        │
                                          │ ⌖ Route  │                                        │
                                          │ ⚙ Set-up │                                        │
                                          └──────────┴────────────────────────────────────────┘
```

- Five destinations in the bar; Set-up is one tap away in the header (phone) and at the foot of the rail (wide).
- Every destination has an icon and a word. "Data" is renamed **Cases**. The app opens on **Home**; old `#/plan` links still work.
- The long Plan screen gets a row of jump buttons (Board, Map, Share, Reports) that stays in reach while scrolling.

**Home.**

```
Home                                       
Invented centre · Saturday 28 November
┌ A technician's route (only on a device that has one) ───────────────┐
┌ Next working day: Mon 30 Nov ───────────────┐ ┌ Needs attention ──────┐
│ 24 visits            [Open the plan]        │ │ ! 3 cases to check  → │
│ 8 of 8 technicians · 27 h driving           │ │ ! 2 not planned     → │
│ ▁▁███▁██▁▁▁███▁  one thin lane per person   │ │ · backup due   [Save] │
│ ■ Installation ■ Service ■ Breakdown        │ └───────────────────────┘
└─────────────────────────────────────────────┘ ┌ Cases ────────────────┐
 Mon 24 visits · Tue 10 · Wed 1  (days)         │ 40 ready 3 review …   │
```

- First run (no technicians or no cases): three steps with their state and the next action, a way in for a technician with a route
  file, and the demo.
- *Needs attention* lists only what exists, actions first: cases not planned, cases to check, cases without a place, visits reported
  not done, cases reported done and not yet marked, cases on hold, technicians switched off, a backup due. When there is nothing it
  says so.
- At most 12 lanes are drawn; the rest are counted, with a link to the plan.

## 4. Pieces

1. Tokens and shared controls (`index.css`, `shell.css`), the re-tuned colours (`demo.css`).
2. `Icon` (inline SVG drawn for this app), navigation (`nav.ts`, `AppShell`), start page, manifest start address, the Cases name.
3. `home/homeData.ts` (pure, tested): setup steps, attention list, latest reports, lanes shown.
4. `home/HomeScreen.tsx` and `home.css`.
5. Plan screen jump row.
6. Checks, docs, version 1.5.0 (no tag).

## 5. Checks

Tests first for the pure pieces; every screen in the built app at 360 px and wide, light and dark, English, Hindi and the
right-to-left test language; the accessibility audit on every screen; targets at least 48 px; no sideways scroll; no
security-policy violations; offline after one visit; size budget; the route sheet still prints; screenshots for the owner.

## 6. Finish line

A person opening the app sees where things stand and what to do next, reaches any screen in one tap, and the app looks like one
product. Nothing about the planning, the data or the files changes.

## 7. As built (2026-11-28)

Differences from the design above, and what the checks found.

- **Header mark.** The same three lanes as the app's icon, not a new drawing, so that the installed icon, the browser tab and the
  header are one identity. The icon's ground moved to the rail's petrol (`#0e2a33`).
- **Home.** The backup banner is not repeated there (it is in the attention list). On a narrow screen a button at the top brings
  the attention list into reach. "Nothing needs your attention" waits until the plan has been worked out. A device that holds
  only a route file has the centre's first steps folded away.
- **Shortcuts** from Home (a day, a case state, a saved route, the demo) are passed to the next screen once, in memory
  (`screens/requests.ts`); nothing new is stored.
- **Print.** Checked by printing to PDF: the sheet had empty pages after it, in 1.4.1 too (hidden boxes still took room). Fixed.
- **Checks.** Accessibility audit on all six screens with no findings, no sideways scroll, targets at least 44 px, no
  security-policy violations, offline after one visit, 300 technicians on Home (twelve lanes, about 300 page elements), first
  download within the budget.
- **Not checked:** a real phone, a screen reader.
